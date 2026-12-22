"""Partnership model, design system and access to analytics."""

from math import cos, pi, sin

import movie as m
from movie import (
    box,
    dot,
    glasslayer,
    glow,
    green,
    grey,
    ice,
    icon,
    ln,
    local,
    mint,
    pulse,
    ramp,
    rise,
    seq,
    spline,
    sub,
    tag,
    txt,
    white,
)


def intro(t):
    u = ramp(t, 151.7, 153.7)
    w = ramp(t, 155.3, 157.6)
    v = 1 - ramp(t, 150.2, 151.85)
    glow(960, 502, 920, 702, "109C76", 0.18 + 0.16 * u)
    for j, k in enumerate(
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24]
    ):
        a = seq(t, 146 + j * 0.047, 147.6 + j * 0.047)
        r = j % 2
        b = 2 * pi * j / 22 + t * 0.073 + 0.35 * (1 - a)
        x = 960 + (820 - 108 * r + 290 * (1 - a)) * cos(b)
        y = 583 + (402 - 102 * r + 323 * (1 - a)) * sin(b)
        q = ramp(t, 150.6 + j * 0.095, 152.9 + j * 0.095)
        xx = x + (955 - x) * q
        yy = y + (490 - y) * q
        icon(
            k,
            xx,
            yy,
            104 * (1 - q * 0.63) - 25 * r,
            a * (1 - q),
            -8 * cos(b * 3 + t * 0.82) + q * 50,
        )
    rise("40+ партнёров", 960, 541, 119, t, 146.67, v, "grad", 750, "m", dy=104)
    rise("Как ускорить запуск сервисов?", 960, 654, 58, t, 147.44, v, white, 550, "m")
    if t < 150.5:
        return
    for i, c in enumerate(["15A187", "37E8BC", "AEFFDB"]):
        a = seq(t, 151.48 + 0.22 * i, 153.18 + 0.22 * i)
        glasslayer(
            960 - 429 * w,
            488 + (1 - i) * (119 + 12 * cos(t * 1.29)) + 185 * (1 - a) + 89 * w,
            1.04 + 0.34 * w,
            c,
            a,
            (1 - a) * -32,
        )
    x = 960 - 93 * w
    rise(
        "Product Layer",
        x,
        842 - 407 * w,
        124,
        t,
        153.54,
        1,
        "grad",
        750,
        "m" if w == 0 else "l",
        dy=108,
    ) if not w else txt(
        "Product Layer",
        960 - 93 * w - (1 - w) * m.lab("Product Layer", 124, 750, -0.043)[1] / 2,
        842 - 407 * w,
        124,
        "grad",
        750,
    )
    for j, (h, s) in enumerate(
        [
            ("Новому партнёру", "Требования, доступы и проверка"),
            ("Действующему партнёру", "Релизы, аналитика и продвижение"),
        ]
    ):
        y = 602 + 193 * j
        rise(h, 876, y, 52, t, 157.46 + 1.86 * j, 1, white, 650)
        rise(s, 878, y + 67, 43, t, 157.82 + 1.86 * j, 1, sub, 450)


def timing(t):
    tag("PRODUCT LAYER    /    ИНТЕГРАЦИЯ", 115, 237, seq(t, 164.12, 164.91))
    rise("От заявки до запуска", 105, 350, 86, t, 164.59, 1)
    for i, (h, s, n) in enumerate(
        [
            ("Сейчас", "Отдельные запросы в команды Банка", "3–4 месяца"),
            ("Цель", "Одна заявка, параллельная работа команд", "1 месяц"),
        ]
    ):
        y = 491 + 267 * i
        st = 165.05 + i * 5.06
        color = [sub, mint][i]
        a = seq(t, st, st + 0.9)
        rise(h, 114, y, 39, t, st, 1, color, 650)
        rise(s, 115, y + 128, 38, t, st + 0.56, 1, sub, 450)
        length = [1170, 340][i]
        q = ramp(t, st + 0.6, st + 3.15)
        box(116, y + 36, 1170, 22, 11, grey, 0.126 * a)
        box(116, y + 36, length * q, 22, 11, color, a)
        for j in range(4):
            x = 116 + j * 340
            dot(x, y + 47, 6, "0B1920", a * (0.65 if j * 340 <= length * q else 0))
        glow(116 + length * q, y + 47, 63, 63, color, a * (0.43 + 0.14 * sin(3 * t)))
        dot(116 + length * q, y + 47, 13, color, a)
        rise(n, 1790, y + 76, 94, t, st + 2.46, 1, color if i == 0 else "grad", 750, "r", 462, 86)
    rise(
        "Готовые модули и единые правила проверки для всех партнёров",
        114,
        992,
        42,
        t,
        175.24,
        1,
        ice,
        550,
    )


