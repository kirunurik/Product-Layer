"""Контроль одного кадра за другим и контактные листы для ручного просмотра."""

import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
shots = json.loads((root / "shots.json").read_text(encoding="utf-8"))
build = root / "build"
folder = build / "qc"
folder.mkdir(exist_ok=True)
count = 0
scenes = []
for shot in shots:
    length = round(shot["len"] * 30)
    scenes.append(
        [
            count + min(length - 1, round(x * length))
            for x in (0, 0.029, 0.17, 0.36, 0.5, 0.72, 0.88, 1)
        ]
    )
    count += length
frames = {k for row in scenes for k in row}
with subprocess.Popen(
    [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-threads",
        "2",
        "-filter_threads",
        "1",
        "-i",
        build / "Freedom-Premiere.mp4",
        "-map",
        "0:v:0",
        "-an",
        "-vf",
        "scale=192:108:flags=fast_bilinear",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-",
    ],
    stdout=subprocess.PIPE,
) as proc:
    previous = None
    kept = {}
    black = []
    still = []
    start = 0
    for i in range(count):
        buf = proc.stdout.read(192 * 108 * 3)
        assert len(buf) == 192 * 108 * 3, i
        if i in frames:
            kept[i] = Image.frombytes("RGB", (192, 108), buf)
        a = np.frombuffer(buf, dtype=np.uint8).astype(np.int16)
        if a.max() < 74 and a.mean() < 17:
            black.append(i)
        if previous is None or np.abs(a - previous).mean() > 0.055:
            if i - start >= 90:
                still.append([round(start / 30, 2), round(i / 30, 2)])
            start = i
        previous = a
    if count - start >= 90:
        still.append([round(start / 30, 2), round(count / 30, 2)])
    assert not proc.stdout.read(1)
assert proc.returncode == 0
for j in range(3):
    sheet = Image.new("RGB", (8 * 194, 6 * 110), "#46504f")
    for row, seq in enumerate(scenes[j * 6 : (j + 1) * 6]):
        for col, k in enumerate(seq):
            sheet.paste(kept[k], (194 * col, 110 * row))
    sheet.save(folder / f"proof-{j + 1}.jpg", quality=93)
result = {"frames": count, "dark": black, "holds_seconds": still}
print(result)
(folder / "inspection.json").write_text(json.dumps(result, indent=2))
assert not black, black[:12]
