/**
 * The guided pitch. docs/DEMO-SCRIPT.md is the readable version of this file —
 * keep them in step.
 *
 * A cue is one subtitle. `at` is what the app should do as the cue opens:
 *   view         — switch page
 *   scroll       — scrollIntoView this selector
 *   hardwareMode — 'diagram' | 'camera' | 'video'
 *
 * The simulation tour needs no directive: it runs for exactly the stretch of
 * cues that carry `stop`, which the player derives from the index.
 *
 * Scene 2 is special: those cues carry `stop`, and the player takes its timing
 * from the 3D tour's own stop index rather than a stopwatch, so the words can
 * never drift away from the camera. Everything else is timed.
 *
 * Voice-over is not recorded yet. When it is, each cue maps to
 * `assets/vo/<id>.mp3` — the ids are stable for exactly that reason.
 */

/** Rough reading time. Explicit `ms` on a cue wins over this. */
const readingTime = (text) =>
  Math.max(2800, text.split(/\s+/).length * 380 + 1100)

const SCRIPT = [
  /* ---------- Scene 1 · At Scale ---------- */
  {
    id: 1,
    text: 'This is how salt is taken out of water today.',
    at: { view: 'scale', scroll: '.phase3-diagram' }
  },
  { id: 2, text: 'Only about forty percent comes out as clean water.' },
  {
    id: 3,
    text: 'The other sixty percent is brine — so salty that it is cheaper to throw away than to clean.'
  },
  {
    id: 4,
    text: 'So it gets dumped, and it damages the land and the sea around it.',
    at: { scroll: '.phase3-loss' }
  },
  {
    id: 5,
    text: 'Liwa Farms starts exactly there, at the pipe nobody uses.',
    at: { scroll: '.phase3-diagram' }
  },
  {
    id: 6,
    text: 'We take that brine and feed it to living things that actually want salt.'
  },
  {
    id: 7,
    text: 'Every stage grows something we can sell. The salt itself becomes the last product.',
    at: { scroll: '.phase3-scale' }
  },

  /* ---------- Scene 2 · Simulation (tour-synced) ---------- */
  {
    id: 8,
    text: 'Here is the loop running.',
    stop: 0,
    // Frame the canvas itself — the hero numbers are not the point of this scene.
    at: { view: 'dashboard', scroll: '.stage' }
  },
  {
    id: 9,
    text: 'It starts at the well. This water is already too salty for most crops.',
    stop: 1
  },
  {
    id: 10,
    text: 'The cleanest water goes first, to the date palms — the farm that is already there.',
    stop: 2
  },
  {
    id: 11,
    text: 'What the palms leave behind is saltier. That goes to Salicornia, a sea vegetable that thrives in it.',
    stop: 3
  },
  {
    id: 12,
    text: 'Saltier still, and it becomes a home for brine shrimp — Artemia, sold as fish feed.',
    stop: 4
  },
  {
    id: 13,
    text: 'What is left is almost pure brine. The sun finishes the job, and we harvest salt.',
    stop: 5
  },
  {
    id: 14,
    text: 'Nothing reaches the soil. The salt leaves as product instead of staying in the ground.',
    stop: 6
  },

  /* ---------- Scene 3 · Hardware ---------- */
  {
    id: 15,
    text: 'We did not want to stop at a simulation, so we built it.',
    at: { view: 'hardware', hardwareMode: 'diagram' }
  },
  {
    id: 16,
    text: 'This is the wiring — sensors read the salinity, the controller decides, the pumps move the water.'
  },
  { id: 17, text: 'The same logic you just saw, running on real hardware.' },
  {
    id: 18,
    text: 'And this is the rig itself, working.',
    at: { hardwareMode: 'video' }
  },
  {
    id: 19,
    text: 'A small scale, but the same decisions, taken automatically.',
    ms: 7000
  },

  /* ---------- Scene 4 · Data ---------- */
  {
    id: 20,
    text: 'Every reading is logged — salinity at each stage, what each pump did, and why.',
    at: { view: 'data', scroll: '.app-main' }
  },
  {
    id: 21,
    text: 'That is what lets a farmer trust it, and what lets us prove it works.'
  },

  /* ---------- Closing ---------- */
  {
    id: 22,
    text: 'Brine is not waste. It is a crop we have not harvested yet.',
    at: { view: 'scale', scroll: '.phase3-scale' }
  },
  {
    id: 23,
    text: 'Liwa Farms. Monitor. Control. Grow — sustainably.',
    ms: 5200
  }
]

export const CUES = SCRIPT.map((cue) => ({
  ...cue,
  ms: cue.ms ?? readingTime(cue.text)
}))

/** Index of the first and last tour-synced cue, so the player can hand the
 *  clock over to the camera and take it back afterwards. */
export const TOUR_FIRST = CUES.findIndex((c) => c.stop != null)
export const TOUR_LAST = CUES.map((c) => c.stop != null).lastIndexOf(true)

/** Faster than the presenter defaults — the tour on its own reads as slow in a
 *  pitch. 8 stops × (travel + hold) ≈ 42 s, which matches the narration. */
export const DEMO_TOUR = { travel: 1.9, hold: 3.5 }

export const TOTAL_MS = CUES.reduce((a, c) => a + c.ms, 0)
