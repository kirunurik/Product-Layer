"""Текст спикера с кадрами и закладками. Запуск из board-cues — python notes.py."""

import json
import math
import re
from dataclasses import dataclass
from functools import lru_cache
from io import BytesIO
from pathlib import Path

from PIL import Image
from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
FONTS = ROOT.parent / "board-v3" / "build"
WIDTH, HEIGHT = A4
MARGIN = 26
FULL = WIDTH - 2 * MARGIN
TOP = 82
BOTTOM = HEIGHT - 40
GUTTER = 16
DARK = "#0B1A22"
INK = "#112832"
MINT = "#79F6D2"
GREEN = "#007458"
MUTED = "#485F67"
LINE = "#C9DAD8"


def clock(stamp):
    minutes, seconds = divmod(math.floor(float(stamp) + 0.5), 60)
    return f"{minutes:02d}:{seconds:02d}"


def label(value):
    # Этих знаков нет в сокращённом наборе глифов Onest.
    return value.translate(
        str.maketrans(
            {
                "₸": "тг",
                "‑": "-",
                "→": "—",
                "\u202f": "\xa0",
                "\u2009": "\xa0",
            }
        )
    )


@lru_cache(maxsize=16000)
def measure(value, size, weight=450):
    return pdfmetrics.stringWidth(value, f"Onest{weight}", size)


def write(c, value, x, top, size, weight, color, right=False):
    c.setFont(f"Onest{weight}", size)
    c.setFillColor(HexColor(color))
    draw = c.drawRightString if right else c.drawString
    draw(x, HEIGHT - top, value)


def wrap(value, width, size, weight=450):
    # Короткий предлог переносим вместе со следующим словом.
    chunks = re.split(
        r"[ \t]+",
        re.sub(
            r"(?i)(?<!\S)(в|во|на|и|но|а|о|не|у|с|от|к|до|за|из|по|для|об|без) +(?=\S)",
            r"\1" + "\xa0",
            value.strip(),
        ),
    )
    lines = [[]]
    for word in chunks:
        if measure(word, size, weight) > width:
            raise ValueError(f"Слишком длинное слово «{word}»")
        if measure(" ".join([*lines[-1], word]), size, weight) > width:
            lines.append([])
        lines[-1].append(word)
    if len(lines) > 1:
        prev, last = lines[-2:]
        while (
            len(prev) > 3
            and measure(" ".join(last), size, weight) < width * 0.28
            and measure(" ".join([prev[-1], *last]), size, weight) <= width
        ):
            last.insert(0, prev.pop())
    return [" ".join(words).replace("\xa0", " ") for words in lines]


@dataclass
class Row:
    title: list
    paragraphs: list
    text_height: float
    height: float


@dataclass
class Page:
    first: int
    stop: int
    size: float
    picture: int
    rows: list
    gap: float


def fit_page(story, first, stop):
    """Общий кегль и ширина кадров на странице. Реплики слайда остаются вместе."""
    n = stop - first
    # Резервируем место для кадров и на длинных страницах, не уменьшая их ниже 154 пт.
    preferred = {1: 236, 2: 220, 3: 198, 4: 178, 5: 156}[n]
    best_score = -math.inf
    best_page = None
    for width in range(preferred, max(153, preferred - 45), -10):
        col = FULL - width - GUTTER
        for step in range(24):
            size = (16.4 if n <= 2 else 15.2) - step * 0.2
            rows = []
            for slide in story[first:stop]:
                title = wrap(label(slide["title"]), col, size + 0.8, 650)
                paragraphs = [
                    wrap(label(line), col, size)
                    for _, body in slide["cues"]
                    for line in body.splitlines()
                    if line.strip()
                ]
                height = (
                    (size + 0.8) * 1.22 * len(title)
                    + 6
                    + size * 1.29 * sum(map(len, paragraphs))
                    + 5 * (len(paragraphs) - 1)
                )
                rows.append(Row(title, paragraphs, height, max(height, 23 + width * 9 / 16)))
            gap = (BOTTOM - TOP - sum(row.height for row in rows)) / n
            if gap >= 17:
                score = size - (preferred - width) * 0.018 + min(gap, 30) * 0.013
                if score > best_score:
                    best_score = score
                    best_page = Page(first, stop, size, width, rows, gap)
                break
    return best_page


