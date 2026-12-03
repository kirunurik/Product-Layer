"""Собирает общий HTML Freedom SuperApp с релизом, Product Layer и главой Freedom Broker."""

from base64 import b64encode
from mimetypes import guess_type
from pathlib import Path
import re
from string import Template


DOCS = Path(__file__).resolve().parents[1] / "docs"
PARTS = DOCS / "report-parts"


def embed_image(match):
    path = PARTS / match[1]
    media_type, _ = guess_type(path.name)
    if not media_type or not media_type.startswith("image/"):
        raise ValueError(f"Неизвестный формат иллюстрации {path.name}")
    encoded = b64encode(path.read_bytes()).decode("ascii")
    return f'src="data:{media_type};base64,{encoded}"'


def build_report():
    layer = (DOCS / "shareholder-brief.html").read_text(encoding="utf-8")
    document = re.search(
        r'<head>(?P<head>.*?)</head>\s*<body>\s*<main id="brief">(?P<layer>.*?)'
        r'</main>\s*<footer>.*?</footer>(?P<tools>.*?)</body>',
        layer,
        re.DOTALL,
    )
    if not document:
        raise ValueError("Не найдены основное содержание или служебные элементы справки Product Layer")
    # Заголовок отчёта общий. Заголовок проекта остаётся внутри его главы.
    head = re.sub(r"<title>.*?</title>", "", document["head"], count=1, flags=re.DOTALL)
    chapter, count = re.subn(
        r"<h1>(.*?)</h1>", r'<h2 class="report-layer-title">\1</h2>', document["layer"], flags=re.DOTALL
    )
    if count != 1:
        raise ValueError("В справке ожидается один главный заголовок Product Layer")
    frame = Template((PARTS / "frame.html").read_text(encoding="utf-8"))
    invest = (PARTS / "invest.html").read_text(encoding="utf-8").strip()
    report = frame.substitute(
        head=head.strip(),
        release=(PARTS / "december-release.html").read_text(encoding="utf-8").strip(),
        release_css=(PARTS / "december-release.css").read_text(encoding="utf-8").strip(),
        layer=chapter.strip(),
        tools=document["tools"].strip(),
        invest_css=(PARTS / "invest.css").read_text(encoding="utf-8").strip(),
        invest=re.sub(r'\bsrc="([^":]+)"', embed_image, invest),
    )
    (DOCS / "shareholder-report.html").write_text(report, encoding="utf-8")


if __name__ == "__main__":
    build_report()
