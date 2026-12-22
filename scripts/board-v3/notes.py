"""Собрать текст выступления из chapters.json, по одной странице на каждую главу."""

import json
import re
from pathlib import Path

from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
WIDTH, HEIGHT = A4
MARGIN = 26
INDENT = 52
BODY_WIDTH = WIDTH - 2 * MARGIN - INDENT
BOTTOM = HEIGHT - 40
DARK = "#0B1A22"
INK = "#112832"
MINT = "#79F6D2"
GREEN = "#007458"
MUTED = "#485F67"
LINE = "#C9DAD8"


def clock(stamp):
    minutes, seconds = divmod(stamp, 60)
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


def measure(value, size, weight=450):
    return pdfmetrics.stringWidth(value, f"Onest{weight}", size)


def write(c, value, x, top, size, weight, color, right=False):
    c.setFont(f"Onest{weight}", size)
    c.setFillColor(HexColor(color))
    draw = c.drawRightString if right else c.drawString
    draw(x, HEIGHT - top, value)


def wrap(value, width, size, weight=450):
    """Сохраняем абзацы, не оставляем короткий предлог на конце строки."""
    result = []
    for paragraph in value.strip().splitlines():
        words = re.split(r"[ \t]+", paragraph.strip())
        lines = [[]]
        for word in words:
            if measure(word, size, weight) > width:
                return None
            row = lines[-1]
            if row and measure(" ".join([*row, word]), size, weight) > width:
                lines.append([])
                if (
                    len(row) > 1
                    and row[-1].lower()
                    in {
                        "в",
                        "всё",
                        "во",
                        "к",
                        "о",
                        "от",
                        "из",
                        "за",
                        "по",
                        "у",
                        "для",
                        "на",
                        "мы",
                        "и",
                        "а",
                        "с",
                        "со",
                        "не",
                        "до",
                        "но",
                        "без",
                        "об",
                    }
                    and measure(row[-1] + " " + word, size, weight) <= width
                ):
                    lines[-1].append(row.pop())
            lines[-1].append(word)
        if len(lines) > 1:
            # Переносим ещё одно-два слова на слишком короткую последнюю строку.
            prev, last = lines[-2:]
            while len(prev) > 3 and measure(" ".join(last), size, weight) < 0.27 * width:
                last.insert(0, prev.pop())
        result.extend(" ".join(words) for words in lines)
    return result


def heading(c, chapter, number, duration):
    title = label(chapter["title"])
    sub = label(chapter.get("sub", "")).strip()
    full = WIDTH - 2 * MARGIN
    for pt in (24, 23, 22, 21, 20, 19):
        lines = wrap(title, full, pt, 650)
        if lines and len(lines) == 1:
            break
    if not lines:
        raise ValueError(f"Слишком длинный заголовок главы {number}")
    subtitle = wrap(sub, full, 11.2, 450) if sub else []
    if subtitle is None:
        raise ValueError(f"Проверьте подзаголовок главы {number}")
    sub_y = 54 + (len(lines) - 1) * 23
    header = sub_y + (8 if subtitle else 0) + 14 * len(subtitle) + 14

    key = f"chapter-{number}"
    c.bookmarkPage(key)
    c.addOutlineEntry(title, key, level=0)
    c.setFillColor(HexColor(DARK))
    c.rect(0, HEIGHT - header, WIDTH, header, stroke=0, fill=1)
    write(c, "Freedom SuperApp", MARGIN, 23, 11.4, 650, MINT)
    write(c, "Совет директоров   /   Текст выступления", MARGIN + 116, 23, 10, 450, "#DDEAE9")
    interval = f"{clock(chapter['start'])} – {clock(chapter['end'])}"
    write(c, interval, WIDTH - MARGIN, 23, 11.6, 650, MINT, True)
    for n, line in enumerate(lines):
        write(c, line, MARGIN - 1, 54 + n * 23, pt, 650, "#FFFFFF")
    for n, line in enumerate(subtitle):
        write(c, line, MARGIN, sub_y + 21 + n * 14, 11.2, 450, "#C9DBDD")

    c.setFillColor(HexColor("#B6D8CF"))
    c.rect(0, HEIGHT - header - 2.5, WIDTH, 2.5, fill=1, stroke=0)
    x1, x2 = [WIDTH * chapter[k] / duration for k in ("start", "end")]
    c.setFillColor(HexColor("#00A97C"))
    c.rect(x1, HEIGHT - header - 2.5, x2 - x1, 2.5, fill=1, stroke=0)
    return header + 7


