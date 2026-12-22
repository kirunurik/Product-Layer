"""Build an offline copy with new navigation and the original v3 video."""

import json
import re
from base64 import b64encode
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
REFERENCE = ROOT.parents[1] / "docs/video/superapp-sd-2026-v3.html"


def thumb(n):
    im = Image.open(BUILD / f"stills/{n:02d}.jpg")
    im.thumbnail((504, 284), Image.Resampling.LANCZOS)
    data = BytesIO()
    im.save(data, format="WEBP", quality=88)
    return "data:image/webp;base64," + b64encode(data.getvalue()).decode("ascii")


def main():
    data = json.loads((ROOT / "slides.json").read_text())
    for n, row in enumerate(data, 1):
        row["image"] = thumb(n)
    html = (ROOT / "show.html").read_text()
    base = REFERENCE.read_text()
    regular, bold = re.findall("data:font/woff2;base64,([^)]*)", base)
    cover = re.search('<img id="cover"[^>]*src="([^"]+)"', base)[1]
    payload = (
        base.split('<script id="source" type="application/octet-stream">', 1)[1]
        .split("</script>", 1)[0]
        .strip()
    )
    for k, val in [
        ("REGULAR", regular),
        ("BOLD", bold),
        ("COVER", cover),
        ("CHAPTERS", json.dumps(data, ensure_ascii=False)),
        ("PLAYER", (ROOT / "player.js").read_text()),
        ("MEDIA", payload),
    ]:
        assert html.count("@" + k + "@") == 1
        html = html.replace("@" + k + "@", val)
    out = BUILD / "slides.html"
    out.write_text(html)
    print(out, out.stat().st_size)


if __name__ == "__main__":
    main()
