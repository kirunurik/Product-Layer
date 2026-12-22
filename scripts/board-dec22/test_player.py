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
    page.set_default_timeout(13000)
    page.goto(serverurl)
    page.wait_for_function("v.readyState>=2")
    assert page.evaluate("v.paused && v.duration===660 && manual && v.muted && data.length===41")
    for w, h in [
        (320, 720),
        (375, 790),
        (390, 844),
        (844, 390),
        (1024, 768),
        (1280, 720),
        (1440, 900),
    ]:
        page.set_viewport_size({"width": w, "height": h})
        assert page.evaluate(
            "document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight+1"
        ), (w, h)
    page.click("#main")
    page.wait_for_function("mode==='play' && v.currentTime>.15")
    page.keyboard.press("Space")
    assert page.evaluate("v.paused")
    page.click("#switch")
    page.evaluate("v.currentTime=10.61")
    page.click("#stage")
    page.wait_for_function("index===1 && mode==='play' && v.currentTime>11.13")
    page.click("#switch")
    page.click("#speed")
    assert page.evaluate("manual && v.playbackRate===.85")
    page.keyboard.press("KeyM")
    assert page.evaluate("!v.muted")
    page.click("#notesToggle")
    assert page.locator("#cueText").inner_text() == chapters[1]["text"]
    page.click("#extras summary")
    assert page.locator("#moreText").inner_text() == chapters[1]["more"]
    page.click("#closeNotes")
    page.locator("#tabs button").last.click()
    page.wait_for_function("index===29 && !pending && v.currentTime>=435")
    page.wait_for_function(
        "v.currentTime>436 && document.querySelector('#tabs button:last-child').getAttribute('aria-current')==='true'"
    )
    page.screenshot(path=str(root / "build/demo-open.png"))
    page.click("#chaptersButton")
    page.locator(".tiles button").nth(11).click()
    page.wait_for_function("index===11 && !pending && !v.paused && v.currentTime>164.1")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("index===12 && !pending && v.currentTime>180.1")
    page.keyboard.press("ArrowLeft")
    page.wait_for_function("index===11 && !pending && v.currentTime>164.1")
    page.keyboard.press("KeyR")
    page.wait_for_function("index===11 && !pending && v.currentTime<166")
    page.click("#full")
    page.wait_for_function("isFS")
    page.keyboard.press("KeyF")
    page.wait_for_function("!isFS")
    page.evaluate("v.playbackRate=1")
    print("Controls OK", flush=True)
    for i, item in enumerate(chapters):
        page.locator("#progress button").nth(i).click()
        page.wait_for_function(
            f"index==={i} && !pending && !v.paused && !v.seeking && Math.abs(v.currentTime-{item['start']})<2"
        )
        page.evaluate("v.currentTime=holdAt(index)-.18")
        page.wait_for_function("v.paused && holding() && !v.seeking")
        page.wait_for_timeout(65)
        assert page.evaluate(
            f"index==={i} && v.paused && v.currentTime<{item['end']} && v.currentTime>{item['end'] - 1.1}"
        ), (i, page.evaluate("[index,v.currentTime,v.paused,mode]"))
        assert page.evaluate('document.getElementById("cueTitle").textContent') == item["title"]
        if i in [0, 11, 19, 22]:
            page.click("#stage")
            page.wait_for_function(f"index==={i + 1} && !v.paused && !pending")
        print(i + 1, end=" ", flush=True)
    page.click("#main")
    page.wait_for_function("index===0 && !v.paused && v.currentTime<1")
    assert not errors, errors
    print("All chapter stops and restart OK")
    b.close()
    server.shutdown()
