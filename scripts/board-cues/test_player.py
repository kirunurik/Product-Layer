"""Playwright smoke test of the self-contained presentation without external requests."""

import json
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
file = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "build/slides.html"
chapters = json.loads((root / "slides.json").read_text())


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
    page.on("console", lambda msg: print(msg.text[:220]) if msg.type == "error" else None)
    assert page.evaluate(
        "v.duration===600 && pace==='slides' && v.paused && data.length===30 && v.muted && tabs.length===5"
    )
    for w, h in [
        (320, 670),
        (375, 740),
        (390, 840),
        (844, 390),
        (1024, 768),
        (1280, 720),
        (1440, 900),
    ]:
        page.set_viewport_size(dict(width=w, height=h))
        assert page.evaluate(
            "document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1"
        ), (w, h)
        if w in [320, 1440]:
            page.screenshot(path=str(root / f"build/player-{w}.jpg"))
    page.click("#main")
    page.wait_for_function("mode==='play' && v.currentTime>.15")
    page.keyboard.press("Space")
    assert page.evaluate("v.paused")
    page.select_option("#switch", "groups")
    page.evaluate("v.currentTime=29.58")
    page.click("#stage")
    page.wait_for_function("index===1 && mode==='play' && v.currentTime>30.05")
    page.locator("#progress button").nth(4).click()
    page.wait_for_function("index===4 && !pending && !v.paused && !v.seeking")
    page.evaluate("v.currentTime=115.65")
    page.wait_for_function("mode==='hold' && v.paused && !v.seeking && index===4")
    page.select_option("#switch", "auto")
    page.wait_for_function("index===5 && !v.paused && !pending")
    page.evaluate("v.currentTime=189.71")
    page.wait_for_function("index===9 && mode==='play' && v.currentTime>190.08")
    page.select_option("#switch", "slides")
    page.click("#speed")
    assert page.evaluate("v.playbackRate===.85")
    page.click("#sound")
    assert page.evaluate("!v.muted")
    page.click("#demo")
    page.wait_for_function("index===19 && !pending && v.currentTime>=381.3 && v.currentTime<384")
    page.keyboard.press("Space")
    page.keyboard.press("KeyN")
    page.wait_for_function("activeCue===0")
    page.wait_for_timeout(240)
    page.screenshot(path=str(root / "build/with-notes.jpg"))
    page.locator("#cueNext").click()
    page.wait_for_function("v.currentTime>404 && v.currentTime<406 && activeCue===0")
    page.click("#closeNotes")
    page.locator("#tabs button").first.click()
    page.click("#chaptersButton")
    page.wait_for_timeout(300)
    page.screenshot(path=str(root / "build/menu.jpg"))
    page.locator(".tiles button").nth(14).click()
    page.wait_for_function("index===14 && !pending && v.currentTime>294 && v.currentTime<296")
    page.keyboard.press("ArrowLeft")
    page.wait_for_function("index===13 && !pending && v.currentTime>=282.5 && v.currentTime<285")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("index===14 && !pending && v.currentTime>294 && v.currentTime<296")
    page.keyboard.press("KeyR")
    page.wait_for_function("index===14 && !pending && v.currentTime<296")
    page.click("#full")
    page.wait_for_function("isFS")
    page.keyboard.press("KeyF")
    page.wait_for_function("!isFS")
    page.evaluate("v.playbackRate=1")
    print("Controls, 3 modes, speaker text, menu, shortcuts, 7 viewport sizes OK", flush=True)
    page.keyboard.press("Home")
    for i, q in enumerate(chapters):
        page.wait_for_function(
            f"index==={i} && !pending && !v.paused && !v.seeking && Math.abs(v.currentTime-{q['start']})<2"
        )
        page.evaluate("v.currentTime=holdAt(index)-.17")
        page.wait_for_function("v.paused && holding() && !v.seeking")
        assert page.evaluate(
            f"index==={i} && v.currentTime<{q['end']} && Math.abs(v.currentTime-{q['hold']})<.09"
        )
        assert page.evaluate("document.querySelector('#cueTitle').textContent") == q["title"]
        page.click("#stage")
        print(i + 1, end=" ", flush=True)
    page.wait_for_function("index===0 && !pending && !v.paused")
    assert not errors, errors
    print("All slide holds, restart and offline playback OK")
    b.close()
    server.shutdown()
