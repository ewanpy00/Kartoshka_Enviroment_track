"""Generate the 23 demo voice clips. Secrets stay in memory; only text is sent.

python3 scripts/generate-demo-audio.py --env /path/to/.env
Existing clips with the same text and voice settings are reused.
"""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "video-demo"))
from generate_narration import load_key

MODEL = "google/gemini-2.5-flash-tts"
VOICE = "Kore"
INSTRUCTIONS = "Read only the exact supplied script in English, as a warm, confident female presenter giving a concise engineering pitch. Aim for 155 words per minute, flowing naturally and without long pauses. Keep the voice consistent across clips. Pronounce Liwa as LEE-wah, Salicornia as sal-ih-KOR-nee-ah, Artemia as ar-TEE-mee-ah, and salinity as suh-LIN-ih-tee. No introduction, no extra words, no sound effects, no music."

def main():
    p = argparse.ArgumentParser();p.add_argument("--env");p.add_argument("--verify", action="store_true");p.add_argument("--verify-id");args=p.parse_args()
    key=load_key(args.env)
    source=(ROOT/"src/demo/demoScript.js").read_text().split("export const DEMO_CUES =",1)[1].lstrip()
    cues,_=json.JSONDecoder().raw_decode(source)
    out=ROOT/"assets/vo";out.mkdir(exist_ok=True)
    manifest_path=out/"manifest.json"
    previous=json.loads(manifest_path.read_text()).get("clips",{}) if manifest_path.exists() else {}
    results={}
    def generate(cue):
        ident=cue["id"];target=out/f"{ident}.mp3"
        model = "google/gemini-2.5-pro-tts" if ident == "16" else MODEL
        instructions = INSTRUCTIONS + (" The first words are 'This is the wiring'. Say every word of the supplied script, including 'This is'." if ident == "16" else "")
        digest=hashlib.sha256((cue["text"]+model+VOICE+instructions).encode()).hexdigest()
        if target.exists() and previous.get(ident,{}).get("sha256")==digest:
            print("Reusing",target.name,flush=True)
            return ident,previous[ident]
        payload={"model":model,"voice":VOICE,"response_format":"wav","input":cue["text"],"instructions":instructions}
        request=urllib.request.Request("https://openrouter.ai/api/v1/audio/speech",data=json.dumps(payload).encode(),headers={"Authorization":"Bearer "+key,"Content-Type":"application/json"},method="POST")
        for attempt in range(3):
            try:
                with urllib.request.urlopen(request,timeout=180) as response:audio=response.read()
                break
            except urllib.error.HTTPError as e:
                detail=e.read().decode(errors="replace").replace(key,"[REDACTED]")
                if e.code not in (429,500,502,503) or attempt==2:raise RuntimeError(f"Clip {ident}: HTTP {e.code}: {detail[:600]}") from None
                time.sleep(2+attempt*3)
        if not audio.startswith(b"RIFF"):raise RuntimeError(f"Clip {ident}: unexpected speech response")
        wav=out/f"{ident}.wav";wav.write_bytes(audio)
        trim="silenceremove=start_periods=1:start_duration=0.02:start_threshold=-50dB"
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(wav),"-af",trim+",areverse,"+trim+",areverse,loudnorm=I=-16:TP=-1.5:LRA=7","-c:a","libmp3lame","-b:a","128k","-ar","48000",str(target)],check=True)
        seconds=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(target)],text=True))
        result={"text":cue["text"],"seconds":seconds,"sha256":digest,"model":model}
        print(f"Generated {ident}.mp3 / {seconds:.2f}s",flush=True)
        return ident,result
    # The clips are independent. Limit concurrency to avoid provider rate spikes.
    with ThreadPoolExecutor(max_workers=3) as pool:
        for ident,result in pool.map(generate,cues):
            results[ident]=result
            manifest_path.write_text(json.dumps({"model":MODEL,"voice":VOICE,"music":False,"clips":results},indent=2)+"\n")
    print(f"Generated {len(results)} clips / {sum(x['seconds'] for x in results.values()):.1f}s of narration",flush=True)
    if args.verify or args.verify_id:
        verify_cues=[c for c in cues if not args.verify_id or c['id']==args.verify_id]
        concat=out/"verification-input.txt"
        concat.write_text("\n".join(f"file '{(out/(c['id']+'.mp3')).as_posix()}'" for c in verify_cues)+"\n")
        combined=out/"verification-input.wav"
        subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(concat),"-ar","16000","-ac","1",str(combined)],check=True)
        payload={"model":"openai/whisper-1","input_audio":{"data":base64.b64encode(combined.read_bytes()).decode(),"format":"wav"},"language":"en","response_format":"verbose_json","timestamp_granularities":["segment"],"prompt":"Liwa Farms, Salicornia, Artemia, salinity, brine, controller."}
        request=urllib.request.Request("https://openrouter.ai/api/v1/audio/transcriptions",data=json.dumps(payload).encode(),headers={"Authorization":"Bearer "+key,"Content-Type":"application/json"},method="POST")
        try:
            with urllib.request.urlopen(request,timeout=180) as response:transcript=json.load(response)
        except urllib.error.HTTPError as e:
            detail=e.read().decode(errors="replace").replace(key,"[REDACTED]")
            raise RuntimeError(f"Verification failed: HTTP {e.code}: {detail[:600]}") from None
        name=f"verification-{args.verify_id}.json" if args.verify_id else "verification.json"
        (out/name).write_text(json.dumps(transcript,indent=2)+"\n")
        print("TRANSCRIPT:",transcript.get("text",""),flush=True)

if __name__=="__main__":main()
