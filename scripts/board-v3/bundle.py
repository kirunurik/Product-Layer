"""Assemble a self-contained local presentation. No network or server required."""

import json
import os
import subprocess
from base64 import b64encode
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image

root = Path(__file__).resolve().parent
os.chdir(root / "build")


def encoded(b):
    return b64encode(b).decode("ascii")


def font(w):
    f = TTFont(f"font{w}.ttf")
    f.flavor = "woff2"
    data = BytesIO()
    f.save(data)
    return encoded(data.getvalue())


def photo(path, wd):
    p = Image.open(path)
    p.thumbnail((wd, round(wd * 9 / 16)), Image.Resampling.LANCZOS)
    data = BytesIO()
    p.save(data, format="WEBP", quality=89)
    return "data:image/webp;base64," + encoded(data.getvalue())


chapters = json.loads((root / "chapters.json").read_text())
for i, r in enumerate(chapters):
    thumb = Path(f"cover-{i}.png")
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-loglevel",
            "error",
            "-threads",
            "2",
            "-y",
            "-ss",
            str(r["thumb"]),
            "-i",
            "board-full.mp4",
            "-vf",
            "scale=520:-2",
            "-frames:v",
            "1",
            str(thumb),
        ],
        check=True,
    )
    r["image"] = photo(thumb, 512)
subprocess.run(
    [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-ss",
        "5.35",
        "-i",
        "board-full.mp4",
        "-frames:v",
        "1",
        "cover.png",
    ],
    check=True,
)
s = (root / "show.html").read_text()
for code, value in [
    ("REGULAR", font(450)),
    ("BOLD", font(650)),
    ("COVER", photo("cover.png", 1800)),
    ("CHAPTERS", json.dumps(chapters, ensure_ascii=False)),
    ("PLAYER", (root / "player.js").read_text()),
    ("MEDIA", encoded(Path("board-web.mp4").read_bytes())),
]:
    assert s.count("@" + code + "@") == 1
    s = s.replace("@" + code + "@", value)
path = Path("board-show.html")
path.write_text(s)
print(path.resolve(), path.stat().st_size)
