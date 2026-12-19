"""Assemble the cue recordings into one seekable track and a sample-based clock."""
import json, subprocess
from pathlib import Path
root = Path(__file__).resolve().parents[1]
film = root / 'src/film'
track = bytearray()
starts = []
for i, (_, lines) in enumerate(json.loads((film/'script.json').read_text())):
    starts.append([])
    for j, line in enumerate(lines):
        clip = root/f'video-demo/assets/film/{i}-{j}.wav'
        pcm = subprocess.check_output(['ffmpeg','-v','error','-i',str(clip),'-af',
            'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.14,areverse,loudnorm=I=-17:TP=-2:LRA=8',
            '-ar','24000','-ac','1','-f','s16le','-'])
        assert len(pcm)>48000, clip
        starts[-1].append(round(len(track)/48000,4))
        track += bytes(4800)+pcm+bytes(14400)
track += bytes(48000)
subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar','24000','-ac','1','-i','-','-b:a','96k',str(film/'narration.mp3')],input=track,check=True)
clock=dict(starts=starts,total=len(track)/48000)
print(clock)
(film/'clock.json').write_text(json.dumps(clock,indent=2)+'\n')