def paginate(story):
    """Выбираем разрывы внутри глав по длине выступления и размеру шрифта."""
    starts = [i for i, slide in enumerate(story) if not i or slide["group"] != story[i - 1]["group"]]
    starts.append(len(story))
    # Для каждого места разрыва сохраняем лучший вариант на данное число страниц.
    options = {0: (0, [])}
    for lo, hi in zip(starts, starts[1:]):
        plans = {lo: options}
        for i in range(lo, hi):
            if i not in plans:
                continue
            for stop in range(i + 1, min(i + 5, hi) + 1):
                if hi > lo + 1 and (stop - i == 1 or hi - stop == 1):
                    continue
                page = fit_page(story, i, stop)
                if not page:
                    continue
                cost = (
                    0.9 * max(0, 14.1 - page.size) ** 2
                    + 0.7 * (len(page.rows) - 3.5) ** 2
                    + (max(0, page.gap - 72) / 38) ** 2
                    + 1
                )
                dest = plans.setdefault(stop, {})
                for count, (penalty, pages) in plans[i].items():
                    if count + 1 not in dest or penalty + cost < dest[count + 1][0]:
                        dest[count + 1] = (penalty + cost, [*pages, page])
        if hi not in plans:
            raise ValueError(f"Проверьте объём текста в разделе «{story[lo]['nav']}»")
        options = plans[hi]
    suitable = [n for n in options if 7 <= n <= 9] or list(options)
    count = min(suitable, key=lambda n: options[n][0] + 0.25 * abs(8 - n))
    return options[count][1]


def header(c, page, story):
    chapter = story[page.first]
    group = chapter["group"]
    title = label(chapter["nav"])
    if page.first == 0 or group != story[page.first - 1]["group"]:
        dest = f"group-{group}"
        c.bookmarkPage(dest)
        c.addOutlineEntry(title, dest, level=0)
    c.setFillColor(HexColor(DARK))
    c.rect(0, HEIGHT - 76, WIDTH, 76, stroke=0, fill=1)
    write(c, "Freedom SuperApp", MARGIN, 23, 11.5, 650, MINT)
    write(
        c, "Совет директоров   /   Текст выступления", WIDTH - MARGIN, 23, 10, 550, "#DCEAE8", True
    )
    title_size = min(24, (FULL - 142) / measure(title, 1, 650))
    write(c, title, MARGIN - 1, 56, title_size, 650, "#FFFFFF")
    span = f"Слайды {page.first + 1:02d}–{page.stop:02d}"
    write(c, span, WIDTH - MARGIN, 55, 12.5, 550, MINT, True)
    c.setFillColor(HexColor("#C6DED8"))
    c.rect(0, HEIGHT - 78.5, WIDTH, 2.5, fill=1, stroke=0)
    c.setFillColor(HexColor("#00A97C"))
    c.rect(
        WIDTH * page.first / len(story),
        HEIGHT - 78.5,
        WIDTH * (page.stop - page.first) / len(story),
        2.5,
        fill=1,
        stroke=0,
    )


def preview(c, number, top, width):
    with Image.open(BUILD / "stills" / f"{number:02d}.jpg") as source:
        # В PDF остаётся только компактная JPEG-копия, без промежуточных файлов.
        source.thumbnail((544, 306), Image.Resampling.LANCZOS)
        data = BytesIO()
        source.convert("RGB").save(data, "JPEG", quality=92, subsampling=0, optimize=True)
    data.seek(0)
    height = width * 9 / 16
    y = HEIGHT - top - height
    c.saveState()
    clip = c.beginPath()
    clip.roundRect(MARGIN, y, width, height, 5)
    c.clipPath(clip, stroke=0)
    c.drawImage(ImageReader(data), MARGIN, y, width, height, preserveAspectRatio=True)
    c.restoreState()


