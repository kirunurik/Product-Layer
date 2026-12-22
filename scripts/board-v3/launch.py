"""Board film v3, pp. 1–7. One handheld camera track across the SuperApp."""

from math import cos, pi, sin

import movie as m
import products as p
from identity import VALUES
from movie import (
    black,
    box,
    dot,
    glow,
    green,
    grey,
    ice,
    icon,
    ln,
    local,
    mask,
    mint,
    pic,
    poly,
    pulse,
    ramp,
    rise,
    seq,
    spline,
    sub,
    txt,
    white,
)


def key(t, frames):
    left = frames[0]
    if t < left[0]:
        return left[1:]
    for right in frames[1:]:
        if t < right[0]:
            return m.ix(left[1:], right[1:], ramp(t, left[0], right[0]))
        left = right
    return left[1:]


def span(t, start, stop, fade=0.8):
    return ramp(t, start, start + fade) * (1 - ramp(t, stop - fade, stop))


# Time, centre x and y, physical width, roll, yaw. The same phone runs
# through the whole shot. Its display scrolls under the glass.
PATH = [
    (0, 1650, 672, 475, -12, 42),
    (4, 1410, 605, 371, -6, 16),
    (7, 1390, 594, 390, 0, 8),
    (11, 1326, 332, 159, 7, -20),
    (20.9, 1318, 326, 159, 3, -11),
    (23, 1426, 588, 373, -6, 16),
    (28.4, 1394, 600, 395, -2, 9),
    (32.4, 958, 594, 355, 0, 0),
    (37.7, 963, 605, 326, 4, -13),
    (41.4, 632, 601, 357, -6, 14),
    (45.7, 720, 601, 378, -1, 10),
    (50, 1399, 606, 418, 5, -10),
    (54.1, 1384, 608, 398, -4, 16),
    (56, 953, 597, 383, -1, 1),
    (57.9, 489, 592, 381, 7, -18),
    (61, 465, 591, 345, 4, -7),
    (63.8, 402, 585, 303, 0, 4),
    (68.5, 463, 593, 319, -6, 7),
    (72, 466, 591, 358, -4, 12),
    (76, 997, 593, 342, -1, 3),
    (79.4, 991, 584, 329, 3, -11),
    (84.2, 965, 601, 321, -3, 11),
    (87, 955, 587, 314, 0, 1),
    (91, 1420, 589, 391, 5, -13),
    (95, 1390, 595, 388, 0, 6),
    (98.5, 973, 597, 361, -5, 11),
    (101.2, 472, 586, 383, -4, 1),
    (104, 458, 594, 404, 4, -10),
    (108.9, 494, 600, 391, 0, 10),
    (114.6, 960, 594, 279, 0, 0),
]


def screen(n, x, y, w, h, scroll=0, a=1):
    if a < 0.001:
        return
    if n in (56, 65):
        pic(n, x, y, w, h, a, src=(184, 124, 702, 1520))
    else:
        im = m.img(n)
        ph = max(h, w * im.height() / im.width())
        pic(im, x, y - scroll * (ph - h), w, ph, a)


