"""SuperApp product launches, pp. 6–7 of the December board brief.
Local time resets for each cue. Keep the final composition alive for a manual hold.
"""

from math import atan2, cos, degrees, pi, sin

import movie as m
from movie import (
    black,
    blue,
    box,
    dot,
    glow,
    green,
    grey,
    ice,
    icon,
    lerp,
    ln,
    local,
    mask,
    mint,
    mobile,
    perspective,
    pic,
    poly,
    pulse,
    ramp,
    rise,
    seq,
    spline,
    sub,
    swirl,
    symbol,
    tag,
    txt,
    white,
)

gold = "FFD89F"


def line(t, start, y, w, a=1):
    q = seq(t, start, start + 1.65)
    ln(116, y, 116 + w * q, y, grey, 0.38 * a * q)


def world_legend(t, x, y, a, rot, turn):
    # Guilloché lines move across the premium card with the viewing angle.
    with local(x, y, rot, 1.06):
        perspective(766, 466, turn, -4, 2450)
        for i in range(5, 0, -1):
            box(-383 + i * 0.6, -233 + i, 766, 466, 37, "AC976B", 0.56 * a)
        box(-383, -233, 766, 466, 37, a=a, grad=("302D2A", "090C12"))
        with local():
            mask(-383, -233, 766, 466, 37)
            for j in range(41):
                u = j / 40
                p = (
                    (-418, 52 + 229 * u),
                    (-110, 231 + 240 * u),
                    (145, -526 + u * 465 + 32 * cos(t * 0.84)),
                    (445, -78 + 261 * u),
                )
                spline(p, gold, (0.11 + 0.28 * u) * a, 1.25)
            glow(-221 + 325 * sin(t * 0.51), -188, 395, 440, "D6B173", 0.24 * a)
            glow(322, 203, 496, 337, "9D662D", 0.27 * a)
        box(-383, -233, 766, 466, 37, gold, 0.67 * a, 1.9)
        symbol(-326, -175, 48, a)
        txt("FREEDOM BANK", -263, -127, 35, white, 750, a)
        m.chip(-325, -45, a)
        txt("WORLD LEGEND", -321, 167, 36, gold, 550, a, tr=0.05)
        dot(204, 124, 56, "F44126", a)
        dot(270, 124, 56, "FFA40C", 0.88 * a)


def cards(t):
    p = seq(t, 0, 2.5)
    sw = ramp(t, 7.14, 8.59)
    x = 1410 + 372 * (1 - p)
    y = 557 + 11 * sin(t * 0.99)
    glow(x, y, 795, 636, "158368", 0.38 * p * (1 - sw))
    glow(x, y, 717, 636, "8F6328", 0.35 * sw)
    swirl(0.68 * t, x, y, 534, 195, -22, 0.82 * p * (1 - sw))
    if sw < 1:
        b = p * (1 - sw)
        # Fan out the cards. Bring the dark edge toward the audience for a match cut.
        d = seq(t, 0.6, 3.08)
        m.bankcard(
            t,
            x + 55 * d + 368 * sw,
            y - 86 * d - 82 * sw,
            713,
            b,
            -14 + 3 * cos(t * 0.7),
            -9 - 9 * d,
            True,
        )
        m.bankcard(
            t,
            x - 25 * d + 65 * sw,
            y + 90 * d + 46 * sw,
            772,
            b,
            17 - 6 * sin(0.49 * t) + 57 * sw,
            7 * d + 2 * sin(0.7 * t) - 8 * sw,
        )
        b = p * (1 - ramp(sw, 0, 0.50))
        with local(0, -100 * sw):
            tag("БАНКОВСКИЕ ПРОДУКТЫ", 116, 244, b)
            rise("Социальная", 107, 388, 105, t, 0.16, b, white, 750, dy=103)
            rise("карта", 107, 506, 118, t, 0.36, b, "grad", 750, dy=107)
            rise("Выпуск и управление в SuperApp", 116, 597, 47, t, 0.83, b, sub, 550, limit=820)
            line(t, 1.65, 664, 785, b)
            rise("Student Card", 114, 764, 57, t, 2.05, b, white, 650)
            rise("14–15 лет", 504, 763, 42, t, 2.36, b, ice, 550, limit=345)
            rise("Travel Card × Air Astana", 113, 875, 54, t, 4.23, b, white, 650)
            rise("Кешбэк и баллы Nomad Club", 116, 942, 39, t, 4.46, b, sub, 450)
    if sw:
        v = seq(t, 7.49, 10.44)
        # Fine golden arcs suggest airport routes.
        for j in range(4):
            pts = (
                (959, 770 + 51 * j),
                (1140, 1045 + 21 * j),
                (2179, 260 + 12 * j),
                (1521, 210 - 17 * j),
            )
            spline(pts, gold, sw * 0.26, 1.6, v)
            if v > 0.99:
                pulse(pts, t + j * 0.78, gold, 0.7 * sw, 5.7 + j * 0.5)
        world_legend(
            t,
            x + 143 * (1 - v),
            y + 11,
            ramp(sw, 0, 0.69),
            -10 + 3 * sin(t * 0.68),
            -70 + v * 60 + 5 * sin(t * 0.87),
        )
        sw = ramp(sw, 0.5, 1)
        tag("ПРЕМИАЛЬНЫЕ КАРТЫ", 116, 244, sw, fg=gold)
        rise("Premium", 106, 394, 124, t, 7.72, sw, white, 750, dy=120)
        rise("Banking", 106, 525, 134, t, 7.95, sw, gold, 750, dy=134)
        rise("Mastercard World Legend", 116, 622, 57, t, 8.68, sw, white, 550, limit=780)
        line(t, 9.25, 700, 730, sw)
        rise("Сервисы в аэропортах", 115, 797, 41, t, 10.07, sw, sub, 450)
        rise(
            "LoungeKey, Fast Track, VIP/CIP Lounge", 114, 882, 44, t, 10.69, sw, gold, 650, limit=837
        )