def boxo(t):
    tag("BOXO    /    МИНИ-ПРИЛОЖЕНИЯ", 108, 222, seq(t, 180.22, 181.01))
    out = ramp(t, 188.35, 189.74)
    rise("Одно подключение", 102, 388, 92, t, 180.55, 1, white, 650, dy=93)
    rise("к SuperApp", 102, 497, 92, t, 180.83, 1, "grad", 650, dy=93)
    for i, (key, line) in enumerate(
        [
            ("1 SDK", "для всех готовых функций"),
            ("0", "нативных доработок для их подключения"),
            ("24/7", "партнёр сам выбирает время релиза"),
        ]
    ):
        st = 181.8 + i * 2.45
        y = 669 + i * 119
        rise(key, 106, y, 68, t, st, 1, mint, 750)
        rise(line, 335, y - 6, 36, t, st + 0.24, 1, sub, 450, limit=700)
    x = 1457
    y = 584
    a = seq(t, 180.42, 181.97)
    glow(x, y, 556, 610, "09BC8C", a * 0.28)
    m.swirl(t * 0.73, x, y, 365, 290, -39, 0.7 * a)
    for i, (k, label) in enumerate(
        [
            (8, "Вход"),
            (0, "Платежи"),
            (20, "Аналитика"),
            (21, "События"),
            (3, "Push"),
            (19, "Возвраты"),
        ]
    ):
        theta = pi * (i / 3 - 0.5) + (0.19 * (t - 187.6)) * (1 - out)
        xx = x + cos(theta) * (337 - 42 * out)
        yy = y + sin(theta) * (333 - 26 * out)
        u = seq(t, 181.27 + i * 0.47, 182.22 + i * 0.47)
        pts = [(x, y), (x, y), (xx, yy), (xx, yy)]
        spline(pts, mint, u * 0.38, 2)
        pulse(pts, t + i * 0.65, mint, u * 0.84, spd=3.55)
        if out < 1:
            icon(k, xx, yy, 108, u * (1 - out), 6 * sin(t + i))
        txt(label, xx, yy + 12, 38, white, 650, out, "m")
    glasslayer(x, y + 22 + 7 * sin(t), 0.73, "12B899", a)
    glasslayer(x, y - 31 + 7 * sin(t), 0.73, "A3FFE0", a)
    txt("Boxo", x, y - 17 + 7 * sin(t), 47, "043028", 750, a, "m")


def design(t):
    tag("ДИЗАЙН И КОНТЕНТ    /    2026", 108, 228, seq(t, 197, 197.96))
    rise("Единый UI Kit", 100, 385, 112, t, 197.57, 1, "grad", 750, dy=102)
    rise("для 40+ партнёров", 105, 479, 73, t, 198.07, 1)
    for i, s in enumerate(
        [
            "Иконки, цвета и шаблоны экранов",
            "Светлая и тёмная темы",
            "Общие правила проверки макетов",
        ]
    ):
        y = 620 + 82 * i
        st = 198.97 + i * 2.36
        dot(128, y - 12, 7, mint, seq(t, st, st + 0.76))
        rise(s, 159, y, 42, t, st + 0.11, 1, sub, 450, limit=766)
    rise("Начали перенос компонентов в React", 112, 947, 40, t, 206.35, 1, ice, 550)
    glow(1412, 609, 606, 724, "179C94", 0.32)
    for j, k in enumerate([72, 71]):
        a = seq(t, 197.68 + j * 3.76, 199.24 + j * 3.76)
        q = ramp(t, 201, 202.85)
        x = 1398 + (-1 if not j else 1) * 221 * q
        yy = 580 + 418 * (1 - a) + 8 * cos(t + j)
        m.mobile(
            k, x, yy, 381, (-4 + 8 * j) * q, (-11 + 22 * j) * q, a, 2.05, seq(t, 205.2, 210.3) * 0.51
        )


