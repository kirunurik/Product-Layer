"""Собирает общий HTML Freedom SuperApp из справки Product Layer и глав проектов."""

from base64 import b64encode
from mimetypes import guess_type
from pathlib import Path
import re
from string import Template


DOCS = Path(__file__).resolve().parents[1] / "docs"
PARTS = DOCS / "report-parts"


def part(filename):
    return (PARTS / filename).read_text(encoding="utf-8").strip()


def embed_media(match):
    attribute, filename = match.groups()
    path = PARTS / filename
    if attribute == "href" and path.suffix.lower() != ".pdf":
        return match.group(0)
    media_type, _ = guess_type(path.name)
    if not media_type or not (media_type.startswith(("image/", "video/")) or media_type in ("text/vtt", "application/pdf")):
        raise ValueError(f"Неизвестный формат медиа {path.name}")
    encoded = b64encode(path.read_bytes()).decode("ascii")
    return f'{attribute}="data:{media_type};base64,{encoded}"'


def inline_media(fragment):
    return re.sub(r'(?<![\w-])(src|poster|href)="(?![a-zA-Z][\w+.-]*:|//)([^"]+)"', embed_media, fragment)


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
    frame = Template(part("frame.html"))
    communications = part("communications.html").replace(
        "<!-- LIVE COMMUNICATION FORMATS -->", part("comms-tech.html")
    ).replace("<!-- PLANNED COMMUNICATION FORMATS -->", part("comms-roadmap.html"))
    fads = part("fads.html").replace("<!-- FADS_PROJECT_DIALOG -->", part("fads-portfolio.html"))
    report = frame.substitute(
        head=head.strip(),
        release=part("december-release.html"),
        release_css=part("december-release.css"),
        esim=inline_media(part("esim.html")),
        esim_css=part("esim.css"),
        layer=chapter.strip(),
        tools=document["tools"].strip(),
        communications_css="\n".join(part(f"{name}.css") for name in ("communications", "comms-tech", "comms-roadmap")),
        communications=inline_media(communications),
        fads_css=part("fads.css") + "\n" + part("fads-portfolio.css"),
        fads=inline_media(fads),
        fads_dialog_js=part("fads-portfolio.js"),
        lifestyle_css=part("lifestyle.css") + "\n" + part("lifestyle-bus.css"),
        lifestyle=inline_media(part("lifestyle.html")),
        bus=part("lifestyle-bus.html"),
        health_css=part("health.css"),
        health=inline_media(part("health.html")),
        auto_css=part("auto.css"),
        auto=inline_media(part("auto.html")),
        invest_css=part("invest.css"),
        invest=inline_media(part("invest.html")),
        freedom_ai_css=part("freedom-ai.css"),
        freedom_ai=inline_media(part("freedom-ai.html")),
        friends_css=part("friends.css"),
        friends=inline_media(part("friends.html")),
    )
    (DOCS / "shareholder-report.html").write_text(report + "\n", encoding="utf-8")


if __name__ == "__main__":
    build_report()
