# -*- coding: utf-8 -*-
import os, math
from pathlib import Path

os.environ["XDG_CACHE_HOME"] = str(Path("cache").resolve())

import skia as sk
from math import cos, sin, pi
from functools import lru_cache
from contextlib import contextmanager

D = Path(__file__).resolve().parents[2] / "docs"

A = {
    "shield": D / "superapp/strategy-assets/freedom-bank.png",
    "hero": D / "superapp/strategy-assets/superapp-glass.webp",
    "tickets": D / "assets/overview/afisha.webp",
    "groceries": D / "assets/overview/arbuz.webp",
    "tires": D / "assets/overview/tires.webp",
    "med": D / "assets/overview/health.webp",
    "hub": D / "assets/overview/platform-home.webp",
}
W, H = 1920, 1080
mint = "65F5D3"
green = "14D994"
ice = "ABF2E7"
white = "F3F7F6"
grey = "9FB6BE"
sub = "C7D6D9"
amber = "FFBE88"
salmon = "FF948B"
dark = "0A1016"
black = "030A10"
blue = "82C9F7"
hp = pi / 2
twopi = 2 * pi


def clip(t):
    return min(1.0, max(0.0, t))


def sm(x):
    x = clip(x)
    return x * x * (3 - 2 * x)


def ramp(t, a, b):
    return sm((t - a) / (b - a))


def ease(x):
    return 1 - (1 - clip(x)) ** 4


def seq(t, a, b):
    return ease((t - a) / (b - a))


def gate(t, a, b, f=0.55):
    return ramp(t, a, a + f) * (1 - ramp(t, b - f, b))


def lerp(x, y, v):
    return x + (y - x) * v


def ix(x, y, z):
    return tuple(lerp(i, j, z) for i, j in zip(x, y))


def nfmt(n):
    return "{:,}".format(round(n)).replace(",", " ")


def col(x, a=1):
    return (round(clip(a) * 255) << 24) + int(x, 16)


def paint(x, a=1, w=0):
    p = sk.Paint(Color=col(x, a), AntiAlias=True)
    if w:
        p.setStyle(sk.Paint.kStroke_Style)
        p.setStrokeWidth(w)
        p.setStrokeCap(sk.Paint.kRound_Cap)
    return p


def shader(x, y, endx, endy, c1=mint, c2=green, a=1):
    return sk.GradientShader.MakeLinear([(x, y), (endx, endy)], [col(c1, a), col(c2, a)])


def box(x, y, w, h, r=0, c="13202A", a=1, stroke=0, grad=None):
    if a <= 0.001 or w <= 0 or h <= 0:
        return
    p = paint(c, a, stroke)
    if grad:
        p.setShader(shader(x, y, x + w, y + h, grad[0], grad[1], a))
    C.drawRoundRect(sk.Rect.MakeXYWH(x, y, w, h), r, r, p)


def dot(x, y, r, c=mint, a=1, sw=0):
    if r > 0 and a > 0.001:
        C.drawCircle(x, y, r, paint(c, a, sw))


def ln(x, y, u, v, c=mint, a=1, w=2):
    if a > 0:
        C.drawLine(x, y, u, v, paint(c, a, w))


def poly(pts, c, a=1, w=0, close=False, g=None):
    if a < 0.001 or len(pts) < 2:
        return
    p = paint(c, a, w)
    if g:
        p.setShader(shader(*g, a=a))
    path = sk.Path()
    path.addPoly(pts, close)
    C.drawPath(path, p)


@lru_cache(None)
def shine(c):
    size = 420
    can = sk.Surface(size, size)
    s = can.getCanvas()
    s.clear(0)
    p = paint(c)
    p.setShader(
        sk.GradientShader.MakeRadial(
            (210, 210),
            210,
            [col(c, v) for v in (1, 0.8, 0.47, 0.24, 0.094, 0.024, 0)],
            [0, 0.16, 0.33, 0.5, 0.66, 0.84, 1],
        )
    )
    s.drawPaint(p)
    return can.makeImageSnapshot()


def glow(x, y, w, h, c, a):
    if a > 0:
        pic(shine(c), x - w, y - h, 2 * w, 2 * h, a)


@contextmanager
def local(x=0, y=0, rot=0, z=1, oy=0):
    C.save()
    C.translate(x, y)
    if rot:
        C.rotate(rot)
    if z != 1:
        C.scale(z, z)
    if oy:
        C.translate(0, oy)
    yield
    C.restore()


def mask(x, y, w, h, r=0):
    C.clipRRect(sk.RRect.MakeRectXY(sk.Rect.MakeXYWH(x, y, w, h), r, r), True)


@lru_cache(100)
def img(k):
    if type(k) == int:
        f = Path(f"img{k}")
    elif k in A:
        f = A[k]
    else:
        f = Path(k)
    from PIL import Image

    im = Image.open(f).convert("RGBA")
    if im.getextrema()[-1][0] == 255:
        return sk.Image.frombytes(im.tobytes(), im.size, sk.kRGBA_8888_ColorType, sk.kOpaque_AlphaType)
    surf = sk.Surface(*im.size)
    surf.getCanvas().drawImage(sk.Image.frombytes(im.tobytes(), im.size, sk.kRGBA_8888_ColorType), 0, 0)
    return surf.makeImageSnapshot()


sample = sk.SamplingOptions(sk.FilterMode.kLinear)


def pic(k, x, y, w, h=None, a=1, r=0, src=None):
    if a < 0.003 or w <= 0.05:
        return
    im = img(k) if isinstance(k, (str, int)) else k
    if not h:
        h = w * im.height() / im.width()
    p = sk.Paint(Alphaf=clip(a), AntiAlias=True)
    if r:
        C.save()
        mask(x, y, w, h, r)
    dst = sk.Rect.MakeXYWH(x, y, w, h)
    if src:
        C.drawImageRect(im, sk.Rect.MakeXYWH(*src), dst, sample, p)
    else:
        C.drawImageRect(im, dst, sample, p)
    if r:
        C.restore()


def symbol(x, y, w, a=1):
    pic("shield", x, y, w, w * 43 / 35, a, src=(0, 0, 35, 43))


