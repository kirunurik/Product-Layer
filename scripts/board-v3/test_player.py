"""Playwright smoke test of the self-contained presentation without external requests."""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
file = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "build/board-show.html"
chapters = json.loads((root / "chapters.json").read_text())


class Local(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/":
            self.send_error(404)
            return
        body = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


with HTTPServer(("127.0.0.1", 0), Local) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    serverurl = f"http://127.0.0.1:{server.server_port}/"
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = b.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: (
            errors.append(r.url[:90]) if r.url.startswith("http") and r.url != serverurl else None
        ),
    )
    page.set_default_timeout(10500)
    page.goto(serverurl)
    page.wait_for_function("v.readyState>=2")
    assert page.evaluate("v.duration===600 && manual && v.paused && data.length===5 && v.muted")
    for w, h in [(320, 710), (390, 844), (854, 393), (1024, 768), (1280, 720), (1440, 900)]:
        page.set_viewport_size(dict(width=w, height=h))
        assert page.evaluate(
            "document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1"
        ), (w, h)
        if w in [390, 1440]:
            page.screenshot(path=str(root / f"build/player-{w}.jpg"))
    page.click("#main")
    page.wait_for_function("mode==='play' && v.currentTime>.15")
    page.keyboard.press("Space")
    assert page.evaluate("v.paused")
    page.click("#switch")
    page.evaluate("v.currentTime=115.72")
    page.click("#stage")
    page.wait_for_function("index===1 && mode==='play' && v.currentTime>116.12")
    page.click("#switch")
    page.click("#speed")
    assert page.evaluate("v.playbackRate===.85 && manual")
    page.click("#sound")
    assert page.evaluate("!v.muted")
    page.click("#demo")
    page.wait_for_function("index===4 && !pending && v.currentTime>=381.36 && v.currentTime<383")
    page.keyboard.press("Space")
    page.keyboard.press("KeyN")
    page.wait_for_function("activeCue===1")
    page.wait_for_timeout(490)
    page.screenshot(path=str(root / "build/with-text.jpg"))
    page.locator("#cueText button").nth(4).click()
    page.wait_for_function("v.currentTime>446 && v.currentTime<448 && activeCue===4")
    page.click("#closeNotes")
    page.click("#chaptersButton")
    page.screenshot(path=str(root / "build/chapters.jpg"))
    page.locator(".tiles button").nth(3).click()
    page.wait_for_function("index===3 && !pending && v.currentTime>240 && v.currentTime<243")
    page.keyboard.press("ArrowLeft")
    page.wait_for_function("index===2 && !pending && v.currentTime>=190 && v.currentTime<192")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("index===3 && !pending && v.currentTime>240 && v.currentTime<243")
    page.keyboard.press("KeyR")
    page.wait_for_function("index===3 && !pending && v.currentTime<243")
    page.click("#full")
    page.wait_for_function("isFS")
    page.keyboard.press("KeyF")
    page.wait_for_function("!isFS")
    page.locator("#progress button").nth(4).click()
    page.wait_for_function("v.currentTime>477 && v.currentTime<485 && index===4")
    page.evaluate("v.playbackRate=1")
    for i, q in enumerate(chapters):
        page.locator("#tabs button").nth(i).click()
        page.wait_for_function(
            f"index==={i} && !pending && !v.paused && !v.seeking && Math.abs(v.currentTime-{q['start']})<2"
        )
        page.evaluate("v.currentTime=holdAt(index)-.23")
        page.wait_for_function("v.paused && holding() && !v.seeking")
        assert page.evaluate(
            f"index==={i} && v.currentTime<{q['end']} && v.currentTime>{q['end'] - 0.3}"
        )
        page.click("#stage")
        page.wait_for_function(f"index==={(i + 1) % 5} && !pending && !v.paused")
    assert not errors, errors
    print(
        "OK: 5 chapters, controls, click stops, live speaker cues, seek, autoplay, loop, 6 sizes, no external requests"
    )
    b.close()
    server.shutdown()
