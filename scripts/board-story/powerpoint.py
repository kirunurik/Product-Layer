"""Standalone PowerPoint companion with a click between each pair of films."""

import json
import os
import subprocess
import sys
import time
from pathlib import Path

import notes

root = Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0, str(root.parent / "board-cues"))
import deck

src = Path("build/exports")
out = Path("build/show")
clips = out / "build/clips"
posters = out / "build/stills"
for p in (clips, posters):
    p.mkdir(parents=True, exist_ok=True)
data = json.loads((src / "reel.json").read_text())
stills = [
    2.2,
    6.6,
    5.1,
    5.7,
    13.5,
    13,
    4.05,
    8.1,
    11,
    7,
    14.6,
    13.0,
    4.5,
    14.6,
    23.0,
    8.0,
    26.75,
    5.35,
    13.0,
    13.4,
    13.0,
    13.0,
    16.8,
    10.6,
]
speech = []
for _, name, _, items, ending in notes.CHAPTERS:
    for i, title, hint, speech_text in items:
        speech.append((name, speech_text))
        if i == 13:
            for _, line in notes.GROCERY:
                speech.append((name, line))
    speech[-1] = (name, speech[-1][1] + "\n\n" + ending)
assert len(speech) == len(stills) == len(data["scenes"])
rows = []
for idx, row in enumerate(data["scenes"]):
    f = src / f"{idx:02}.mp4"
    while not f.exists():
        if "--wait" not in sys.argv:
            raise FileNotFoundError(f)
        time.sleep(0.75)
    target = clips / f"{idx + 1:02}.mp4"
    poster = posters / f"{idx + 1:02}.jpg"
    if idx == 17:
        # Hold on the figures rather than the tail fade-to-black.
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-i",
                str(f),
                "-t",
                "5.55",
                "-an",
                "-c:v",
                "copy",
                str(target),
            ],
            check=True,
        )
    else:
        target.unlink(missing_ok=True)
        target.symlink_to(f.absolute())
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostdin",
            "-threads",
            "2",
            "-loglevel",
            "error",
            "-y",
            "-ss",
            str(stills[idx]),
            "-i",
            str(target),
            "-frames:v",
            "1",
            "-q:v",
            "2",
            str(poster),
        ],
        check=True,
    )
    nav, speech_text = speech[idx]
    rows.append(dict(title=row["title"], group=row["chapter"], nav=nav, cues=[[0, speech_text]]))
(out / "slides.json").write_text(json.dumps(rows, ensure_ascii=False))
deck.main(out)
(out / "build/film.pptx").replace(root / "build/story.pptx")
