import base64
import io

from PIL import Image
from playwright.sync_api import sync_playwright

from export import BUILD, serve

with serve() as url, sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/chromium")
    pg = b.new_page(viewport={"width": 1600, "height": 900})
    pg.on("pageerror", lambda er: print("err", er))
    pg.goto(url)
    pg.wait_for_function("window.ready", timeout=25000)
    for num, items in enumerate(
        [
            [(0, 0), (0, 11.9), (0, 18), (1, 6), (1, 15), (3, 5), (3, 12), (4, 6), (4, 14)],
            [(5, 4), (5, 13), (6, 6), (7, 2), (7, 10), (8, 11), (9, 7), (9, 16), (10, 14.4)],
            [(11, 3), (11, 14), (18, 3.9), (18, 13), (20, 14), (21, 4), (21, 14), (22, 16), (23, 13)],
        ]
    ):
        board = Image.new("RGB", (1440, 837), "#384143")
        for n, (i, t) in enumerate(items):
            jpg = pg.evaluate(f"capture({i},{t})")
            data = base64.b64decode(jpg)
            (BUILD / f"proof{i}-{t}.jpg").write_bytes(data)
            im = Image.open(io.BytesIO(data))
            im.thumbnail((477, 270), Image.Resampling.LANCZOS)
            board.paste(im, (480 * (n % 3), 279 * (n // 3)))
        board.save(BUILD / f"proof{num}.jpg", quality=93)
    b.close()
