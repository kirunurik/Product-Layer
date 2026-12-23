"""Покадровый разбор выбранных движений и стыков. Собирает контрольные полосы."""

import subprocess as sp
import sys
from pathlib import Path

import numpy as np
from PIL import Image

src = sys.argv[1]
label = sys.argv[2]
out = Path("build/review")
out.mkdir(parents=True, exist_ok=True)
windows = [
    (0, 6.7),
    (8.67, 2.36),
    (12.54, 1.76),
    (26.7, 1.69),
    (41.3, 1.83),
    (46.8, 1.8),
    (51.75, 1.82),
    (57, 1.84),
    (91.3, 1.5),
    (94.7, 4.98),
    (110.2, 1.33),
    (117, 2.73),
    (128, 1.62),
    (145, 3.62),
    (163, 2.1),
    (179.13, 2),
    (194.4, 3.6),
    (208.75, 3.46),
    (221.25, 2.2),
    (225.7, 2.4),
    (231, 4.35),
    (243.29, 1.7),
    (270.7, 1.45),
    (274, 3.65),
    (317.6, 1.5),
    (339, 1.95),
    (366.56, 6.2),
    (378.6, 2.4),
    (396, 1.66),
    (416.9, 5.67),
    (425.14, 6.65),
    (431, 8.38),
]
grab = []
for start, duration in windows:
    a = round(start * 20)
    grab.append(
        list(np.linspace(a, a + round(duration * 20) - 1, 8).round().astype(int))
    )
want = {int(k) for r in grab for k in r}
im = {}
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
        src,
        "-filter_threads",
        "1",
        "-vf",
        "scale=224:126:flags=bilinear",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-",
    ],
    stdout=sp.PIPE,
)
j = 0
while True:
    buf = proc.stdout.read(224 * 126 * 3)
    if not buf:
        break
    if j in want:
        im[j] = Image.frombytes("RGB", (224, 126), buf)
    j += 1
assert proc.wait() == 0
for k in range(4):
    sheet = Image.new("RGB", (8 * 156, 8 * 91), "#405457")
    for n, arr in enumerate(grab[k * 8 : k * 8 + 8]):
        for i, idx in enumerate(arr):
            sheet.paste(im[idx].resize((155, 87)), (i * 156, n * 91))
    sheet.save(out / f"{label}-moving-{k}.jpg", quality=90)
