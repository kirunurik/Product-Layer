"""Пять синхронных пар кадров из двух локальных версий фильма.

    python compare.py original.mp4 final.mp4 comparison.pdf

Нужны FFmpeg, Playwright и Chromium, как в render.py. Шрифт, знак и кадры
встраиваются в память. Для смены моментов и подписей редактируйте PAIRS.
"""

import argparse
import base64
import os
import shutil
import subprocess
from html import escape
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent

# Таймкод ММ:СС.сс, заголовок, подпись слева, подпись справа.
# При 20 кадрах/с границы кадров кратны пяти сотым секунды.
PAIRS = [
    (
        "00:00.00",
        "Аудитория SuperApp",
        "На заставке — название приложения и вопрос о запуске новых сервисов.",
        "Первый кадр показывает, сколько человек зарегистрировалось к 1 декабря 2026 года — 7 274 579.",
    ),
    (
        "01:43.50",
        "Четыре направления Product Layer",
        "Схема объединяет запуск, аналитику и CVM, дизайн и продуктовую экспертизу.",
        "Объёмный щит Freedom раскрывается в четыре стеклянных слоя Product Layer.",
    ),
    (
        "01:58.60",
        "Кабинет партнёра",
        "Юрист запросил перечень полей. Партнёр добавил его в приложение к договору.",
        "Курсор показывает, как отправить исправленный документ на повторную проверку.",
    ),
    (
        "04:36.50",
        "Напоминание о брошенной корзине",
        "В июне после клика купили 7 602 человека. Срок учёта покупки указан в сноске.",
        "Под числом покупателей сразу виден срок — семь дней после клика по напоминанию.",
    ),
    (
        "07:17.80",
        "От заявки до запуска",
        "Цель Product Layer — сократить срок запуска сервиса до одного месяца.",
        "Над слоями Product Layer вновь появляется объёмный щит Freedom из первого кадра.",
    ),
]

STYLE = """
@page { size:1600px 900px; margin:0 }
* { box-sizing:border-box; margin:0; padding:0 }
body { font:480 24px/1.36 Onest, sans-serif; color:#f2faf7; background:#071414;
       print-color-adjust:exact; -webkit-print-color-adjust:exact }
section { width:1600px; height:900px; padding:0 64px; break-after:page }
section:last-child { break-after:auto }
header, .title, .key { display:flex; align-items:center }
header { height:100px; border-bottom:1px solid #37504d; justify-content:space-between }
.brand { width:282px; height:auto }
.key { gap:40px; font-size:22px; color:#acc3bd; letter-spacing:-.02em }
.key b { color:#74ffbb; font-weight:620 }
.title { height:149px; align-items:baseline; padding-top:41px; justify-content:space-between }
h1 { font-size:58px; font-weight:620; line-height:1.12; letter-spacing:-.044em }
time { font-size:34px; font-weight:530; color:#b8d4cb; font-variant-numeric:tabular-nums }
main { display:grid; grid-template-columns:720px 720px; column-gap:32px }
figure { color:#c7d7d3 }
figure:last-child { color:#74ffbb }
h2 { font-size:26px; font-weight:610; line-height:36px; letter-spacing:-.02em;
     display:flex; align-items:center; gap:18px; margin-bottom:16px }
h2::after { content:""; height:2px; flex:1; background:currentColor; opacity:.45 }
.frame { display:block; width:720px; height:405px; object-fit:contain; background:#030909;
         outline:1px solid #354945; outline-offset:-1px }
figcaption { font-size:25px; font-weight:450; letter-spacing:-.017em;
             color:#dce9e5; margin:25px 14px 0 0; text-wrap:pretty }
"""


def data(raw: bytes) -> str:
    return "data:image/png;base64," + base64.b64encode(raw).decode("ascii")


def frame(video: Path, timecode: str) -> str:
    """FFmpeg декодирует от ближайшего ключевого кадра до точного момента."""
    raw = subprocess.check_output(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-threads",
            "2",
            "-ss",
            "00:" + timecode,
            "-i",
            str(video),
            "-map",
            "0:v:0",
            "-frames:v",
            "1",
            "-filter_threads",
            "1",
            "-c:v",
            "png",
            "-threads",
            "1",
            "-f",
            "image2pipe",
            "pipe:1",
        ]
    )
    if not raw.startswith(b"\x89PNG"):
        raise ValueError(f"Нет кадра {timecode} в {video.name}")
    return data(raw)


def album(original: Path, final: Path, output: Path) -> None:
    fonts = (ROOT / "type.css").read_text(encoding="utf-8")
    brand = data((ROOT / "media/brand.png").read_bytes())
    html = [
        '<!doctype html><html lang="ru"><meta charset="utf-8">',
        "<title>Freedom SuperApp · До / после</title>",
        f"<style>{fonts}\n{STYLE}</style><body>",
    ]
    for n, (t, title, before, after) in enumerate(PAIRS, 1):
        html.append(f"""
        <section>
          <header>
            <img class="brand" alt="Freedom SuperApp" src="{brand}">
            <div class="key">До / после <span><b>{n:02d}</b> / {len(PAIRS):02d}</span></div>
          </header>
          <div class="title"><h1>{escape(title)}</h1><time>{t.replace(".", ",")}</time></div>
          <main>""")
        for label, caption, path in (("До", before, original), ("После", after, final)):
            html.append(f"""
            <figure>
              <h2>{label}</h2>
              <img class="frame" alt="{label}" src="{frame(path, t)}">
              <figcaption>{escape(caption)}</figcaption>
            </figure>""")
        html.append("</main></section>")
    html.append("</body></html>")

    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),
        )
        page = browser.new_page(viewport={"width": 1600, "height": 900}, offline=True)
        page.emulate_media(media="print")
        page.set_content("".join(html))
        page.evaluate("document.fonts.ready")
        page.evaluate("Promise.all([...document.images].map(i => i.decode()))")
        page.evaluate("""() => {
          for (const section of document.querySelectorAll('section')) {
            if (section.scrollHeight > 900 || section.scrollWidth > 1600 ||
                section.querySelector('h1').clientHeight > 75 ||
                [...section.querySelectorAll('figcaption')].some(el => el.clientHeight > 108))
              throw new Error('Текст не помещается в разделе ' + section.querySelector('h1').innerText)
          }
        }""")
        pdf = page.pdf(prefer_css_page_size=True, print_background=True)
        browser.close()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(pdf)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Парные кадры из двух монтажей фильма")
    parser.add_argument("original", type=Path)
    parser.add_argument("final", type=Path)
    parser.add_argument("pdf", type=Path)
    args = parser.parse_args()
    for video in (args.original, args.final):
        if not video.is_file():
            parser.error(f"Нужен локальный файл {video}")
    if args.pdf.suffix.lower() != ".pdf" or args.pdf.resolve() in (
        args.original.resolve(),
        args.final.resolve(),
    ):
        parser.error("Укажите отдельный выходной файл PDF")
    album(args.original.resolve(), args.final.resolve(), args.pdf)
