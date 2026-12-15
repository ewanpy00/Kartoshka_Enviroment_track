# Automatic platform demo

Click **Demo** once. The platform moves through its existing sidebar navigation, in its existing order, and highlights each content section automatically for five seconds. No instructional cards, new pages, narration or sample input changes are added. The highlighted areas are discovered from the existing page structure rather than a separate demo storyline. Settings highlights its existing drawer.

Use **Stop demo** or Escape to end early. Completion and cancellation restore the starting page and scroll position. The pass does not change scenario inputs, open the camera, simulate a probe, or select different hardware modes.

## Playwright

Start the platform with `npm run dev`, then in another terminal:

```sh
npm run demo
```

For a different running server:

```sh
npm run demo -- --url http://127.0.0.1:4175
```

The runner uses installed Google Chrome through Playwright. It clicks the same Demo button and waits for the automatic pass to finish. Use `--headless` for an unattended check. The browser closes when finished. No screenshots or recordings are produced by default.

The browser automation is in `src/demo/runPlatformDemo.js`, shared by the button and the Playwright run. Change its default `pauseMs` to adjust the pace. It emits a `platform-demo-highlight` event with the current navigation label and section class, so narration can be aligned later without adding UI.

## Actual recording

The Hardware page's Recording tab plays the narrated prototype walkthrough from `assets/hardware-demo.mp4`. The video is imported by `src/demo/config.js` so Vite includes it in the production build. Replace that asset to update the recording.
