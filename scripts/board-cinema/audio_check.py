"""Измеряет уровни опциональной звуковой дорожки по отдельным эпизодам показа."""

import json
import subprocess
from pathlib import Path

import numpy as np

inputs = json.loads(Path("shots.json").read_text(encoding="utf-8"))


def db(v):
    return round(float(20 * np.log10(max(float(v), 1e-9))), 2)


def level(path):
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-i",
            str(path),
            "-map",
            "0:a",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-f",
            "f32le",
            "-",
        ]
    )
    a = np.frombuffer(raw, dtype="<f4").reshape((-1, 2))
    return [
        round(len(a) / 48000, 5),
        db(np.abs(a).max()),
        db(np.sqrt((a * a).mean())),
        db(abs(a[:48]).max()),
        db(abs(a[-48:]).max()),
    ]


print("Файл / с / пик / RMS / первые и последние 1 мс, дБFS")
print("Grocery", level("media/grocery.m4a"))
for row in inputs[12:18]:
    values = level(Path("build/sound") / f"{row['i']:02d}.mp4")
    print(row["i"] + 1, *values)
    assert (
        abs(values[0] - row["len"]) < 0.025 and values[1] < 0 and max(values[-2:]) < -30
    )
