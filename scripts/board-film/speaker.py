from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from pathlib import Path
import json, subprocess

story = json.loads((Path(__file__).parent / "cues.json").read_text())
shots = [3.2, 10.5, 20, 29.6, 34.7, 45.5, 57, 65.6, 77.8, 90.4, 107, 118, 123.83, 133, 142, 148.7]
movie = "superapp-board-2026.mp4"
for j, t in enumerate(shots):
    f = Path(f"check/step{j}.jpg")
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-threads",
            "2",
            "-y",
            "-ss",
            str(t),
            "-i",
            movie,
            "-frames:v",
            "1",
            "-vf",
            "scale=480:270",
            "-q:v",
            "2",
            str(f),
        ],
        check=True,
    )
W, H = A4
c = canvas.Canvas("superapp-board-2026-speaker.pdf", pagesize=A4)
c.setTitle("Freedom SuperApp  •  Текст выступления на Совете директоров")
c.setAuthor("Freedom Bank")
for w in [450, 550, 650, 750]:
    pdfmetrics.registerFont(TTFont("Onest" + str(w), "font%d.ttf" % w))
ink = "#10222C"
grey = "#526569"
green = "#007452"
mint = "#70F5CB"
bg = "#0B1A22"


def t(s, x, y, size=11, color=ink, w=450, r=False):
    c.setFont("Onest" + str(w), size)
    c.setFillColor(HexColor(color))
    (c.drawRightString if r else c.drawString)(x, H - y, s)


def line(y):
    c.setStrokeColor(HexColor("#CEDCD9"))
    c.setLineWidth(0.5)
    c.line(28, H - y, W - 28, H - y)


def clock(s):
    s = int(s + 0.5)
    return f"{s // 60:02d}:{s % 60:02d}"


def thumbnail(j, x, y, w=107):
    h = w * 0.5625
    c.saveState()
    p = c.beginPath()
    p.roundRect(x, H - y - h, w, h, 5.4)
    c.clipPath(p, stroke=0)
    c.drawImage(f"check/step{j}.jpg", x, H - y - h, w, h)
    c.restoreState()


for pn, head in enumerate(["От роста аудитории к Product Layer", "Путь партнёра после подачи заявки"]):
    c.bookmarkPage("part" + str(pn))
    c.addOutlineEntry(head, "part" + str(pn))
    c.setFillColor(HexColor(bg))
    c.rect(0, H - 109, W, 109, fill=1, stroke=0)
    t("Freedom SuperApp", 29, 28, 12, mint, 750)
    t("Совет директоров     /     Текст выступления", W - 29, 28, 10, "#DCFAEF", 550, True)
    t(head, 28, 66, 24, "#FFFFFF", 650)
    t("Итоги 2026 года и планы на 2027 год", 29, 91, 10.5, "#C5D3D6", 450)
    t(["00:00 – 01:12", "01:12 – 02:30"][pn], W - 29, 91, 11, mint, 650, True)
    for i in range(8):
        j = pn * 8 + i
        start, end, title, words = story[j]
        y = 121 + 83 * i
        thumbnail(j, 29, y + 4, 110)
        t(clock(start), 155, y + 15, 11.6, green, 750)
        t(title, 201, y + 15, 11.6, ink, 650)
        sz = 11.5
        while len(lines := simpleSplit(words, "Onest450", sz, W - 184)) > 3:
            sz -= 0.2
        assert sz > 10
        for k, s in enumerate(lines):
            t(s, 155, y + 33 + k * 14.7, sz, "#273C44", 450)
        line(y + 76)
        print(j, sz, len(lines))
    notes = [
        "Время отсчитывается с начала видео. На 01:12 начинается показ задач партнёра.",
        "В кабинете показаны условные данные. Этапы подключения в прототипе ускорены.",
    ]
    t(notes[pn], 29, 810, 9.2, grey)
    t("0" + str(pn + 1) + "  /  02", W - 29, 810, 9.8, green, 650, True)
    c.showPage()
c.save()

print(sum(len(x[3].split()) for x in story), "words")
