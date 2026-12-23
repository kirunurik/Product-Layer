"""Run the click-through test on a supplied self-contained cinema HTML."""

import json
import os
import shutil
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

here = Path("build/review")
here.mkdir(exist_ok=True, parents=True)
source = Path(sys.argv[1]).resolve()
manifest = json.loads(Path("shots.json").read_text())
requested = []


class Local(BaseHTTPRequestHandler):
    def do_GET(self):
        requested.append(self.path)
        if self.path != "/film":
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html;charset=utf-8")
        self.send_header("Content-Length", str(source.stat().st_size))
        self.end_headers()
        with source.open("rb") as raw:
            shutil.copyfileobj(raw, self.wfile, 1024 * 1024)

    def log_message(self, *args):
        pass


errors = []
with ThreadingHTTPServer(("127.0.0.1", 0), Local) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/film"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"), headless=True
        )
        page = browser.new_page(viewport={"width": 1600, "height": 900})
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on(
            "request",
            lambda r: (
                errors.append(r.url[:100])
                if r.url.startswith(("http:", "https:")) and r.url != url
                else None
            ),
        )
        page.goto(url, timeout=60000)
        page.context.set_offline(True)

        def until(expr, sec=8):
            start = time.monotonic()
            while not page.evaluate(expr):
                if time.monotonic() - start > sec:
                    raise RuntimeError(
                        (
                            expr,
                            page.evaluate(
                                '({at,pending,paused:front.paused,end:front.ended,t:front.currentTime,issue:$("issue").textContent})'
                            ),
                            errors,
                        )
                    )
                page.wait_for_timeout(50)

        assert page.evaluate("count") == len(manifest)
        page.screenshot(path=str(here / "real-cover.png"))
        page.locator("#contents").click()
        page.screenshot(path=str(here / "real-menu.png"))
        page.keyboard.press("Escape")
        page.locator("#start").click()
        for i, q in enumerate(manifest):
            until(
                f"at==={i} && front.number==={i} && front.currentTime>.11 && !front.paused"
            )
            info = page.evaluate(
                "({duration:front.duration,videoWidth:front.videoWidth,videoHeight:front.videoHeight,full:!!document.fullscreenElement})"
            )
            assert (
                info["full"]
                and info["videoWidth"] == 1600
                and info["videoHeight"] == 900
                and abs(info["duration"] - q["len"]) < 0.025
            ), (i, info, q)
            page.evaluate("front.currentTime=front.duration-.16")
            until("front.ended&&front.paused")
            page.wait_for_timeout(100)
            assert page.evaluate(
                f'at==={i} && front.currentTime===front.duration && $("issue").hidden && !menu.open'
            )
            if i in (0, 5, 9, 12, 17, 19, 23):
                page.screenshot(path=str(here / f"real-{i:02d}.png"))
            if i == 12:
                assert page.evaluate("front.muted")
                page.keyboard.press("s")
                assert page.evaluate("!front.muted")
                page.keyboard.press("s")
            print(f"{i + 1:02d} · {info['duration']:.2f} s OK")
            if i != len(manifest) - 1:
                if i % 2 == 0:
                    page.mouse.click(720, 450)
                else:
                    page.keyboard.press("ArrowRight")
        page.keyboard.press("m")
        page.locator("#list button").nth(5).click()
        until("at===5 && !front.paused")
        page.keyboard.press("r")
        page.keyboard.press("Space")
        until("front.paused")
        page.keyboard.press("Space")
        until("!front.paused")
        page.keyboard.press("Home")
        until("at===0 && !front.paused")
        page.keyboard.press("f")
        until("!document.fullscreenElement")
        print("Errors", errors, "Local requests", requested)
        assert not errors and requested == ["/film"]
        browser.close()
    server.shutdown()