def device(t, x, y, w, rot, yaw, light):
    with local(x, y, rot, w / 400):
        m.perspective(400, 854, yaw, -2 + 2 * sin(t * 0.64), 2250)
        z = 1 - ramp(t, 6.4, 8.3)
        a = 0.99
        box(-207, -425, 416, 868, 66, black, 0.58)
        box(-205, -433, 410, 866, 63, a=a, grad=("BEDCD9", "506A78"))
        box(-202, -430, 404, 860, 60, "030B0E")
        with local():
            mask(-191, -419, 382, 838, 50)
            screen(56, -191, -419, 382, 838)
            if z:
                box(-191, -419, 382, 838, 48, "0C151D", z)
                glow(0, 0, 416, 437, "18B189", 0.48 * z)
            for k, st, en in [(65, 74.5, 81.04), (25, 87.65, 103.5), (39, 102, 116.6)]:
                if st < t < en:
                    enter = ramp(t, st, st + 1.45)
                    leave = ramp(t, en - 1.45, en) if k == 65 else 0
                    yy = -419 + 838 * (1 - enter + leave)
                    screen(k, -191, yy, 382, 838, 0.79 * ramp(t, 105, 111))
            if 59 < t < 75:
                q = span(t, 59, 74.9, 1.35)
                box(-191, -419, 382, 838, 43, "0A2225", q)
                glow(0, -61, 353, 417, "169979", 0.36 * q)
                short = ramp(t, 64.13, 65.62)
                m.symbol(-51, -61 - 231 * short, 102, q)
                if short:
                    box(-149, -102, 298, 298, 39, "ECFFF9", short * q)
                    p.qr(-115, -68, 230, "0A302F", short * q)
                    txt("Мой QR", 0, 280, 41, white, 650, short * q, "m")
            box(-54, -402, 108, 25, 13, black)
            box(-57, 399, 114, 4, 2, grey, 0.69)
        box(-191, -419, 382, 838, 49, white, 0.15, 1.4)
        if z:
            # The sculpted app icon settles inside the handset.
            z1 = seq(t, 0, 3.26)
            w1 = 805 - 356 * z1 - 169 * ramp(t, 4.5, 7.7)
            pic("hero", -w1 * 0.5, -w1 * 0.468, w1, None, z)
        if light > 0:
            glow(-193, 130 * sin(t * 0.56), 88, 399, ice, 0.29 * light)


def intro(t):
    q = 1 - ramp(t, 7.2, 8.63)
    if not q:
        return
    with local(130 - 347 * (1 - q), 562, 0, 0.83 + 0.17 * seq(t, 0, 4.12)):
        rise("Freedom", 0, -65, 184, t, 0.03, q, white, 750, dy=182)
        rise("SuperApp", 0, 119, 184, t, 0.31, q, "grad", 750, dy=192)
        rise("Итоги 2026 года", 10, 247, 72, t, 1.26, q, white, 550, dy=87)
        rise("Совет директоров", 13, 321, 39, t, 2.15, q, sub, 450)


def chart(t):
    a = span(t, 8.45, 22.3, 1.54)
    if not a:
        return
    q = 9 * ramp(t, 9.87, 17.88)
    with local(0, 245 * (1 - a) if t < 14 else 448 * (1 - a)):
        pts = [
            (147 + j * 177.8, 848 - 329 * (n - VALUES[0]) / (VALUES[-1] - VALUES[0]))
            for j, n in enumerate(VALUES)
        ]
        line = pts[: int(q) + 1]
        if q < 9:
            line.append(m.ix(pts[int(q)], pts[int(q) + 1], q % 1))
        x, y = line[-1]
        path = m.sk.Path()
        path.addPoly(line + [(x, 938), (147, 938)], True)
        paint = m.paint(green)
        paint.setShader(
            m.sk.GradientShader.MakeLinear(
                [(0, 511), (0, 938)], [m.col(green, 0.51 * a), m.col(green, 0.008 * a)]
            )
        )
        m.C.drawPath(path, paint)
        poly(line, mint, a, 5.7)
        for j, (xx, yy) in enumerate(pts):
            v = seq(t, 8.52 + 0.093 * j, 9.7 + 0.093 * j) * a
            ln(xx, 921, xx, 934, grey, v * 0.49, 2)
            txt("01." + str(3 + j).zfill(2), xx, 987, 32, white, 550, v, "m")
            if j > q:
                continue
            ln(xx, yy + 12, xx, 902, mint, 0.16 * a, 1.8)
            dot(xx, yy, 7, ice, a)
            if j in [0, 9]:
                txt(
                    m.nfmt(VALUES[j]),
                    xx - 14 if j == 0 else xx + 27,
                    yy - 63,
                    38,
                    ice,
                    650,
                    a,
                    "l" if not j else "r",
                )
        glow(x, y, 81, 81, mint, 0.74 * a)
        dot(x, y, 11, white, a)
        if 0 < q < 9:
            j = round(q)
            if j not in (0, 9):
                txt(
                    m.nfmt(VALUES[j]),
                    *m.ix(pts[j], (pts[j][0], pts[j][1] - 40), 1),
                    38,
                    ice,
                    650,
                    a * min(1, 3 * (0.5 - abs(j - q))),
                    "m",
                )
    with local(-333 * (1 - a), 0):
        rise("7 274 579", 103, 389, 194, t, 8.36, a, "grad", 750, dy=186)
        rise("регистраций на 1 декабря 2026 года", 115, 478, 53, t, 8.8, a, white, 550, limit=1132)
        rise("+40,3%", 111, 644, 97, t, 17.5, a, ice, 650, dy=99)
        rise("с 1 марта", 517, 639, 44, t, 17.82, a, sub, 450)


