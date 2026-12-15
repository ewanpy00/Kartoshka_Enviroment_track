import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { CUES, TOUR_FIRST, TOUR_LAST, DEMO_TOUR, VO, CUE_GAP_MS } from './demoScript'

/**
 * Drives the guided pitch: holds the cue index, works out what the app should
 * be showing at that point in the script, and hands the clock to the 3D tour
 * for the simulation scene.
 *
 * Pages are not called imperatively — they read `directives` and follow it.
 * That keeps the driving logic in one file instead of scattering refs through
 * four pages.
 *
 * `directives` is *derived* from the whole script up to the current cue rather
 * than applied cue by cue. That matters: a presenter skipping ahead with the
 * arrow key would otherwise jump over the cue that switches the page and leave
 * the subtitle talking about hardware while At Scale is still on screen.
 * Deriving means any index — forwards or backwards — lands in the right state.
 */
const DemoContext = createContext(null)

const IDLE = { view: null, hardwareMode: null, tourRun: false }

/**
 * How long to wait for the camera after a tour line has finished speaking
 * before moving on regardless. The camera normally arrives about half a second
 * after the audio ends, so this is slack, not a race.
 */
const TOUR_GRACE_MS = 2500

/** Last resort: the canvas never rendered a frame at all, so no line of the
 *  tour ever got its audio. Only reachable if playback is blocked too. */
const TOUR_FALLBACK_MS = 70000

/**
 * scrollIntoView would tuck the target under the sticky header and clip its
 * heading, so park it below the header instead.
 */
function scrollToSection(selector) {
  const el = document.querySelector(selector)
  if (!el) return
  const header = document.querySelector('.app-header')
  const offset = (header?.offsetHeight ?? 0) + 16
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
}

