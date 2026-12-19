"""Generate narration through OpenRouter without copying or printing credentials.

Usage: python3 video-demo/film_voice.py --env /path/to/.env
Only the script text is sent to the API. Existing audio files are reused.
"""
import argparse
import json
from generate_narration import load_key
from pathlib import Path
import subprocess
import urllib.request
import urllib.error

ROOT = Path(__file__).resolve().parent

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--env")
    args = parser.parse_args()
    key = load_key(args.env)
    import concurrent.futures
    chapters = json.loads((ROOT.parent / "src/film/script.json").read_text())
    folder = ROOT / "assets/film"
    folder.mkdir(exist_ok=True)
    def record(scene):
        target = folder / (scene["id"] + ".wav")
        if target.exists():
            print("Reusing", target.name, flush=True)
            return
        payload = {
            "model": "google/gemini-2.5-flash-tts",
            "voice": "Kore",
            "response_format": "wav",
            "input": scene["narration"],
            "instructions": "Read this exact script in English, as a warm, clear and confident female presenter explaining an engineering prototype. Natural conversational delivery, around 150 words per minute. No introduction, no extra words, no sound effects, no music. Pronounce Liwa as LEE-wah, Salicornia as sal-ih-KOR-nee-ah, and Arduino as ar-DWEE-no. Keep the voice consistent, and use short natural pauses."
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
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        list(pool.map(record, [{"id": f"{i}-{j}", "narration": line} for i,(_,lines) in enumerate(chapters) for j,line in enumerate(lines)]))
main()
