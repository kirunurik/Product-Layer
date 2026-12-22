"""Build the offline PowerPoint show from slides.json, build/clips and build/stills."""

import json
from itertools import groupby
from pathlib import Path
from uuid import NAMESPACE_URL, uuid5
from zipfile import ZipFile

from lxml import etree as ET
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
from pptx.util import Pt

HERE = Path(__file__).resolve().parent
WIDTH, HEIGHT = 12192000, 6858000  # Widescreen in EMUs
P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
SECTION_URI = "{521415D9-36F7-43E2-AB2F-B90AF26B5E84}"


def make_slide(prs, row, number, build, last):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.name = row["title"]
    film = slide.shapes.add_movie(
        str(build / "clips" / f"{number:02}.mp4"),
        0,
        0,
        WIDTH,
        HEIGHT,
        poster_frame_image=str(build / "stills" / f"{number:02}.jpg"),
        mime_type="video/mp4",
    )
    film.name = row["title"]
    film._element.xpath(".//p:cNvPr")[0].set("descr", row["title"])

    # Reuse the poster as the slide background. Print and PDF renderers that
    # omit movies will still have a full-bleed representative frame.
    rid = film._element.xpath("./p:blipFill/a:blip")[0].get(qn("r:embed"))
    bg = ET.Element(qn("p:bg"))
    fill = ET.SubElement(ET.SubElement(bg, qn("p:bgPr")), qn("a:blipFill"))
    ET.SubElement(fill, qn("a:blip")).set(qn("r:embed"), rid)
    ET.SubElement(ET.SubElement(fill, qn("a:stretch")), qn("a:fillRect"))
    slide._element.find(qn("p:cSld")).insert(0, bg)
    # python-pptx creates a media node whose start delay is "indefinite".
    # Fire it at slide entry, keep the final frame and end playback on navigation.
    root = slide._element
    node = root.xpath("./p:timing//p:video/p:cMediaNode")[0]
    node.set("numSld", "1")
    node.set("showWhenStopped", "1")
    clock = node.find(qn("p:cTn"))
    clock.set("fill", "hold")
    clock.set("restart", "never")
    clock.find(qn("p:stCondLst"))[0].set("delay", "0")
    # An explicit click transition, no advTm. Transition must precede timing.
    root.find(qn("p:timing")).addprevious(ET.Element(qn("p:transition"), advClick="1"))

    # A video fills the whole page. A transparent click target above it lets a
    # mouse advance like a presenter remote instead of pausing/replaying the clip.
    cover = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, WIDTH, HEIGHT)
    cover.name = "Завершить показ" if last else "Следующий слайд"
    cover.shadow.inherit = False
    cover.line.fill.background()
    cover.fill.solid()
    cover.fill.fore_color.rgb = RGBColor(0, 0, 0)
    fill = cover._element.xpath("./p:spPr/a:solidFill/a:srgbClr")[0]
    ET.SubElement(fill, qn("a:alpha"), val="0")
    jump = "endshow" if last else "nextslide"
    link = cover._element.xpath("./p:nvSpPr/p:cNvPr")[0].get_or_add_hlinkClick()
    link.set(qn("r:id"), "")
    link.set("action", "ppaction://hlinkshowjump?jump=" + jump)

    # Native speaker notes keep the exact speech, one paragraph per cue.
    frame = slide.notes_slide.notes_text_frame
    frame.text = speech(row)
    for paragraph in frame.paragraphs:
        paragraph.space_after = Pt(8)
        for run in paragraph.runs:
            run._r.get_or_add_rPr().set("lang", "ru-RU")
    return slide.slide_id


def speech(row):
    return "\n".join(text.strip() for _, text in row["cues"] if text.strip())


def sections(prs, rows, ids):
    """Name groups in PowerPoint's slide sorter without adding divider slides."""
    ext_list = ET.SubElement(prs._element, qn("p:extLst"))
    ext = ET.SubElement(ext_list, qn("p:ext"), uri=SECTION_URI)
    items = ET.SubElement(ext, ET.QName(P14, "sectionLst"), nsmap={"p14": P14})
    for group, indexes in groupby(range(len(rows)), key=lambda i: rows[i]["group"]):
        members = list(indexes)
        name = rows[members[0]]["nav"]
        uid = uuid5(NAMESPACE_URL, f"Freedom-SuperApp/2026/{group}/{members[0]}")
        section = ET.SubElement(
            items, ET.QName(P14, "section"), name=name, id="{" + str(uid).upper() + "}"
        )
        refs = ET.SubElement(section, ET.QName(P14, "sldIdLst"))
        for i in members:
            ET.SubElement(refs, ET.QName(P14, "sldId"), id=str(ids[i]))


