"""Проверяет автономный файл в Chromium без сети и сохраняет контрольные кадры."""

import argparse
import base64
import hashlib
import json
import mmap
import os
import shutil
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

from player import BUILD, GROCERY_SHA256, ROOT

FRONT = "video.current"


def verify_file(path):
    """Хешируем данные встроенного Arbuz отдельно от исходного каталога сборки."""
    with (
        path.open("rb") as src,
        mmap.mmap(src.fileno(), 0, access=mmap.ACCESS_READ) as data,
    ):
        marker = b'id="file11">'
        a = data.find(marker)
        assert a >= 0
        a += len(marker)
        b = data.find(b"</script>", a)
        assert b > a
        assert (
            hashlib.sha256(base64.b64decode(data[a:b], validate=True)).hexdigest()
            == GROCERY_SHA256
        )


def check(path, manifest, qa):
    verify_file(path)
    qa.mkdir(parents=True, exist_ok=True)
    shots = json.loads(manifest.read_text(encoding="utf-8"))
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM")
            or shutil.which("chromium")
            or shutil.which("google-chrome"),
            headless=True,
        )
        context = browser.new_context(viewport={"width": 1920, "height": 1080})
        page = context.new_page()
        page.set_default_timeout(15000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on(
            "console", lambda m: errors.append(m.text) if m.type == "error" else None
        )

        def shot(name):
            page.screenshot(path=qa / f"{name}.jpg", type="jpeg", quality=85)

        def current(expr):
            return page.locator(FRONT).evaluate("v => " + expr)

        def wait_for(i, status=""):
            page.wait_for_function(
                """i=>{const v=document.querySelector('video.current');
                return v&&Number(v.dataset.index)===i&&v.readyState>=2 """
                + status
                + "}",
                arg=i,
            )

        key = page.keyboard.press

        # В рабочей среде отключён file://. Отдаём один HTML через loopback,
        # убираем сервер и отключаем сеть перед показом.
        class Document(BaseHTTPRequestHandler):
            def do_GET(self):
                if self.path != "/":
                    self.send_response(204)
                    self.end_headers()
                    return
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(path.stat().st_size))
                self.end_headers()
                with path.open("rb") as src:
                    shutil.copyfileobj(src, self.wfile)

        with HTTPServer(("127.0.0.1", 0), Document) as srv:
            worker = Thread(target=srv.serve_forever, daemon=True)
            worker.start()
            try:
                page.goto(
                    f"http://127.0.0.1:{srv.server_port}/",
                    wait_until="load",
                    timeout=90000,
                )
                context.set_offline(True)
            finally:
                srv.shutdown()
                worker.join()
        wait_for(0, "&&v.paused")
        assert page.locator('script[type="application/octet-stream"]').count() == len(
            shots
        )
        assert not current("v.muted")
        page.evaluate("document.fonts.ready")
        shot("cover")
        page.mouse.click(796, 385)
        wait_for(0, "&&!v.paused")
        page.wait_for_function("!!document.fullscreenElement")
        key("Space")
        wait_for(0, "&&v.paused")
        key("Space")
        wait_for(0, "&&!v.paused")
        key("KeyS")
        assert current("v.muted")
        key("KeyS")
        assert not current("v.muted")
        key("KeyF")
        page.wait_for_function("!document.fullscreenElement")
        key("KeyF")
        page.wait_for_function("!!document.fullscreenElement")
        key("KeyM")
        wait_for(0, "&&v.paused")
        assert page.locator(".chapter").count() == 8
        page.locator(".chapter").nth(3).click()
        assert page.locator(".item").count() == 4
        page.wait_for_timeout(360)
        shot("menu")
        page.locator('.item[data-index="11"]').click()
        wait_for(11, "&&!v.muted&&!v.paused&&v.currentTime>.12")
        page.mouse.move(821, 449)
        page.wait_for_timeout(300)
        shot("arbuz")
        key("ArrowLeft")
        wait_for(10, "&&!v.paused")
        key("KeyR")
        wait_for(10, "&&!v.paused&&v.currentTime<1.5")
        key("Home")
        for s in shots:
            i = s["i"]
            wait_for(i, "&&!v.paused&&v.currentTime>.02")
            width, height, length, muted = current(
                "[v.videoWidth,v.videoHeight,v.duration,v.muted]"
            )
            assert (width, height) == (1920, 1080), (i, width, height)
            assert not muted
            assert abs(s["len"] - length) < 0.12, (i, s["len"], length)
            current("v.currentTime=v.duration-.15")
            wait_for(i, "&&v.paused&&v.ended")
            page.wait_for_timeout(165)
            assert current("v.currentTime===v.duration&&v.ended&&v.paused")
            assert not page.locator("#dock").is_visible()
            if i in (6, 7, 17):
                shot(f"end-{i:02}")
            print(f"{i:02}  {width}×{height}  {length:.3f} с  {s['title']}", flush=True)
            if i + 1 < len(shots):
                if i % 2:
                    page.mouse.click(795, 395)
                else:
                    key("ArrowRight")
        page.mouse.click(795, 395)
        assert page.locator("#menu").is_visible()
        key("KeyM")
        assert not page.locator("#menu").is_visible()
        page.set_viewport_size({"width": 1366, "height": 768})
        page.mouse.move(490, 710)
        page.wait_for_timeout(290)
        shot("toolbar")
        key("KeyM")
        page.wait_for_timeout(270)
        shot("menu-laptop")
        assert page.evaluate(
            "document.querySelector('#menu').scrollHeight<=innerHeight+1"
        )
        page.set_viewport_size({"width": 390, "height": 844})
        shot("menu-mobile")
        assert page.evaluate(
            "document.querySelector('#menu').scrollWidth<=innerWidth+1"
        )
        browser.close()
    assert not errors, errors
    print(
        "18 эпизодов проверены без сети. Встроенный ролик Arbuz совпадает с оригиналом."
    )


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "path", type=Path, nargs="?", default=BUILD / "Freedom-Premiere.html"
    )
    cli.add_argument("--manifest", type=Path, default=ROOT / "shots.json")
    cli.add_argument("--qa", type=Path)
    args = cli.parse_args()
    check(args.path, args.manifest, args.qa or args.path.parent / "qa-player")
