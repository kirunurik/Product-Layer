"""Проверка отдельных мизансцен через тот же рендерер, что используется для MP4."""

import base64
import json
import os
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

from render import serve

shots = json.loads(Path("shots.json").read_text())
dest = sys.argv[1]
ids = [int(a) for a in sys.argv[2].split(",")]
out = Image.new("RGB", (1440, len(ids) * 168), "#576467")
with sync_playwright() as pw, serve() as url:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium")
    )
    p = browser.new_page(viewport={"width": 1600, "height": 900})
    p.on("pageerror", lambda err: print(str(err)[:220]))
    p.goto(url)
    p.wait_for_function("window.ready")
    print(
        p.evaluate(
            "[document.fonts.check('600 32px Onest','Я'),Object.keys(imgs).length]"
        )
    )
    for row, i in enumerate(ids):
        shot = shots[i]
        for j, part in enumerate([0.08, 0.29, 0.49, 0.72, 0.95]):
            t = part * shot["len"]
            pic = p.evaluate(f"capture({i},{t})")
            im = Image.open(BytesIO(base64.b64decode(pic) if pic else p.screenshot()))
            out.paste(im.resize((287, 162)), (288 * j, 168 * row))
            im.save(f"build/review/s{i}-{j}.jpg", quality=90)
    browser.close()
out.save("build/review/" + dest + ".jpg", quality=93)
