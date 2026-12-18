# Narrated platform demo

Click **Demo** in the top-right header. The app follows the supplied 23-line pitch: **At Scale → Simulation → Hardware → Data → Closing**. It scrolls to the specified regions, runs the 3D camera at 1.6× travel speed, and plays the rig recording. Subtitles stay pinned to the bottom.

The generated English narration is attached as `assets/vo/01.mp3` through `23.mp3`. No music is included. The full script and actions are in [DEMO-SCRIPT.md](DEMO-SCRIPT.md); `src/demo/demoScript.js` is the source of truth.

The demo starts when the site opens. Use **→** for next, **←** for previous, and **Space** or **Esc** to pause. Resume from the header or with Space. A pause freezes narration, camera travel and recording playback together. The demo is not cancelled from those keys.

Simulation lines begin on real camera-arrival events, and the camera holds until the line finishes. Other lines follow the voice clips, with extra viewing time for the rig, data and closing. Normal runtime is about 2 minutes 35 seconds, depending on rendering performance and presenter settings.

The rig recording is muted only during the guided demo to prevent its existing voiceover overlapping the pitch. The guided excerpt starts at 12.3 seconds so the pumps and LCD are shown instead of repeating the film's introduction. Normal Hardware → Recording playback keeps its audio and starts from the beginning. When the last line finishes, the demo closes and the Simulation page is left open. Cancelling from a test restores the page you were on. Scenario values and presenter settings are not changed.

## Run and verify

```sh
npm run dev
npm run demo
```

`npm run demo -- --url http://127.0.0.1:4173 --headless` starts the same demo in Chrome and waits for completion. The end-to-end check also verifies actual audio playback, camera arrival, all 23 subtitles, keyboard controls and recording mute behavior:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
node scripts/check-demo.mjs http://127.0.0.1:4173
```

## Update narration

Edit `src/demo/demoScript.js`, keeping cue IDs stable, and update `docs/DEMO-SCRIPT.md` to match. Then run:

```sh
python3 scripts/generate-demo-audio.py --env /path/to/.env
```

The generator reads `OPEN_ROUTER_KEY` or `OPENROUTER_API_KEY`, sends script text to OpenRouter and saves normalized MP3 files. It reuses clips whose text and settings have not changed. The key is never copied into the project or printed. Add `--verify` to transcribe the generated narration for review. Model, voice and duration records are saved in `assets/vo/manifest.json`.

The standalone recording is `assets/hardware-demo.mp4`, imported by `src/demo/config.js` and included in production builds.
