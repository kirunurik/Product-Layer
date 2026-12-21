"""Build the four-page speaker guide from the chapter markers and finished film."""

import json
import os
from pathlib import Path
import subprocess

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent
PAGES = (
    (0, 9, "Итоги года и нагрузка на команды", 108, 12),
    (9, 15, "Как партнёр готовится к запуску", 146, 12.6),
    (15, 21, "От подключения до первого клиента", 146, 12.6),
    (21, 29, "Развитие сервиса и планы на 2027 год", 108, 12),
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
    text(c, "Совет директоров     /     Текст выступления", WIDTH - MARGIN, 24, 10, "#DBEDE8", 550, True)
    text(c, heading_text, MARGIN - 1, 57, 23.5, "#FFFFFF", 650)
    text(c, "Итоги 2026 года и планы на 2027 год", MARGIN, 79, 10, "#C5D3D6", 450)
    text(c, f"{clock(start)}  –  {clock(end)}", WIDTH - MARGIN, 79, 11, MINT, 650, True)


def footer(c, page, total):
    text(
        c,
        f"Видео длится {clock(total)} без пауз. В режиме с автопаузами продолжайте после каждой реплики.",
        MARGIN,
        HEIGHT - 18,
        9.1,
        "#526569",
        450,
    )
    text(c, f"{page:02d}  /  {len(PAGES):02d}", WIDTH - MARGIN, HEIGHT - 18, 10, GREEN, 650, True)


def lines_for(value, size, width):
    lines = simpleSplit(value, "Onest450", size, width)
    if len(lines) > 1 and len(lines[-1].split()) < 3:
        # Keep the line count but give a short last line a better break.
        for reduction in (0.08, 0.05, 0.03):
            balanced = simpleSplit(value, "Onest450", size, width * (1 - reduction))
            if len(balanced) == len(lines):
                return balanced
    return lines


def page_rows(c, story, frames, first, end, picture_width, size):
    x = MARGIN + picture_width + 15
    max_width = WIDTH - MARGIN - x
    leading = size * 1.31
    blocks = [lines_for(row["text"], size, max_width) for row in story[first:end]]
    heights = [max(picture_width * 9 / 16, 19 + len(lines) * leading) for lines in blocks]
    space = (HEIGHT - HEAD - FOOT - sum(heights)) / len(blocks)
    if space < 10:
        raise ValueError(f"Недостаточно места на странице с эпизодом {first + 1}")
    y = HEAD
    for index, (height, lines) in enumerate(zip(heights, blocks), start=first):
        row = story[index]
        center = y + (height + space) / 2
        thumb(c, frames[index], center, picture_width)
        top = center - (19 + len(lines) * leading) / 2
        text(c, clock(row["start"]), x, top + 11, 12, GREEN, 750)
        text(c, row["title"], x + 48, top + 11, 12.2, INK, 650)
        for i, line in enumerate(lines):
            text(c, line, x, top + 16 + size + i * leading, size, "#233941", 450)
        y += height + space
        c.setLineWidth(0.5)
        c.setStrokeColor(HexColor("#CFDDDA"))
        c.line(MARGIN, HEIGHT - y, WIDTH - MARGIN, HEIGHT - y)


def main():
    os.chdir(ROOT / "build")
    story = json.loads((ROOT / "chapters.json").read_text(encoding="utf-8"))
    if (
        len(story) != PAGES[-1][1]
        or story[0]["start"]
        or story[-1]["end"] != 450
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