@lru_cache(None)
def typ(w):
    if w == -1:
        return sk.Typeface.MakeFromFile("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    return sk.Typeface.MakeFromFile("font%s.ttf" % w)


@lru_cache(1800)
def lab(title, size, w=650, tr=0):
    font = sk.Font(typ(w), size)
    font.setSubpixel(True)
    font.setLinearMetrics(True)
    font.setHinting(sk.FontHinting.kNone)
    font.setEdging(sk.Font.Edging.kAntiAlias)
    gs = font.textToGlyphs(title)
    idx = 0
    xpos = []
    fallback = []
    for j, g in enumerate(gs):
        xpos.append(idx)
        if not g:
            fallback.append((j, idx))
            idx += size * 0.63
        else:
            idx += font.getWidths([g])[0]
        idx += tr * size
    b = sk.TextBlobBuilder()
    for j, x in fallback:
        f = sk.Font(typ(-1), size * 0.945)
        b.allocRunPosH(f, f.textToGlyphs(title[j]), [x], 0)
        gs[j] = font.textToGlyphs(" ")[0]
    b.allocRunPosH(font, gs, xpos, 0)
    return b.make(), idx - tr * size


def txt(s, x, y, size=45, c=white, w=650, a=1, align="l", tr=None, limit=None):
    if a < 0.001 or not s:
        return 0
    if tr is None:
        tr = -0.043 if size >= 72 else (-0.025 if size > 30 else -0.007)
    b, l = lab(s, size, w, tr)
    k = min(1, limit / l) if limit else 1
    x -= (l * k) * ({"l": 0, "m": 0.5, "r": 1}[align])
    if c == "grad":
        p = paint(white, a)
        p.setShader(shader(0, -size, l, 0, "8DFFDF", "14DE91", a))
    else:
        p = paint(c, a)
    C.save()
    C.translate(x, y)
    C.scale(k, k)
    C.drawTextBlob(b, 0, 0, p)
    C.restore()
    return l * k


def rise(s, x, y, size, t, start, a=1, c=white, w=650, align="l", limit=None, dy=66, tr=None):
    q = seq(t, start, start + 0.9)
    if q < 0.005:
        return
    C.save()
    mask(0, y - size * 1.15, W, size * 1.46)
    txt(s, x, y + dy * (1 - q), size, c, w, a * ramp(t, start, start + 0.48), align, tr, limit)
    C.restore()


def tag(s, x, y, a, center=False, fg=mint):
    if center:
        txt(s, x, y, 26, fg, 650, a, "m", 0.108)
    else:
        dot(x + 6, y - 9, 5, fg, a)
        txt(s, x + 29, y, 26, fg, 650, a, "l", 0.087)


def cursor(x, y, p=0, a=1):
    if p > 0:
        dot(x, y, 61 * p, mint, a * (1 - p) * 0.92, 4)
        dot(x, y, 27 * p, mint, a * (1 - p) * 0.65)
    with local(x, y, -14, 1 - 0.22 * sin(pi * p)):
        pts = [(0, 0), (2, 39), (11, 30), (17, 46), (25, 42), (18, 26), (31, 26)]
        poly(pts, black, a, 6, True)
        poly(pts, white, a, 0, True)


def bez(P, Q, R, S, t):
    a = 1 - t
    return tuple(
        a**3 * p + 3 * t * a * a * q + 3 * t * t * a * r + t**3 * s for p, q, r, s in zip(P, Q, R, S)
    )


def spline(pts, c, a, w=2, q=1, lo=0):
    if q - lo <= 0.002 or a <= 0:
        return
    poly([bez(*pts, lo + (q - lo) * i / 44) for i in range(45)], c, a, w)


def pulse(pts, t, color, a=1, spd=2, n=1):
    for i in range(n):
        q = (t / spd + i / n) % 1
        x, y = bez(*pts, q)
        spline(pts, color, 0.5 * a, 3, q, max(0, q - 0.065))
        glow(x, y, 29, 29, color, 0.85 * a)
        dot(x, y, 4.4, white, 0.91 * a)


def icon(k, x, y, sz, a=1, ang=0):
    if a <= 0.002:
        return
    with local(x, y, ang):
        box(-sz * 0.5 - 2, -sz * 0.5 - 2, sz + 4, sz + 4, sz * 0.27, "DEFFEC", 0.14 * a)
        pic(k, -sz * 0.5, -sz * 0.5, sz, sz, a, sz * 0.246)


def perspective(w, h, ry, rx=0, f=2450):
    ry = math.radians(ry)
    rx = math.radians(rx)
    src = [(-w * 0.5, -h * 0.5), (w * 0.5, -h * 0.5), (w * 0.5, h * 0.5), (-w * 0.5, h * 0.5)]

    def conv(x, y):
        z = -sin(ry) * x + sin(rx) * y * cos(ry)
        scale = f / (f - z)
        return (scale * (cos(ry) * x + sin(ry) * y * sin(rx)), scale * cos(rx) * y)

    mt = sk.Matrix()
    mt.setPolyToPoly(src, [conv(x, y) for x, y in src])
    C.concat(mt)


def mobile(k, x, y, w, ang=0, side=0, a=1, ratio=2.12, scroll=0, top=0):
    if a <= 0.001:
        return
    h = w * ratio
    rx = w * 0.139
    bd = w * 0.016
    with local(x, y, ang):
        if side:
            perspective(w, h, side, -2, 2400)
        l = -w * 0.5
        u = -h * 0.5
        for j in range(3):
            box(
                l - 6 - j * 7, u + 14 + j * 6, w + 12 + 14 * j, h + 12 + j * 14, rx + 15, black, 0.12 * a
            )
        box(l - 6, u - 6, w + 12, h + 12, rx + 5, a=a, grad=("9AB2B6", "30464D"))
        box(l - 2, u - 2, w + 4, h + 4, rx + 2, "080C11", a)
        im = img(k)
        sc = (w - bd * 2) / im.width()
        ph = im.height() * sc
        C.save()
        mask(l + bd, u + bd, w - 2 * bd, h - 2 * bd, rx - bd)
        pic(
            im,
            l + bd,
            u + bd - min(1, scroll) * max(0, ph - h + bd * 2),
            w - 2 * bd,
            max(ph, h - 2 * bd),
            a,
        )
        C.restore()
        if top:
            box(-w * 0.136, u + bd * 2.4, w * 0.272, w * 0.062, w * 0.04, "050708", a)


def bg(t):
    C.clear(col("080F15"))
    glow(1490 + 240 * cos(t * 0.17), 270 + 160 * sin(t * 0.22), 1260, 1180, "146558", 0.235)
    glow(116 + 220 * cos(t * 0.2), 1080 + 110 * cos(t * 0.29), 980, 910, "13566C", 0.163)
    for i in range(23):
        x = ((i * 241 + 36 * t * ((i % 3) + 1) * 0.18) % 2070) - 70
        y = (i * 157 + 21 * sin(t * 0.8 + i)) % 1140 - 30
        dot(x, y, 1.3 + i % 3 * 0.46, "90FDE6", 0.08 + 0.07 * cos(t * 1.6 + i * 33))


def brand(t, a):
    symbol(97, 64, 32, a)
    txt("Freedom SuperApp", 144, 97, 31, white, 650, a)
    txt("2026    /    2027", 1823, 96, 24, grey, 550, a, "r", 0.095)


def swirl(t, x, y, w, h, rot, a):
    with local(x, y, rot):
        for i in range(3):
            o = i * 33
            p = paint(mint, a * (0.19 - i * 0.04), 1.65)
            C.drawOval(sk.Rect.MakeXYWH(-w - o, -h - o, 2 * w + 2 * o, 2 * h + 2 * o), p)
            for j in range(3):
                th = t * (0.21 - 0.022 * i) + 2.094 * j + 1.14 * i
                X = (w + o) * cos(th)
                Y = (h + o) * sin(th)
                dot(X, Y, 4 + i * 0.95, ice, a * 0.82)
                glow(X, Y, 38, 38, mint, 0.72 * a)


def hero(t, x, y, w, a):
    glow(x, y, w * 0.95, w * 0.88, "12B881", 0.26 * a)
    swirl(t, x, y, w * 0.7, w * 0.245, -20 + 4 * sin(t * 0.7), a)
    pic("hero", x - w / 2, y - w * 0.47, w, None, a)


def still(t, scale=0.4, name=None):
    global C
    ss = sk.Surface(int(1920 * scale), int(1080 * scale))
    C = ss.getCanvas()
    C.scale(scale, scale)
    paintframe(t)
    ss.makeImageSnapshot().save(name or f"check/{t}.jpg", sk.kJPEG, 92)


def start(t):
    a = 1 - ramp(t, 4.58, 5.76)
    q = seq(t, 0, 2.65)
    g = ramp(t, 4.45, 6.05)
    hero(
        t,
        1538 + 260 * (1 - q) + 220 * g,
        661 + 140 * (1 - q) + 17 * cos(t * 1.55) + 690 * g,
        1040 - 28 * q + 18 * t,
        a * 0.94 + 0.06,
    )
    with local(-210 * g, 0):
        symbol(110, 103, 46, a)
        txt("Freedom Bank", 176, 149, 42, white, 650, a)
        tag("СОВЕТ ДИРЕКТОРОВ", 115, 326, a * ramp(t, 0.32, 1.05))
        rise("Freedom", 100, 503, 174, t, 0.21, a, white, 750, dy=135)
        rise("SuperApp", 100, 666, 174, t, 0.43, a, "grad", 750, dy=152)
        q = seq(t, 0.72, 2.5)
        ln(116, 775, 116 + q * 478, 775, mint, a * 0.65, 3)
        rise("Итоги 2026 года и планы на 2027 год", 114, 865, 44, t, 1, a, sub, 550, limit=800)


def growth(t):
    a = gate(t, 4.94, 13.28, 0.84)
    u = ramp(t, 11.9, 13.23)
    x = 1488 + 678 * (1 - seq(t, 5.02, 6.52)) - 250 * u
    y = 578 + 17 * sin(t * 1.3)
    z = 1020 + 21 * (t - 7) + 160 * u
    glow(x, y, 565, 645, "0FAB80", 0.27 * a)
    swirl(t, x, y, 606, 200, -31, a)
    with local(x, y, -9 + 9 * ramp(t, 5.45, 10) + 10 * u):
        perspective(z * 0.58, z, -16 + 12 * seq(t, 5, 10), 2)
        pic(56, -z * 0.2917, -z * 0.5, z * 0.5834, None, a)
    with local(-550 * u, 0):
        tag("АУДИТОРИЯ    /    НОЯБРЬ 2026", 116, 254, a)
        rise("7 млн", 105, 463, 198, t, 5.15, a, "grad", 750, dy=180)
        rise("зарегистрированных пользователей", 117, 553, 46, t, 5.45, a, white, 550)
        P = (133, 893)
        Q = (440, 886)
        Z = (734, 695)
        T = (988, 675)
        q = sm((t - 5.7) / 3.2)
        pts = (P, Q, Z, T)
        p = bez(*pts, q)
        for i in range(3):
            ln(127, 674 + i * 111, 992, 674 + i * 111, grey, 0.15 * a, 1.5)
        outline = [bez(*pts, q * j / 70) for j in range(71)]
        pl = sk.Path()
        pl.addPoly([*outline, (p[0], 938), (P[0], 938)], True)
        pp = paint(mint)
        pp.setShader(
            sk.GradientShader.MakeLinear([(0, 682), (0, 936)], [col("21E9AA", a * 0.31), col(mint, 0)])
        )
        C.drawPath(pl, pp)
        poly(outline, mint, a, 6)
        glow(*p, 55, 55, mint, 0.6 * a)
        dot(*P, 9, mint, a)
        dot(*p, 10, mint, a)
        txt("4,3 млн", 134, 849, 40, white, 650, a)
        txt("Конец 2025", 130, 965, 28, grey, 550, a)
        rise("+2,7 млн", 980, 635, 56, t, 7.86, a, mint, 650, "r")
        txt("Ноябрь 2026", 992, 965, 28, grey, 550, a, "r")


def chip(x, y, a):
    box(x, y, 107, 82, 15, a=a, grad=("E9E2C4", "A79D78"))
    for n in range(3):
        ln(x + 1, y + 20 * n + 20, x + 106, y + 20 * n + 20, "625F55", 0.56 * a, 2)
    box(x + 30, y + 10, 47, 62, 8, "C9C0A0", a)
    box(x + 30, y + 10, 47, 62, 8, "625F55", a * 0.72, 2)


def bankcard(t, x, y, w, a, rx, rot, alt=False):
    with local(x, y, rot, w / 766):
        perspective(766, 467, rx, 6, 1920)
        l = -383
        v = -233
        for i in range(8, 0, -1):
            box(l + i * 0.6, v + i, 766, 466, 37, "35565B", a * 0.63)
        box(l, v, 766, 466, 37, a=a, grad=("1D7761", "0B2736") if alt else ("222B32", "060E13"))
        C.save()
        mask(l, v, 766, 466, 37)
        for i in range(37):
            px = 236 + 9 * i
            py = 31 + i * 7
            C.drawOval(
                sk.Rect.MakeXYWH(px - 320 - i * 6, py - 214 - i * 5, 650 + 6 * i, 460 + 13 * i),
                paint("A7F6C6", (0.48 - i * 0.010) * a, 1.75),
            )
        glow(266, 197, 558, 418, "19C592", a * 0.48)
        glow(-334 + 825 * ((t * 0.14) % 1), -233, 374, 490, "C3EFEA", 0.17 * a)
        C.restore()
        box(l, v, 766, 466, 37, "D1FAE8", 0.33 * a, 1.8)
        symbol(-321, -171, 44, a)
        txt("FREEDOM BANK", -260, -127, 36, white, 750, a)
        chip(-323, -50, a)
        txt("Социальная карта" if not alt else "Freedom SuperApp", -325, 159, 39, white, 550, a)


def bank(t):
    a = gate(t, 12.12, 17.85, 0.72)
    u = ramp(t, 16.65, 17.92)
    v = seq(t, 12.08, 13.93)
    with local(0, -240 * u):
        tag("БАНКОВСКИЕ ПРОДУКТЫ", 119, 256, a)
        rise("80 тыс.", 105, 498, 188, t, 12.26, a, "grad", 750, dy=150)
        rise("социальных карт", 115, 602, 73, t, 12.5, a, white)
        rise("за первые два месяца", 116, 677, 52, t, 12.85, a, sub, 550)
        rise("Все каналы Банка    /    Осень 2026", 117, 894, 30, t, 13.26, a, grey, 450)
    x = 1402 + 745 * (1 - v) + 20 * sin(t * 1.39)
    glow(x, 595, 754, 691, "1BB780", 0.19 * a)
    bankcard(
        t, x + 6, 453 + 220 * (1 - v) - 172 * u, 707, a, -19 + 4 * sin(t), 12 - 4 * cos(t * 0.7), True
    )
    bankcard(
        t, x - 28, 652 + 310 * (1 - v) + 121 * u, 786, a, -14 + 14 * cos(t * 0.8), -14 + 6 * sin(t * 0.8)
    )


def send(t):
    a = gate(t, 17, 22.88, 0.75)
    v = ramp(t, 21.95, 22.94)
    with local(-490 * v, 0):
        tag("МЕЖДУНАРОДНЫЕ ПЕРЕВОДЫ", 115, 280, a)
        rise("Freedom", 106, 454, 125, t, 17.04, a, white, 750, dy=110)
        rise("Send", 105, 588, 139, t, 17.17, a, "grad", 750, dy=124)
        rise("Через местные", 113, 719, 53, t, 17.49, a, white, 550)
        rise("платёжные системы", 113, 783, 53, t, 17.6, a, white, 550)
        rise("План на декабрь 2026 года", 115, 898, 31, t, 17.97, a, grey, 450)
        x = 946
        y = 565
        for i in range(4):
            u = (t * 0.43 + i * 0.25) % 1
            dot(x, y, 71 + u * 276, mint, (1 - u) * 0.29 * a, 2)
        glow(x, y, 298, 298, "16B386", a * 0.5)
        dot(x, y, 81, "142E31", a)
        dot(x, y, 81, mint, 0.9 * a, 3)
        symbol(x - 32, y - 39, 64, a)
        txt("Казахстан", x, y + 146, 34, ice, 550, a, "m")
        for i, nm in enumerate(["Китай", "Кыргызстан", "Узбекистан"]):
            e = (1400, 294 + 269 * i)
            f = (x + 82, y)
            pts = (f, (1187, y), (1158, e[1]), e)
            b = ramp(t, 17.28 + 0.34 * i, 18.67 + 0.34 * i)
            spline(pts, mint, a * 0.73, 3, b)
            if b > 0.99:
                pulse(pts, t + 0.39 * i, mint, a, 1.8, 2)
            else:
                dot(*bez(*pts, b), 7, mint, a)
            dot(*e, 12, mint, a * b)
            rise(nm, e[0] + 52, e[1] + 15, 46, t, 18.08 + i * 0.34, a)


def act(t):
    a = gate(t, 22.15, 27.17, 0.7)
    with local(0, -180 * ramp(t, 26.31, 27.17)):
        tag("ПРОДУКТОВАЯ АНАЛИТИКА", 960, 230, a, True)
        rise("Первое действие после регистрации", 960, 345, 76, t, 22.17, a, white, 650, "m", 1730)
        for i, (txt1, rate, tx2, rt) in enumerate(
            [
                ("II полугодие 2025", "7,59%", "113 073 клиента", 0.0759),
                ("I полугодие 2026", "11,88%", "113 875 клиентов", 0.1188),
            ]
        ):
            ts = 22.59 + i * 0.36
            y = 533 + i * 154
            b = a * ramp(t, ts, ts + 0.53)
            txt(txt1, 168, y, 39, sub, 550, b)
            box(598, y - 53, 834, 70, 35, "172932", b)
            ww = 834 * rt / 0.1188 * seq(t, ts, ts + 1.6)
            box(
                598,
                y - 53,
                ww,
                70,
                35,
                a=b,
                grad=("7EA69F", "57857C") if i == 0 else ("2EC891", "7CFDDB"),
            )
            txt(rate, 1737, y + 4, 68, white if i == 0 else mint, 650, b, "r")
        rise(
            "Доля новых клиентов, воспользовавшихся продуктом или сервисом",
            960,
            855,
            36,
            t,
            23.6,
            a,
            sub,
            450,
            "m",
        )


def mosaic(t):
    a = gate(t, 26.25, 32.33, 0.71)
    q = ramp(t, 30.94, 32.38)
    with local(-50 * q, 0):
        tag("СЕРВИСЫ ПАРТНЁРОВ", 111, 259, a)
        rise("14 запусков", 101, 444, 126, t, 26.48, a, "grad", 750, limit=836, dy=145)
        rise("в 2026 году", 110, 554, 86, t, 26.64, a, white, 650, dy=110)
        ln(114, 654, 114 + 640 * seq(t, 27.05, 28.45), 654, "6D9C94", a * 0.5)
        rise("25 запусков за два года", 112, 745, 50, t, 27.28, a, white, 550)
        rise("На 3 декабря 2026 года", 112, 833, 32, t, 27.45, a, grey, 450)
    for i in range(25):
        x = 1042 + 163 * (i % 5)
        y = 249 + 164 * (i // 5)
        b = seq(t, 26.3 + 0.055 * i, 27.77 + 0.055 * i)
        x += 490 * (1 - b)
        y += -168 * (1 - b) + 7 * cos(t * 1.58 + i * 0.92)
        b2 = 1 - q * 0.5
        if i == 19:
            x = lerp(x, 1376, q)
            y = lerp(y, 625, q)
            b2 += q * 2.3
        else:
            y += (i // 5 - 2) * 147 * q
        k = 104 if i < 11 else 120
        icon(i, x, y, k * (0.45 + 0.55 * b) * b2, b * a, -12 * (1 - b))


def services(t):
    a = gate(t, 31.51, 40.72, 0.76)
    u = seq(t, 31.58, 33.24)
    v = ramp(t, 35.55, 36.76)
    out = ramp(t, 39.4, 40.8)
    x = 1393 + 280 * (1 - u) + 550 * out
    y = 677 + 530 * (1 - u) + 16 * sin(t * 1.5)
    glow(x, y, 600, 716, "0D8A7E", 0.43 * a)
    if v < 1:
        b = a * (1 - v)
        mobile(29, x + 166 + 72 * v, y + 135, 418, 8, -11, b * 0.86, 2.17, 0.22 * u)
        mobile(25, x - 111 - 290 * v, y - 9 + 25 * v, 495, -4 + sin(t), -6 + 5 * sin(t), b, 2.15, 0, 1)
        with local(0, -155 * v):
            tag("МИНИ-ЭКОСИСТЕМЫ", 117, 246, b)
            rise("Моё здоровье", 109, 387, 95, t, 31.76, b, white, 750)
            rise("120 тыс.+", 108, 567, 113, t, 32.14, b, "grad", 750, dy=104)
            rise("профилей", 115, 629, 44, t, 32.32, b, sub, 550)
            ln(117, 698, 802, 698, grey, 0.44 * b)
            rise("156,7 млн ₸", 112, 810, 76, t, 32.75, b, mint, 650)
            rise(
                "покупки в iDoctor с апреля по начало декабря",
                115,
                878,
                35,
                t,
                32.97,
                b,
                sub,
                450,
                limit=848,
            )
    if v > 0:
        b = a * v
        mobile(
            39,
            x + 490 * (1 - v) - 44,
            y + 72,
            498,
            8 - 6 * seq(t, 35.8, 40),
            -13 + 6 * sin(t),
            b,
            2.18,
            0.24 * sm((t - 36) / 4),
        )
        tag("МИНИ-ЭКОСИСТЕМЫ", 117, 246, b)
        rise("Моё авто", 109, 401, 116, t, 35.67, b, white, 750, dy=112)
        for i, k in enumerate([41, 42, 43, 44]):
            p = seq(t, 36.08 + i * 0.12, 36.85 + i * 0.12)
            icon(k, 186 + 175 * i, 550 + 97 * (1 - p), 126, b * p)
        rise("Документы, страховка,", 113, 735, 57, t, 36.25, b, mint)
        rise("парковки и обслуживание", 113, 807, 57, t, 36.38, b, mint)
        rise("Тестирование на 3 декабря 2026 года", 116, 925, 31, t, 36.7, b, grey, 450)


def draw(t):
    bg(t)
    if -1 < t < 6.06:
        start(t)
    if 4.94 < t < 13.28:
        growth(t)
    if 12.12 < t < 17.85:
        bank(t)
    if 17 < t < 22.9:
        send(t)
    if 22.15 < t < 27.18:
        act(t)
    if 26.25 < t < 32.33:
        mosaic(t)
    if 31.51 < t < 40.73:
        services(t)
    if 39.4 < t < 61.45:
        load(t)
    if 59 < t < 66.4:
        layer(t)
    if 64 < t < 100.74:
        demo(t)
    if 99.46 < t < 113.63:
        profile(t)
    if 112 < t < 126.8:
        comms(t)
    if 125.4 < t < 135.85:
        agent(t)
    if 134.28 < t:
        outro(t)
    brand(t, gate(t, 5, 59.98, 0.8) + gate(t, 100, 144.5, 0.8))


def silk(t, alpha, off=0):
    if alpha < 0.025:
        return
    u = t + off
    for i in range(20):
        z = i / 19
        pts = []
        for j in range(49):
            x = j / 48
            y = (
                543
                + (185 + z * 70) * sin((x * 2.3 + u * 0.83) * pi + z * 1.7)
                + 72 * cos((x * 5 - u * 0.9) * pi + z * 2.7)
            )
            pts.append((x * 1940 - 10, y))
        poly(
            pts,
            mint,
            0.23 * alpha * (0.45 + 0.55 * cos(z * 6) ** 2),
            2.3,
            g=(0, 0, 1920, 0, "168AAD", "24FFC5"),
        )


def drawPerson(x, y, s, a, cl=mint):
    dot(x, y, s, "12262B", a)
    dot(x, y, s, cl, 0.4 * a, 2)
    dot(x, y - s * 0.23, s * 0.27, cl, a)
    C.save()
    mask(x - s * 0.53, y + s * 0.13, s * 1.06, s * 0.422, s * 0.14)
    C.drawOval(sk.Rect.MakeXYWH(x - s * 0.52, y + s * 0.12, s * 1.04, s * 0.69), paint(cl, a))
    C.restore()


def load(t):
    a = gate(t, 39.47, 52.93, 0.72)
    q = ramp(t, 42.45, 43.76)
    v = ramp(t, 47.04, 47.88)
    u = ramp(t, 51.7, 53)
    if a > 0:
        with local(0, -u * 270):
            if q < 1:
                rise("40+ партнёров", 960, 437, 136, t, 39.69, a * (1 - q), "grad", 750, "m", dy=120)
                rise(
                    "Кто помогает им запускать сервисы?",
                    960,
                    563,
                    65,
                    t,
                    40.14,
                    a * (1 - q),
                    white,
                    650,
                    "m",
                )
            if q > 0:
                tag(
                    "ПРОДВИЖЕНИЕ" if v < 0.49 else "КРЕАТИВ И ДИЗАЙН",
                    118,
                    249,
                    q * a * (1 - 0.94 * sin(pi * v)),
                )
                for ind in [0, 1]:
                    k = (v if ind else 1 - v) * q * a
                    if k < 0.001:
                        continue
                    shift = (-v if not ind else 1 - v) * 125
                    txt("13 компаний" if ind else "30+ направлений", 115, 378 + shift, 72, white, 650, k)
                    txt("FADS" if ind else "CVM", 1360, 375 + shift, 99, "grad", 750, k, "m")
                    cnt = 6 if ind else 4
                    for j in range(cnt):
                        an = 2 * min(1, (t - 42.5) / 2)
                        drawPerson(
                            1360 + (j - (cnt - 1) / 2) * (105 if ind else 129),
                            546 + shift + 6 * sin(1.9 * t + 0.98 * j),
                            45 if ind else 51,
                            k,
                        )
                    txt(
                        "6 специалистов" if ind else "4 специалиста",
                        1360,
                        687 + shift,
                        58,
                        white,
                        650,
                        k,
                        "m",
                    )
                    txt(
                        "68–104 материала в месяц" if ind else "218 кампаний в месяц",
                        1360,
                        802 + shift,
                        44,
                        ice,
                        550,
                        k,
                        "m",
                    )
                    txt(
                        "Для SuperApp" if ind else "По данным команды CVM за I полугодие",
                        1360,
                        871 + shift,
                        26,
                        grey,
                        450,
                        k,
                        "m",
                    )
                for j in range(6):
                    yy = 444 + j * 78
                    pts = [(245, yy), (648, yy), (704, 544), (978, 544)]
                    spline(pts, mint, q * a * 0.28, 2)
                    pulse(pts, t + j * 0.17, mint, q * a, 2.24, 2)
            for i in range(25):
                theta = i * twopi / 25 + 0.22 * (t - 40)
                x = 960 + 873 * cos(theta)
                y = 514 + 391 * sin(theta)
                x2 = (i % 5) * 99 + 153
                y2 = (i // 5) * 98 + 475
                size = 84 - 6 * q + 5 * sin(t * 2 + theta)
                ent = seq(t, 39.56 + 0.022 * i, 40.9 + 0.022 * i)
                x = lerp(x, x2, q)
                y = lerp(y, y2, q)
                icon(
                    i,
                    x + (1 - ent) * 523 * sin(i),
                    y + (1 - ent) * 358 * cos(i),
                    size * ent,
                    a * ent,
                    cos(theta * 5 + t) * 4 * (1 - q),
                )
    a = gate(t, 52, 60.8, 0.84)
    if not a:
        return
    v = seq(t, 52, 53.4)
    q = ramp(t, 58.72, 60.92)
    glow(1677, 522, 833, 661, "924728", a * 0.25)
    with local(-q * 579, 0):
        tag("ПУТЬ ПАРТНЁРА СЕГОДНЯ", 113, 248, a)
        rise("3–4 месяца", 100, 461, 133, t, 52.19, a, amber, 750, dy=127)
        rise("от заявки до запуска", 113, 553, 57, t, 52.39, a, white, 550)
        rise("Этапы идут параллельно.", 115, 751, 43, t, 54.29, a, sub, 450)
        rise("Каждый требует согласования.", 115, 812, 43, t, 54.48, a, sub, 450, limit=761)
    for j, (s, n, pct) in enumerate(
        [
            ("Дизайн", "до 2 месяцев", 1),
            ("Сеть и доступы", "от 1 месяца", 0.54),
            ("Тексты", "2–3 недели", 0.35),
            ("События в аналитике", "около 2 недель", 0.248),
        ]
    ):
        u = seq(t, 52.5 + j * 0.27, 54.23 + j * 0.27)
        y = lerp(295 + j * 165, 541, q)
        x = 978 + 240 * (1 - u)
        txt(s, x, y, 39, white, 550, u * a * (1 - q))
        txt(n, 1805, y, 33, amber, 550, u * a * (1 - q), "r")
        box(x, y + 37, 824, 16, 8, "243037", a * u * (1 - q))
        box(x, y + 37, 824 * u * pct, 16, 8, a=a * u * (1 - q), grad=("F99576", "FFCF90"))
        for i in range(6):
            step = (t / 3.3 + i / 6 + j * 0.5) % 1
            z = x + u * pct * (12 + step * 802)
            dot(z, y + 45, 4.55, white, 0.72 * a * u * (1 - q))
        if q:
            ln(x, y + 45, lerp(1796, 952, q), 588, mint, q * a, 3)


def glasslayer(x, y, s, clr, a, rot=0):
    with local(x, y, rot, s):
        path = sk.Path()
        path.moveTo(-182, -26)
        path.lineTo(-23, -111)
        path.quadTo(0, -123, 23, -111)
        path.lineTo(182, -26)
        path.quadTo(218, -6, 182, 14)
        path.lineTo(23, 105)
        path.quadTo(0, 116, -23, 105)
        path.lineTo(-182, 14)
        path.quadTo(-218, -6, -182, -26)
        path.close()
        with local(0, 11):
            C.drawPath(path, paint("08483F", a))
        p = paint(clr, a)
        p.setShader(shader(-149, -88, 150, 96, clr, "075C55", a * 0.96))
        C.drawPath(path, p)
        C.drawPath(path, paint("AEFFED", a * 0.79, 2.7))


def layer(t):
    a = gate(t, 59.21, 65.98, 0.75)
    k = ramp(t, 63.85, 65.75)
    glow(960, 420, 890, 787, "0BC595", 0.29 * a)
    silk(t, a * 0.73)
    for i, c in enumerate(["0FA983", "28EFC1", "B4FFDA"]):
        p = seq(t, 59.35 + 0.16 * i, 60.87 + 0.16 * i)
        h = 434 + (1 - i) * (108 + 20 * cos(t * 2.64)) + 210 * (1 - p)
        glasslayer(
            960, h - 100 * k, 1 + 1.65 * k + 0.14 * (1 - p), c, p * a * (1 - k), -29 * (1 - p) + k * 28
        )
    rise("Product Layer", 960, 823 - 95 * k, 135, t, 60.12, a * (1 - k), white, 750, "m", dy=128)
    rise(
        "От заявки до развития сервиса в одном кабинете",
        960,
        921 - 85 * k,
        44,
        t,
        60.78,
        a * (1 - k),
        ice,
        550,
        "m",
    )


def weave(t):
    for center in [
        5.27,
        12.53,
        17.43,
        22.53,
        26.64,
        31.94,
        40.06,
        52.43,
        112.67,
        119.92,
        126.15,
        135,
        144.79,
    ]:
        d = t - center
        if abs(d) < 0.58:
            fade = (1 - abs(d) / 0.58) ** 2
            silk(t, fade * 0.78, 0.7)
            x = 970 + 2034 * d
            glow(x, 561, 650, 640, "52FEC9", 0.14 * fade)


def paintframe(t):
    draw(t)
    weave(t)


def screen(no, x=0, y=0, a=1):
    pic("layer/" + no + ".png", x, y, 1280, 720, a)


def interpolate(t, steps):
    if t <= steps[0][0]:
        return steps[0][1:]
    for i in range(1, len(steps)):
        if steps[i][0] > t:
            return ix(steps[i - 1][1:], steps[i][1:], ramp(t, steps[i - 1][0], steps[i][0]))
    return steps[-1][1:]


def scrolling(a, b, d, v):
    if v <= 0.0001:
        screen(a)
        return
    if v >= 0.9999:
        screen(b)
        return
    screen(a)
    C.save()
    mask(292, 0, 988, 720)
    box(292, 0, 988, 720, 0, "0B0B0D")
    screen(a, 0, -v * d)
    offset = (1 - v) * d
    C.save()
    mask(292, offset + 0.13 * (720 - d), 988, 720)
    screen(b, 0, offset)
    C.restore()
    C.restore()


def typing(t):
    screen("01a")
    for y, end, q, background in [
        (282, 550, sm((t - 68.06) / 0.91), "303033"),
        (451, 1134, sm((t - 69.01) / 1.64), "323235"),
    ]:
        if q <= 0:
            continue
        h = 28 if y == 282 else 54
        for i in range(h):
            point = (405 * 2, int(2 * (y + i)), 2, 2)
            pic("layer/01a.png", 405, y + i, 763, 1.04, 1, 0, point)
        C.save()
        mask(401, y, (end - 401) * q, h)
        screen("01b")
        C.restore()
        if q < 1:
            ln(404 + (end - 401) * q, y + 2, 404 + (end - 401) * q, y + 22, white, 0.83, 1.55)
    if t >= 70.65:
        screen("01b")


def demo(t):
    a = gate(t, 64.03, 100.68, 0.76)
    entry = seq(t, 64.01, 65.55)
    leave = ramp(t, 99.82, 100.73)
    if a < 0.001:
        return
    seqs = [
        (64.0, "01wide", "Путь партнёра"),
        (67.33, "01a", "Заявка на подключение"),
        (71.37, "02", "Задачи и согласования"),
        (75.95, "04", "Подключение через Boxo"),
        (79.05, "05b", "Интеграция"),
        (81.21, "06b", "Тестирование"),
        (83.39, "07", "Запуск сервиса"),
        (85.91, "08", "Аналитика партнёра"),
        (88.72, "09", "Вопрос ИИ-ассистенту"),
        (92.46, "10", "Портрет клиента"),
        (97.01, "12", "Кампании CVM"),
    ]
    j = max(i for i, x in enumerate(seqs) if x[0] <= t)
    t0, name, title = seqs[j]
    xy = interpolate(
        t,
        [
            (64, 640, 360, 1),
            (66, 640, 360, 1),
            (67.28, 561, 400, 1.16),
            (67.45, 640, 360, 1),
            (68.69, 770, 329, 1.23),
            (70.78, 785, 385, 1.31),
            (71.52, 640, 360, 1),
            (73.09, 667, 338, 1.056),
            (74.67, 630, 329, 1.14),
            (75.93, 640, 310, 1.16),
            (76.85, 711, 292, 1.21),
            (78.15, 674, 331, 1.19),
            (79, 640, 360, 1),
            (80.15, 709, 325, 1.12),
            (81.94, 734, 336, 1.15),
            (83.2, 640, 360, 1),
            (84.06, 640, 360, 1),
            (85.56, 543, 295, 1.18),
            (86.2, 640, 360, 1),
            (88.47, 833, 440, 1.48),
            (89.92, 870, 462, 1.565),
            (91.54, 870, 462, 1.565),
            (92.52, 640, 360, 1),
            (93.59, 677, 360, 1.08),
            (95.95, 727, 355, 1.15),
            (96.82, 640, 360, 1),
            (97.42, 640, 360, 1),
            (99.67, 579, 289, 1.31),
            (100.65, 608, 325, 1.4),
        ],
    )
    fx, fy, sc = xy
    sx, sy = interpolate(
        t,
        [
            (64, 520, 530),
            (65.5, 485, 490),
            (66.8, 207, 557),
            (67.45, 207, 557),
            (68, 452, 293),
            (68.6, 451, 293),
            (69.13, 479, 474),
            (70.68, 479, 474),
            (71.33, 569, 618),
            (72.5, 613, 284),
            (73.57, 664, 359),
            (74.75, 712, 352),
            (75.58, 815, 352),
            (76.15, 815, 352),
            (77.4, 687, 286),
            (78.65, 683, 436),
            (80.21, 880, 252),
            (82.59, 1114, 275),
            (83.64, 1101, 258),
            (84.43, 744, 379),
            (85.62, 117, 152),
            (86.19, 117, 152),
            (87.9, 990, 473),
            (88.6, 1036, 480),
            (89.49, 1036, 480),
            (90.7, 1127, 578),
            (92.21, 1004, 534),
            (92.66, 1004, 534),
            (93.42, 799, 470),
            (94.52, 772, 446),
            (95.98, 529, 522),
            (96.76, 83, 198),
            (97.18, 83, 198),
            (98.53, 454, 177),
            (99.8, 441, 181),
        ],
    )
    z = 1.24 * (0.83 + 0.17 * entry + 0.34 * leave)
    tx = 960
    ty = 578 + 326 * (1 - entry) - 60 * leave
    glow(1030, 589, 1392, 832, "0E866B", a * 0.24)
    if a < 0.995:
        C.saveLayerAlpha(None, int(255 * a))
    with local(tx, ty, 0, z):
        if entry < 0.999:
            perspective(1280, 720, -13 * (1 - entry), 9 * (1 - entry))
        box(-645, -365, 1290, 730, 21, "294244")
        box(-644, -364, 1288, 728, 21, "131D22")
        mask(-640, -360, 1280, 720, 18)
        C.scale(sc, sc)
        C.translate(-fx, -fy)

        def contents(name):
            if name == "01a":
                typing(t)
            elif name == "02":
                scrolling("02", "03", 370, ramp(t, 73.1, 74.38))
            elif name == "10":
                scrolling("10", "11", 591, ramp(t, 93.64, 95.04))
            else:
                screen(name)

        if j and t - t0 < 0.245:
            contents(seqs[j - 1][1])
            ch = ramp(t, t0, t0 + 0.242)
            C.saveLayerAlpha(None, int(ch * 255))
            contents(name)
            C.restore()
        else:
            contents(name)
        if 76.36 < t < 78.86:
            b = gate(t, 76.36, 78.86, 0.44)
            box(395, 117, 474, 218, 18, "39FFD4", b * 0.81, 2.25)
        if 79.38 < t < 83.3:
            ni = 0 if t < 81.3 else 1
            k = gate(t, 79.38 + ni * 2.1, 81.2 + ni * 2.1, 0.33)
            glow(897 + ni * 239, 264, 170, 100, mint, 0.11 * k)
        hits = [67.21, 68.07, 69.11, 75.82, 85.83, 88.63, 92.35, 96.91, 99.82]
        h = min(hits, key=lambda x: abs(x - t + 0.15))
        cur = max(
            0,
            gate(t, 65.12, 68.44, 0.22)
            + gate(t, 68.82, 69.56, 0.26)
            + gate(t, 71.65, 78.44, 0.43)
            + gate(t, 83.88, 100.31, 0.36),
        )
        with local(sx, sy, 0, 0.78 / sc):
            cursor(0, 0, clip((t - h + 0.09) / 0.53), cur)
    if a < 0.995:
        C.restore()
    txt("Product Layer", 168, 78, 35, white, 650, a)
    ln(435, 53, 435, 80, grey, 0.45 * a, 2)
    txt(title, 475, 78, 34, mint, 550, a)
    txt("Прототип   /   Данные условные", 1753, 77, 25, grey, 550, a, "r")
    box(167, 1049, 1586, 3, 2, "223438", a)
    box(167, 1049, 1586 * clip((t - 64.2) / 35.8), 3, 2, mint, a)


import av

viditer = None
vpos = -1
vimg = None


def footage(n):
    global viditer, vpos, vimg
    if n == vpos:
        return vimg
    if viditer is None or n < vpos:
        viditer = iter(av.open("vid0.mp4").decode(video=0))
        vpos = -1
    while vpos < n:
        try:
            f = next(viditer)
        except StopIteration:
            return vimg
        vpos += 1
    arr = f.to_ndarray(format="bgra")
    vimg = sk.Image.frombytes(
        arr.tobytes(), (f.width, f.height), sk.kBGRA_8888_ColorType, sk.kOpaque_AlphaType
    )
    return vimg


def profile(t):
    a = gate(t, 100.03, 113.12, 0.73)
    if a <= 0.001:
        return
    enter = seq(t, 100.02, 101.22)
    end = ramp(t, 112, 113.24)
    glow(940, 660, 1280, 640, "0E866B", a * 0.4)
    xy = interpolate(
        t,
        [
            (100, 1.115, 612, 280),
            (101, 1, 640, 288),
            (102.3, 1, 640, 288),
            (105.2, 1.07, 601, 272),
            (106.74, 1.215, 550, 251),
            (108.55, 1.166, 575, 255),
            (109.7, 1, 640, 288),
            (111.95, 1.03, 642, 288),
            (113.1, 1.15, 630, 304),
        ],
    )
    q, fx, fy = xy
    wd = 1570 + 20 * sm((t - 100) / 11)
    height = wd * 521 / 1208
    with local(
        960 + 520 * (1 - enter) - 400 * end, 596 + 240 * end, 0, 0.87 + enter * 0.13 - end * 0.18
    ):
        if enter < 1:
            perspective(wd, height, -25 * (1 - enter), 4 * (1 - enter))
        box(-wd / 2 - 6, -height / 2 - 6, wd + 12, height + 12, 38, "D6FFED", 0.3 * a)
        C.save()
        mask(-wd / 2, -height / 2, wd, height, 32)
        C.scale(q * wd / 1208, q * wd / 1208)
        im = footage(round(clip((t - 100.32) / 11.93) * 501))
        pic(im, -fx, -fy, 1280, 720, a)
        C.restore()
    rise("Freedom Profile", 171, 199, 61, t, 100.2, a, white, 650)
    txt("Пример  /  Сбор аудитории", 1749, 192, 30, grey, 550, a, "r")
    phases = [
        (100.3, 105.04, "Выбираем данные о клиентах и покупках"),
        (104.79, 109.46, "Объединяем условия для Ticketon и Arbuz"),
        (109.23, 113.15, "В выборке 1 123 записи"),
    ]
    for st, en, msg in phases:
        rise(msg, 960, 1022, 43, t, st, a * gate(t, st, en, 0.34), mint, 550, "m", dy=40)


def pushshow(t, a):
    s = seq(t, 119.51, 121.18)
    v = ramp(t, 125.41, 126.51)
    x = 1431 + 640 * (1 - s) + 443 * v
    y = 644 + 16 * sin(t * 1.22) + 160 * v
    glow(x, y, 680, 668, "028F72", 0.53 * a)
    swirl(t, x, y, 533, 206, -27, a * 0.8)
    with local(x, y, -7 + 11 * sm((t - 119.74) / 6.4) + 16 * v):
        perspective(640, 1100, 12 - 19 * s + 9 * v, 2, 3050)
        pic(56, -320, -548, 640, None, a)
    p = seq(t, 120.78, 121.9)
    if p > 0.001:
        with local(
            x - 78 - 64 * p, y - 171 - 230 * (1 - p) + 11 * cos(t * 1.9), -3 + 3 * p, 0.88 + 0.12 * p
        ):
            b = a * ramp(t, 120.78, 121.25)
            box(-391, -91, 782, 193, 43, black, b * 0.62)
            box(-391, -100, 782, 193, 43, "EAFFF8", b * 0.99)
            symbol(-347, -37, 58, b)
            txt("Freedom SuperApp", -255, -20, 37, "121D26", 750, b)
            txt("сейчас", 342, -23, 26, "516561", 550, b, "r")
            txt("Для вас есть новое предложение", -255, 36, 35, "1A393C", 450, b, limit=600)
            if t > 123.06:
                f = clip((t - 123.06) / 1.26)
                dot(187, 21, 18 + 98 * f, green, b * (1 - f), 4)
                dot(187, 21, 28 + 80 * f, green, b * (1 - f) * 0.38)
    with local(-470 * v, 0):
        tag("ПРОДВИЖЕНИЕ    /    2026", 117, 236, a)
        rise("1 277", 106, 426, 175, t, 119.88, a, "grad", 750, dy=152)
        rise("push-кампаний", 115, 519, 76, t, 120.12, a, white, 650)
        ln(115, 597, 115 + 757 * seq(t, 120.65, 122.13), 597, sub, 0.3 * a)
        rise("119,9 млн", 110, 726, 87, t, 120.99, a, ice, 650, dy=90)
        rise("отправок", 562, 724, 41, t, 121.23, a, sub, 450)
        rise("1 423 000", 110, 877, 87, t, 122.24, a, ice, 650, dy=92)
        rise("переходов в продукты", 562, 874, 41, t, 122.38, a, sub, 450, limit=470)


def comms(t):
    a = gate(t, 112.28, 120.45, 0.74)
    if a > 0.001:
        k = ramp(t, 119.11, 120.6)
        tag("FREEDOM PROFILE    /    CVM", 118, 226, a)
        rise("Цикл пакетной кампании", 110, 342, 80, t, 112.51, a, white, 650, dy=95)
        for j, (title, val, n, color) in enumerate(
            [("Раньше", "11–15 дней", 15, grey), ("Сейчас", "2–3 дня", 3, mint)]
        ):
            st = 112.66 + 1.72 * j
            y = 543 + 219 * j - 480 * k
            d = gate(t, st, 120.35, 0.55) * a
            rise(title, 117, y - 76, 34, t, st, d, sub, 450)
            rise(val, 110, y + 24, 91, t, st + 0.18, d, color, 750, dy=96)
            for i in range(15):
                q = seq(t, st + 0.17 + i * 0.053, st + 0.93 + i * 0.053)
                cx = 635 + i * 77
                cy = y - 23 + 54 * (1 - q)
                if i < n:
                    b = q * d
                    color2 = "486269" if not j else "1EECAA"
                    box(
                        cx,
                        cy - 46,
                        66,
                        92,
                        15,
                        color2,
                        b * (0.96 if (i < 10 and j == 0 or i < 2 and j == 1) else 0.47),
                    )
                    box(cx, cy - 46, 66, 92, 15, color, b * 0.56, 1.6)
                    ln(cx + 10, cy - 17, cx + 56, cy - 17, color, b * 0.61)
                    for l in [17, 49]:
                        ln(cx + l, cy - 51, cx + l, cy - 37, color, b * 0.81, 5)
                    dot(cx + 33, cy + 14, 7, black if j else white, b * 0.72)
                else:
                    ln(cx + 11, cy, cx + 43, cy, grey, q * d * 0.32, 2)
        rise(
            "Результаты доступны на следующий день после запуска",
            116,
            956,
            43,
            t,
            116.33,
            a,
            ice,
            550,
            dy=60,
        )
    if t > 119.47:
        pushshow(t, gate(t, 119.47, 126.57, 0.71))


def orbital(t, x, y, a, r=1):
    with local(x, y, 0, r):
        glow(0, 0, 360, 312, "26FAC2", a * 0.53)
        for j in range(23):
            an = j / 23.0
            p = paint(mint, a * (0.38 + 0.35 * cos(an * 8 + t * 1.95)), 2.7)
            p.setShader(
                shader(
                    -140, -130, 151, 143, "75E1FF", "20FFAA", a * (0.58 + 0.27 * cos(an * 10 + t * 1.95))
                )
            )
            with local(0, 0, an * 182 + t * 36):
                w = 130 + 15 * sin(t * 1.3 + j * 0.2)
                h = 66 + 25 * sin(an * 6.28 + t * 2.4)
                C.drawOval(sk.Rect.MakeXYWH(-w, -h, 2 * w, 2 * h), p)
                dot(cos(t + j) * w, sin(t + j) * h, 3, white, 0.73 * a)
        for i in range(5):
            l = [17, 31, 45, 31, 17][i] * (0.78 + 0.22 * sin(6 * t + i * 1.47))
            box(-44 + i * 19, -l, 12, l * 2, 6, white, a)


def agent(t):
    a = gate(t, 125.69, 135.56, 0.65)
    if a <= 0.001:
        return
    out = ramp(t, 134.37, 135.54)
    tag("ПЛАНЫ НА 2027 ГОД", 118, 212, a)
    rise("Кампании с ИИ-агентами Accelera", 110, 322, 81, t, 125.96, a, white, 650, limit=1670, dy=96)
    with local(960, 565, 0, 1 + 0.44 * out):
        for i in range(2):
            p0 = -511 if i == 0 else 144
            p1 = p0 + 377
            ts = 126.99 + 2.73 * i
            for line in range(5):
                k = (line - 2) * 39
                f = [(p0, 0), (p0 + 114, k), (p1 - 103, k), (p1, 0)]
                g = ramp(t, ts, ts + 0.68)
                spline(f, mint, 0.43 * a * g, 1.8, seq(t, ts, ts + 1.13))
                if g > 0.1:
                    pulse(f, t - ts - line * 0.135, mint, a * g * 0.83, 1.48)
        q = seq(t, 126.16, 127.32)
        with local(-603, 0, 0, 0.61 + 0.39 * q):
            b = a * q
            glow(0, 0, 209, 204, "008E80", 0.52 * b)
            box(-79, -92, 158, 184, 21, a=b, grad=("265858", "133C43"))
            box(-79, -92, 158, 184, 21, mint, b * 0.82, 3)
            for j in range(4):
                ll = [52, 71, 57, 40][j]
                g = seq(t, 126.41 + 0.13 * j, 127.14 + 0.13 * j)
                dot(-46, j * 35 - 55, 5, mint, b * g)
                ln(-26, j * 35 - 55, -26 + ll * g, j * 35 - 55, white, b * 0.91 * g, 5)
        w = seq(t, 127.54, 129.05)
        orbital(t, 0, 0, a * w, 0.4 + 0.6 * w + 0.05 * cos(t * 2))
        p = seq(t, 130.09, 131.44)
        drawPerson(606, 0, 98 * p, a * p)
        v = seq(t, 131.86, 132.56)
        if v > 0:
            with local(678, 66, 0, v):
                dot(0, 0, 48, green, a)
                dot(0, 0, 48, ice, a, 2.8)
                poly([(-21, 0), (-6, 15), (23, -14)], black, a, 8)
    for j, (x, ts, h, l) in enumerate(
        [
            (357, 126.22, "Freedom Profile", "Заявка партнёра"),
            (960, 127.85, "ИИ-агенты", "Аудитория, текст и сценарий"),
            (1566, 130.25, "Сотрудник", "Проверка и запуск"),
        ]
    ):
        rise(h, x, 796 + 120 * out, 48, t, ts, a, mint if j == 1 else white, 650, "m")
        rise(l, x, 855 + 120 * out, 34, t, ts + 0.17, a, sub, 450, "m")
    rise("Данные остаются внутри Банка", 960, 997, 32, t, 131.76, a, ice, 550, "m", dy=44)


def outro(t):
    a = gate(t, 134.53, 145.19, 0.83)
    if a > 0.001:
        q = seq(t, 134.58, 136.56)
        u = ramp(t, 137.44, 138.7)
        g = ramp(t, 143.96, 145.2)
        x = 1386 + 268 * (1 - q) + 11 * u + 580 * g
        y = 603 + 76 * (1 - q) + 44 * math.sin(t * 1.4)
        glow(x, y, 783, 812, "17C484", 0.25 * a)
        swirl(t, x, y, 520, 178, -17, a * 0.87)
        for j, color in enumerate(["11BE94", "4BFFB4", "95FFDD"]):
            dt = 134.58 + j * 0.15
            p = seq(t, dt, dt + 1.28)
            glasslayer(
                x,
                y + (1 - j) * (188 - 63 * u + 10 * sin(t * 2.2)) + 316 * (1 - p),
                1.52 + 0.26 * p + 0.11 * u,
                color,
                p * a,
                -18 * (1 - p) + 3 * cos(t * 1.04),
            )
        for i, k in enumerate([1, 6, 10, 13, 16, 22]):
            beta = (i / 6) * 2 * pi + t * 0.24
            off = (i - 2.5) * 4
            d = seq(t, 135.7 + i * 0.13, 137 + i * 0.13)
            with local(x, y, -17):
                xx = cos(beta) * (486 + 95 * (1 - d))
                yy = sin(beta) * 215
                icon(
                    k,
                    xx,
                    yy,
                    (82 + 29 * sin(beta) + i * 1.6) * d,
                    a * d,
                    17 + off + 5 * sin(t * 1.4 + i),
                )
        with local(-470 * g, 0):
            tag("PRODUCT LAYER    /    ПЛАН ЗАПУСКА", 112, 267 - 41 * u, a)
            rise("Январь 2027", 101, 503 - 131 * u, 112, t, 134.96, a, white, 750, dy=123)
            rise(
                "Первая версия кабинета партнёра",
                112,
                602 - 152 * u,
                44,
                t,
                135.43,
                a,
                ice,
                550,
                limit=733,
                dy=60,
            )
            ln(114, 541, 114 + 644 * u, 541, grey, 0.43 * a * u)
            rise("Срок типовой интеграции", 114, 636, 39, t, 137.69, a, sub, 550)
            rise("Сейчас   3–4 месяца", 114, 717, 42, t, 138.23, a, grey, 550)
            rise("1–1,5 месяца", 105, 871, 104, t, 139.41, a, "grad", 750, dy=128)
            rise("Целевой срок", 114, 951, 42, t, 139.84, a, ice, 550)
    if t > 144.25:
        q = seq(t, 144.28, 146.04)
        a = ramp(t, 144.28, 145.12)
        hero(
            t,
            1502 + 532 * (1 - q) - 17 * (t - 145),
            673 + 315 * (1 - q) + 16 * cos(t * 1.35),
            1040 + 18 * (t - 145),
            a,
        )
        symbol(110, 103, 46, a)
        txt("Freedom Bank", 176, 149, 42, white, 650, a)
        tag("ОРИЕНТИР НА 2027 ГОД", 112, 340, a)
        rise("10 млн", 93, 608, 243, t, 144.79, a, "grad", 750, dy=208)
        rise("пользователей", 109, 733, 86, t, 145.21, a, white, 650, dy=99)
        rise("Freedom SuperApp", 111, 839, 85, t, 145.38, a, white, 650, dy=99)