def content(c, page, story):
    top = TOP
    size = page.size
    title_size = size + 0.8
    x = MARGIN + page.picture + GUTTER
    for idx, row in enumerate(page.rows, page.first):
        slide = story[idx]
        stamp = clock(slide["start"])
        anchor = f"slide-{idx + 1}"
        c.bookmarkHorizontalAbsolute(anchor, HEIGHT - top)
        c.addOutlineEntry(f"{idx + 1:02d}    {stamp}    {label(slide['title'])}", anchor, level=1)
        center = top + (row.height + page.gap) / 2
        thumb_top = center - (23 + page.picture * 9 / 16) / 2
        write(c, f"Слайд {idx + 1:02d}", MARGIN, thumb_top + 12, 12, 650, GREEN)
        interval = f"{stamp} – {clock(slide['end'])}"
        write(c, interval, MARGIN + page.picture, thumb_top + 12, 10.6, 550, MUTED, True)
        preview(c, idx + 1, thumb_top + 23, page.picture)
        y = center - row.text_height / 2
        for line in row.title:
            write(c, line, x, y + title_size * 0.88, title_size, 650, DARK)
            y += title_size * 1.22
        y += 6
        for paragraph in row.paragraphs:
            for line in paragraph:
                write(c, line, x, y + size * 0.9, size, 450, INK)
                y += size * 1.29
            y += 5
        top += row.height + page.gap
        c.setStrokeColor(HexColor(LINE))
        c.setLineWidth(0.65)
        c.line(MARGIN, HEIGHT - top, WIDTH - MARGIN, HEIGHT - top)


def footer(c, page, story, folio, total):
    next_idx = page.stop % len(story)
    nav = "Далее" if next_idx else "К началу"
    target = f"{nav}    {next_idx + 1:02d}    {label(story[next_idx]['title'])}"
    size = min(10.5, (FULL - 65) / measure(target, 1, 550))
    write(c, target, MARGIN, HEIGHT - 17, size, 550, MUTED)
    c.linkAbsolute(
        "",
        f"slide-{next_idx + 1}",
        (MARGIN, 11, MARGIN + measure(target, size, 550), 29),
        thickness=0,
    )
    write(c, f"{folio:02d}  /  {total:02d}", WIDTH - MARGIN, HEIGHT - 17, 11, 650, GREEN, True)


def main():
    rl_config.useA85 = False
    story = json.loads((ROOT / "slides.json").read_text(encoding="utf-8"))
    for i, slide in enumerate(story, 1):
        if slide["end"] <= slide["start"] or not slide["cues"]:
            raise ValueError(f"Проверьте реплики и границы слайда {i}")
    for weight in (450, 550, 650):
        font = TTFont(f"Onest{weight}", str(FONTS / f"font{weight}.ttf"))
        font.face.name = f"Onest-{weight}".encode("ascii")
        pdfmetrics.registerFont(font)
    pages = paginate(story)
    c = Canvas(str(BUILD / "guide.pdf"), pagesize=A4, pageCompression=1, initialFontName="Onest450")
    c.setTitle("Freedom SuperApp · Текст выступления по слайдам для Совета директоров")
    c.setAuthor("Freedom Bank")
    for number, page in enumerate(pages, 1):
        print(f"Стр. {number}, слайды {page.first + 1}–{page.stop}, шрифт {page.size:.1f} пт")
        header(c, page, story)
        content(c, page, story)
        footer(c, page, story, number, len(pages))
        c.showPage()
    c.save()


if __name__ == "__main__":
    main()
