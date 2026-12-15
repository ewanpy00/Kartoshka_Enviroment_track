# Liwa Farms prototype film

The finished film is [output/Liwa-Farms-Prototype-Demo.mp4](output/Liwa-Farms-Prototype-Demo.mp4). Open [preview.html](preview.html) to watch it and download the cover image and captions.

- 1920 × 1080, 30 fps, H.264 video and AAC narration, approximately 45 seconds.
- English female narration, generated using Gemini 2.5 Flash TTS / Kore through OpenRouter. No music or camera audio is included.
- Original footage: `/Users/maha/Downloads/MicrosoftTeams-video.mp4`. The original was left untouched. A counterclockwise rotation corrects the sideways recording. Footage is lightly graded and enlarged; the 720 × 406 source limits recoverable detail.
- A held frame at source 2.4 seconds supports accurate Arduino and relay labels. Other sections use retimed original footage, with an animated diagram for the wider concept.
- The recording's LCD shows a relay/pump sequence, rather than measured salinity. The film labels the wider farm architecture as a concept and does not add sensor values, impact figures, or a claim that the recorded switching was triggered by a sensor.
- Subtitles retain the project's spelling and are aligned to a transcription of the generated audio.

## Edit and reproduce

The text and shot selection live in `storyboard.json`. The local Pillow/FFmpeg renderer is `render.py`; it uses the project's existing Outfit and Inter fonts and requires Python with Pillow and NumPy, plus FFmpeg/FFprobe. It does not require a video service, account, or network connection to render from the saved assets.

```sh
python3 video-demo/render.py --preview
python3 video-demo/render.py
```

Narration is saved in `assets/*-voice.wav`. Regeneration is optional and billable. `generate_narration.py` reads `OPEN_ROUTER_KEY` or `OPENROUTER_API_KEY` from a supplied `.env` file or the process environment. It never copies the key into the project or prints it. Existing narration files are reused; archive the specific clip you want to regenerate before running it.

```sh
python3 video-demo/generate_narration.py --env /path/to/.env
```

When narration changes, archive its corresponding `assets/*-trim.wav` and `assets/verified-transcript.json`, run the renderer to make the new mixed narration, and regenerate the verification transcript with `generate_narration.py --env /path/to/.env --verify`. Render again to use the new caption alignment. The renderer rejects a verified transcript that differs from the script.

The work uses a local rendering pipeline. No third-party skill or application was installed, and the existing web application was not changed.