def coin(x, y, z, lean, twist, sheen, a):
    # A short cylinder with a brushed brass edge and a raised rim.
    with local(x, y, twist, z):
        m.C.scale(1, lean)
        for j in range(6, -1, -1):
            offset = 5 * j / lean
            p = m.paint(gold, a)
            p.setShader(
                m.sk.GradientShader.MakeLinear(
                    [(-147, 0), (147, 0)],
                    [m.col(c, a) for c in ("805736", "F4D08B", "815032", "FFEDB5", "875533")],
                    [0, 0.16, 0.61, 0.8, 1],
                )
            )
            m.C.drawCircle(0, offset, 148, p)
        for j in range(42):
            phi = (j + 0.5) * pi / 42
            px = 148 * cos(phi)
            py = 148 * sin(phi)
            ln(px, py, px, py + 29 / lean, "6E4122", 0.51 * a, 2.1)
        p = m.paint(gold, a)
        p.setShader(m.shader(-147, -55, 147, 72 + 76 * sheen, "FDEBC3", "CC9050", a))
        m.C.drawCircle(0, 0, 148, p)
        dot(0, 0, 146, "FFF9DB", 0.85 * a, 4)
        dot(0, 0, 126, "A0723B", 0.86 * a, 4)
        dot(0, 2, 123, "FFF3C7", 0.77 * a, 3)
        for dy, c in [(5, "FFF0BC"), (0, "986838")]:
            ln(-51, -62 + dy, 51, -62 + dy, c, a, 14)
            ln(-51, -30 + dy, 51, -30 + dy, c, a, 14)
            ln(0, -30 + dy, 0, 70 + dy, c, a, 17)
        glow(91 * sheen, -85, 131, 93, "FFFEDF", 0.52 * a)