def properties(prs, rows, build):
    props = prs.core_properties
    props.title = "Freedom SuperApp — итоги 2026 года"
    props.subject = "Выступление на Совете директоров"
    props.author = "Freedom Bank"
    props.last_modified_by = "Freedom Bank"
    props.language = "ru-RU"
    props.comments = ""
    # Disable recorded slide timings, while keeping the media animations active.
    part = prs.part.part_related_by(RT.PRES_PROPS)
    root = ET.fromstring(part.blob)
    show = ET.Element(qn("p:showPr"), loop="0", useTimings="0", showAnimation="1")
    ET.SubElement(show, qn("p:present"))
    ET.SubElement(show, qn("p:sldAll"))
    root.insert(0, show)
    part.blob = ET.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
    # Replace the default empty 4:3 preview and inventory in the Office template.
    package = prs.part.package
    package.part_related_by(RT.THUMBNAIL).blob = (build / "stills" / "01.jpg").read_bytes()
    part = package.part_related_by(RT.EXTENDED_PROPERTIES)
    root = ET.fromstring(part.blob)
    for key in ("Slides", "Notes", "MMClips"):
        root.find("{*}" + key).text = str(len(rows))
    root.find("{*}PresentationFormat").text = "Widescreen (16:9)"
    root.find("{*}HeadingPairs")[0][-1][0].text = str(len(rows))
    titles = root.find("{*}TitlesOfParts")[0]
    for row in rows:
        ET.SubElement(titles, titles[0].tag).text = row["title"]
    titles.set("size", str(len(titles)))
    part.blob = ET.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)


def verify(path, rows, build):
    """Read back every slide and check the actual targets of its OOXML links."""
    with ZipFile(path) as z:
        if z.testzip() is not None:
            raise ValueError("Ошибка контрольной суммы PPTX")
    show = Presentation(path)
    if len(show.slides) != len(rows):
        raise ValueError("Неверное число слайдов")
    for n, (slide, row) in enumerate(zip(show.slides, rows, strict=True), 1):
        xml = slide._element
        film, cover = slide.shapes
        media = xml.xpath("./p:timing//p:cMediaNode")[0]
        transition = xml.find(qn("p:transition"))
        spid = xml.xpath(".//p:cMediaNode//p:spTgt")[0].get("spid")
        poster = xml.xpath(".//p:pic/p:blipFill/a:blip")[0].get(qn("r:embed"))
        legacy = xml.xpath(".//a:videoFile")[0].get(qn("r:link"))
        embedded = xml.find(".//{" + P14 + "}media").get(qn("r:embed"))
        target = slide.part.related_part(embedded)
        if not all(
            (
                target.content_type == "video/mp4",
                target is slide.part.related_part(legacy),
                target.blob == (build / "clips" / f"{n:02}.mp4").read_bytes(),
                slide.part.related_part(poster).blob
                == (build / "stills" / f"{n:02}.jpg").read_bytes(),
                spid == str(film.shape_id),
                xml.xpath(".//p:cMediaNode/p:cTn/p:stCondLst/p:cond")[0].get("delay") == "0",
                media.find(qn("p:cTn")).get("fill") == "hold",
                transition.get("advClick") == "1" and "advTm" not in transition.attrib,
                slide.notes_slide.notes_text_frame.text == speech(row),
                cover.click_action.action.name == ("END_SHOW" if n == len(rows) else "NEXT_SLIDE"),
            )
        ):
            raise ValueError(f"Проверка слайда {n} не прошла")


def main(root=HERE):
    build = root / "build"
    rows = json.loads((root / "slides.json").read_text(encoding="utf-8"))
    prs = Presentation()
    prs.slide_width, prs.slide_height = WIDTH, HEIGHT
    prs._element.find(qn("p:sldSz")).set("type", "screen16x9")
    ids = [make_slide(prs, row, i, build, i == len(rows)) for i, row in enumerate(rows, 1)]
    sections(prs, rows, ids)
    properties(prs, rows, build)
    temp = build / "film.tmp.pptx"
    prs.save(temp)
    verify(temp, rows, build)
    dest = build / "film.pptx"
    temp.replace(dest)
    print(f"{dest} · слайдов {len(rows)} · {dest.stat().st_size / 1e6:.1f} МБ")


if __name__ == "__main__":
    main()
