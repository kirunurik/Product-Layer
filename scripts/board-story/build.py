"""Rebuild the offline widescreen show from approved local materials."""

import base64
import json
import mimetypes
import os
import re
import subprocess
import sys
from pathlib import Path

os.chdir(Path(__file__).parent)
build = Path("build")
build.mkdir(exist_ok=True)
docs = Path("../../docs")
src = docs / "sources/superapp/2026-12-23"
art = Path("../board-static/art")


def raw(p):
    return base64.b64encode(p.read_bytes()).decode()


def uri(p):
    return "data:" + mimetypes.guess_type(p.name)[0] + ";base64," + raw(p)


def js(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


# This short segment uses the existing, approved bank product animation.
bank = build / "products.mp4"
if not bank.exists():
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-loglevel",
            "error",
            "-ss",
            "31.65",
            "-i",
            str(docs / "video/superapp-sd-2026-v3.mp4"),
            "-t",
            "26.9",
            "-an",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "veryfast",
            "-threads",
            "3",
            "-crf",
            "22",
            "-movflags",
            "+faststart",
            "-y",
            str(bank),
        ],
        check=True,
    )
fonts = "\n".join(
    re.findall(r"@font-face[^{]*\{.*?\}", (docs / "shareholder-report.html").read_text(), re.S)[:2]
)
imgs = {n: uri(art / (n + ".png")) for n in ("hero", "home", "health", "arbuz", "layer", "ai")}
imgs["brand"] = uri(art / "brand.png")
for file in (docs / "report-parts/lifestyle-images").glob("*.webp"):
    imgs["i/" + file.stem] = uri(file)
for folder in ("groceries", "route", "studio"):
    for p in Path(folder).glob("*"):
        if p.suffix.lower() in (".webp", ".jpg", ".jpeg", ".png", ".svg"):
            imgs[str(p)] = uri(p)
routefile = Path("route/routes.json")
routes = json.loads(routefile.read_text()) if routefile.exists() else {"guided": [], "self": []}
studio = Path("studio/scene.js")


def read(f):
    return Path(f).read_text()


grocery = Path(sys.argv[1]) if len(sys.argv) > 1 else next(src.glob("*.mp4"))
info = dict(
    fonts=fonts,
    assets=js(imgs),
    routes=js(routes),
    prototype=raw(src / "product-layer-cabinet.html"),
    bank=uri(bank),
    arbuz=uri(grocery) if grocery else "",
    film=read("film.js"),
    studio=studio.read_text() if studio.exists() else "",
    player=read("player.js"),
)
text = re.sub(r"@@(\w+)@@", lambda m: info[m[1]], read("shell.html"))
out = build / "story.html"
out.write_text(text)
print(out, out.stat().st_size, len(imgs))
