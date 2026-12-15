"""Generate narration through OpenRouter without copying or printing credentials.

Usage: python3 video-demo/generate_narration.py --env /path/to/.env
Only the script text is sent to the API. Existing audio files are reused.
"""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess
import urllib.request
import urllib.error

ROOT = Path(__file__).resolve().parent

def load_key(path):
    values = {}
    if path:
        for line in Path(path).read_text().splitlines():
            line = line.strip().removeprefix("export ")
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            values[k.strip()] = v.strip().strip("\"'")
    for k in ("OPEN_ROUTER_KEY", "OPENROUTER_API_KEY"):
        if values.get(k) or os.environ.get(k):
            return values.get(k) or os.environ[k]
    raise SystemExit("No OpenRouter credential found; no values were printed.")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--env")
    parser.add_argument("--verify", action="store_true", help="Transcribe the mixed voice track to check wording and subtitle timing")
    args = parser.parse_args()
    key = load_key(args.env)
    board = json.loads((ROOT / "storyboard.json").read_text())
    for scene in board["scenes"]:
        target = ROOT / "assets" / (scene["id"] + "-voice.wav")
        if target.exists():
            print("Reusing", target.name, flush=True)
            continue
        payload = {
            "model": "google/gemini-2.5-flash-tts",
            "voice": "Kore",
            "response_format": "wav",
            "input": scene["narration"],
            "instructions": "Read this exact script in English, as a warm, clear and confident female presenter explaining an engineering prototype. Natural conversational delivery, around 140 words per minute. No introduction, no extra words, no sound effects, no music. Pronounce Liwa as LEE-wah, Salicornia as sal-ih-KOR-nee-ah, and Arduino as ar-DWEE-no. Keep the voice consistent, and use short natural pauses."
        }
        request = urllib.request.Request(
            "https://openrouter.ai/api/v1/audio/speech",
            data=json.dumps(payload).encode(),
            headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                audio = response.read()
        except urllib.error.HTTPError as error:
            # Provider errors must never echo the authentication header.
            detail = error.read().decode(errors="replace").replace(key, "[REDACTED]")
            raise SystemExit(f"Speech request failed ({error.code}): {detail[:1000]}")
        if not audio.startswith(b"RIFF"):
            raise SystemExit("Unexpected speech response; not saved as audio.")
        target.write_bytes(audio)
        seconds = subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(target)
        ], text=True).strip()
        print(f"Generated {target.name}: {float(seconds):.2f}s", flush=True)
    (ROOT / "assets" / "narration-provider.json").write_text(json.dumps({
        "provider": "OpenRouter", "model": "google/gemini-2.5-flash-tts",
        "voice": "Kore", "music": False
    }, indent=2) + "\n")
    if args.verify:
        target = ROOT / "assets" / "verified-transcript.json"
        if target.exists():
            print("Reusing verified transcript", flush=True)
            return
        audio_path = ROOT / "output" / "narration.wav"
        payload = {
            "model": "openai/whisper-1",
            "input_audio": {"data": base64.b64encode(audio_path.read_bytes()).decode(), "format": "wav"},
            "response_format": "verbose_json",
            "timestamp_granularities": ["word", "segment"],
            "language": "en",
            "prompt": "Liwa Farms, Arduino Uno, Salicornia, brine shrimp, salinity sensing."
        }
        request = urllib.request.Request(
            "https://openrouter.ai/api/v1/audio/transcriptions",
            data=json.dumps(payload).encode(),
            headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                result = json.load(response)
        except urllib.error.HTTPError as error:
            detail = error.read().decode(errors="replace").replace(key, "[REDACTED]")
            raise SystemExit(f"Transcription failed ({error.code}): {detail[:1000]}")
        target.write_text(json.dumps(result, indent=2) + "\n")
        print("Transcribed narration:", result.get("text", ""), flush=True)
        print("Word timestamps:", len(result.get("words", [])), flush=True)

if __name__ == "__main__":
    main()
