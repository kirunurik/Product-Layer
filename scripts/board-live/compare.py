"""Сопоставляет четыре сцены из двух готовых MP4. Нужны FFmpeg, Playwright и Chromium."""

import argparse
import base64
import json
import os
import shutil
import subprocess
from fractions import Fraction
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
PREVIOUS = ROOT / "../../docs/video/cinema/Freedom-SuperApp.mp4"
# Общая тема, секунда прежнего фильма, индекс новой сцены, секунда в этой сцене.
PAIRS = [
    ("Аудитория Freedom SuperApp", 4.4, 0, 2.5),
    ("Как устроен Product Layer", 103.5, 4, 9.4),
    ("Партнёр дополняет договор", 118.6, 6, 11.1),
    ("Готовая витрина сервиса", 370.0, 13, 24.8),
]


def url(image, kind="png"):
    return f"data:image/{kind};base64," + base64.b64encode(image).decode("ascii")


def image(path, sec):
    # Точный поиск кадра от ближайшего ключевого. Сохраняем кадр целиком.
    frame = subprocess.check_output(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-threads",
            "2",
            "-filter_threads",
            "1",
            "-ss",
            f"{sec:.6f}",
            "-i",
            path,
            "-map",
            "0:v:0",
            "-frames:v",
            "1",
            "-vf",
            "scale=880:495:flags=lanczos",
            "-threads",
            "1",
            "-c:v",
            "png",
            "-f",
            "image2pipe",
            "pipe:1",
        ]
    )
    if not frame.startswith(b"\x89PNG"):
        raise ValueError(f"Кадр на отметке {sec:.1f} с в {path.name} отсутствует")
    return f'<img class="frame" src="{url(frame)}">'


def specs(path):
    stream = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=width,height,avg_frame_rate",
                "-of",
                "json",
                path,
            ]
        )
    )["streams"][0]
    w, h = stream["width"], stream["height"]
    if w * 9 != h * 16:
        raise ValueError(f"Ожидается видео 16∶9, получено {w} × {h}")
    fps = float(Fraction(stream["avg_frame_rate"]))
    return f"{w} × {h} &nbsp; / &nbsp; {fps:g} кадров/с"


def timecode(seconds):
    minutes, tenths = divmod(round(seconds * 10), 600)
    return f"{minutes:02d}:{tenths // 10:02d},{tenths % 10}"


CSS = """
*{box-sizing:border-box}
body{background:#101817;color:#f9fbf8;margin:0;padding:46px 52px 54px;
     font:500 26px/1.2 Onest,Arial,sans-serif;letter-spacing:-.02em}
header,.cols,.cols>div,.title{display:flex;align-items:center;justify-content:space-between}
header{padding-bottom:38px;color:#c2d1c8}
header img{width:350px}
.cols{display:grid;grid-template-columns:880px 880px;gap:24px}
.cols>div{font-size:43px;font-weight:650;letter-spacing:-.04em}
.cols>div:last-child{color:#88f1ac}
small,time{color:#b5c5bd;letter-spacing:0;font-size:23px;font-weight:460}
section{border-top:1px solid #38504b;margin-top:32px}
.title{height:78px}
strong{font-size:30px;letter-spacing:-.03em;font-weight:560}
b{color:#88f1ac;font-size:23px;margin-right:17px;font-weight:550}
time{font-variant-numeric:tabular-nums;letter-spacing:.02em}
.frame{width:880px;height:495px;display:block;outline:1px solid #ffffff26;outline-offset:-1px}
"""


def page_content(old, new, plan):
    css = (ROOT / "type.css").read_text(encoding="utf-8") + CSS
    brand = url((ROOT / "art/brand.png").read_bytes())
    doc = f"""<!doctype html><meta charset="utf-8"><style>{css}</style>
    <header><img src="{brand}"><span>Совет директоров &nbsp; / &nbsp; 2026</span></header>
    <div class="cols">
        <div>Прежний монтаж <small>{specs(old)}</small></div>
        <div>Новый монтаж <small>{specs(new)}</small></div>
    </div>"""
    for j, (caption, old_sec, scene, delta) in enumerate(PAIRS, start=1):
        if plan[scene]["i"] != scene or delta >= plan[scene]["len"]:
            raise ValueError(f"Проверьте время примера в сцене {scene}")
        new_sec = sum(s["len"] for s in plan[:scene]) + delta
        doc += f"""<section>
        <div class="title">
          <time>{timecode(old_sec)}</time>
          <strong><b>{j:02d}</b>{caption}</strong>
          <time>{timecode(new_sec)}</time>
        </div>
        <div class="cols">{image(old, old_sec)}{image(new, new_sec)}</div>
        </section>"""
    return doc


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--old",
        type=Path,
        default=PREVIOUS,
        help="Предыдущий фильм Freedom-SuperApp.mp4",
    )
    parser.add_argument("--movie", type=Path, default=BUILD / "Freedom-Premiere.mp4")
    parser.add_argument("--shots", type=Path, default=ROOT / "shots.json")
    parser.add_argument("--output", type=Path, default=BUILD / "comparison.jpg")
    args = parser.parse_args()
    if not args.old.is_file():
        parser.error("Укажите путь к предыдущему фильму через --old")
    if args.output.suffix.lower() not in (".jpg", ".jpeg"):
        parser.error("Для сравнения нужен файл .jpg")
    plan = json.loads(args.shots.read_text(encoding="utf-8"))
    content = page_content(args.old, args.movie, plan)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM")
            or shutil.which("chromium")
            or shutil.which("google-chrome"),
            args=["--disable-dev-shm-usage", "--no-sandbox", "--disable-gpu"],
        )
        page = browser.new_page(viewport={"width": 1888, "height": 1200})
        page.set_content(content)
        page.evaluate(
            "async () => {await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))}"
        )
        page.screenshot(path=args.output, full_page=True, type="jpeg", quality=96)
        browser.close()
    print(f"Сравнение сохранено в {args.output}")


if __name__ == "__main__":
    main()
