"""Generate Kore narration for the interactive film; credentials are never printed.
Usage: python3 scripts/generate-film-voice.py --env /path/to/.env
Requires ffmpeg and ffprobe. Existing scene audio is reused only with matching metadata.
"""
import argparse, hashlib, json, os, subprocess, tempfile, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument('--env')
args = p.parse_args()
values = {}
if args.env:
    for line in Path(args.env).read_text().splitlines():
        if '=' in line and not line.lstrip().startswith('#'):
            k,v=line.removeprefix('export ').split('=',1)
            values[k.strip()]=v.strip().strip('\"\'')
key=next((values.get(k) or os.environ.get(k) for k in ['OPEN_ROUTER_KEY','OPENROUTER_API_KEY'] if values.get(k) or os.environ.get(k)),None)
if not key: raise SystemExit('No OpenRouter credential available.')
scenes=json.loads((ROOT/'src/demo/film.json').read_text())
out=ROOT/'public/demo'
out.mkdir(exist_ok=True)
manifest={'voice':'Kore','provider':'OpenRouter','model':'google/gemini-2.5-flash-tts','clips':{}}
previous=json.loads((out/'voice.json').read_text()) if (out/'voice.json').exists() else {}
with tempfile.TemporaryDirectory() as directory:
    work=Path(directory)
    for scene in scenes:
        fingerprint=hashlib.sha256(json.dumps(scene,sort_keys=True).encode()).hexdigest()
        target=out/(scene['id']+'.mp3')
        if previous.get('voice')=='Kore' and previous.get('clips',{}).get(scene['id'],{}).get('sha256')==fingerprint and target.exists():
            manifest['clips'][scene['id']]=previous['clips'][scene['id']]
            continue
        clips=[]
        # Separate sentences give exact caption boundaries without guessed timestamps.
        for i,cue in enumerate(scene['cues']):
            payload={'model':manifest['model'],'voice':'Kore','response_format':'wav','input':cue['text'],'instructions':'Read this exact English sentence in a calm, warm, factual female presenter voice, around 140 words per minute. No introduction, additional words, music or sound effects. Pronounce Liwa LEE-wah, Salicornia sal-ih-KOR-nee-uh, Artemia ar-TEE-mee-uh.'}
            request=urllib.request.Request('https://openrouter.ai/api/v1/audio/speech',data=json.dumps(payload).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'},method='POST')
            with urllib.request.urlopen(request,timeout=180) as response: data=response.read()
            if not data.startswith(b'RIFF'): raise SystemExit('Unexpected audio response.')
            speech=work/f'{scene["id"]}-{i}.wav'
            speech.write_bytes(data)
            duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(speech)]))
            slot=cue['end']-cue['start']
            speed=duration/(slot-.08)
            if not .5 <= speed <= 2: raise SystemExit('Narration duration needs manual review: '+scene['id'])
            clip=work/f'{scene["id"]}-{i}-timed.wav'
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(speech),'-af',f'atempo={speed},apad','-t',str(slot),'-ar','48000','-ac','1',str(clip)],check=True)
            clips.append(clip)
        listing=work/'concat.txt'
        listing.write_text(''.join(f"file '{x}'\n" for x in clips))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(listing),'-af','adelay=500,apad','-t',str(scene['end']-scene['start']),'-c:a','libmp3lame','-b:a','128k',str(target)],check=True)
        manifest['clips'][scene['id']]={'sha256':fingerprint,'seconds':scene['end']-scene['start']}
        (out/'voice.json').write_text(json.dumps(manifest,indent=2)+'\n')
        print('Generated Kore:',scene['id'],flush=True)
