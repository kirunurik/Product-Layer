"""Build the eight-page speaker guide from the chapter markers and finished film."""

import json
import os
import subprocess
from pathlib import Path

from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent
PAGES = (
    (0, 5, "Аудитория и банковские продукты", 166, 13.0),
    (5, 10, "Платежи и сервисы SuperApp", 166, 13.0),
    (10, 15, "Единая платформа для партнёров", 166, 13.0),
    (15, 19, "Аналитика для партнёров", 181, 13.6),
    (19, 25, "CVM и Freedom Profile", 144, 12.6),
    (25, 30, "Персонализация и сообщество", 166, 13.0),
    (30, 36, "Кабинет партнёра от заявки до проверки", 144, 12.6),
    (36, 41, "Запуск и развитие сервиса", 166, 13.0),
)
WIDTH, HEIGHT = A4
MARGIN = 28
HEAD, FOOT = 95, 45
DARK = "#0B1A22"
MINT = "#70F5CB"
INK = "#10222C"
GREEN = "#007452"


def clock(seconds):
    minutes, seconds = divmod(round(seconds), 60)
    return f"{minutes:02d}:{seconds:02d}"


def capture(index, chapter):
    stamp = chapter["thumb"]
    if not chapter["start"] <= stamp < chapter["end"]:
        raise ValueError(f"Кадр {index + 1} выходит за границы эпизода")
    name = Path("notes") / f"scene-{index + 1:02d}-{stamp}.jpg"
    if not name.exists() or name.stat().st_mtime < Path("board-full.mp4").stat().st_mtime:
        subprocess.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-threads",
                "2",
                "-y",
                "-ss",
                str(stamp),
                "-i",
                "board-full.mp4",
                "-frames:v",
                "1",
                "-vf",
                "scale=640:360",
                "-q:v",
                "2",
                str(name),
            ],
            check=True,
        )
    return str(name)


def text(c, value, x, top, size, color, weight, right=False):
    c.setFont(f"Onest{weight}", size)
    c.setFillColor(HexColor(color))
    draw = c.drawRightString if right else c.drawString
    draw(x, HEIGHT - top, value)


def thumb(c, name, center, width):
    h = width * 9 / 16
    y = HEIGHT - center - h / 2
    c.saveState()
    clip = c.beginPath()
    clip.roundRect(MARGIN, y, width, h, 5)
    c.clipPath(clip, stroke=0)
    c.drawImage(name, MARGIN, y, width, h)
    c.restoreState()


def heading(c, heading_text, page, start, end):
    ident = f"chapter-{page}"
    c.bookmarkPage(ident)
    c.addOutlineEntry(heading_text, ident)
    c.setFillColor(HexColor(DARK))
    c.rect(0, HEIGHT - HEAD, WIDTH, HEAD, stroke=0, fill=1)
    text(c, "Freedom SuperApp", MARGIN, 24, 12, MINT, 750)
    text(
        c,
        "Совет директоров     /     Текст выступления",
        WIDTH - MARGIN,
        24,
        10,
        "#DBEDE8",
        550,
        True,
    )
    text(c, heading_text, MARGIN - 1, 57, 23.5, "#FFFFFF", 650)
    lo, hi = PAGES[page - 1][:2]
    text(
        c,
        f"Итоги 2026 года     /     Эпизоды {lo + 1:02d}–{hi:02d}",
        MARGIN,
        79,
        10,
        "#C5D3D6",
        450,
    )
    text(c, f"{clock(start)}  –  {clock(end)}", WIDTH - MARGIN, 79, 11, MINT, 650, True)


def footer(c, page, total):
    text(
        c,
        f"Видео длится {clock(total)} без пауз. Щёлкните по кадру или нажмите пробел, чтобы продолжить показ.",
        MARGIN,
        HEIGHT - 18,
        9.1,
        "#526569",
        450,
    )
    text(
        c,
        f"{page:02d}  /  {len(PAGES):02d}",
        WIDTH - MARGIN,
        HEIGHT - 18,
        10,
        GREEN,
        650,
        True,
    )