def figma(t):
    a = seq(t, 212, 213.41)
    tag("ДИЗАЙН И КОНТЕНТ    /    ПЛАНЫ НА 2027 ГОД", 110, 211, a)
    rise("От макета к коду", 106, 338, 94, t, 212.48, 1, white, 650, dy=82)
    y = 611
    layers = [
        (346, "Figma Enterprise", "Библиотека макетов"),
        (956, "Code Connect", "Связь макета с кодом"),
        (1568, "React", "Готовые компоненты"),
    ]
    for j, (x, h, d) in enumerate(layers):
        st = 213.09 + j * 2.33
        u = seq(t, st, st + 1.16)
        if j < 2:
            pts = [(x + 118, y - 32), (x + 196, y + 8), (x + 397, y - 68), (x + 484, y - 32)]
            spline(pts, mint, 0.44 * u, 2, seq(t, st + 0.76, st + 2.26))
            pulse(pts, t, mint, ramp(t, st + 2.1, st + 2.5), spd=2.55, n=2)
        glow(x, y - 44, 310, 275, "0CEBB4", u * 0.16)
        with local(x, y - 42 + 40 * (1 - u), 8 * sin(t * 1.41 + j) * (1 - u), 0.78 + 0.22 * u):
            if j == 0:
                for i, c in enumerate(["F24E1E", "FF7262", "A259FF", "1ABCFE", "0ACF83"]):
                    p = i % 2
                    xx = -36 + p * 72
                    yy = -72 + 72 * (i // 2)
                    dot(xx, yy, 36, c, u)
                    if i < 3:
                        box(xx - 36 * p, yy - 36, 36, 72, 0, c, u)
                    if i == 4:
                        box(xx, yy - 36, 36, 36, 0, c, u)
            elif j == 1:
                for i, col in enumerate(["1A987B", "B9FFDC"]):
                    glasslayer(0, -i * 63 + 31 + 10 * cos(t * 1.19 + i), 0.53, col, u)
            else:
                for i in range(3):
                    with local(0, 0, i * 60 + 10 * t):
                        m.C.drawOval(m.sk.Rect.MakeXYWH(-116, -44, 232, 88), m.paint("64DFFF", u, 7))
                dot(0, 0, 19, "64DFFF", u)
        rise(h, x, 779, 51, t, st + 0.55, 1, ice, 650, "m", 530)
        rise(d, x, 838, 37, t, st + 0.82, 1, sub, 450, "m", 531)
    rise(
        "ИИ собирает экраны из утверждённых компонентов по правилам Банка",
        960,
        987,
        42,
        t,
        220.73,
        1,
        white,
        550,
        "m",
        1670,
    )


def draw(t):
    if t < 164:
        intro(t)
    elif t < 180:
        timing(t)
    elif t < 197:
        boxo(t)
    elif t < 212:
        design(t)
    elif t < 226:
        figma(t)
    elif t < 245:
        access(t)
    elif t < 259:
        marking(t)
    elif t < 274:
        reports(t)
    else:
        analyst(t)


def access(t):
    a = seq(t, 226.22, 227.25)
    tag("АНАЛИТИКА    /    ДОСТУПЫ", 110, 218, a)
    rise("Одна заявка", 99, 372, 103, t, 226.58, 1, white, 750, dy=94)
    rise("на пять систем", 103, 477, 103, t, 226.86, 1, "grad", 750, dy=94)
    rise("Сейчас", 115, 633, 37, t, 227.95, 1, grey, 550)
    rise("от 1 месяца", 110, 719, 74, t, 228.24, 1, white, 650)
    rise("Цель на 2027 год", 115, 834, 37, t, 237.42, 1, ice, 550)
    rise("3–5 дней", 107, 957, 112, t, 237.76, 1, "grad", 750, dy=100)
    facts = [
        ("Amplitude", "Поведение и конверсия"),
        ("AppsFlyer", "Каналы привлечения"),
        ("Freedom Profile", "Профили и сегменты"),
        ("DWH", "Витрины данных"),
        ("Kafka", "Поток событий"),
    ]
    for i, (h, k) in enumerate(facts):
        y = 242 + 168 * i
        st = 229.36 + 1.41 * i
        v = seq(t, st, st + 1.31)
        pts = [(989, 592), (1159, 592), (1087, y + 7), (1272, y + 7)]
        spline(pts, mint, 0.55, 2.4, v)
        pulse(pts, t + i * 0.56, mint, ramp(t, st + 0.9, st + 1.56), spd=2.63)
        dot(1273, y + 7, 8, mint, ramp(t, st + 0.86, st + 1.21))
        rise(h, 1311, y, 52, t, st + 0.6, 1, white, 650, limit=496)
        rise(k, 1311, y + 54, 35, t, st + 0.92, 1, sub, 450, limit=503)
    glow(941, 601, 262, 265, green, 0.35 * a)
    with local(951, 590, 0, a):
        box(-83, -98, 166, 200, 24, "0F3933", 1)
        box(-83, -98, 166, 200, 24, mint, 0.85, 3)
        for j in range(3):
            ln(-47, -52 + j * 31, 46 - (j == 2) * 39, -52 + j * 31, mint, 0.86, 6)
        v = ramp(t, 238.32, 239.14)
        dot(28, 59, 56, green, v)
        m.poly([(2, 58), (20, 77), (51, 40)], "052829", v, 8)
    rise("Согласование ролей и прав", 878, 808, 33, t, 239.02, 1, ice, 550, "m", 390)


def marking(t):
    tag("АНАЛИТИКА    /    РАЗМЕТКА СОБЫТИЙ", 110, 236, seq(t, 245, 246))
    rise("Около двух недель", 102, 373, 91, t, 245.57, 1, white, 650, dy=87)
    rise("на подготовку и проверку вручную", 112, 452, 48, t, 246.08, 1, sub, 450)
    a = seq(t, 245.49, 246.88)
    glow(1440, 608, 574, 715, "229C80", 0.3 * a)
    with local(1458, 581, 0, 0.9 + 0.1 * a):
        m.mobile(69, 0, 0, 391, 0, 0, a)
        k = seq(t, 248.5, 249.6)
        u = -343 + 670 * ramp(t, 248.92, 253)
        box(-216, -405, 432, 810, 16, "1CF0D2", k * 0.084)
        box(-216, -405, 432, 810, 16, mint, k * 0.61, 3)
        for px in [-216, 216]:
            for py in [-405, 405]:
                box(px - 7, py - 7, 14, 14, 2, mint, k)
        v = k * (1 - ramp(t, 253, 253.56))
        ln(-246, u, 246, u, mint, v, 5)
        glow(0, u, 271, 52, green, v * 0.67)
        for j, y in enumerate([-269, 8, 310]):
            p = seq(t, 249.36 + 1.41 * j, 249.98 + 1.41 * j)
            x = -205 if j == 1 else 205
            dot(x, y, 23, mint, p)
            dot(x, y, 39, mint, p * 0.7, 2)
            m.poly([(x - 10, y), (x - 1, y + 8), (x + 13, y - 9)], "012C27", p, 5)
    tag("ПЛАН НА 2027 ГОД", 114, 611, seq(t, 248.03, 248.86))
    for i, txtline in enumerate(
        [
            "Система читает макет Figma",
            "Создаёт события для Amplitude",
            "Команда проверяет их до релиза",
        ]
    ):
        v = seq(t, 249.07 + 2.21 * i, 250.03 + 2.21 * i)
        x = 140
        y = 705 + 102 * i
        if i < 2:
            ln(x, y, x, y + 87, mint, v * 0.51, 2)
        dot(x, y - 16, 27, "133D33", v)
        txt(str(i + 1), x, y - 6, 30, mint, 750, v, "m")
        rise(txtline, 201, y, 48, t, 249.14 + 2.21 * i, 1, white, 550, limit=877)


def reports(t):
    tag("ОТЧЁТЫ ПАРТНЁРА    /    ПЛАН НА 2027 ГОД", 108, 217, seq(t, 259.11, 259.85))
    rise(
        "От первого визита до повторной покупки",
        103,
        344,
        83,
        t,
        259.44,
        1,
        white,
        650,
        limit=1710,
        dy=81,
    )
    seqs = [
        ("Привлечение", "Источники трафика"),
        ("Активность", "DAU, WAU, MAU"),
        ("Покупка", "Конверсия"),
        ("Возврат", "Повторные покупки"),
    ]
    segs = [(180, 526), (650, 539), (1156, 592), (1690, 523)]
    for i, (x, y) in enumerate(segs[:-1]):
        x1, y1 = segs[i + 1]
        st = 260.28 + 2.47 * i
        p = seq(t, st + 0.38, st + 2.66)
        for j in range(23):
            h = (j - 11) / 11
            a = (x, 552 + h * (119 - 25 * i))
            b = (x1, 552 + h * (94 - 25 * i))
            pts = [
                a,
                (x + 206, 552 + 130 * sin(t * 0.91 + i) * 0.5 + h * 42),
                (x1 - 193, 552 - 50 * cos(t * 0.91 + i) + h * 102),
                b,
            ]
            spline(pts, mint, 0.23 + 0.12 * cos(3 * t + j * 0.53), 2.2, p)
            if j % 5 == 1:
                pulse(pts, t + j * 0.17 + i * 2, ice, p * seq(t, st + 1.55, st + 2.45), spd=2.72)
    for i, (h, d) in enumerate(seqs):
        st = 260.28 + 2.47 * i
        x = segs[i][0]
        y = 552
        p = seq(t, st, st + 0.95)
        glow(x, y, 116, 136, green, 0.29 * p)
        dot(x, y, 65, "0E3A35", p)
        dot(x, y, 65, mint, 0.6 * p, 2.2)
        txt("0" + str(i + 1), x, y + 17, 46, mint, 650, p, "m")
        xx = [276, 723, 1165, 1623][i]
        rise(h, xx, 785, 53, t, st + 0.14, 1, white, 650, "m", 398)
        rise(d, xx, 844, 36, t, st + 0.39, 1, sub, 450, "m", 389)
    rise(
        "Партнёр сам выбирает показатели, период и сегменты клиентов",
        960,
        982,
        42,
        t,
        269.84,
        1,
        ice,
        550,
        "m",
        1630,
    )


def analyst(t):
    a = seq(t, 274.13, 275.35)
    tag("ИИ-АНАЛИТИК    /    ПРОТОТИП", 108, 219, a)
    rise("Вопрос к данным", 103, 344, 98, t, 274.43, 1, white, 650, dy=92)
    voice = [
        "Покажи динамику количества покупателей",
        "с высокой активностью в SuperApp за последние",
        "три месяца и выдели тех, кто совершил",
        "повторную покупку.",
    ]
    full = sum(map(len, voice))
    progress = int(full * ramp(t, 275.51, 282.2))
    for i, s in enumerate(voice):
        n = min(len(s), max(0, progress))
        py = 501 + i * 71
        length = txt(s[:n], 109, py, 46, ice, 550, 1, limit=1159)
        if 0 <= progress < len(s):
            box(115 + length, py - 43, 4, 53, 2, mint, 0.65 + 0.35 * sin(t * 13))
        progress -= len(s)
    m.orbital(t * 0.47, 1530, 530, a, 1.53 + 0.06 * sin(2 * t))
    for i, s in enumerate(["Данные партнёра", "Данные SuperApp"]):
        st = 281.48 + 1.45 * i
        py = 837 + i * 68
        p = seq(t, st, st + 1.2)
        pts = [(1363, py - 11), (1210 - 183 * i, py - 11), (1371, 720), (1401, 651)]
        m.spline(pts, mint, 0.46, 2, p)
        pulse(pts, t + i, mint, p)
        rise(s, 1393, py, 35, t, st, 1, white, 550)
    ln(113, 818, 113 + 735 * seq(t, 283.2, 285.1), 818, grey, a * 0.41, 2)
    rise("План запуска", 114, 890, 35, t, 284.05, 1, sub, 450)
    rise("Январь 2027 года", 106, 981, 74, t, 284.36, 1, "grad", 650)
