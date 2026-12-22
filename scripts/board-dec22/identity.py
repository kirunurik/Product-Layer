from math import cos, sin

import movie as m
from movie import (
    dot,
    glow,
    green,
    grey,
    ice,
    ln,
    local,
    mint,
    pic,
    ramp,
    rise,
    seq,
    sub,
    tag,
    txt,
    white,
)

DATES = "Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек".split()
VALUES = [5184529, 5392509, 5547403, 5677107, 5811631, 5934948, 6343421, 6797185, 7143847, 7274579]


def title(t):
    q = seq(t, 0, 3.25)
    x = 1529 + 125 * (1 - q) - 4 * t
    y = 687 - 34 * q + 14 * cos(t * 0.94)
    m.hero(t * 0.83, x, y, 1014 + 9 * t, 1)
    m.symbol(112, 104, 43)
    txt("Freedom Bank", 175, 148, 42, white, 650)
    u = seq(t, 0.25, 1.5)
    tag("СОВЕТ ДИРЕКТОРОВ", 116, 328, u)
    rise("Freedom", 102, 508, 177, t, 0.14, 1, white, 750, dy=166)
    rise("SuperApp", 102, 678, 177, t, 0.57, 1, "grad", 750, dy=145)
    ln(116, 777, 116 + 544 * seq(t, 1.15, 3.5), 777, mint, 0.66, 3)
    rise("Итоги 2026 года", 112, 880, 65, t, 1.25, 1, sub, 550)


def registrations(t):
    m.brand(t, 1)
    tag("АУДИТОРИЯ    /    1 ДЕКАБРЯ 2026", 108, 218, ramp(t, 11, 11.86))
    rise("7 274 579", 96, 384, 151, t, 11.36, 1, "grad", 750, dy=138)
    rise("зарегистрированных пользователей", 110, 468, 48, t, 11.92, 1, white, 550)
    x0 = 202
    dx = 167.4
    yb = 889

    def yy(val):
        return yb - (val - 5000000) * 0.000143

    points = [(x0 + i * dx, yy(v)) for i, v in enumerate(VALUES)]
    for j in range(4):
        val = 5000000 + j * 750000
        y = yy(val)
        ln(194, y, 1780, y, grey, 0.18 * ramp(t, 12.2, 13), 2)
        txt(
            ("5,00", "5,75", "6,50", "7,25")[j], 166, y + 8, 25, grey, 450, ramp(t, 12.25, 13.1), "r"
        )
    txt("млн", 166, 538, 24, grey, 450, ramp(t, 12.3, 13), "r")
    x = seq(t, 12.42, 14)
    for j, pt in enumerate(points):
        rise(
            DATES[j],
            pt[0],
            952,
            30,
            t,
            12.46 + 0.09 * j,
            x,
            grey if j not in [0, 9] else white,
            550,
            "m",
            dy=25,
        )
    q = 9 * ramp(t, 13.45, 22.5)
    shown = points[: int(q) + 1]
    if q < 9:
        shown.append(m.ix(points[int(q)], points[int(q) + 1], q - int(q)))
    px, py = shown[-1]
    if x > 0:
        path = m.sk.Path()
        path.addPoly(shown + [(px, yb), (x0, yb)], True)
        p = m.paint(green)
        p.setShader(
            m.sk.GradientShader.MakeLinear(
                [(0, 545), (0, yb)], [m.col(green, 0.36), m.col(mint, 0.005)]
            )
        )
        m.C.drawPath(path, p)
        m.poly(shown, mint, 0.97 * x, 5.4)
        for j, (xx, y) in enumerate(points):
            if j > q:
                break
            dot(xx, y, 7, mint, x)
            dot(xx, y, 3, "0F362B", x)
        glow(px, py, 57, 57, mint, 0.64 * x)
        dot(px, py, 10, mint, x)
        if q < 8.65:
            val = (yb - py) / 0.000143 + 5000000
            txt(
                m.nfmt(val),
                min(px + 41, 1615),
                py - 38,
                36,
                ice,
                650,
                x * (1 - ramp(q, 8.1, 8.65)),
                "m",
            )
    rise("5 184 529", 211, 804, 32, t, 18.6, 1, sub, 550, dy=27)
    rise("7 274 579", 1767, 516, 32, t, 21.57, 1, ice, 650, "r", dy=27)
    rise("+40,3%", 1768, 324, 101, t, 21.92, 1, mint, 650, "r", dy=103)
    rise("с 1 марта по 1 декабря", 1765, 397, 40, t, 22.46, 1, sub, 450, "r")


def activity(t):
    m.brand(t, 1)
    a = seq(t, 29, 30.29)
    x = 1428 + 422 * (1 - a) + 18 * sin(t * 0.74)
    y = 611 + 14 * cos(t * 0.8)
    glow(x, y, 710, 754, "0B977C", 0.35 * a)
    m.swirl(t * 0.85, x, y, 541, 181, -30, a)
    with local(x, y, -10 + 13 * ramp(t, 29, 40)):
        m.perspective(592, 1014, 13 - 21 * ramp(t, 29, 41), -0.6)
        pic(56, -287, -492, 574, None, a)
    tag("АКТИВНОСТЬ    /    1 ДЕКАБРЯ 2026", 116, 226, a)
    for i, (n, metric, detail) in enumerate(
        [
            ("4 051 500", "MAU", "активных пользователей за месяц"),
            ("1 074 830", "DAU", "в день в среднем за 30 дней"),
        ]
    ):
        st = 29.38 + i * 3.25
        py = 392 + i * 258
        rise(n, 101, py, 127, t, st, 1, "grad", 750, dy=121)
        rise(metric, 769, py - 10, 47, t, st + 0.32, 1, ice, 650)
        rise(detail, 112, py + 69, 43, t, st + 0.55, 1, sub, 450)
    p = seq(t, 35.78, 37.72)
    ln(116, 788, 116 + 764 * p, 788, grey, p * 0.46, 2)
    rise("1-е место", 110, 898, 65, t, 36.45, 1, white, 650, dy=90)
    rise("в App Store и Google Play", 116, 964, 40, t, 36.86, 1, ice, 550)


def finish(t):
    m.symbol(111, 99, 43)
    txt("Freedom Bank", 173, 146, 42, white, 650)
    q = seq(t, 650.12, 652.6)
    m.hero(t * 0.73, 1509 - 38 * q, 693 + 180 * (1 - q) + 15 * cos(t), 1086 + 4 * (t - 650), q)
    tag("PRODUCT LAYER    /    ЦЕЛЬ", 117, 345, q)
    rise("1 месяц", 98, 570, 201, t, 650.67, 1, "grad", 750, dy=188)
    rise("от заявки до запуска", 109, 676, 78, t, 651.14, 1, white, 650, limit=910)
    ln(115, 772, 115 + 486 * seq(t, 652.3, 655), 772, mint, 0.67, 3)
    rise("Дальше партнёр развивает сервис", 114, 858, 44, t, 652.67, 1, sub, 550)
    rise("в том же кабинете", 114, 917, 44, t, 652.95, 1, sub, 550)


def draw(t):
    m.bg(t * 0.63)
    if t < 11:
        title(t)
    elif t < 29:
        registrations(t)
    elif t < 44:
        activity(t)
    elif t < 444:
        m.layer(59.83 + (t - 435) * 0.43)
    else:
        finish(t)