export function DemoProvider({ children }) {
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [index, setIndex] = useState(0)

  const cue = running ? CUES[index] : null
  const inTour = cue != null && cue.stop != null

  // Mirrors `index` but updates synchronously, so a presenter holding the arrow
  // key down steps through cue by cue instead of every press resolving against
  // the same stale render.
  const indexRef = useRef(0)
  useEffect(() => {
    indexRef.current = index
  }, [index])

  const stop = useCallback(() => {
    indexRef.current = 0
    setRunning(false)
    setPaused(false)
    setIndex(0)
  }, [])

  const start = useCallback(() => {
    indexRef.current = 0
    setIndex(0)
    setPaused(false)
    setRunning(true)
  }, [])

  const goTo = useCallback((target) => {
    if (target < 0) return
    if (target >= CUES.length) {
      indexRef.current = 0
      setRunning(false)
      setPaused(false)
      setIndex(0)
      return
    }
    indexRef.current = target
    setIndex(target)
  }, [])

  const next = useCallback(() => goTo(indexRef.current + 1), [goTo])
  const prev = useCallback(() => goTo(indexRef.current - 1), [goTo])

  /* ---------- what the app should be showing ---------- */
  const directives = useMemo(() => {
    if (!running) return IDLE
    const d = { ...IDLE }
    for (let i = 0; i <= index; i++) {
      const at = CUES[i]?.at
      if (!at) continue
      if (at.view) d.view = at.view
      if (at.hardwareMode) d.hardwareMode = at.hardwareMode
    }
    // The tour runs for exactly the stretch of cues it narrates, so position in
    // the script is the whole truth — no separate start/stop flag to get stuck.
    d.tourRun = index >= TOUR_FIRST && index <= TOUR_LAST
    return d
  }, [running, index])

  /* ---------- one-shot side effects for this cue ---------- */
  useEffect(() => {
    const at = cue?.at
    if (!at) return

    if (at.scroll) {
      // One frame of slack: a cue that also changes the view has to let the new
      // page mount before its selector exists.
      const id = setTimeout(() => scrollToSection(at.scroll), at.view ? 260 : 0)
      return () => clearTimeout(id)
    }

    // A new page always starts at the top. Without this the scroll position
    // from the previous scene carries over and the next scene opens halfway
    // down — on Simulation that means missing the 3D entirely.
    if (at.view) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [cue])

  /* ---------- voice-over ---------- */
  const audioRef = useRef(null)
  if (audioRef.current === null && typeof Audio !== 'undefined') {
    audioRef.current = new Audio()
  }

  const voUrl = cue ? VO[cue.id] : null

  // Speaks the current line, and — outside the tour — the end of the audio is
  // what moves the script on. That beats any estimate: the subtitle is on
  // screen for exactly as long as the sentence takes.
  useEffect(() => {
    const el = audioRef.current
    if (!el || !voUrl) return

    let gap
    const onEnded = () => {
      const from = indexRef.current
      // In the tour the camera normally moves the script on before this fires,
      // and this timer is cancelled. It only wins if the canvas has stalled —
      // a slow venue laptop must not leave the pitch sitting in silence.
      gap = setTimeout(
        () => {
          if (indexRef.current === from) goTo(from + 1)
        },
        inTour ? TOUR_GRACE_MS : CUE_GAP_MS
      )
    }

    el.src = voUrl
    el.currentTime = 0
    el.addEventListener('ended', onEnded)
    // Blocked autoplay is not fatal — the ms clock below still runs the demo.
    el.play().catch(() => {})

    return () => {
      clearTimeout(gap)
      el.removeEventListener('ended', onEnded)
      el.pause()
    }
  }, [voUrl, inTour, goTo])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    el.muted = muted
  }, [muted])

  useEffect(() => {
    const el = audioRef.current
    if (!el || !running) return
    if (paused) el.pause()
    else el.play().catch(() => {})
  }, [paused, running])

  // Nothing should still be speaking once the demo is over.
  useEffect(() => {
    const el = audioRef.current
    if (!running && el) el.pause()
  }, [running])

  /* ---------- the clock ---------- */
  useEffect(() => {
    if (!running || paused || !cue) return

    // Tour cues are advanced by the camera, not by this timer. The fallback is
    // only there so a dead canvas cannot strand the demo.
    if (inTour) {
      const bail = setTimeout(() => goTo(TOUR_LAST + 1), TOUR_FALLBACK_MS)
      return () => clearTimeout(bail)
    }

    // With a recording, the audio's `ended` event is the real clock and this is
    // only a safety net for a file that fails to load or play.
    const wait = voUrl ? cue.ms * 2 + 4000 : cue.ms
    const id = setTimeout(() => goTo(index + 1), wait)
    return () => clearTimeout(id)
  }, [running, paused, cue, inTour, index, goTo, voUrl])

  /* ---------- the 3D tour reports in ---------- */
  const reportTourStop = useCallback(
    (stopIndex) => {
      if (!running) return
      const target = CUES.findIndex((c) => c.stop === stopIndex)
      if (target !== -1) {
        goTo(target)
        return
      }
      // The tour's closing overview has no line of its own. Rather than hold a
      // finished subtitle over a silent wide shot, move the script on.
      const i = indexRef.current
      if (i >= TOUR_FIRST && i <= TOUR_LAST && stopIndex > CUES[TOUR_LAST].stop) {
        goTo(TOUR_LAST + 1)
      }
    },
    [running, goTo]
  )

  const reportTourEnd = useCallback(() => {
    // Only hand the clock back if the tour is what we are waiting on. The user
    // stopping the tour by hand outside the demo must not skip the script.
    const i = indexRef.current
    if (i >= TOUR_FIRST && i <= TOUR_LAST) goTo(TOUR_LAST + 1)
  }, [goTo])

  /* ---------- presenter keys ---------- */
  useEffect(() => {
    if (!running) return
    const onKey = (e) => {
      if (e.key === 'Escape') stop()
      else if (e.key === ' ') {
        e.preventDefault()
        setPaused((p) => !p)
      } else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [running, stop, next, prev])

  /**
   * How long the camera rests on the stage it is looking at: exactly as long
   * as the line being spoken, less the move that follows it. A short line no
   * longer leaves the camera sitting in silence, and a long one is no longer
   * cut off halfway.
   */
  const tourSpeed = useMemo(() => {
    if (!inTour || !cue) return DEMO_TOUR
    const hold = (cue.ms + CUE_GAP_MS) / 1000 - DEMO_TOUR.travel
    return { travel: DEMO_TOUR.travel, hold: Math.max(1.2, hold) }
  }, [inTour, cue])

  const value = useMemo(
    () => ({
      running,
      paused,
      muted,
      cue,
      index,
      total: CUES.length,
      directives,
      tourSpeed,
      start,
      stop,
      next,
      prev,
      togglePause: () => setPaused((p) => !p),
      toggleMute: () => setMuted((m) => !m),
      reportTourStop,
      reportTourEnd
    }),
    [
      running, paused, muted, cue, index, directives, tourSpeed,
      start, stop, next, prev, reportTourStop, reportTourEnd
    ]
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export const useDemo = () => {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>')
  return ctx
}