def layout(chapter, available):
    """Подбираем единый для главы кегль, межстрочный интервал и отступы."""
    cues = [(clock(t), label(body)) for t, body in chapter["cues"]]
    for tenth in range(170, 99, -2):
        size = tenth / 10
        blocks = [(t, wrap(body, BODY_WIDTH, size)) for t, body in cues]
        if any(not lines for _, lines in blocks):
            continue
        count = len(blocks)
        nlines = sum(len(lines) for _, lines in blocks)
        leading = min(size * 1.38, (available - count * 0.72 * size) / nlines)
        if leading >= 1.23 * size:
            gap = (available - leading * nlines) / count
            return size, leading, gap, blocks
    raise ValueError(f"Текст главы «{chapter['title']}» не помещается на странице")


def body(c, chapter, top):
    size, leading, gap, blocks = layout(chapter, BOTTOM - top)
    stamp_size = min(13, size)
    c.setStrokeColor(HexColor(LINE))
    c.setLineWidth(0.55)
    for stamp, lines in blocks:
        first = top + gap / 2 + leading / 2 + size * 0.32
        write(c, stamp, MARGIN, first, stamp_size, 650, GREEN)
        for i, line in enumerate(lines):
            write(c, line, MARGIN + INDENT, first + i * leading, size, 450, INK)
        top += leading * len(lines) + gap
        c.line(MARGIN, HEIGHT - top, WIDTH - MARGIN, HEIGHT - top)


def footer(c, story, number):
    total = len(story)
    next_page = number + 1 if number < total else 1
    target = story[next_page - 1]
    nav = "Далее" if number < total else "К началу"
    caption = f"{nav}    {clock(target['start'])}    {label(target['title'])}"
    size = min(10.4, (WIDTH - 2 * MARGIN - 70) / measure(caption, 1, 550))
    write(c, caption, MARGIN, HEIGHT - 17, size, 550, MUTED)
    c.linkAbsolute(
        "",
        f"chapter-{next_page}",
        (MARGIN, 11, MARGIN + measure(caption, size, 550), 29),
        thickness=0,
    )
    write(c, f"{number:02d}  /  {total:02d}", WIDTH - MARGIN, HEIGHT - 17, 11, 650, GREEN, True)


def validate(story):
    if len(story) != 5 or story[0]["start"] != 0 or story[-1]["end"] != 600:
        raise ValueError("Ожидаются пять глав общей продолжительностью 10 минут")
    start = 0
    for i, ch in enumerate(story, 1):
        if ch["start"] != start or ch["end"] <= start or not ch["cues"]:
            raise ValueError(f"Проверьте границы и реплики главы {i}")
        prev = start - 1
        for stamp, value in ch["cues"]:
            if not (prev < stamp < ch["end"]) or not value.strip():
                raise ValueError(f"Проверьте время и текст реплики в главе {i} на {stamp} с")
            prev = stamp
        start = ch["end"]


def main():
    rl_config.useA85 = False
    story = json.loads((ROOT / "chapters.json").read_text(encoding="utf-8"))
    validate(story)
    for weight in (450, 550, 650):
        font = TTFont(f"Onest{weight}", str(BUILD / f"font{weight}.ttf"))
        # В исходных TTF одинаковое имя Onest-Regular. Различаем начертания при встраивании.
        font.face.name = f"Onest-{weight}".encode("ascii")
        pdfmetrics.registerFont(font)
    c = Canvas(str(BUILD / "guide.pdf"), pagesize=A4, pageCompression=1, initialFontName="Onest450")
    c.setTitle("Freedom SuperApp · Текст выступления на Совете директоров")
    c.setAuthor("Freedom Bank")
    for number, chapter in enumerate(story, 1):
        top = heading(c, chapter, number, story[-1]["end"])
        body(c, chapter, top)
        footer(c, story, number)
        c.showPage()
    c.save()


if __name__ == "__main__":
    main()