def savings(t):
    p = seq(t, 0, 2.1)
    sw = ramp(t, 6.28, 7.49)
    if sw < 1:
        b = p * (1 - sw)
        x = 1421 + 218 * (1 - p) + 282 * sw
        glow(x, 628, 670, 533, "B4833A", 0.31 * b)
        swirl(t * 0.72, x, 688, 435, 132, -8, 0.88 * b)
        glow(x, 896, 428, 54, "E5BF86", 0.16 * b)
        # The coins settle in rhythm as deposits earn daily rewards.
        for i in range(9):
            start = 0.14 + 0.36 * i
            v = ramp(t, start, start + 0.88)
            if not v:
                continue
            coin(
                x + 9 * sin(i * 3) + (1 - v) * 126,
                824 - i * 36 - min(562, 548 - i * 36) * (1 - v),
                1.19,
                0.41 + 0.48 * (1 - v),
                -23 * (1 - v),
                sin(t * 0.91 + i * 0.16),
                b * min(1, v * 4),
            )
        u = seq(t, 3.43, 4.96)
        if u:
            coin(
                x + 90 + 35 * sin(0.76 * t),
                289 + 13 * cos(t * 1.71) - 54 * (1 - u),
                1.11,
                0.93,
                -18 + 8 * sin(t),
                cos(t * 1.23),
                b * u,
            )
        b = p * (1 - ramp(sw, 0, 0.53))
        with local(0, -105 * sw):
            tag("ДЕПОЗИТЫ И КРЕДИТОВАНИЕ", 116, 234, b)
            rise("«Копилка»", 102, 416, 130, t, 0.28, b, gold, 750, dy=127)
            rise("Вознаграждение каждый день", 115, 511, 52, t, 0.72, b, white, 550, limit=846)
            line(t, 1.33, 580, 793, b)
            rise("Депозит «Успех»", 114, 697, 65, t, 1.96, b, white, 650, dy=82)
            rise("Открытие и закрытие онлайн", 115, 770, 43, t, 2.28, b, sub, 450)
            rise("Оплата в рассрочку и кредит", 114, 894, 54, t, 3.85, b, mint, 650, limit=858)
            rise("Без визита в отделение", 116, 960, 40, t, 4.09, b, sub, 450)
    if sw:
        x = 1421 + 151 * (1 - sw)
        glow(x, 599, 664, 605, "0A8C6F", 0.41 * sw)
        receipt(t - 6.6, x, 565 + 13 * sin(0.84 * t), ramp(sw, 0, 0.79))
        sw = ramp(sw, 0.5, 1)
        tag("СЕРВИСЫ ДЛЯ САМОЗАНЯТЫХ", 116, 239, sw)
        rise("Приём оплаты", 107, 424, 105, t, 6.75, sw, white, 750, dy=110)
        rise("по QR и счетам", 107, 548, 105, t, 6.98, sw, "grad", 750, dy=106)
        line(t, 7.73, 645, 801, sw)
        for i, s in enumerate(
            ("Карта для самозанятых", "Фискализация платежей", "Уплата налогов в SuperApp")
        ):
            v = seq(t, 8.26 + i * 1.38, 9.4 + i * 1.38)
            y = 749 + i * 95
            tick(139, y - 16, 22, v)
            rise(s, 191, y, 48, t, 8.3 + i * 1.38, sw, white, 550)


def tick(x, y, r, a):
    dot(x, y, r, mint, 0.14 * a)
    dot(x, y, r, mint, 0.78 * a, 2.5)
    poly(
        [(x - 0.47 * r, y), (x - 0.12 * r, y + 0.33 * r), (x + 0.45 * r, y - 0.35 * r)], mint, a, 3.9
    )


def qr(x, y, w, c, a):
    # Decorative QR motif. It encodes no account, URL or payment.
    s = w / 25
    with local(x, y, 0, s):
        for i, j in ((0, 0), (18, 0), (0, 18)):
            box(i + 0.5, j + 0.5, 6, 6, 0.95, c, a, 0.92)
            box(i + 2, j + 2, 3, 3, 0.7, c, a)
        for i in range(25):
            for j in range(25):
                if (i < 8 and j < 8) or (i >= 17 and j < 8) or (i < 8 and j >= 17):
                    continue
                v = i + 31 * j + 1
                if (v * v * 331 + v * 903 + 23) % 191 < 100:
                    box(i + 0.012, j + 0.012, 0.976, 0.976, 0.22, c, a)