def activity(t):
    a = span(t, 21.14, 32.25, 1.56)
    if not a:
        return
    with local(-503 * (1 - a), 0):
        rise("1 декабря 2026 года", 117, 251, 40, t, 21.52, a, sub, 550)
        for i, (n, unit, desc) in enumerate(
            [
                ("4 051 500", "MAU", "активных пользователей за месяц"),
                ("1 074 830", "DAU", "в день в среднем за 30 дней"),
            ]
        ):
            y = 446 + 254 * i
            st = 21.91 + 2.31 * i
            rise(n, 105, y, 142, t, st, a, "grad", 750, dy=153)
            rise(unit, 815, y - 7, 54, t, st + 0.38, a, ice, 650)
            rise(desc, 116, y + 73, 43, t, st + 0.46, a, sub, 450)
        rise("1-е место", 111, 937, 73, t, 27.23, a, white, 650, dy=83)
        rise("в App Store и Google Play", 494, 936, 43, t, 27.58, a, ice, 550, limit=570)


def banking(t, x, y):
    if 31 < t < 41.5:
        for j in range(2):
            q = ramp(t, 31.4 + j * 2.8, 33.3 + j * 2.8)
            v = ramp(t, 38.78 + j * 0.36, 40.95 + j * 0.36)
            a = q * (1 - v)
            if not a:
                continue
            side = (-1, 1)[j]
            with local(
                x + side * (508 + 102 * q) * a,
                y + 37 * cos(t * 0.76 + j),
                4 * side * a,
                0.25 + 0.46 * a,
            ):
                if j:
                    p.world_legend(t, 0, 0, a, -6, 10)
                else:
                    m.bankcard(t, 0, 0, 766, a, -7, 2)
                txt(
                    ("Цифровой выпуск", "Premium Banking")[j],
                    0,
                    370,
                    58,
                    white if not j else p.gold,
                    650,
                    a,
                    "m",
                )
        a = span(t, 32.76, 39.66, 1.0)
        txt("Student Card", 117, 239, 55, ice, 650, a)
        txt("14–15 лет", 508, 237, 40, sub, 550, a)
        txt("Travel Card × Air Astana", 1800, 239, 50, ice, 650, a, "r")
    if 39.6 < t < 49.6:
        a = span(t, 39.6, 49.6, 1.36)
        v = ramp(t, 43.87, 45.15)
        b = a * (1 - v)
        if b:
            for j in range(5):
                q = seq(t, 39.7 + j * 0.34, 40.97 + j * 0.34)
                if q:
                    p.coin(
                        x - 93 - 226 * q, 787 - 43 * j - 289 * (1 - q), 1, 0.49, -4, sin(t), b * q
                    )
            p.coin(x - 264, 345 + 11 * sin(t * 2), 1, 0.95, -12, cos(t), b)
            with local(331 * (1 - a), 122 * v):
                rise("«Копилка»", 948, 448, 138, t, 40.12, b, p.gold, 750, dy=115)
                rise("Вознаграждение каждый день", 965, 536, 50, t, 40.44, b, white, 550)
                rise("Депозит «Успех»", 965, 713, 72, t, 41.49, b, white, 650)
                rise("Открытие и закрытие онлайн", 965, 789, 44, t, 41.78, b, sub, 450)
        if v:
            with local(277 + 215 * (1 - v) - 293 * (1 - a), 593, -5, 0.73):
                p.receipt(t - 42.79, 0, 0, a * v)
            u = ramp(t, 44.44, 45.3) * (1 - ramp(t, 47.15, 48.35))
            with local(max(358 * (1 - u), x - 708), 0):
                rise("Самозанятые", 974, 511, 105, t, 44.41, u, white, 750, dy=108)
                rise("Оплата по QR и счетам", 977, 630, 63, t, 44.8, u, "grad", 650)
                rise("Чеки и налоги в SuperApp", 978, 715, 50, t, 45.19, u, sub, 550)


