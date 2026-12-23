"""Сборка автономной сцены из локальных ресурсов."""

import base64
import json
import mimetypes
import os
import sys
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)


def assemble(tests=False, dest="build/story.html", lite=False):
    src = Path("media")

    def read(file):
        return Path(file).read_text(encoding="utf-8")

    shots = json.loads(read("shots.json"))
    if tests:
        for j in range(2):
            shots.append(
                {
                    "i": 24 + j,
                    "chapter": 1,
                    "key": "test" + str(j),
                    "len": 10,
                    "frames": 200,
                    "title": "AB",
                }
            )
    assets = {}
    files = list(src.rglob("*"))
    if not lite:
        files += list(Path("glass/frames").glob("*.webp"))
    for f in sorted(files):
        if f.suffix.lower() not in [".webp", ".png", ".jpg", ".jpeg", ".svg"]:
            continue
        if src in f.parents:
            name = f.relative_to(src).as_posix()
            if "/" not in name or name.startswith("i/"):
                name = name.rsplit(".", 1)[0]
        else:
            name = f.as_posix()
        assets[name] = (
            "data:"
            + mimetypes.guess_type(f.name)[0]
            + ";base64,"
            + base64.b64encode(f.read_bytes()).decode()
        )
    content = (
        """<!doctype html><html lang="ru"><meta charset="utf-8"><title>Freedom SuperApp · Сцена</title><style>"""
        + read("type.css")
        + """
    *{box-sizing:border-box}body{margin:0;background:#050c0b;font-family:Onest,sans-serif;overflow:hidden}#studio{position:absolute;inset:0;width:1600px;height:900px;overflow:hidden}
    </style><body><canvas id="movie" width="1600" height="900"></canvas><div hidden id="studio"></div>
    <script>const A="""
        + json.dumps(assets)
        + ",reel="
        + json.dumps(shots, ensure_ascii=False)
        + ",routes="
        + read("media/route/routes.json")
        + ";</script>\n"
    )
    for name in ["studio.js", "core.js", "film.js", "grocery.js", "draw.js"]:
        if Path(name).exists():
            content += "<script>\n" + read(name) + "</script>\n"
    out = Path(dest)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(content, encoding="utf-8")
    print(out, len(assets), "assets")


if __name__ == "__main__":
    assemble("--tests" in sys.argv, lite="--lite" in sys.argv)
