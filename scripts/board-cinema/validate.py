"""Проверка рендера по секундам, длительности каждой сцены и непрерывности PTS."""

import json
import os
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from render import serve

shots = json.loads(Path("shots.json").read_text(encoding="utf-8"))
if "--sources" in sys.argv:
    with sync_playwright() as pw, serve() as url:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium")
        )
        page = browser.new_page(viewport={"width": 1600, "height": 900})
        js = []
        page.on("pageerror", lambda e: js.append(str(e)))
        page.goto(url)
        page.wait_for_function("window.ready")
        assert page.evaluate("document.fonts.check('600 34px Onest','Проверка')")
        print("Ресурсов", page.evaluate("Object.keys(imgs).length"))
        for s in shots:
            page.evaluate(
                """([i,n])=>{for(let j=0;j<n;j+=20)draw(i,j/20);draw(i,(n-1)/20)}""",
                [s["i"], s["frames"]],
            )
        assert not js, js
        print("Отрисовка всех 24 сцен, включая последние кадры. Ошибок нет.")
        browser.close()
else:
    file = Path(sys.argv[1])
    obj = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate,nb_frames,duration,display_aspect_ratio:frame=best_effort_timestamp_time,key_frame",
                "-of",
                "json",
                str(file),
            ]
        )
    )
    stream = obj["streams"][0]
    assert (
        len(obj["streams"]) == 1
        and stream["codec_name"] == "h264"
        and stream["pix_fmt"] == "yuv420p"
    )
    assert (
        stream["r_frame_rate"] == "20/1"
        and stream["width"] == 1600
        and stream["height"] == 900
    )
    pts = obj["frames"]
    for j, f in enumerate(pts):
        assert abs(j * 0.05 - float(f["best_effort_timestamp_time"])) < 1e-5, (j, f)
    n = 0
    for s in shots:
        assert abs(n / 20 - s["in"]) < 0.00001
        assert pts[n]["key_frame"] == 1
        n += s["frames"]
        assert abs(n / 20 - s["out"]) < 0.00001
    assert len(pts) == n == 8789
    print(stream)
    print(n, "кадров / 24 начала с ключевого кадра / 0 пропусков")
    Path("build/review/probe.json").write_text(
        json.dumps(stream, ensure_ascii=False, indent=2)
    )
