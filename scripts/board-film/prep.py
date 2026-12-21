from pathlib import Path
from lxml import html
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from io import BytesIO
from base64 import b64decode
import re

droot = Path(__file__).resolve().parents[2] / "docs"
doc = droot / "shareholder-report.html"
d = html.parse(str(doc))


def stripdata(s):
    return b64decode(s.split(",")[1])


def assets():
    for n, link in enumerate(re.findall(r"url\(([^)]+)\)", d.xpath("//style")[1].text)):
        for w in [450, 550, 650, 750, 850]:
            t = TTFont(BytesIO(stripdata(link)))
            t.flavor = None
            instantiateVariableFont(t, {"wght": w}, inplace=True)
            t.save(f"font{n}_{w}.ttf")
    for w in [450, 550, 650, 750, 850]:
        a = TTFont("font1_%s.ttf" % w)
        b = TTFont("font0_%s.ttf" % w)
        for c, nam in b.getBestCmap().items():
            if c in a.getBestCmap():
                continue
            if nam not in a["glyf"].glyphs:
                b["glyf"][nam].recalcBounds(b["glyf"])

                def add(n):
                    if n in a["glyf"].glyphs:
                        return
                    g = b["glyf"][n]
                    if g.isComposite():
                        for co in g.components:
                            add(co.glyphName)
                    a["glyf"][n] = g
                    a["hmtx"][n] = b["hmtx"][n]

                add(nam)
            for cm in a["cmap"].tables:
                if cm.isUnicode():
                    cm.cmap[c] = nam
        a.save(f"font{w}.ttf")
    for i, vid in enumerate(d.xpath("//video")[:1]):
        Path(f"vid{i}.mp4").write_bytes(stripdata(vid.get("src")))
    for i, x in enumerate(
        d.xpath(
            '//section[@id="lifestyle" or @id="auto" or @id="health" or @id="cvm" or @id="esim" or @id="friends" or @id="communications"]//img'
        )
    ):
        Path(f"img{i}").write_bytes(stripdata(x.get("src")))


assets()
