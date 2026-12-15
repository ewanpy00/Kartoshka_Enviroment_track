import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { CUES, TOUR_FIRST, TOUR_LAST, DEMO_TOUR } from './demoScript'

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

/** If the tour never reports back (WebGL failed to start, say), the demo must
 *  not sit there forever. */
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

  /* ---------- the clock ---------- */
  useEffect(() => {
    if (!running || paused || !cue) return

    // Tour cues are advanced by the camera, not by this timer. The fallback is
    // only there so a dead canvas cannot strand the demo.
    if (inTour) {
      const bail = setTimeout(() => goTo(TOUR_LAST + 1), TOUR_FALLBACK_MS)
      return () => clearTimeout(bail)
    }

    const id = setTimeout(() => goTo(index + 1), cue.ms)
    return () => clearTimeout(id)
  }, [running, paused, cue, inTour, index, goTo])

  /* ---------- the 3D tour reports in ---------- */
  const reportTourStop = useCallback(
    (stopIndex) => {
      if (!running) return
      const target = CUES.findIndex((c) => c.stop === stopIndex)
      if (target !== -1) goTo(target)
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

  const value = useMemo(
    () => ({
      running,
      paused,
      cue,
      index,
      total: CUES.length,
      directives,
      tourSpeed: DEMO_TOUR,
      start,
      stop,
      next,
      prev,
      togglePause: () => setPaused((p) => !p),
      reportTourStop,
      reportTourEnd
    }),
    [
      running, paused, cue, index, directives,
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