def receipt(t, x, y, a):
    u = seq(t, 0, 1.8)
    v = ramp(t, 2.36, 3.37)
    with local(x, y + 309 * (1 - u), -8 + 12 * u + sin(t * 0.93), 0.91 + 0.09 * u):
        perspective(520, 728, 19 - 29 * u, -3)
        box(-260, -354, 520, 721, 34, black, 0.36 * a)
        box(-260, -364, 520, 726, 34, a=a, grad=("F2FFF8", "BCE9DA"))
        for j in range(20):
            dot(-247 + j * 26, 364, 9, "0B2323", a)
        symbol(-203, -299, 48, a)
        txt("Freedom Bank", -132, -252, 42, "0C302B", 750, a)
        qr(-164, -175, 328, "0C4338", a)
        glow(0, -173 + 335 * v, 286, 54, green, 0.55 * a * sin(v * pi))
        ln(-204, -173 + 335 * v, 204, -173 + 335 * v, green, a * sin(v * pi), 6)
        for j in range(20):
            ln(-212 + 21 * j, 216, -201 + 21 * j, 216, "356A58", a * 0.55, 2)
        txt(
            "Оплата по QR" if v < 0.5 else "Оплата принята",
            0,
            307,
            46,
            "0C4435",
            650,
            a * abs(1 - 2 * v),
            "m",
        )
        if v:
            with local(201, 190, 0, v):
                dot(0, 0, 76, "0C9C74", a)
                dot(0, 0, 76, white, a, 6)
                poly([(-33, 0), (-9, 23), (35, -26)], white, a, 11)


def globe(t, x, y, r, a):
    # An orthographic graticule. Hide points on the far hemisphere.
    glow(x, y, r * 1.85, r * 1.85, "0F7C74", 0.44 * a)
    dot(x, y, r, "103437", 0.5 * a)
    dot(x, y, r, mint, 0.48 * a, 2)
    with local(x, y, -21):
        for i in range(-8, 9):
            lat = i * pi / 18
            h = r * cos(lat)
            k = r * sin(lat)
            ln(-h, k, h, k, ice, 0.14 * a, 1.5)
        for i in range(17):
            angle = (i * pi / 17 - 0.15 * t) % pi - pi / 2
            pts = [(r * sin(angle) * cos(j * pi / 40), r * sin(j * pi / 40)) for j in range(-20, 21)]
            poly(pts, ice, 0.17 * a, 1.5)
        for i in range(10):
            th = t * 0.33 + i * 0.6283
            dot(r * cos(th), r * sin(th), 3.4, ice, 0.6 * a)


def bank(x, y, z, a):
    with local(x, y, 0, z):
        dot(0, 0, 46, "0C2728", a)
        dot(0, 0, 46, mint, 0.52 * a, 2)
        poly([(-24, -9), (0, -24), (24, -9)], ice, a, 0, True)
        for j in (-16, 0, 16):
            ln(j, -3, j, 14, ice, a, 4)
        ln(-24, 21, 24, 21, ice, a, 4)


