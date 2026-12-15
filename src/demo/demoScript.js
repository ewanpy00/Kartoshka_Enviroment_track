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
 * Scene 2 is special: those cues carry `stop`, and the subtitle changes when
 * the 3D camera lands on that stage rather than on a stopwatch, so the words
 * can never drift away from the picture.
 *
 * Each cue plays `assets/vo/<id>.mp3`, and the line ends when its audio does.
 * The ids are the filenames — renumbering a cue means renaming its recording.
 */

/**
 * Length of each recorded line, in seconds, measured from the files in
 * `assets/vo/`. Playback itself is driven by the audio's `ended` event, so
 * these only need to be close — they size the tour's holds and act as the
 * fallback clock if a file is missing or muted autoplay is blocked.
 *
 * Re-measure after re-recording any line.
 */
const VO_SECONDS = {
  1: 3.2, 2: 3.8, 3: 7.0, 4: 4.8, 5: 5.1, 6: 5.0, 7: 5.8, 8: 1.7,
  9: 5.6, 10: 5.8, 11: 7.4, 12: 6.6, 13: 6.6, 14: 5.9, 15: 4.3, 16: 7.4,
  17: 4.2, 18: 2.9, 19: 4.4, 20: 6.2, 21: 5.0, 22: 4.8, 23: 5.8
}

/** Used only for a line with no recording yet. */
const readingTime = (text) =>
  Math.max(2800, text.split(/\s+/).length * 380 + 1100)

/** A breath between lines, so they do not run into each other. */
export const CUE_GAP_MS = 550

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
    text: 'A small scale, but the same decisions, taken automatically.'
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
    text: 'Liwa Farms. Monitor. Control. Grow — sustainably.'
  }
]

export const CUES = SCRIPT.map((cue) => ({
  ...cue,
  ms: cue.ms ?? (VO_SECONDS[cue.id] != null
    ? Math.round(VO_SECONDS[cue.id] * 1000)
    : readingTime(cue.text))
}))

/** Index of the first and last tour-synced cue, so the player can hand the
 *  clock over to the camera and take it back afterwards. */
export const TOUR_FIRST = CUES.findIndex((c) => c.stop != null)
export const TOUR_LAST = CUES.map((c) => c.stop != null).lastIndexOf(true)

/**
 * Camera moves are quicker than the presenter defaults — the tour on its own
 * reads as slow in a pitch. The *hold* is not fixed: FarmSimulator sizes it to
 * the line being spoken, so the camera can never cut the narration off, and
 * never lingers in silence once a short line is done.
 */
export const DEMO_TOUR = { travel: 1.9, hold: 3.5 }

/**
 * The recordings, bundled by Vite so they are hashed and served like any other
 * asset. A missing file simply falls back to the `ms` clock.
 */
const VO_FILES = import.meta.glob('../../assets/vo/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default'
})

export const VO = Object.fromEntries(
  Object.entries(VO_FILES).map(([path, url]) => [
    Number(path.match(/(\d+)\.mp3$/)[1]),
    url
  ])
)

export const TOTAL_MS = CUES.reduce((a, c) => a + c.ms, 0)