def experience(t, x, y):
    a = span(t, 48.69, 55.25, 1.1)
    if a:
        with local(-287 * (1 - a), 0):
            rise("Новый", 114, 438, 109, t, 48.97, a, white, 750, dy=118)
            rise("главный экран", 109, 573, 114, t, 49.23, a, "grad", 750, dy=116, limit=892)
            rise("Обновили регистрацию", 113, 702, 58, t, 50.45, a, white, 550)
        for j, (k, dy) in enumerate(((0, -112), (1, 98), (2, 283))):
            v = seq(t, 49.68 + j * 0.5, 51.55 + j * 0.5)
            icon(k, x + v * 301, y + dy * v, 48 + 97 * v, a * v, 6 * sin(t + j))
    b = span(t, 56.1, 60.3, 0.94)
    if b:
        with local(max(268 * (1 - b), x - 541), 0):
            rise("Freedom Рейтинг", 838, 426, 96, t, 55.53, b, "grad", 750, dy=107, limit=947)
            rise("Учитывает финансовую историю", 843, 517, 51, t, 55.82, b, white, 550)
            rise("и активность клиента", 843, 583, 51, t, 56.02, b, white, 550)
            rise("Дети могут платить по QR", 844, 772, 62, t, 57.73, b, ice, 650)


def transfer(t, x, y):
    a = span(t, 59.96, 66.91, 1.18)
    if a:
        with local(188 * (1 - a), 0):
            p.globe(t, 1249, 588, 327, a)
            rise("Freedom Send", 869, 257, 82, t, 60.51, a, "grad", 750, dy=85)
            for i, s in enumerate(("Китай", "Кыргызстан", "Узбекистан")):
                yy = 435 + i * 201
                xx = 1312 + (i % 2) * 71
                st = 60.3 + i * 0.73
                q = seq(t, st, st + 1.85)
                pts = ((x + 149, y), (842, y - 61), (981, yy - 109), (xx, yy))
                spline(pts, mint, 0.81 * a, 3, q)
                if q > 0.99:
                    pulse(pts, t + i * 0.48, mint, a, 2.89, 2)
                dot(xx, yy, 13, mint, q * a)
                rise(s, xx + 36, yy + 18, 54, t, st + 0.81, a, white, 650)
    v = span(t, 66, 75.21, 1.29)
    if v:
        for i in range(12):
            st = 66.1 if i % 3 == 0 else 67.8 + i * 0.19
            q = seq(t, st, st + 1.12) * v
            if not q:
                continue
            ang = i * pi / 6 + 0.132 * t
            xx = x + 334 * q * cos(ang)
            yy = y + 401 * q * sin(ang)
            ln(x, y, xx, yy, mint, 0.41 * q, 2)
            p.bank(xx, yy, 0.94 * q, q)
        with local(328 * (1 - v), 0):
            rise("Межбанковский QR", 912, 397, 84, t, 66.26, v, white, 650, limit=914, dy=87)
            rise("Сначала 3–4 банка", 919, 517, 53, t, 66.89, v, sub, 450)
            rise("Теперь почти все", 914, 706, 92, t, 68.86, v, "grad", 750, dy=90)
            rise("банки, подключённые к НПК", 917, 790, 52, t, 69.21, v, white, 550)


def orbit(t, x, y, a, end=False):
    for j, k in enumerate((16, 15, 14, 17, 22, 18, 20, 21, 24, 19, 4, 8)):
        phi = pi * j / 6 + t * 0.143
        st = 110.3 if end else 79.16
        v = seq(t, st + j * 0.165, st + 1.8 + j * 0.165)
        if not v:
            continue
        dx = (578 + 59 * cos(t * 0.62)) * cos(phi)
        dy = (380 if end else 280) * sin(phi)
        size = (136 + 19 * sin(phi)) * v
        icon(k, x + dx * v, y + dy * v, size, a * v, 7 * cos(phi))


