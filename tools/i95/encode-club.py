"""Encode the club-live --sound capture using its real compositor timestamps."""
from array import array
import bisect
import json
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1])
capture = json.loads((root / 'capture.json').read_text())
timestamps = [t - capture['t0'] for t in capture['times']]
sound = root / 'audio.webm'
duration = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', str(sound)]))
if abs(duration - capture['last']) > 1:
    raise ValueError('Check capture clock against audio duration')
# A silent Opus stream still has valid timestamps. Fail on missing mix sections.
samples = array('h', subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(sound),
    '-ac', '1', '-ar', '8000', '-f', 's16le', '-']))
marks = {tag: float(t) for t, tag, _ in capture['log']}
labels = ['Facade'] if capture.get('road') else ['Drinks', 'House regular', 'Live', 'Curtain call']
for label in labels:
    start = int(marks[label] * 8000)
    segment = samples[start:start + 16000]
    if not segment or sum(x*x for x in segment) / len(segment) < 100**2:
        raise ValueError(f'Check {label} level')
fps = 60
print(len(timestamps), 'frames over', duration, 's', timestamps[0], timestamps[-1])
cmd = ['ffmpeg', '-v', 'error', '-y', '-threads', '2', '-f', 'image2pipe',
       '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-', '-i', str(sound),
       '-c:v', 'libx264', '-threads', '4', '-pix_fmt', 'yuv420p', '-crf', '21',
       '-af', 'asetpts=N/SR/TB', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', sys.argv[2]]
with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
    for step in range(round(duration * fps)):
        idx = max(0, bisect.bisect_right(timestamps, step / fps) - 1)
        proc.stdin.write((root / f'{idx}.jpg').read_bytes())
    proc.stdin.close()
    if proc.wait():
        raise RuntimeError('Encoder failed')
