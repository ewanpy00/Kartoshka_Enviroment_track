"""Build the standalone Halocycle recording from the 40-second bench take.

Run python3 video-demo/render_hardware.py path/to/recording.mp4 after mixing
the film. Requires Pillow, OpenCV, NumPy, FFmpeg and Georgia.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from lcd import camera, TARGETS
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FILM = ROOT / 'src/film'
FONT = ROOT / 'video-demo/assets/fonts/Inter.ttf'
OUT = ROOT / 'assets/halocycle-hardware.mp4'
clock = json.loads((FILM / 'clock.json').read_text())['starts']
lines = json.loads((FILM / 'script.json').read_text())[4][1]
# Output cue times drive the camera, side panel and narration together.
beats = [
    (0, 'The intake', 'Three pumps', 'One probe'),
    (4.7, 'The test', 'Add salt', 'Measure salinity'),
    (11, 'The display', 'First route', 'Salicornia'),
    (18, 'The relay', 'Second route', 'Brine shrimp'),
    (26, 'The last tank', 'Third route', 'Salt recovery'),
    (34, 'Flow replay', 'Upper tube', 'Half speed'),
]
lines.append('Watch the air bubbles move through the clear tube toward the salt pan.')
mint, paper = '#91f1cd', '#fff9e9'


def draw_card(index, folder):
    _, title, lead, detail = beats[index]
    image = Image.new('RGB', (1440, 810), '#072b31')
    d = ImageDraw.Draw(image)
    for r in range(120, 1900, 34):
        d.ellipse((1280-r, 24-r, 1280+r, 24+r), outline='#103639', width=1)

    def label(x, y, text, size, fill=paper, display=False, anchor='lm'):
        font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia.ttf' if display else FONT, size)
        if not display:
            font.set_variation_by_axes([540])
        assert d.textbbox((x,y), text, font=font, anchor=anchor)[2] < (436 if x==42 else 1440), text
        d.text((x,y), text, font=font, fill=fill, anchor=anchor)

    d.pieslice((43,24,87,68),180,360,fill='#f8bc75')
    for y in (51,58,65):
        d.line([(43,y),(54,y-2),(76,y+2),(87,y)],fill=mint,width=3)
    label(100,44,'Halocycle',36,display=True)
    label(1400,44,'HARDWARE   /   SALINITY TEST',22,mint,anchor='rm')
    label(42,123,'STEP   %02d   /   06' % (index+1),22,mint)
    label(42,177,title,48,display=True)
    if not 2 <= index <= 4:
        d.line((42,231,388,231),fill='#517170',width=2)
    if 2 <= index <= 4:
        label(42, 385, 'Hardware demo targets only', 22, mint)
    else:
        label(42,307,lead,32)
        label(42,354,detail,35,mint)
    for k in range(6):
        x = 42+k*58
        d.rounded_rectangle((x,411,x+48,418),3,fill=mint if k<=index else '#436768')
    d.rounded_rectangle((434,112,1406,664),radius=8,fill='#527772')
    caption = ImageFont.truetype(str(FONT), 28)
    caption.set_variation_by_axes([490])
    rows = ['']
    for word in lines[index].split():
        candidate = (rows[-1]+' '+word).strip()
        if d.textlength(candidate, font=caption) > 367:
            rows.append(word)
        else:
            rows[-1] = candidate
    assert len(rows) <= 5
    for j, text in enumerate(rows):
        d.text((42, 459+38*j), text, font=caption, fill=paper)
    image.save(folder / f'{index}.png')


def render(source, folder):
    track = folder/'camera.mp4'
    camera(source, [beat[0] for beat in beats] + [40], track)
    inputs = ['-i', str(track), '-i', str(FILM/'narration.mp3')]
    filters = ['[0:v]fps=30,setsar=1[cam]', '[1:a]asplit=5'+''.join(f'[a{i}]' for i in range(5))]
    for i,(start,*_) in enumerate(beats):
        draw_card(i,folder)
        inputs += ['-i', str(folder/f'{i}.png')]
        end = beats[i+1][0] if i<5 else 40
        filters.append(f'[{i+2}:v]loop=loop=-1:size=1:start=0,fps=30,trim=end_frame={round((end-start)*30)},setpts=PTS-STARTPTS[v{i}]')
        if i<5:
            a = clock[4][i]
            b = clock[4][i+1] if i<4 else clock[5][0]
            filters.append(f'[a{i}]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,adelay={round(start*1000)}:all=1[s{i}]')
    # The LCD occupies the existing editorial column, never the water path.
    for i,(name,crop) in enumerate(TARGETS):
        k = inputs.count('-i')
        inputs.extend(['-i',str(ROOT/'video-demo/assets/targets'/f'{name}.png')])
        filters.append(f'[{k}:v]crop={crop},scale=346:156:flags=lanczos,setsar=1[lcd{i}]')
        filters.append(f'[v{i+2}][lcd{i}]overlay=42:214[side{i}]')
    filters += [
        '[v0][v1][side0][side1][side2][v5]concat=n=6:v=1:a=0[bg]',
        '[bg][cam]overlay=440:119:shortest=1,format=yuv420p[out]',
        ''.join(f'[s{i}]' for i in range(5))+'amix=inputs=5:normalize=0,apad=whole_dur=40[voice]'
    ]
    subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',';'.join(filters),
                    '-map','[out]','-map','[voice]','-c:v','libx264','-crf','20','-preset','fast',
                    '-g','60','-c:a','aac','-b:a','96k','-movflags','+faststart',
                    '-metadata','title=Halocycle | Salinity test',str(OUT)],check=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder:
        render(sys.argv[1],Path(folder))