def services(t, x, y):
    a = span(t, 74.72, 81.86, 1.05)
    if a:
        for j, (n, s, k) in enumerate(
            (("3 млн", "вариантов отелей", 16), ("210+", "стран с eSIM 2.0", 15))
        ):
            st = 74.97 + 1.57 * j
            q = seq(t, st, st + 1.52)
            xx = x + (-1, 1)[j] * 534 * q
            icon(k, xx, y - 180, 183 * q, q * a, (-8, 8)[j])
            rise(n, xx, y + 79, 142, t, st + 0.26, a, "grad", 750, "m", dy=141)
            rise(s, xx, y + 164, 48, t, st + 0.53, a, white, 550, "m")
    q = span(t, 81.15, 89.66, 1.2)
    if q:
        orbit(t, x, y, q)
        for i, title in enumerate(("Страхование", "Еда и покупки", "Развлечения")):
            v = span(t, 81 + i * 2.3, 83.62 + i * 2.3, 0.45)
            txt(title, x, 184, 54, white, 650, v, "m")


def health(t, x, y):
    a = span(t, 88.49, 97.5, 1.53)
    if a:
        with local(-286 * (1 - a), 0):
            rise("Моё здоровье", 107, 316, 105, t, 88.96, a, white, 750, dy=108)
            rise("Запись к врачу через iDoctor", 113, 408, 52, t, 89.37, a, sub, 550)
            rise("204", 102, 670, 206, t, 90.01, a, "grad", 750, dy=196)
            rise("медицинские", 540, 597, 51, t, 90.5, a, white, 550)
            rise("точки", 540, 662, 51, t, 90.66, a, white, 550)
            rise("15", 108, 890, 150, t, 92.32, a, ice, 750, dy=144)
            rise("городов", 338, 875, 63, t, 92.72, a, white, 550)
        v = span(t, 90.92, 97.4, 1.61)
        if v:
            m.mobile(29, x - 298 * v, y + 42 * v, 307, -8 * v, 9, v, 2.14, 0.48 * ramp(t, 92, 97))
    v = span(t, 98.31, 103.1, 1.0)
    if v:
        with local(max(354 * (1 - v), x - 572), 0):
            rise("В ноябре запустили", 878, 387, 59, t, 98.81, v, white, 550)
            rise("анализы", 871, 548, 118, t, 99.21, v, "grad", 750, dy=121)
            rise("и Freedom DNA", 871, 676, 107, t, 99.42, v, "grad", 750, dy=114, limit=918)
            rise("Аптеки и Apple Health", 877, 823, 54, t, 100.6, v, white, 550)


def auto(t, x, y):
    a = span(t, 102.98, 111.67, 1.31)
    if a:
        with local(max(312 * (1 - a), x - 494), 0):
            rise("Моё авто", 878, 400, 129, t, 103.16, a, white, 750, dy=130)
            rise("Цифровой гараж", 884, 509, 69, t, 103.6, a, "grad", 650)
            rise("Закрытое тестирование", 889, 683, 52, t, 105.37, a, sub, 550)
            rise("Запуск планируем", 888, 797, 53, t, 106.43, a, white, 550)
            rise("на начало 2027 года", 881, 893, 78, t, 106.61, a, mint, 650, dy=80)
        for j, k in enumerate((41, 42, 43, 44)):
            v = seq(t, 103.41 + 0.69 * j, 105 + 0.69 * j)
            if v:
                icon(
                    k,
                    x + (-1, 1)[j % 2] * 278 * v,
                    y + (-135 + 257 * (j // 2)) * v,
                    129 * v,
                    a * v,
                    7 * cos(t + j),
                )
    if t > 110:
        orbit(t, x, y, ramp(t, 110.25, 111.61), True)


def draw(t):
    x, y, w, rot, yaw = key(t, PATH)
    y += 6 * sin(t * 1.21)
    glow(x, y, 645, 595, "10916E", 0.31)
    m.swirl(t * 0.63, x, y, w * 1.3, w * 0.49, -21 + 18 * sin(t * 0.11), 0.74)
    if t < 32.3:
        intro(t)
        chart(t)
        activity(t)
    if 31 < t < 49.6:
        banking(t, x, y)
    if 48 < t < 61:
        experience(t, x, y)
    if 59 < t < 76:
        transfer(t, x, y)
    if 74 < t < 90:
        services(t, x, y)
    if 88 < t < 104:
        health(t, x, y)
    if 102 < t:
        auto(t, x, y)
    device(t, x, y, w, rot, yaw, 0.8)