def payments(t):
    q = seq(t, 0, 1.9)
    sw = ramp(t, 7.27, 8.63)
    x = 1293 + 109 * sw + 268 * (1 - q)
    y = 564
    r = 331 + 12 * sin(0.8 * t) - 34 * sw
    if sw < 1:
        b = q * (1 - sw)
        globe(t, x, y, r, b)
        b = q * (1 - ramp(sw, 0, 0.50))
        with local(0, -111 * sw):
            tag("МЕЖДУНАРОДНЫЕ ПЛАТЕЖИ", 116, 245, b)
            rise("Freedom Send", 107, 414, 110, t, 0.22, b, white, 750, dy=112, limit=800)
            rise("Три новых направления", 114, 508, 57, t, 0.79, b, mint, 550)
            line(t, 1.65, 600, 727, b)
            rise("Alipay+ и Antom", 113, 711, 58, t, 3.19, b, white, 650)
            rise("Оплата и возвраты на Taobao", 115, 778, 43, t, 3.4, b, sub, 450)
            rise("SWIFT в долларах США", 112, 896, 56, t, 5.17, b, ice, 650)
        b = q * (1 - sw)
        x0 = x - 232
        for j, country in enumerate(("Китай", "Кыргызстан", "Узбекистан")):
            st = 0.65 + j * 0.64
            v = seq(t, st, st + 1.54)
            xx = x + 131 + (j % 2) * 68
            yy = y - 228 + j * 228
            pts = ((x0, y), (x0 + 88, y - 208 + j * 136), (xx - 153, yy - 115), (xx, yy))
            spline(pts, mint, 0.75 * b, 3.1, v)
            if v > 0.99:
                pulse(pts, t + 0.36 * j, mint, b, 2.06, 2)
            else:
                dot(*m.bez(*pts, v), 6, mint, b)
            dot(xx, yy, 11, mint, b * v)
            glow(xx, yy, 40, 40, mint, 0.82 * v * b)
            rise(country, xx + 37, yy + 15, 49, t, st + 0.52, b, white, 650, limit=1828 - xx - 37)
        glow(x0, y, 203, 196, green, b * 0.59)
        dot(x0, y, 76, "103B37", b)
        dot(x0, y, 76, mint, b, 3)
        symbol(x0 - 32, y - 39, 64, b)
    if sw:
        a = sw
        sw = ramp(a, 0.48, 1)
        tag("ПЛАТЁЖНАЯ ИНФРАСТРУКТУРА", 116, 231, sw)
        rise("Единый", 108, 379, 101, t, 7.69, sw, white, 750, dy=99)
        rise("межбанковский QR", 109, 488, 94, t, 7.98, sw, "grad", 750, limit=889, dy=97)
        rise("Сначала 3–4 банка", 115, 615, 55, t, 8.62, sw, grey, 550)
        rise("Теперь почти все банки,", 115, 712, 56, t, 10.29, sw, white, 650)
        rise("подключённые к НПК", 115, 780, 56, t, 10.49, sw, white, 650)
        line(t, 11.57, 844, 800, sw)
        rise("«Мой QR» и выставление счетов онлайн", 111, 927, 43, t, 12.1, sw, ice, 550, limit=875)
        sw = ramp(a, 0, 0.69)
        glow(x, y, r * 2, r * 2, "0A8F69", 0.36 * sw)
        dot(x, y, 339, mint, 0.32 * sw, 2)
        dot(x, y, 384, ice, 0.16 * sw, 1.5)
        for j in range(12):
            ang = pi * j / 6 + 0.087 * t
            st = 8 + (j // 3) * 0.111 if j % 3 == 0 else 10.13 + 0.16 * j
            v = seq(t, st, st + 0.99)
            if not v:
                continue
            xx = x + 339 * cos(ang)
            yy = y + 339 * sin(ang)
            pts = (
                (x, y),
                (x + 184 * cos(ang + 0.21), y + 184 * sin(ang + 0.21)),
                (x + 257 * cos(ang - 0.19), y + 257 * sin(ang - 0.19)),
                (xx, yy),
            )
            spline(pts, mint, 0.61 * sw, 1.8, v)
            if v > 0.99:
                pulse(pts, t + 0.17 * j, mint, sw * 0.71, 2.47, 1)
            bank(xx, yy, v, v * sw)
        with local(x, y, 0, 0.64 + 0.36 * sw):
            box(-174, -174, 348, 348, 53, "EEFFF9", sw)
            qr(-138, -138, 276, "083F38", sw)
            u = ramp(t, 8.65, 10.76)
            yy = lerp(-139, 139, u)
            glow(0, yy, 213, 45, mint, 0.78 * sin(pi * u) * sw)
            ln(-154, yy, 154, yy, green, sw * sin(pi * u), 5)


def biometrics(t, x, y, a):
    v = ramp(t, 1.55, 4.0)
    with local(x, y, 0, 0.67 + 0.33 * a):
        box(-141, -141, 282, 282, 67, "0D3131", a * 0.96)
        box(-141, -141, 282, 282, 67, mint, a * 0.73, 2)
        # Four corner brackets surround a moving depth scan.
        for j in range(4):
            with local(0, 0, 90 * j):
                poly([(-57, -97), (-78, -97), (-97, -78), (-97, -57)], mint, a, 5)
        with local(0, 0, 0, max(0.001, 1 - v)):
            ln(-35, -37, -35, -15, ice, a * (1 - v), 7)
            ln(35, -37, 35, -15, ice, a * (1 - v), 7)
            poly([(1, -39), (1, 8), (-7, 12)], ice, a * (1 - v), 6)
            spline(((-42, 35), (-18, 64), (18, 64), (42, 35)), ice, a * (1 - v), 6)
            yy = 76 * sin(3 * t)
            glow(0, yy, 122, 26, mint, 0.7 * a * (1 - v))
            ln(-76, yy, 76, yy, mint, a * (1 - v), 3)
        if v:
            with local(0, 0, 0, v):
                glow(0, 0, 114, 114, green, a * 0.37)
                poly([(-53, 1), (-14, 39), (60, -39)], mint, a * v, 12)


def experience(t):
    q = seq(t, 0, 2.23)
    sw = ramp(t, 6.41, 7.78)
    x = 1427 + 433 * (1 - q) - 884 * sw
    y = 584 + 17 * cos(t * 0.72)
    glow(x, y, 629, 716, "12866D", 0.42 * q)
    swirl(t * 0.77, x, y, 488, 169, -24 + 44 * sw, q * 0.85)
    with local(x, y, -6 + 12 * sw + sin(t * 0.65)):
        perspective(611, 1047, 21 - 10 * q - 22 * sw, -1, 3000)
        pic(56, -286, -469, 572, None, q)
    if sw < 1:
        b = q * (1 - sw)
        if t > 1.04:
            biometrics(t - 1.04, x + 190, y + 127 + 22 * sin(t), seq(t, 1.04, 2.26) * b)
        b = q * (1 - ramp(sw, 0, 0.50))
        with local(-255 * sw, 0):
            tag("КЛИЕНТСКИЙ ОПЫТ И БЕЗОПАСНОСТЬ", 116, 237, b)
            rise("Новый", 106, 387, 112, t, 0.19, b, white, 750, dy=104)
            rise("главный экран", 105, 513, 111, t, 0.37, b, "grad", 750, limit=874, dy=100)
            rise("Обновили регистрацию", 115, 613, 52, t, 0.84, b, sub, 550)
            line(t, 1.26, 684, 779, b)
            rise("Биометрическая проверка Liveness", 115, 772, 45, t, 1.93, b, white, 550, limit=855)
            rise("Доверенное лицо онлайн", 115, 852, 45, t, 3.26, b, white, 550)
            rise("Электронная очередь по QR", 115, 932, 45, t, 4.43, b, white, 550)
    if sw:
        sw = ramp(sw, 0.59, 1)
        with local(125 * (1 - sw), 0):
            tag("НОВЫЕ ВОЗМОЖНОСТИ", 955, 230, sw)
            for j, (title, caption) in enumerate(
                (
                    ("Freedom Рейтинг", "Учитывает финансовую историю и активность"),
                    ("SmartNation", "Онлайн-дневник для студентов"),
                    ("Детский SuperApp", "Оплата покупок по QR"),
                )
            ):
                st = 7.04 + j * 1.99
                y = 392 + j * 230
                rise(title, 948, y, 79, t, st, sw, "grad" if not j else white, 650, limit=862, dy=84)
                rise(caption, 955, y + 75, 41, t, st + 0.29, sw, sub, 450, limit=849)
                if j < 2:
                    ln(
                        955,
                        y + 138,
                        955 + 829 * seq(t, st + 0.6, st + 2.1),
                        y + 138,
                        grey,
                        sw * 0.36,
                    )


def flight(t, pts, a):
    q = m.clip(t / 5.4)
    spline(pts, ice, 0.21 * a, 2)
    spline(pts, mint, 0.88 * a, 3, q)
    if not 0 < q < 1:
        return
    x, y = m.bez(*pts, q)
    u, v = m.bez(*pts, min(1, q + 0.01))
    with local(x, y, degrees(atan2(v - y, u - x))):
        glow(0, 0, 82, 66, mint, 0.58 * a)
        poly(
            [
                (39, 0),
                (26, -8),
                (8, -8),
                (-17, -43),
                (-26, -43),
                (-13, -7),
                (-30, -5),
                (-44, -18),
                (-49, -18),
                (-44, 0),
                (-49, 18),
                (-44, 18),
                (-30, 5),
                (-13, 7),
                (-26, 43),
                (-17, 43),
                (8, 8),
                (26, 8),
            ],
            white,
            a,
            0,
            True,
        )


def lifestyle(t):
    v = seq(t, 0, 2.04)
    sw = ramp(t, 7.25, 8.63)
    if sw < 1:
        x = 1377 + 292 * (1 - v) + 390 * sw
        y = 592 + 12 * sin(t)
        b = v * (1 - sw)
        glow(x, y, 628, 653, "2175BC", 0.45 * b)
        flight(t - 0.34, ((860, 721), (941, -5), (1635, 52), (1937, 658)), b)
        with local(x, y, 8 - 5 * v + sin(0.61 * t)):
            perspective(626, 1073, 23 * v - 28, 0)
            pic(65, -292, -485, 584, None, b)
        icon(16, x - 224, y - 138, 185, b, -11 + 3 * sin(t))
        icon(2, x + 223, y + 151, 160, b, 11 - 3 * sin(0.94 * t))
        b = v * (1 - ramp(sw, 0, 0.51))
        with local(0, -113 * sw):
            tag("ПУТЕШЕСТВИЯ И СВЯЗЬ", 116, 228, b)
            rise("3 млн", 100, 449, 186, t, 0.3, b, "grad", 750, dy=178)
            rise("вариантов для бронирования", 115, 529, 52, t, 0.76, b, white, 550)
            rise("отелей", 115, 592, 52, t, 0.92, b, white, 550)
            line(t, 1.82, 664, 757, b)
            rise("210+", 104, 831, 133, t, 2.74, b, ice, 750, dy=133)
            rise("стран с eSIM 2.0", 412, 824, 55, t, 3.16, b, white, 550, limit=455)
            rise(
                "Доступ к SuperApp вне лимита трафика", 114, 924, 41, t, 4.19, b, sub, 450, limit=828
            )
    if sw:
        # The app illustrations belong to the original shareholder report.
        x = 1410 + 188 * (1 - sw)
        y = 560 + 11 * cos(0.58 * t)
        glow(x, y, 651, 669, "159F85", 0.42 * sw)
        dot(x, y, 333, mint, 0.20 * sw, 2)
        dot(x, y, 270, ice, 0.16 * sw, 2)
        with local(x, y, -6 + 2 * sin(t), 0.64 + 0.36 * sw):
            pic("hero", -205, -192, 410, None, sw)
        for j, k in enumerate((14, 17, 22, 18, 24, 20, 21, 8)):
            th = pi * j / 4 + 0.13 * (t - 7.7)
            q = seq(t, 7.55 + j * 0.29, 8.83 + j * 0.29)
            if not q:
                continue
            r = 339 * q + 14 * sin(0.7 * t + j)
            icon(k, x + r * cos(th), y + r * sin(th), q * (151 + 22 * sin(th)), q * sw, 8 * cos(th))
        a = ramp(sw, 0.51, 1)
        tag("ПОВСЕДНЕВНЫЕ СЕРВИСЫ", 116, 231, a)
        for j, (title, caption) in enumerate(
            (
                ("Страхование", "Пенсионный аннуитет и КАСКО PRO"),
                ("Еда и покупки", "Freedom Food, Freedom Restaurants и Friends"),
                ("Развлечения", "Перепродажа билетов через Ticketon"),
            )
        ):
            st = 7.86 + j * 1.89
            yy = 379 + j * 229
            rise(title, 110, yy, 76, t, st, a, "grad" if j == 2 else white, 650, limit=807, dy=85)
            rise(caption, 115, yy + 75, 40, t, st + 0.28, a, sub, 450, limit=821)
            if j < 2:
                line(t, st + 0.71, yy + 136, 791, a)


def health(t):
    u = seq(t, 0, 2.23)
    v = ramp(t, 6.59, 7.96)
    x = 1411 + 358 * (1 - u)
    y = 589 + 6 * sin(0.63 * t)
    glow(x, y, 721, 758, "823277", 0.32 * u * (1 - v))
    glow(x, y, 707, 731, "0FAE7E", (0.23 + 0.11 * v) * u)
    swirl(t * 0.81, x, y, 492, 178, -17 + 0.9 * t, 0.76 * u)

    # Cross the phones as the story moves from appointments to other health services.
    def home():
        z = lerp(341, 398, v)
        mobile(
            25,
            x + 177 - 289 * v,
            y + 8 + 39 * (1 - v),
            z,
            9 - 14 * v + 0.85 * sin(t),
            -12 + 7 * v,
            u,
            2.16,
            0,
            1,
        )

    def physician():
        mobile(
            29,
            x - 141 + 325 * v,
            y + 42 * v,
            395 - 64 * v,
            -6 + 15 * v + sin(0.84 * t),
            -9 + 15 * v,
            u,
            2.16,
            0.55 * ramp(t, 2.31, 7.4),
        )

    if v < 0.38:
        home()
        physician()
    elif v > 0.62:
        physician()
        home()
    else:
        home()
        physician()
        m.C.saveLayer(None, m.sk.Paint(Alphaf=ramp(v, 0.38, 0.62)))
        home()
        m.C.restore()
    tag("МИНИ-ЭКОСИСТЕМЫ", 116, 223, u)
    rise("Моё здоровье", 106, 373, 110, t, 0.19, 1, white, 750, limit=816, dy=109)
    if v < 0.53:
        b = u * (1 - ramp(v, 0.02, 0.53))
        with local(0, -122 * v):
            rise("Запись к врачу через iDoctor", 115, 483, 49, t, 0.87, b, sub, 550, limit=778)
            rise("204", 103, 715, 207, t, 1.54, b, "grad", 750, dy=193)
            rise("медицинские", 511, 641, 52, t, 1.94, b, white, 550)
            rise("точки", 511, 710, 52, t, 2.07, b, white, 550)
            line(t, 2.57, 775, 747, b)
            rise("15", 107, 940, 146, t, 3.47, b, ice, 750, dy=145)
            rise("городов", 329, 927, 63, t, 3.82, b, white, 550)
    if v > 0.5:
        b = ramp(v, 0.5, 1)
        rise("Анализы, аптеки и Apple Health", 114, 494, 52, t, 7.24, b, white, 550, limit=830)
        rise("В ноябре запустили Freedom DNA", 114, 575, 48, t, 8.06, b, mint, 650, limit=833)
        line(t, 8.46, 644, 796, b)
        rise("На 3 декабря 2026 года", 115, 723, 36, t, 9.07, b, grey, 450)
        for j, (name, status) in enumerate(
            (("MED365", "закрытый запуск"), ("EmAI", "идёт интеграция"))
        ):
            st = 9.59 + j * 1.37
            yy = 825 + j * 94
            rise(name, 113, yy, 58, t, st, b, white, 650)
            rise(status, 429, yy - 3, 46, t, st + 0.21, b, ice, 550)


def car(t):
    q = seq(t, 0.07, 2.36)
    v = ramp(t, 6.21, 8.51)
    x = 1393 + 299 * (1 - q) + 39 * v
    y = 593 + 6 * sin(0.98 * t)
    glow(x, y, 747, 707, "226899", 0.49 * q)
    # Light trails pass behind the digital garage.
    for i in range(6):
        pts = (
            (817 - i * 5, 1024 + 34 * i),
            (1021, 388 + 59 * i),
            (1377, 1201 + 51 * i),
            (2026, 468 + 27 * i),
        )
        spline(pts, blue, 0.21 * q, 1.76)
        pulse(pts, t + i * 0.61, blue, 0.7 * q, 3.6 + 0.19 * i, 1)
    mobile(
        39,
        x,
        y,
        406 + 3 * v,
        -7 + 10 * v + 1.56 * sin(t * 0.68),
        7 - 13 * v,
        q,
        2.16,
        0.88 * ramp(t, 2.4, 8.75),
    )
    for j, (k, x1, y1) in enumerate(
        ((41, -296, -211), (42, 291, -128), (43, -279, 119), (44, 271, 205))
    ):
        st = 1.39 + 1.17 * j
        p = seq(t, st, st + 1.22)
        if p:
            icon(
                k,
                x + x1 * (0.6 + 0.4 * p),
                y + y1 + 18 * sin(0.82 * t + j),
                128 * p,
                p,
                (-1) ** j * 10 + 2 * sin(t),
            )
    tag("МИНИ-ЭКОСИСТЕМЫ", 116, 228, q)
    rise("Моё авто", 106, 388, 119, t, 0.21, 1, white, 750, dy=120)
    rise("Цифровой гараж", 113, 486, 64, t, 0.65, 1, "grad", 650)
    for j, s in enumerate(
        (
            "Документы, штрафы и страхование",
            "Техобслуживание и запчасти",
            "Парковки и платные дороги",
        )
    ):
        rise(s, 115, 596 + j * 73, 45, t, 1.39 + j * 1.29, 1, sub, 550, limit=812)
    line(t, 5.55, 795, 787)
    rise("Закрытое тестирование", 115, 867, 39, t, 6.17, 1, grey, 550)
    rise("План запуска — начало 2027 года", 111, 956, 53, t, 7.29, 1, mint, 650, limit=889)


def draw(t):
    for start, func in (
        (134, car),
        (120, health),
        (104, lifestyle),
        (90, experience),
        (74, payments),
        (60, savings),
        (44, cards),
    ):
        if t >= start:
            func(t - start)
            return