def lines_for(value, size, width):
    lines = simpleSplit(value, "Onest450", size, width)
    if len(lines) > 1 and len(lines[-1].split()) < 3:
        # Keep the line count but give a short last line a better break.
        for reduction in (0.08, 0.05, 0.03):
            balanced = simpleSplit(value, "Onest450", size, width * (1 - reduction))
            if len(balanced) == len(lines):
                return balanced
    return lines


def fit_rows(rows, picture_width, target_size):
    """Keep type consistent within each page, reserving space for every line."""
    # When the speech runs long, trade a little image width for an extra line.
    for drop in range(18):
        size = target_size - 0.18 * drop
        if size < 10.5:
            break
        for trim in (0, 10, 20):
            width = picture_width - trim
            available = WIDTH - 2 * MARGIN - width - 15
            leading = size * 1.29
            title_size = max(12.5, size + 0.2)
            title_leading = title_size * 1.15
            blocks = []
            for row in rows:
                title = simpleSplit(row["title"], "Onest650", title_size, available - 77)
                body = lines_for(row["text"], size, available)
                block_height = title_leading * len(title) + 4 + leading * len(body)
                blocks.append((max(width * 9 / 16, block_height), title, body, block_height))
            space = (HEIGHT - HEAD - FOOT - sum(x[0] for x in blocks)) / len(blocks)
            if space >= 11:
                return width, size, leading, title_size, title_leading, blocks, space
    raise ValueError(f"Недостаточно места на странице с эпизодом «{rows[0]['title']}»")


def page_rows(c, story, frames, first, end, picture_width, size):
    w, size, leading, title_size, title_leading, blocks, space = fit_rows(
        story[first:end], picture_width, size
    )
    x = MARGIN + w + 15
    y = HEAD
    for index, (height, title, lines, block_height) in enumerate(blocks, start=first):
        center = y + (height + space) / 2
        thumb(c, frames[index], center, w)
        top = center - block_height / 2
        anchor = f"scene-{index + 1}"
        c.bookmarkHorizontalAbsolute(anchor, HEIGHT - y)
        c.addOutlineEntry(
            f"{clock(story[index]['start'])}   {story[index]['title']}", anchor, level=1
        )
        baseline = top + title_size * 0.85
        text(c, f"{index + 1:02d}", x, baseline, 11.1, "#536C72", 650)
        text(c, clock(story[index]["start"]), x + 21, baseline, 11.6, GREEN, 750)
        for i, line in enumerate(title):
            text(c, line, x + 77, baseline + i * title_leading, title_size, INK, 650)
        first_line = top + title_leading * len(title) + 4 + size
        for i, line in enumerate(lines):
            text(c, line, x, first_line + i * leading, size, "#233941", 450)
        y += height + space
        c.setLineWidth(0.5)
        c.setStrokeColor(HexColor("#CFDDDA"))
        c.line(MARGIN, HEIGHT - y, WIDTH - MARGIN, HEIGHT - y)


def main():
    rl_config.useA85 = False
    os.chdir(ROOT / "build")
    story = json.loads((ROOT / "chapters.json").read_text(encoding="utf-8"))
    if (
        len(story) != PAGES[-1][1]
        or story[0]["start"]
        or story[-1]["end"] != 660
        or any(a["end"] != b["start"] for a, b in zip(story, story[1:]))
    ):
        raise ValueError("Проверьте интервалы в chapters.json")
    Path("notes").mkdir(exist_ok=True)
    frames = [capture(i, row) for i, row in enumerate(story)]
    for weight in (450, 550, 650, 750):
        pdfmetrics.registerFont(TTFont(f"Onest{weight}", f"font{weight}.ttf"))
    c = canvas.Canvas("guide.pdf", pagesize=A4, pageCompression=1)
    c.setTitle("Freedom SuperApp • Текст выступления на Совете директоров")
    c.setAuthor("Freedom Bank")
    for page, (first, end, title, width, size) in enumerate(PAGES, start=1):
        heading(c, title, page, story[first]["start"], story[end - 1]["end"])
        page_rows(c, story, frames, first, end, width, size)
        footer(c, page, story[-1]["end"])
        c.showPage()
    c.save()


if __name__ == "__main__":
    main()
