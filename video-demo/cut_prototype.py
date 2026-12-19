"""Render the cue-aligned bench footage and side-panel photos for the demo."""
import json
import sys
from lcd import ROOT, camera, export_targets

film = ROOT / 'src/film'
starts = json.loads((film / 'clock.json').read_text())['starts']
export_targets()
boundaries = [t - starts[4][0] for t in starts[4] + [starts[5][0]]]
camera(sys.argv[1], boundaries, film/'prototype.mp4')
