"""Frame-by-frame QC and edit review sheets. Input stays local."""

import json
import subprocess as sp
import sys
from pathlib import Path

import numpy as np
from PIL import Image

shots = json.loads(Path("shots.json").read_text())
video = sys.argv[1]
name = sys.argv[2]
d = Path("build/review")
d.mkdir(parents=True, exist_ok=True)
cuts = [round(row["in"] * 20) for row in shots] + [8789]
views = []
for n, s in enumerate(shots):
    a, b = cuts[n : n + 2]
    views.append(
        [
            a + 1,
            a + 7,
            a + int((b - a) * 0.22),
            a + int((b - a) * 0.47),
            a + int((b - a) * 0.79),
            b - 9,
            b - 1,
        ]
    )
want = {i for v in views for i in v}
proc = sp.Popen(
    [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-threads",
        "3",
        "-i",
        video,
        "-filter_threads",
        "1",
        "-vf",
        "scale=240:135:flags=fast_bilinear",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-",
    ],
    stdout=sp.PIPE,
)
previous = None
i = 0
kept = {}
dark = []
much = []
freeze = []
static = 0
while True:
    buf = proc.stdout.read(240 * 135 * 3)
    if not buf:
        break
    v = np.frombuffer(buf, dtype=np.uint8).astype("int16")
    if v.mean() < 6 and v.max() < 110:
        dark.append(i)
    if previous is not None:
        diff = np.mean(np.abs(v - previous))
        if diff > 67:
            much.append([i, round(float(diff), 1)])
        if diff < 0.05:
            static += 1
        else:
            if static > 35:
                freeze.append([i - static, i])
            static = 0
    previous = v
    if i in want:
        kept[i] = Image.frombytes("RGB", (240, 135), buf)
    i += 1
assert proc.wait() == 0
r = {"frames": i, "black": dark, "jumps": much, "holds": freeze}
(d / (name + ".json")).write_text(json.dumps(r))
print(str(r)[:550])
assert i == 8789
for part in range(3):
    out = Image.new("RGB", (7 * 170, 8 * 99), "#233b32")
    for j in range(8):
        for k, frame in enumerate(views[part * 8 + j]):
            out.paste(kept[frame].resize((168, 95)), (170 * k, j * 99))
    out.save(d / f"{name}-{part}.jpg", quality=90)
