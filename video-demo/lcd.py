"""Shared camera track and photographed LCD targets for both bench films."""
from pathlib import Path
import subprocess

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'video-demo/assets'
TARGETS = [
    ('salicornia', '640:288:52:138'),
    ('shrimp', '2780:1251:44:720'),
    ('salt', '2780:1251:108:650'),
]


def export_targets():
    folder = ROOT / 'public/targets'
    folder.mkdir(exist_ok=True)
    for name, crop in TARGETS:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ASSETS/'targets'/f'{name}.png'),
                        '-vf', f'crop={crop},scale=640:288:flags=lanczos', '-q:v', '1', '-frames:v', '1',
                        str(folder/f'{name}.jpg')], check=True)


# Source seconds and camera framing (time, centre x/y, width). Each range
# ends before the next transfer. Skip the pan to the old display at 10.5–15 s.
INTRO = [(0,480,270,960), (3.4,385,245,750), (6.2,360,243,654),
         (8.5,485,273,484), (10.4,503,275,454)]
SHRIMP = [(15.3,547,269,662), (16.8,532,287,628), (18.5,522,332,514),
          (21.3,520,333,474), (22.6,520,333,474)]
SALT = [(22.6,520,333,474), (24.5,507,289,672), (26.5,513,270,382),
        (27.8,550,279,390), (29.6,682,329,434), (31.5,688,337,426)]
REPLAY = [(26,515,260,310), (27.6,515,260,310), (29,575,276,344)]

# One source interval per narrated cue, then the standalone half-speed replay.
TAKES = [
    (0, 3.4, INTRO),
    (3.4, 6.2, INTRO),
    (6.2, 10.4, INTRO),
    (15.3, 22.6, SHRIMP),
    (22.6, 31.5, SALT),
    (26, 29, REPLAY),
]


def framing(keys, t):
    for a,b in zip(keys,keys[1:]):
        if t <= b[0]:
            u = max(0,(t-a[0])/(b[0]-a[0]))
            smooth = u*u*(3-2*u)
            return [x+(y-x)*smooth for x,y in zip(a[1:],b[1:])]
    return keys[-1][1:]


def camera(source, boundaries, output):
    """Fit each transfer to the same cue boundaries used by captions and audio."""
    cuts = [round(seconds * 30) for seconds in boundaries]
    assert len(cuts) in (6, 7) and cuts[0] == 0
    capture = cv2.VideoCapture(str(source))
    assert abs(capture.get(cv2.CAP_PROP_FPS) - 30) < .01
    encoder = subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24',
        '-s','960x540','-r','30','-i','-', '-an','-c:v','libx264','-crf','16','-g','30',
        '-pix_fmt','yuv420p','-movflags','+faststart',str(output)],stdin=subprocess.PIPE)
    try:
        for (start, stop, keys), first, last in zip(TAKES, cuts, cuts[1:]):
            source_start = round(start * 30)
            source_length = round(stop * 30) - source_start
            capture.set(cv2.CAP_PROP_POS_FRAMES, source_start)
            current = -1
            for j in range(last - first):
                offset = j * source_length / (last - first)
                while current < int(offset):
                    ok, frame = capture.read()
                    if not ok:
                        raise ValueError(f'Missing bench frame {source_start + current + 1}')
                    current += 1
                x,y,width = framing(keys, start + offset / 30)
                scale = 960/width
                transform = np.float32([[scale,0,480-x*scale],[0,scale,270-y*scale]])
                shot = cv2.warpAffine(frame,transform,(960,540),flags=cv2.INTER_CUBIC)
                encoder.stdin.write(shot.tobytes())
    finally:
        capture.release()
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Hardware video encode failed')
