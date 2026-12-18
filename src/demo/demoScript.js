// Source of truth for narration, subtitles and focus. Keep docs/DEMO-SCRIPT.md in sync.
// IDs are stable: an updated line keeps its original assets/vo/<id>.mp3 path.
export const DEMO_CUES = [
  {"id":"01","scene":"At Scale","view":"scale","focus":".phase3-diagram","text":"This is how salt is taken out of water today."},
  {"id":"02","scene":"At Scale","view":"scale","focus":".phase3-diagram","text":"Only about forty percent comes out as clean water."},
  {"id":"03","scene":"At Scale","view":"scale","focus":".phase3-diagram","text":"The other sixty percent is brine — so salty that it is cheaper to throw away than to clean."},
  {"id":"04","scene":"At Scale","view":"scale","focus":".phase3-row","text":"So it gets dumped, and it damages the land and the sea around it."},
  {"id":"05","scene":"At Scale","view":"scale","focus":".phase3-row","text":"Liwa Farms starts exactly there, at the pipe nobody uses."},
  {"id":"06","scene":"At Scale","view":"scale","focus":".phase3-row","text":"We take that brine and feed it to living things that actually want salt."},
  {"id":"07","scene":"At Scale","view":"scale","focus":".phase3-scale","text":"Every stage grows something we can sell. The salt itself becomes the last product."},
  {"id":"08","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":0,"text":"Here is the loop running."},
  {"id":"09","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":1,"text":"It starts at the well. This water is already too salty for most crops."},
  {"id":"10","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":2,"text":"The cleanest water goes first, to the date palms — the farm that is already there."},
  {"id":"11","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":3,"text":"What the palms leave behind is saltier. That goes to Salicornia, a sea vegetable that thrives in it."},
  {"id":"12","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":4,"text":"Saltier still, and it becomes a home for brine shrimp — Artemia, sold as fish feed."},
  {"id":"13","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":5,"text":"What is left is almost pure brine. The sun finishes the job, and we harvest salt."},
  {"id":"14","scene":"Simulation","view":"dashboard","focus":".farm-viewport","tourStop":6,"text":"Nothing reaches the soil. The salt leaves as product instead of staying in the ground."},
  {"id":"15","scene":"Hardware","view":"hardware","focus":".hw-stage","hardwareMode":"diagram","text":"We did not want to stop at a simulation, so we built it."},
  {"id":"16","scene":"Hardware","view":"hardware","focus":".hw-stage","hardwareMode":"diagram","text":"This is the wiring — sensors read the salinity, the controller decides, the pumps move the water."},
  {"id":"17","scene":"Hardware","view":"hardware","focus":".hw-stage","hardwareMode":"diagram","text":"The same logic you just saw, running on real hardware."},
  {"id":"18","scene":"Hardware","view":"hardware","focus":".hw-stage","hardwareMode":"video","videoStart":12.3,"minSeconds":8,"text":"And this is the rig itself, working."},
  {"id":"19","scene":"Hardware","view":"hardware","focus":".hw-stage","hardwareMode":"video","minSeconds":9,"text":"A small scale, but the same decisions, taken automatically."},
  {"id":"20","scene":"Data","view":"data","focus":".data-grid","minSeconds":9,"text":"Every reading is logged — salinity at each stage, what each pump did, and why."},
  {"id":"21","scene":"Data","view":"data","focus":".data-page > .metrics-panel","minSeconds":7,"text":"That is what lets a farmer trust it, and what lets us prove it works."},
  {"id":"22","scene":"Closing","view":"data","focus":".data-page","minSeconds":7,"text":"Brine is not waste. It is a crop we have not harvested yet."},
  {"id":"23","scene":"Closing","view":"data","focus":".data-page","minSeconds":6,"text":"That's the loop. The website is open from here — have a look around."}
]

const files = import.meta.glob('../../assets/vo/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const DEMO_SCRIPT = DEMO_CUES.map((cue) => ({
  ...cue,
  // Cue 23 was reworded. The old clip still says the slogan, so this line is
  // subtitle-only until a new recording is generated.
  audio: cue.id === '23' ? undefined : files[`../../assets/vo/${cue.id}.mp3`],
}))

export const DEMO_TOUR_SPEED = 1.6
