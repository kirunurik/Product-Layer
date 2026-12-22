"""CVM, Freedom Profile and the partner community. Board brief, pp. 12–15."""

from math import cos, pi, sin

import movie as m
from movie import (
    amber,
    black,
    blue,
    box,
    clip,
    dot,
    drawPerson,
    glow,
    green,
    grey,
    ice,
    icon,
    ln,
    local,
    mint,
    mobile,
    pic,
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


def push(t):
    # The notification stays with the viewer as the campaign totals give way to outcomes.
    q = seq(t, 0, 2.6)
    x = 1430 + 558 * (1 - q) + 25 * sin(0.39 * t)
    y = 649 + 17 * sin(0.88 * t)
    glow(x, y, 754, 712, "038668", 0.47 * q)
    m.swirl(t, x, y, 517, 209, -23, q * 0.71)
    with local(x, y, -7 + 11 * ramp(t, 0, 16)):
        m.perspective(645, 1105, 13 - 22 * q, 2, 3000)
        pic(56, -321, -550, 642, None, q)
    k = seq(t, 2.41, 3.66)
    if k:
        with local(
            x - 75 - 68 * k,
            y - 174 - 205 * (1 - k) + 11 * sin(1.1 * t),
            -3 * (1 - k),
            0.89 + 0.11 * k,
        ):
            box(-394, -91, 788, 194, 43, black, k * 0.63)
            box(-394, -100, 788, 194, 43, "EEFFF8", k * 0.99)
            m.symbol(-349, -37, 58, k)
            txt("Freedom SuperApp", -256, -20, 37, "12272A", 750, k)
            txt("сейчас", 344, -21, 25, "516561", 550, k, "r")
            txt("Для вас есть новое предложение", -256, 36, 35, "1A393C", 450, k, limit=600)
            f = clip((t - 7.55) / 1.4)
            if 0 < f < 1:
                dot(188, 23, 21 + 94 * f, green, 1 - f, 4)
                dot(188, 23, 25 + 82 * f, green, (1 - f) * 0.36)
    p = ramp(t, 5.96, 7.14)
    tag("CVM    /    PUSH-УВЕДОМЛЕНИЯ", 116, 241, q)
    if p < 1:
        with local(0, -165 * p):
            rise("1 277", 103, 491, 211, t, 0.2, 1 - p, "grad", 750, dy=205)
            rise("push-кампаний", 112, 596, 85, t, 0.52, 1 - p, white, 650, dy=90)
            ln(115, 683, 115 + 730 * seq(t, 1.45, 3.16), 683, grey, 0.43 * (1 - p))
            rise("110", 111, 839, 116, t, 2.48, 1 - p, ice, 650, dy=102)
            rise("новых кампаний в месяц", 352, 833, 43, t, 2.79, 1 - p, sub, 550, limit=625)
    if p:
        rise("119,9 млн", 109, 399, 101, t, 6.07, p, ice, 650, dy=116)
        rise("отправок", 114, 466, 44, t, 6.44, p, white, 550)
        rise("1 423 000", 110, 610, 101, t, 8.41, p, ice, 650, dy=108)
        rise("переходов в продукты", 114, 677, 44, t, 8.81, p, white, 550)
        ln(115, 737, 115 + 773 * seq(t, 9.96, 11.84), 737, grey, 0.43 * p)
        rise("933 тыс.", 104, 894, 144, t, 11.22, p, "grad", 750, dy=150)
        rise("целевых операций", 113, 969, 55, t, 11.68, p, white, 650)


def in_app(t):
    q = seq(t, 0, 2.25)
    x = 1436 + 443 * (1 - q)
    y = 607 + 13 * sin(0.71 * t)
    glow(x, y, 737, 721, "13937F", 0.36 * q)
    b = ramp(t, 4.12, 5.3)
    c = ramp(t, 8.41, 9.56)
    # Illustrative placements from the shareholder report.
    mobile(57, x - 151 - 91 * b, y + 11 + 54 * b, 369, -12 + sin(t * 0.59), 8, q, 2.14)
    mobile(64, x + 137 + 63 * b, y + 38, 376, 11 + 2 * cos(0.42 * t), -8, q, 2.155)
    if b:
        mobile(
            72,
            x + 33 - 33 * b,
            y + 278 * (1 - b),
            414,
            6 - 8 * b + 1.3 * sin(0.5 * t),
            -8 + 9 * b,
            b,
            2.14,
        )
    if c:
        with local(x - 126 + 28 * c, y + 74 + 210 * (1 - c) + 9 * cos(0.94 * t), -6 + 3 * c):
            box(-367, -82, 734, 189, 43, black, 0.44 * c)
            pic(59, -368, -94, 736, None, c, 42)
    tag("CVM    /    ВНУТРИ SUPERAPP", 116, 224, q)
    rise("3,92 млн", 106, 405, 144, t, 0.21, 1, "grad", 750, dy=138)
    rise("уникальный охват в приложении", 116, 483, 48, t, 0.65, 1, white, 550, limit=863)
    rise("4,6 млн", 108, 623, 95, t, 2.65, 1, ice, 650, dy=100)
    rise("переходов из баннеров, Stories и pop-up", 115, 691, 39, t, 3.05, 1, sub, 450, limit=869)
    ln(116, 752, 116 + 856 * seq(t, 4.56, 6.55), 752, grey, 0.39)
    for i, (value, line1, line2) in enumerate(
        [
            ("55+", "материалов", "в месяц"),
            ("25+", "продвигаемых", "сервисов"),
            ("64", "триггерных", "сценария"),
        ]
    ):
        xx = 111 + i * 297
        st = 5.42 + 1.85 * i
        rise(value, xx, 864, 76, t, st, 1, mint, 650, dy=77)
        for j, label in enumerate([line1, line2]):
            rise(
                label,
                xx + 4,
                923 + j * 42,
                33,
                t,
                st + 0.28 + j * 0.09,
                1,
                sub,
                450,
                limit=267,
                dy=40,
            )


def profile_intro(t):
    q = seq(t, 0, 1.61)
    tag("ДАННЫЕ И КОММУНИКАЦИИ", 116, 236, q)
    rise("Freedom Profile", 105, 387, 104, t, 0.16, 1, white, 750, limit=819, dy=109)
    rise("23", 106, 606, 185, t, 0.9, 1, "grad", 750, dy=178)
    rise("действующие", 384, 522, 52, t, 1.23, 1, ice, 550)
    rise("витрины данных", 384, 592, 52, t, 1.37, 1, ice, 550)
    xx = 1382
    yy = 565
    glow(xx, yy, 578, 545, "0D976F", q * 0.37)
    for j in range(23):
        u = seq(t, 0.72 + j * 0.094, 1.89 + j * 0.094)
        if not u:
            continue
        phi = 2 * pi * j / 23 + t * 0.065
        rad = (362 + 11 * sin(t * 0.91 + j * 0.7)) * (1 + 0.33 * (1 - u))
        x = xx + rad * cos(phi)
        y = yy + rad * sin(phi)
        a = q * u
        for i, c in enumerate((blue, ice)):
            d = rad - 48 - i * 68
            dot(xx + d * cos(phi), yy + d * sin(phi), 2.8, c, 0.6 * a)
        p = [
            (x, y),
            (xx + 0.77 * rad * cos(phi), yy + 0.77 * rad * sin(phi)),
            (xx + 0.68 * rad * cos(phi - 0.18), yy + 0.68 * rad * sin(phi - 0.18)),
            (xx + 128 * cos(phi - 0.18), yy + 128 * sin(phi - 0.18)),
        ]
        spline(p, ice, 0.32 * a, 1.6)
        if j % 3 == 0:
            pulse(p, t + j * 0.39, mint, a, 2.24)
        with local(x, y, 0, u):
            box(-21, -21, 42, 42, 10, "18333B", a)
            box(-21, -21, 42, 42, 10, mint, 0.69 * a, 1.6)
            for k in range(3):
                ln(-10, -8 + k * 8, 10 - (k == 2) * 9, -8 + k * 8, ice, a, 2.7)
    p = seq(t, 1.74, 3.4)
    dot(xx, yy, 125 * p, mint, 0.48 * p, 2.6)
    drawPerson(xx, yy, 104 * p, p)
    for i, msg in enumerate(
        ["Единый профиль клиента", "Сбор аудитории и календарь кампаний", "Анализ результатов"]
    ):
        y = 760 + i * 82
        st = 3.55 + 1.82 * i
        v = seq(t, st, st + 0.68)
        dot(126, y - 14, v * 7, mint, v)
        rise(msg, 159, y, 42, t, st, v, sub, 550, limit=788, dy=51)


def profile_views(t):
    q = seq(t, 0, 1.44)
    tag("FREEDOM PROFILE    /    КАНАЛЫ", 116, 212, q)
    rise("Просмотры по каналам", 108, 335, 81, t, 0.14, 1, white, 650, dy=90)
    items = [
        ("Push-уведомления", "68,7 млн", 68.7),
        ("Баннеры", "32,2 млн", 32.2),
        ("Полубаннеры", "24 млн", 24),
        ("Stories", "2,93 млн", 2.93),
        ("SMS", "2,47 млн", 2.47),
    ]
    for j, (label, val, n) in enumerate(items):
        y = 462 + 121 * j
        st = 0.76 + j * 1.43
        q = ramp(t, st, st + 0.49)
        p = ramp(t, st + 0.18, st + 2.03)
        rise(label, 113, y + 15, 41, t, st, q, sub, 550, dy=45)
        box(565, y - 21, 893, 42, 21, "1B2B33", q)
        width = 893 * p * n / 68.7
        color = mint if j == 0 else ice
        box(565, y - 21, width, 42, 21, a=q, grad=("0AB886", mint) if j == 0 else ("3A998F", ice))
        glow(565 + width, y, 98, 68, color, 0.27 * q * sin(p * pi))
        rise(val, 1804, y + 20, 55, t, st + 0.53, q, color, 650, "r", dy=57)


def cycle(t):
    # Leave space for the acceleration figure in the second calendar row.
    m.C.save()
    m.C.clipRect(m.sk.Rect.MakeXYWH(866, 660, 960, 150), m.sk.ClipOp.kDifference)
    m.comms(112.33 + 6.68 * t / 14)
    m.C.restore()
    f = seq(t, 6.21, 8.05)
    ln(634, 836, 634 + (1762 - 634) * f, 836, grey, 0.17 * f)
    rise("в 5 раз быстрее", 1744, 781, 70, t, 6.38, 1, "grad", 750, "r", dy=81)


def offers(t):
    q = seq(t, 0, 1.05)
    tag("ПЛАНЫ    /    ПЕРСОНАЛИЗАЦИЯ", 115, 208, q)
    rise("Предложения в реальном времени", 109, 315, 78, t, 0.05, 1, white, 650, limit=1678, dy=83)
    # The offer catalogue feeds the ranking engine; the selected message reaches a client.
    for i, num in enumerate((17, 16, 18, 24, 4)):
        st = 0.5 + i * 0.36
        b = seq(t, st, st + 1.1)
        f = [(321, 435 + i * 65), (566, 435 + i * 65), (604, 565), (778, 565)]
        spline(f, mint, b * 0.43, 2.3, b)
        if b > 0.93:
            pulse(f, t - 0.27 * i, ice, 0.5, 3.7)
        icon(num, 283 - 140 * (1 - b), 435 + i * 65, 58, b, 8 * (1 - b))
    p = seq(t, 2.46, 4.7)
    with local(934, 565, 0, p * 0.96 + 0.04):
        glow(0, 0, 317, 292, "12C09B", p * 0.36)
        for j in range(4):
            r = 153 - j * 24
            dot(0, 0, r, ice, p * (0.46 - 0.07 * j), 2)
            theta = t * (0.31 + 0.06 * j) + j * 1.8
            dot(r * cos(theta), r * sin(theta), 6, mint, p)
        icon(24, 0, 0, 102, p, -5 + 3 * sin(t * 0.6))
    incoming = [(1090, 565), (1262, 565), (1262, 565), (1439, 565)]
    s = seq(t, 4.2, 6.15)
    spline(incoming, mint, s * 0.71, 2.7, s)
    if s > 0.9:
        pulse(incoming, t, mint, s, 2.46)
    a = seq(t, 5.1, 6.18)
    drawPerson(1542, 565, 103 * a, a)
    gg = seq(t, 5.78, 7.12)
    with local(1623, 502 - 47 * (1 - gg), 0, 0.7 + 0.3 * gg):
        dot(0, 0, 54, "132B32", gg)
        icon(24, 0, 0, 70, gg, -4)
    for j, (x, st, title, cap) in enumerate(
        [
            (284, 0.59, "Offer Hub", "База предложений"),
            (934, 2.85, "Offer Engine", "Приоритеты и частота контактов"),
            (1542, 5.38, "Клиент", "Подходящее предложение"),
        ]
    ):
        rise(title, x, 795, 48, t, st, 1, mint if j == 1 else white, 650, "m")
        rise(cap, x, 854, 34, t, st + 0.16, 1, sub, 450, "m", limit=554)
    # Example real-time scenarios; these labels are categories rather than performance figures.
    for j, (x, lab) in enumerate(
        [(286, "Знакомство с сервисом"), (933, "Повторная покупка"), (1543, "Возвращение клиента")]
    ):
        st = 7.21 + j * 1.46
        rise(lab, x, 987, 36, t, st, 1, ice, 550, "m")
        if j < 2:
            d = x + 308
            m.poly([(d, 958), (d + 12, 972), (d, 986)], mint, ramp(t, st + 0.7, st + 1.5), 2.6)


def games(t):
    q = seq(t, 0, 1.69)
    tag("ПЛАНЫ    /    НОВЫЕ ФОРМАТЫ", 116, 223, q)
    rise("Battle Pass", 104, 386, 114, t, 0.15, 1, white, 750, dy=130)
    rise("Мини-игры и персональные задания", 115, 470, 44, t, 0.79, 1, sub, 550, limit=825)
    glow(1381, 602, 684, 611, "0B9678", 0.3 * q)
    b = ramp(t, 5.48, 7.15)
    r = ramp(t, 9.83, 11.5)
    # Two mockups from the communications roadmap – a story poll and a feedback pop-up.
    mobile(
        70,
        1539 + 464 * (1 - q) - 239 * b,
        601 + 11 * sin(0.55 * t),
        386 + 24 * b,
        9 - 13 * b,
        -9 + 14 * b,
        q,
        2.16,
    )
    mobile(
        69,
        1278 + 453 * (1 - q) + 329 * b,
        624 + 8 * sin(0.48 * t),
        402 - 29 * b,
        -7 + 18 * b,
        7 - 11 * b,
        q,
        2.16,
    )
    if r:
        mobile(
            73, 1415, 632 + 407 * (1 - r) + 12 * cos(0.78 * t), 401, 6 - 7 * r, 9 - 14 * r, r, 2.16
        )
    # Progress path, from a game to the season reward.
    for i in range(6):
        x = 167 + 136 * i
        v = seq(t, 1.35 + i * 0.74, 2.15 + i * 0.74)
        y = 590
        if i:
            ln(x - 110, y, x - 26, y, grey, 0.36 * q, 5)
            ln(x - 110, y, x - 110 + 84 * v, y, mint, v, 5)
        dot(x, y, 21, grey, 0.4 * q, 2)
        dot(x, y, 22 * v, mint, v)
        if i not in (0, 5):
            m.poly([(x - 9, y), (x - 3, y + 7), (x + 10, y - 8)], black, v, 4)
    icon(18, 167, 590, 89, q, -4)
    p = seq(t, 4.86, 6.34)
    if p:
        with local(847, 590, 0, p):
            glow(0, 0, 121, 115, amber, 0.44)
            dot(0, 0, 54, "77582F")
            dot(0, 0, 48, "916D47", 1, 4)
            m.poly(
                [
                    (
                        (34 if j % 2 == 0 else 16) * sin(j * pi / 5),
                        -(34 if j % 2 == 0 else 16) * cos(j * pi / 5),
                    )
                    for j in range(10)
                ],
                amber,
                1,
                0,
                True,
            )
    for i, (label, txt2) in enumerate(
        [
            ("Stories", "Опросы и викторины"),
            ("Pop-up", "Отзывы клиентов и NPS"),
            ("Баннеры", "Библиотека шаблонов"),
        ]
    ):
        st = 4.85 + 2.45 * i
        y = 764 + i * 94
        rise(label, 113, y, 45, t, st, 1, mint, 650)
        rise(txt2, 373, y, 41, t, st + 0.24, 1, white, 450, limit=674)


def community(t):
    q = seq(t, 0, 1.6)
    tag("ПРОДУКТОВОЕ СООБЩЕСТВО", 116, 231, q)
    rise("Product Fest", 104, 408, 120, t, 0.2, 1, "grad", 750, dy=122)
    rise("Партнёры делятся опытом", 114, 503, 56, t, 0.74, 1, white, 550, limit=827)
    # Circular exchange between participating teams.
    xx = 1408
    yy = 574
    glow(xx, yy, 630, 576, "0C9675", 0.39 * q)
    dot(xx, yy, 346, mint, 0.28 * q, 1.8)
    dot(xx, yy, 368, mint, 0.15 * q, 1.6)
    for j, num in enumerate([16, 2, 4, 23, 17, 21, 0, 13, 24, 3, 19, 20]):
        e = seq(t, 0.25 + j * 0.12, 1.82 + j * 0.12)
        th = 2 * pi * j / 12 + t * 0.073
        dr = 346 + 172 * (1 - e)
        x = xx + dr * cos(th)
        y = yy + dr * sin(th)
        if j % 2 == 0:
            th2 = th + 5 * pi / 6
            path = [
                (x, y),
                (xx + dr * 0.48 * cos(th + 0.46), yy + dr * 0.48 * sin(th + 0.46)),
                (xx + dr * 0.48 * cos(th2 - 0.46), yy + dr * 0.48 * sin(th2 - 0.46)),
                (xx + dr * cos(th2), yy + dr * sin(th2)),
            ]
            spline(path, ice, 0.3 * e, 2, e)
            if e > 0.94:
                pulse(path, t + 0.5 * j, mint, 0.96, 3.79)
        icon(num, x, y, 89 * e, e, 5 * cos(t * 0.45 + j))
    p = seq(t, 1.62, 3.42)
    with local(xx, yy, 0, p + 0.0001):
        dot(0, 0, 128, "0C292D", 0.98 * p)
        dot(0, 0, 128, mint, p * 0.72, 2)
        m.symbol(-49, -59, 98, p)
    lines = [
        "Команды публикуют удачные кейсы",
        "На встречах разбирают решения",
        "Другие партнёры применяют их у себя",
    ]
    for i, message in enumerate(lines):
        st = 2.14 + 2.64 * i
        y = 647 + 88 * i
        p = seq(t, st, st + 0.75)
        dot(125, y - 15, 7 * p, mint, p)
        rise(message, 154, y, 40, t, st + 0.09, 1, sub, 550, limit=806, dy=43)
    rise("Продукт, дизайн, аналитика и CVM", 115, 965, 42, t, 10.23, 1, ice, 650, limit=865, dy=48)


def draw(t):
    if t < 307:
        push(t - 290)
    elif t < 321:
        in_app(t - 307)
    elif t < 333:
        profile_intro(t - 321)
    elif t < 350:
        m.profile(100.26 + (t - 333) * 11.69 / 17)
    elif t < 363:
        profile_views(t - 350)
    elif t < 377:
        cycle(t - 363)
    elif t < 390:
        m.agent(125.73 + (t - 377) * 8.58 / 13)
    elif t < 404:
        offers(t - 390)
    elif t < 419:
        games(t - 404)
    else:
        community(t - 419)
