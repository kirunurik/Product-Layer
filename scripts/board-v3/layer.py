"""Путь сигнала от заявки партнёра до первого вопроса к данным."""

from math import cos, sin

import movie as m
from movie import (
    blue,
    box,
    dot,
    gate,
    glasslayer,
    glow,
    green,
    grey,
    ice,
    icon,
    lerp,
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


def knot(x, y, r, q, fill=mint):
    if q < 0.002:
        return
    dot(x, y, r * 2.5, fill, 0.107 * q)
    dot(x, y, r * 1.73, fill, 0.42 * q, 2)
    dot(x, y, r, fill, q)
    glow(x, y, r * 2.72, r * 2.72, fill, q * 0.4)


def timepath(t):
    # The uncoordinated routes fuse into a single line with one moving finish.
    a = seq(t, 116.54, 118.45)
    f = ramp(t, 122, 126.2)
    v = ramp(t, 129.1, 133.46)
    b = a * (1 - ramp(t, 129.1, 130.8))
    glow(1270, 552, 939, 557, "09B589", b * 0.16)
    tag("ПОДКЛЮЧЕНИЕ ПАРТНЁРА", 960, 229, b, True)
    with local(960, 0, 0, 1 - 0.14 * v):
        x = -702
        upper = 1 - ramp(t, 122.89, 124.53)
        y = 520
        txt(
            "3–4 месяца",
            0,
            y + 120 * (1 - a) - 80 * f,
            167,
            white,
            750,
            b * max(0, 2 * upper - 1),
            "m",
        )
        txt("1 месяц", 0, y + 73 * (1 - f), 172, "grad", 750, b * max(0, 1 - 2 * upper), "m")
        txt(
            "сейчас" if upper > 0.5 else "цель",
            0,
            332,
            45,
            sub if upper > 0.5 else ice,
            550,
            b * abs(2 * upper - 1),
            "m",
        )
        end = lerp(695, -299, f)
        shift = 494 * f
        for j in range(4):
            z = j - 1.5
            xx = x + shift
            yy = 675
            for n in range(3):
                start = xx + (end - x) * n / 3
                step = (end - x) / 3
                delta = sin(1.32 * t + 0.85 * j + n) * 64
                zz = z * 54 * (1 - f)
                pts = [
                    (start, yy + (zz if n else 0)),
                    (start + step * 0.31, yy + (2 * z * delta) * (1 - f)),
                    (start + step * 0.71, yy + zz + delta * (1 - f)),
                    (start + step, yy + (zz if n < 2 else 0)),
                ]
                u = seq(t, 116.8 + n * 0.95, 118.13 + n * 0.95)
                col = [grey, blue, mint, ice][j]
                spline(pts, col, b * (0.16 + 0.5 * (1 - f)), 3, u)
                if u > 0.94:
                    pulse(pts, 0.62 * t + 0.24 * j + n * 0.23, col, b * 0.88 * (1 - 0.77 * f), 1.84)
                if n < 2:
                    dot(start + step, yy + zz, 6, col, u * b * (1 - f))
        knot(xx, yy, 13, b)
        knot(end + shift, yy, 13, b * seq(t, 119, 120.22))
        txt("Заявка", xx, 820, 41, white, 550, b, "m")
        txt("Запуск", end + shift, 820, 41, white, 550, b * seq(t, 119.46, 120.8), "m")
        txt(
            "Команды согласуют запросы по отдельности",
            0,
            967,
            43,
            sub,
            450,
            b * (1 - ramp(t, 122, 123.42)),
            "m",
        )
        txt(
            "Одна заявка запускает работу нескольких команд",
            0,
            967,
            43,
            ice,
            550,
            b * ramp(t, 123.65, 125.2),
            "m",
        )


def unifier(t):
    a = ramp(t, 129.3, 132.7)
    stage = ramp(t, 133.82, 136.9)
    focus = ramp(t, 143, 146.2)
    v = ramp(t, 155.98, 157.97)
    cx = 960
    cy = lerp(495, 572, stage) - 42 * focus
    glow(cx, cy, 788, 532, "14C999", a * 0.29)
    for i, c in enumerate(["15AF8A", "3DDBAE", "B1FFDD"]):
        q = seq(t, 129.38 + i * 0.32, 132.33 + i * 0.32)
        spread = (105 - 44 * stage - 21 * focus + 11 * sin(t * 1.43)) * (1 - i)
        off = (i - 1) * (1 - q) * 248
        glasslayer(
            cx + off,
            cy + spread + 240 * (1 - q),
            0.98 + 0.16 * a - 0.37 * stage - 0.04 * focus,
            c,
            q,
            18 * (1 - q),
        )
    h = 151 - 78 * stage - 15 * focus
    txt("Product Layer", cx, 811 - 64 * stage, h, white, 750, a * (1 - ramp(t, 133.7, 135.47)), "m")
    txt(
        "Product Layer",
        cx,
        238,
        77,
        white,
        750,
        ramp(t, 135.55, 136.92) * (1 - ramp(t, 142.56, 144.47)),
        "m",
    )
    txt(
        "Один кабинет для запуска и развития сервиса",
        cx,
        907 - 99 * stage,
        50,
        ice,
        550,
        a * (1 - ramp(t, 133.63, 135)),
        "m",
    )
    if not stage:
        return
    for j, (title, xx, yy) in enumerate(
        [
            ("Подключение", 391, 343),
            ("Дизайн и контент", 1497, 343),
            ("CVM", 1551, 772),
            ("Аналитика", 953, 938),
            ("Сообщество", 364, 772),
        ]
    ):
        al = ramp(t, 133.5 + j * 0.89, 135.78 + j * 0.89)
        fade = 1 - ramp(t, 142.4, 144.82)
        x = lerp(cx, xx, al)
        y = lerp(cy, yy, al) + 8 * cos(t + j)
        pts = [(cx, cy + 122), (cx, cy + 270), (x, cy + 197), (x, y - 61)]
        if j <= 1:
            pts = [(cx, cy - 135), (cx, cy - 246), (x, cy + 67), (x, y + 50)]
        if fade > 0:
            spline(pts, mint, 0.36 * fade, 2, al)
            pulse(pts, t + j * 0.7, mint, al * fade, 2.25)
            knot(*pts[3], 8, al * fade)
            txt(title, x, y + 13, 47, white, 650, ramp(al, 0.69, 0.99) * fade, "m")
    if focus:
        txt("Boxo", cx, cy - 18, 55, "072C2A", 750, focus, "m")
        fade = focus * (1 - v)
        for j, xx in enumerate([235, 1683]):
            d = 1 - j * 2
            u = seq(t, 144.74 + 0.61 * j, 146.71 + 0.61 * j) * fade
            p = [(xx + d * 101, cy), (xx + d * 236, cy), (cx - d * 237, cy), (cx - d * 154, cy)]
            spline(p, mint, u * 0.57, 3)
            pulse(p if j == 0 else p[::-1], t, mint, u, 2.95, 2)
            with local(xx, cy):
                if not j:
                    icon(17, 0, 0, 157, u)
                else:
                    m.symbol(-59, -72, 118, u)
            txt(["Мини-приложение", "SuperApp"][j], xx, cy + 163, 40, sub, 550, u, "m")
        txt("1 SDK", cx, 266, 101, "grad", 750, fade, "m")
        for i, word in enumerate(["Вход", "Оплата", "Возвраты", "События", "Push"]):
            u = seq(t, 146.75 + 0.43 * i, 147.53 + 0.43 * i) * fade
            x = 438 + i * 261
            txt(word, x, 789 + 33 * (1 - u), 40, white, 550, u, "m")
            if i < 4:
                dot(x + 130, 776, 4, mint, u)
        rise(
            "Для готовых функций дорабатывать SuperApp не нужно",
            960,
            934,
            44,
            t,
            149.15,
            fade * (1 - ramp(t, 151.7, 152.84)),
            ice,
            550,
            "m",
            1650,
        )
        rise(
            "24/7   ·   Партнёр сам выбирает время релиза",
            960,
            935,
            49,
            t,
            152.35,
            fade,
            ice,
            650,
            "m",
            1650,
        )


def kit(t):
    a = ramp(t, 156.6, 160.76)
    v = ramp(t, 173.3, 176.7)
    u = ramp(t, 182.9, 188.4)
    # Components fly from the SDK towards their final places on a mobile screen.
    x = 960 + 448 * a + 32 * cos(t * 0.59) * a - 109 * u + 1005 * ramp(t, 190.03, 192.48)
    y = 537 + 52 * a + 11 * sin(t * 0.65)
    glow(x, y, 553, 770, "008B70", a * 0.32)
    if v < 1:
        tag("ДИЗАЙН И КОНТЕНТ    /    2026", 109, 263, a * (1 - v))
        rise("40+ партнёров", 100, 453 - 60 * v, 109, t, 159.46, 1 - v, "grad", 750, dy=104)
        rise("Одна библиотека", 106, 579 - 60 * v, 83, t, 160.17, 1 - v, white, 650)
        rise("компонентов", 106, 671 - 60 * v, 83, t, 160.46, 1 - v, white, 650)
        tx = (
            "Готовые шаблоны и иконки",
            "Светлая и тёмная темы",
            "Общие стандарты и экспертиза FADS",
        )
        for i, z in enumerate(tx):
            rise(
                z,
                113,
                865,
                44,
                t,
                162.27 + 3.48 * i,
                gate(t, 162.16 + 3.48 * i, 165.71 + 3.48 * i, 0.68),
                ice,
                550,
                limit=865,
            )
    if v:
        tag("ПЛАН НА 2027 ГОД", 108, 255, v * (1 - u))
        rise("От макета", 102, 420, 99, t, 174.92, 1 - u, white, 650)
        rise("к коду", 102, 533, 106, t, 175.32, 1 - u, "grad", 750, dy=92)
        rise(
            "Figma Enterprise   →   Code Connect",
            110,
            692,
            46,
            t,
            176.31,
            1 - u,
            ice,
            550,
            limit=845,
        )
        rise("Компоненты React и сборка", 110, 834, 43, t, 178.4, 1 - u, sub, 450)
        rise("типовых экранов с помощью ИИ", 110, 894, 43, t, 178.77, 1 - u, sub, 450)
    with local(x, y, 5 * sin(0.47 * t) * (1 - u), 0.5 + a * 0.5):
        m.perspective(409, 839, 13 * cos(t * 0.51) * (1 - u), -1)
        box(-206, -415, 412, 830, 61, "0E1923", a)
        box(-206, -415, 412, 830, 61, "ADE9E1", 0.76 * a, 4)
        day = seq(t, 163.92, 166.4)
        dark = ramp(t, 167.3, 169.22)
        snap = ramp(t, 186, 189.68)
        box(-193, -402, 386, 804, 54, "FAFCFE", day)
        box(-193, -402, 386, 804, 54, "10232A", dark)
        for j in range(4):
            prog = seq(t, 157 + j * 1.86, 160.83 + j * 1.86)
            off = 1 - prog
            x1 = -174 - off * (439 - j * 32)
            y1 = -328 + 172 * j - (j - 1.5) * 156 * off
            with local(x1, y1, off * (-18 + 5 * j)):
                if j == 0:
                    txt("Сервисы", 1, 71, 49, "071821", 750, prog * day * (1 - dark))
                    txt("Сервисы", 1, 71, 49, white, 750, prog * (1 - day + dark))
                    ln(0, 126, 343, 126, "72BAA9", 0.43 * prog)
                elif j < 3:
                    for i in range(3):
                        icon(([17, 24, 2], [14, 16, 8])[j - 1][i], 57 + 118 * i, 58, 102, prog)
                else:
                    box(3, 41, 343, 87, 33, "12B87C", prog)
                    txt("Все сервисы", 175, 97, 33, white, 650, prog, "m")
                box(-6, -8, 358, 143, 23, "52A4FF", v * 0.72 * (1 - snap), 2)
        box(-60, -384, 120, 30, 18, "000000", a)
        if v:
            scan = sin((t - 175) * 1.47)
            glow(0, 330 * scan, 340, 73, mint, 0.48 * v)
            ln(-225, 330 * scan, 225, 330 * scan, mint, 0.83 * v, 3)
    alpha = ramp(t, 184, 186) * (1 - ramp(t, 190.02, 191.7))
    rise("Как узнать, что", 105 - 400 * ramp(t, 190, 192.5), 470, 94, t, 184, alpha, white, 650)
    rise(
        "выбирают клиенты?",
        105 - 400 * ramp(t, 190, 192.5),
        582,
        91,
        t,
        184.51,
        alpha,
        "grad",
        750,
        limit=946,
        dy=87,
    )


def draw(t):
    if t < 133.5:
        timepath(t)
    if 129.3 < t < 161.4:
        if t < 156.37:
            unifier(t)
        else:
            f = ramp(t, 156.37, 161.32)
            with local(960 + 383 * f, 540, 0, 1 - f * 0.999):
                with local(-960, -540):
                    unifier(t)
    if 156.6 < t < 192.5:
        kit(t)
    if t >= 190:
        analytics(t)


def analytics(t):
    # 5 services share a single route. Fold the 5 lines into the customer journey.
    a = ramp(t, 190.25, 192.64)
    b = ramp(t, 195.1, 197.4)
    c = ramp(t, 202.4, 205.43)
    h = ramp(t, 210.32, 213.9)
    k = ramp(t, 221.32, 224.3)
    z = ramp(t, 226.5, 229.45)
    if t < 193:
        dx = 880 * (1 - a)
    else:
        dx = 0
    if h < 1:
        x = 98 + dx
        tag("ДОСТУП К АНАЛИТИКЕ", x + 10, 252, a * (1 - h))
        if c < 1:
            alpha = a * (1 - ramp(t, 202, 203.7))
            txt("от 1 месяца", x, 484, 113, white, 750, alpha * max(0, 1 - 2 * b))
            txt("сейчас", x + 8, 570, 56, sub, 550, alpha * max(0, 1 - 2 * b))
            txt("3–5 дней", x, 484 + 36 * (1 - b), 146, "grad", 750, alpha * max(0, b * 2 - 1))
            txt("цель на 2027 год", x + 9, 575, 51, ice, 550, alpha * max(0, b * 2 - 1))
            rise("Одна заявка на пять систем", 116, 773, 56, t, 198.35, alpha, white, 550)
            rise("Банк согласует роли и права", 116, 849, 42, t, 198.69, alpha, grey, 450)
        rise("Разметка событий", 105, 411, 81, t, 203.6, 1 - h, white, 650)
        rise("Вручную это занимает около двух недель", 112, 501, 39, t, 204.05, 1 - h, sub, 450)
        rise("Figma   →   Amplitude", 107, 706, 70, t, 205.98, 1 - h, "grad", 650, dy=74)
        rise("В планах автоматическая разметка", 112, 802, 40, t, 206.71, 1 - h, ice, 450)
        rise("и проверка данных перед релизом", 112, 862, 40, t, 207.04, 1 - h, ice, 450)
    if c < 1:
        g = a * (1 - c)
        for j, s in enumerate(["Amplitude", "AppsFlyer", "Freedom Profile", "DWH", "Kafka"]):
            u = seq(t, 191.15 + 1.1 * j, 193.4 + 1.1 * j)
            y = 271 + j * 146
            xp = 1316 + (1 - u) * 153
            p = [(1061, 570), (1170, 570), (1169, y), (xp, y)]
            spline(p, mint, 0.54 * g, 2.5, u)
            pulse(p, t + j * 0.6, mint, u * g, 2.94)
            knot(xp, y, 9, u * g)
            txt(s, xp + 50, y + 16, 50, white, 650, u * g)
        with local(1027 + 416 * (1 - a), 570, -10 * (1 - a), a):
            box(-75, -97, 150, 194, 21, "0B3030", g)
            box(-75, -97, 150, 194, 21, ice, g, 3)
            for i in range(3):
                ln(-40, -53 + i * 31, 40 - i * 10, -53 + i * 31, mint, g, 4)
            f = ramp(t, 199, 201)
            dot(30, 70, 48, green, g * f)
            m.poly([(8, 68), (27, 85), (54, 52)], "012E20", g * f, 7)
    if c and h < 1:
        x = 1420 + 560 * (1 - c) - 389 * h
        y = 579
        glow(x, y, 487, 605, "089B71", 0.32 * c * (1 - h))
        m.mobile(69, x, y, 383, -7 * (1 - c), 5 * sin(t * 0.64), c * (1 - h))
        scan = ramp(t, 204.4, 209.88)
        box(x - 200, y - 408, 400, 816, 16, mint, 0.68 * c * (1 - h), 2)
        yy = y - 385 + 754 * scan
        glow(x, yy, 276, 54, mint, 0.68 * c * (1 - h))
        ln(x - 219, yy, x + 219, yy, mint, 0.98 * c * (1 - h), 4)
        for j, delta in enumerate([-244, -18, 262]):
            xx = x + (-1 if j == 1 else 1) * 203
            q = seq(scan, 0.13 + 0.335 * j, 0.23 + 0.335 * j) * (1 - h)
            knot(xx, y + delta, 15, q)
    if t < 210.3:
        return
    if z < 1:
        u = h * (1 - z)
        # One bundle of curves. Particles are illustrative, not a quantitative funnel.
        for i in range(23):
            off = (i - 11) / 11.0
            y = 561 + off * 192
            data = [
                (116, y),
                (709, 350 + 145 * sin(0.53 * t) + off * 113),
                (1194, 839 + 162 * cos(t * 0.51) + off * 89),
                (1807, 532 + 75 * off),
            ]
            data = [m.ix(m.ix((1150, 596), p, h), (1438, 555), z) for p in data]
            ch = ice if i % 3 == 1 else mint
            spline(data, ch, u * (0.35 + 0.07 * sin(i + t)), 2, h)
            if not i % 2:
                pulse(data, t + i * 0.57, ch, u, 4 + i * 0.07, 2)
        for i, s in enumerate(["Визит", "Покупка", "Повторная покупка"]):
            q = ramp(t, 211.11 + 2.31 * i, 213.06 + 2.31 * i)
            x = 238 + i * 678
            txt(s, x, 828 + 39 * (1 - q), 50, white, 650, u * q, "m")
            txt(
                ["Канал привлечения", "Конверсия", "Частота покупок"][i],
                x,
                892 + 39 * (1 - q),
                36,
                ice,
                450,
                u * q,
                "m",
            )
        txt(
            "Какие каналы приводят постоянных покупателей?",
            960,
            293,
            74,
            white,
            650,
            u * (1 - k),
            "m",
            limit=1690,
        )
        txt("Отчёты партнёра", 960, 262, 79, "grad", 650, u * k, "m")
        txt("Аудитория, транзакции и динамика по сегментам", 960, 346, 42, sub, 550, u * k, "m")
    if z:
        m.orbital(0.43 * t, 1449, 565, z, 1.43 + 0.08 * cos(t * 1.37))
        tag("ИИ-АНАЛИТИК    /    ПРОТОТИП", 112, 221, z)
        lines = [
            "«Как менялось число активных",
            "покупателей за три месяца?",
            "Кто из них купил повторно?»",
        ]
        letters = int(sum(map(len, lines)) * ramp(t, 227.69, 233.47))
        for i, s in enumerate(lines):
            n = max(0, min(letters, len(s)))
            w = txt(s[:n], 105, 416 + 97 * i, 64, white, 550, z, limit=1113)
            if 0 <= letters < len(s):
                box(118 + w, 364 + 97 * i, 4, 57, 2, mint, 0.8 * z)
            letters -= len(s)
        rise("Данные партнёра и SuperApp", 1447, 870, 37, t, 233.5, z, ice, 450, "m", 710)
        rise("План запуска", 111, 805, 40, t, 234.36, z, sub, 450)
        rise("Январь 2027 года", 105, 910, 78, t, 234.67, z, "grad", 750, dy=83)
