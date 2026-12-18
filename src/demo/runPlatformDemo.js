import { DEMO_SCRIPT, DEMO_TOUR_SPEED } from './demoScript'

const labels = { scale: 'At Scale', dashboard: 'Simulation', hardware: 'Hardware', data: 'Data' }
let activeRun = 0
const stopped = () => new DOMException('Demo stopped', 'AbortError')
const tourCommand = (detail) => window.dispatchEvent(new CustomEvent('demo-tour-command', { detail }))

/** One shared sequencer for the Demo button and the browser runner. */
export async function runPlatformDemo({ signal } = {}) {
  const runId = ++activeRun
  const nav = () => [...document.querySelectorAll('.sidebar-nav button')]
  const initial = nav().find((b) => b.getAttribute('aria-current') === 'page')?.getAttribute('aria-label')
  const initialScroll = { left: window.scrollX, top: window.scrollY }
  const audio = new Audio()
  audio.id = 'platform-demo-narration'
  audio.preload = 'auto'
  document.body.append(audio)
  const ring = document.createElement('div')
  ring.className = 'demo-highlight'
  ring.setAttribute('aria-hidden', 'true')
  ring.hidden = true
  document.body.append(ring)
  document.documentElement.dataset.demoRunning = 'true'

  let index = 0, paused = false, pausedAt = 0, pausedTotal = 0
  let scope = null, target = null, observer = null, recording = null
  let recordingMuted = false, previousIndex = -1, status = 'Preparing'
  let requestId = 0
  const startedAt = performance.now()
  const clock = () => (paused ? pausedAt : performance.now()) - startedAt - pausedTotal
  const emit = () => window.dispatchEvent(new CustomEvent('platform-demo-state', {
    detail: { index, total: DEMO_SCRIPT.length, cue: DEMO_SCRIPT[index], paused, status },
  }))
  const check = (cueSignal) => {
    if (signal?.aborted || cueSignal?.aborted) throw stopped()
  }
  const sleep = (ms, cueSignal) => new Promise((resolve, reject) => {
    check(cueSignal)
    const done = () => { cueSignal?.removeEventListener('abort', abort); resolve() }
    const timer = setTimeout(done, ms)
    const abort = () => { clearTimeout(timer); cueSignal?.removeEventListener('abort', abort); reject(stopped()) }
    cueSignal?.addEventListener('abort', abort, { once: true })
  })
  const wait = async (ms, cueSignal) => {
    const start = clock()
    while (clock() - start < ms || paused) await sleep(35, cueSignal)
    check(cueSignal)
  }
  const until = async (predicate, timeout, cueSignal) => {
    const start = clock()
    while (!predicate() || paused) {
      if (clock() - start > timeout) throw new Error('A demo section did not become ready in time.')
      await sleep(35, cueSignal)
    }
    check(cueSignal)
  }
  const abortable = (promise, cueSignal) => new Promise((resolve, reject) => {
    check(cueSignal)
    const abort = () => reject(stopped())
    cueSignal.addEventListener('abort', abort, { once: true })
    promise.then(resolve, reject).finally(() => cueSignal.removeEventListener('abort', abort))
  })
  const measure = () => {
    if (!target?.isConnected) { ring.hidden = true; return }
    const box = target.getBoundingClientRect()
    const left = Math.max(6, box.left - 6), top = Math.max(82, box.top - 6)
    const right = Math.min(innerWidth - 6, box.right + 6), bottom = Math.min(innerHeight - 166, box.bottom + 6)
    ring.hidden = right <= left || bottom <= top
    Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(0, right-left)}px`, height: `${Math.max(0, bottom-top)}px` })
  }
  const stopRecording = () => {
    if (!recording) return
    recording.pause()
    recording.muted = recordingMuted
    recording = null
  }
  const setPaused = (value) => {
    if (value === paused) return
    if (value) { pausedAt = performance.now(); paused = true; audio.pause(); recording?.pause() }
    else {
      pausedTotal += performance.now() - pausedAt
      paused = false
      if (status === 'Narrating' || status === 'Click Resume to enable narration') {
        status = 'Narrating'
        audio.play().catch(() => { status = 'Click Resume to enable narration'; setPaused(true) })
      }
      recording?.play().catch(() => {})
    }
    tourCommand({ action: 'pause', paused: value })
    emit()
  }
  const move = (delta) => {
    index = Math.max(0, Math.min(DEMO_SCRIPT.length, index + delta))
    status = 'Preparing'
    audio.pause()
    scope?.abort()
  }
  const control = ({ detail }) => {
    if (detail.action === 'next') move(1)
    if (detail.action === 'previous') move(-1)
    if (detail.action === 'pause') setPaused(detail.paused ?? !paused)
  }
  const key = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
    if (event.code === 'Space') { event.preventDefault(); setPaused(!paused) }
  }
  const abort = () => scope?.abort()
  window.addEventListener('platform-demo-control', control)
  window.addEventListener('keydown', key)
  window.addEventListener('scroll', measure, true)
  window.addEventListener('resize', measure)
  signal?.addEventListener('abort', abort)

  try {
    while (index < DEMO_SCRIPT.length) {
      check()
      const cueIndex = index, cue = DEMO_SCRIPT[cueIndex]
      scope = new AbortController()
      const cueSignal = scope.signal
      try {
        status = 'Preparing'
        emit()
        audio.pause()
        if (cue.hardwareMode !== 'video') stopRecording()
        if (cue.tourStop == null) tourCommand({ action: 'stop' })
        const button = nav().find((b) => b.getAttribute('aria-label') === labels[cue.view])
        if (!button) throw new Error(`The ${labels[cue.view]} page is unavailable.`)
        if (button.getAttribute('aria-current') !== 'page') {
          target = null; ring.hidden = true
          button.click()
        }
        await until(() => document.querySelector(cue.focus), 15000, cueSignal)
        if (cue.hardwareMode) {
          const modeIndex = cue.hardwareMode === 'video' ? 2 : 0
          document.querySelectorAll('.hw-modes [role="tab"]')[modeIndex]?.click()
          await until(() => document.querySelector(cue.hardwareMode === 'video' ? '.hw-video' : '.hw-diagram'), 15000, cueSignal)
        }
        const nextTarget = document.querySelector(cue.focus)
        if (target !== nextTarget) {
          target = nextTarget
          target.scrollIntoView({ behavior: 'instant', block: target.offsetHeight > innerHeight - 260 ? 'start' : 'center' })
          observer?.disconnect(); observer = new ResizeObserver(measure); observer.observe(target)
          measure()
          await wait(120, cueSignal)
        }

        if (cue.tourStop != null) {
          status = 'Moving camera'; emit()
          const id = ++requestId
          let arrived = false
          const arrival = ({ detail }) => { if (detail.requestId === id) arrived = true }
          window.addEventListener('demo-tour-arrive', arrival)
          try {
            await wait(80, cueSignal)
            tourCommand({ action: 'go', stop: cue.tourStop, speed: DEMO_TOUR_SPEED, paused, requestId: id })
            await until(() => arrived, 45000, cueSignal)
          } finally { window.removeEventListener('demo-tour-arrive', arrival) }
        }
        check(cueSignal)
        if (cue.hardwareMode === 'video') {
          const video = document.querySelector('.hw-video')
          if (video !== recording) {
            stopRecording(); recording = video; recordingMuted = video.muted
          }
          recording.muted = true
          if (previousIndex !== cueIndex - 1 || DEMO_SCRIPT[previousIndex]?.hardwareMode !== 'video') {
            // Show the physical pumps and LCD, skipping the film's repeated intro.
            recording.currentTime = cue.videoStart ?? DEMO_SCRIPT.find((c) => c.hardwareMode === 'video')?.videoStart ?? 0
          }
          await abortable(recording.play(), cueSignal)
        }

        const cueStart = clock()
        status = 'Narrating'
        emit()
        document.documentElement.dataset.demoCue = cue.id
        window.dispatchEvent(new CustomEvent('platform-demo-cue', { detail: { ...cue, index: cueIndex } }))
        previousIndex = cueIndex
        if (cue.audio) {
          audio.src = cue.audio
          try { await abortable(audio.play(), cueSignal) }
          catch (error) {
            check(cueSignal)
            if (error.name !== 'NotAllowedError') throw error
            status = 'Click Resume to enable narration'; setPaused(true)
          }
          if (paused) audio.pause()
          await until(() => audio.ended || audio.error, 90000, cueSignal)
          if (audio.error) throw new Error(`Narration ${cue.id} could not be loaded.`)
        } else {
          status = 'Subtitles only'; emit()
          await wait(Math.max(3000, cue.text.split(/\s+/).length * 420), cueSignal)
        }
        status = 'Holding'; emit()
        await wait(Math.max(250, (cue.minSeconds || 0) * 1000 - (clock() - cueStart)), cueSignal)
        index = cueIndex + 1
      } catch (error) {
        if (error.name !== 'AbortError' || signal?.aborted) throw error
      } finally { audio.pause() }
    }
  } finally {
    audio.pause(); audio.removeAttribute('src'); audio.load(); audio.remove()
    observer?.disconnect()
    window.removeEventListener('platform-demo-control', control)
    window.removeEventListener('keydown', key)
    window.removeEventListener('scroll', measure, true)
    window.removeEventListener('resize', measure)
    signal?.removeEventListener('abort', abort)
    ring.remove()
    if (runId !== activeRun) return
    stopRecording()
    tourCommand({ action: 'stop' })
    delete document.documentElement.dataset.demoRunning
    delete document.documentElement.dataset.demoCue
    const finished = index >= DEMO_SCRIPT.length && !signal?.aborted
    if (finished) {
      nav().find((b) => b.getAttribute('aria-label') === 'Simulation')?.click()
      requestAnimationFrame(() => window.scrollTo({ left: 0, top: 0, behavior: 'instant' }))
    } else {
      nav().find((b) => b.getAttribute('aria-label') === initial)?.click()
      requestAnimationFrame(() => window.scrollTo({ ...initialScroll, behavior: 'instant' }))
    }
    window.dispatchEvent(new CustomEvent('platform-demo-state', { detail: null }))
  }
}
