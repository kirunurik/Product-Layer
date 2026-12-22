"""Pages 14–18. A single camera move from an in-app message to the next generation of CVM."""

from functools import lru_cache
from math import cos, pi, sin

import movie as m
from movie import (
    amber,
    black,
    box,
    dot,
    glow,
    grey,
    ice,
    icon,
    ln,
    local,
    mint,
    pic,
    sub,
    tag,
    txt,
    white,
)
from movie import gate as G
from movie import ramp as R
from movie import rise as T
from movie import seq as S


# The moving point of contact. A phone, a single profile, then the campaign the client sees.
def path(t, x, y, a, c=mint):
    for i in range(3):
        rx = 415 + i * 71
        with local(x, y, -23):
            m.C.drawOval(
                m.sk.Rect.MakeXYWH(-rx, -rx * 0.49, 2 * rx, rx * 0.98), m.paint(c, a * 0.19, 1.6)
            )
            for j in range(2):
                f = t * (0.64 - 0.102 * i) + i * 2 + j * pi
                xx, yy = rx * cos(f), rx * 0.49 * sin(f)
                glow(xx, yy, 53, 53, c, 0.45 * a)
                dot(xx, yy, 5, c, a)


def handset(x, y, z, angle, side, a):
    # Phone skin is drawn once around the content, so the message feed can slide independently.
    m.C.save()
    m.C.translate(x, y)
    m.C.rotate(angle)
    m.C.scale(z, z)
    if side:
        m.perspective(400, 858, side, 0)
    box(-211, -427, 422, 872, 65, black, 0.39 * a)
    box(-204, -431, 408, 862, 60, a=a, grad=("A0C2C3", "344553"))
    box(-201, -428, 402, 856, 58, black, a)
    m.mask(-195, -422, 390, 844, 54)


def leave():
    m.C.restore()


def intro(t):
    # Follow the same handset from lock-screen notification to stories to the customer profile.
    p = R(t, 248.4, 251.8)
    r = R(t, 259.6, 263.1)
    x = 1459 + S(t, 240, 242) * (-60) + 42 * sin(t * 0.45) + 340 * (1 - S(t, 240, 241.9))
    y = 603 + 12 * sin(t * 0.61) - 1 * r
    a = 1 - r
    path(t, x, y, 1 - R(t, 263, 266))
    if a:
        q = R(t, 240, 241.2) * a
        handset(
            x,
            y,
            (0.995 + 0.04 * sin(0.56 * t)) * (1 - 0.77 * r),
            -7 + 11 * p + sin(t),
            -12 + 16 * p,
            q,
        )
        if t < 251.5:
            pic(73, -195, -422, 390, 844, q)
        k = R(t, 250.1, 251.5)
        if k and t < 256.1:
            pic(57, 195 - 390 * k, -422, 390, 844, q)
        if t > 254.7:
            pic(64, 195 - 390 * R(t, 254.7, 256.1), -422, 390, 844, q)
        leave()
        n = G(t, 241.1, 249.9, 0.86)
        with local(x - 118 * n, y - 173 - 203 * (1 - n), -4 + 4 * n, 0.94 + 0.06 * n):
            box(-378, -85, 756, 180, 42, black, n * 0.43)
            box(-378, -93, 756, 180, 42, "EEFFF8", n)
            m.symbol(-340, -36, 60, n)
            txt("Freedom SuperApp", -248, -21, 37, "12272A", 750, n)
            txt("сейчас", 332, -22, 24, "516561", 550, n, "r")
            txt("Для вас есть новое предложение", -248, 35, 35, "1A393C", 450, n, limit=572)
            touch(174, 25, t - 247.6, n)
        with local(x + 147, y + 67, -6 + 3 * p):
            n = G(t, 252.6, 260.4, 0.95)
            pic(59, -350 + 340 * (1 - n), -85, 700, None, n, 39)
    tag("CVM    /    2026", 112, 218, G(t, 240, 260.91))
    b = 1 - R(t, 248.9, 250.55)
    with local(-560 * (1 - b), 0):
        T("119,9 млн", 102, 439, 180, t, 240.1, b, "grad", 750, dy=170)
        T("push-уведомлений", 110, 532, 74, t, 240.48, b, dy=92)
        T("1 277 кампаний     /     110 новых в месяц", 112, 619, 43, t, 241.68, b, sub, 450)
        T("1 423 000", 108, 819, 90, t, 243.86, b, ice, 750, dy=97)
        T("переходов в продукты", 115, 883, 39, t, 244.13, b, white, 450)
        arrow(590, 795, R(t, 245.7, 246.63) * b)
        T("933 тыс.", 685, 819, 90, t, 246.25, b, "grad", 750, dy=90)
        T("целевых операций", 687, 883, 39, t, 246.52, b, white, 450)
    if t > 249.7:
        with local(0, -136 * r):
            T("3,92 млн", 102, 439, 180, t, 249.91, a, "grad", 750, dy=180)
            T("человек увидели предложения", 112, 526, 57, t, 250.12, a, white, 650, limit=878)
            T("внутри SuperApp", 112, 595, 57, t, 250.22, a, white, 650)
            T("4,6 млн", 108, 765, 104, t, 251.88, a, ice, 750, dy=100)
            T("переходов из баннеров, Stories и pop-up", 112, 831, 43, t, 252.1, a, white, 450)
            T("55+ материалов в месяц    /    25+ сервисов", 112, 931, 38, t, 253.9, a, sub, 550)
            T("64 триггерных сценария", 112, 990, 38, t, 255.6, a, mint, 550)


def arrow(x, y, k):
    if k < 0.003:
        return
    ln(x - 34, y, x - 34 + 68 * k, y, mint, k, 4)
    m.poly([(x + 12, y - 22), (x + 34, y), (x + 12, y + 22)], mint, k, 4)


def touch(x, y, t, a=1):
    if 0 < t < 1.2:
        u = t / 1.2
        dot(x, y, 6 + 87 * u, ice, a * (1 - u), 4)
        dot(x, y, 4 + 64 * u, mint, 0.45 * a * (1 - u))


def profile(t):
    q = S(t, 260.2, 263.2)
    v = R(t, 265.1, 267.09)
    h = R(t, 276, 278.75)
    e = R(t, 282.94, 285.07)
    x = 1399 + 42 * sin(t * 0.45)
    y = 602 + 12 * sin(t * 0.61)
    a = q * (1 - v)
    if a:
        for j in range(23):
            p = S(t, 260.59 + j * 0.077, 261.72 + j * 0.077)
            angle = j * 2 * pi / 23 + t * 0.18
            radius = (328 + 23 * sin(t * 0.92 + j)) * (1 - 0.91 * v) * p
            xx = x + radius * cos(angle)
            yy = y + radius * sin(angle)
            ln(x, y, xx, yy, ice, 0.29 * p * a)
            dot(xx, yy, 22 * p, "13383D", a)
            dot(xx, yy, 22 * p, ice, 0.67 * a, 1.4)
            for i in range(3):
                ln(xx - 9, yy - 6 + 6 * i, xx + 9 - i * 3, yy - 6 + 6 * i, mint, a * p)
        m.drawPerson(x, y, 110 * a, a)
    if t < 268:
        with local(0, -164 * v):
            T("Freedom Profile", 106, 339, 102, t, 260.92, 1 - v, white, 750, dy=102)
            T("23", 92, 673, 331, t, 261.33, 1 - v, "grad", 750, dy=296)
            T("действующие", 524, 579, 60, t, 261.96, 1 - v, white, 650, limit=535)
            T("витрины данных", 524, 665, 60, t, 262.1, 1 - v, white, 650, limit=535)
            T("Единый профиль клиента", 112, 807, 51, t, 262.8, 1 - v, ice, 550)
            T("Аудитории, кампании и аналитика", 112, 876, 42, t, 263.3, 1 - v, sub, 450)
    if not v:
        return
    # One continuous dolly through the constructor. Keep the final sample in frame as views enter.
    n = m.clip((t - 266.14) / 11.65)
    wd = 1584 * (0.21 + 0.79 * v) - 778 * h
    height = wd * 521 / 1208
    cx = x + (960 - x) * v - 418 * h - 980 * e
    cy = y + (590 - y) * v + 24 * h
    with local(cx, cy, -7 * (1 - v) - 4 * h):
        if h:
            m.perspective(wd, height, 14 * h, -2 * h)
        box(-wd / 2 - 5, -height / 2 - 5, wd + 10, height + 10, 36, "B2FFD9", 0.5 * v)
        m.C.save()
        m.mask(-wd / 2, -height / 2, wd, height, 32)
        z, fx, fy = m.interpolate(
            n,
            [
                (0, 1, 640, 288),
                (0.18, 1, 640, 288),
                (0.41, 1.09, 602, 281),
                (0.6, 1.22, 548, 249),
                (0.73, 1.18, 571, 258),
                (0.84, 1, 640, 288),
                (0.96, 1.03, 642, 288),
                (1, 1.03, 642, 288),
            ],
        )
        m.C.scale(z * wd / 1208, z * wd / 1208)
        pic(m.footage(round(n * 501)), -fx, -fy, 1280, 720, v)
        m.C.restore()
    txt("Freedom Profile", 167 - 62 * h - 1000 * e, 202 + 109 * h, 54 + 14 * h, white, 650, v)
    for b, d, title in [
        (265.9, 270.08, "Выбираем данные о клиентах и покупках"),
        (270.0, 275.0, "Объединяем условия для Ticketon и Arbuz"),
        (274.92, 285, "В выборке 1 123 записи"),
    ]:
        txt(title, cx, 1014 - 108 * h, 42, mint, 550, G(t, b, d, 0.46) * v, "m")


def speed(t):
    # Compress channel bars into calendar markers, then let the markers run out.
    r = R(t, 283.05, 285.25)
    k = R(t, 287, 289.36)
    z = R(t, 293.88, 296.92)
    if r < 1:
        T("Просмотры по каналам", 1025, 292, 58, t, 277.28, 1 - r, white, 650, limit=770)
    for j, (name, value) in enumerate(
        [("Push", 68.7), ("Баннеры", 32.2), ("Полубаннеры", 24), ("Stories", 2.93), ("SMS", 2.47)]
    ):
        a = S(t, 277.5 + 0.36 * j, 278.74 + 0.36 * j) * (1 - R(t, 285.3, 286.82))
        x = 1027 - 913 * r + 186 * j * r
        y = 390 + j * 131 + (677 - 390 - j * 131) * r
        txt(name, x, y, 38, sub, 550, a * (1 - r))
        txt(str(value).replace(".", ",") + " млн", 1799, y, 45, ice, 650, a * (1 - r), "r")
        w = (771 * (1 - r) + 168 * r) * a
        box(x, y + 31, w, 20 + 21 * r, 15, "224245", a * (1 - k))
        box(x, y + 31, w * (value / 68.7 * (1 - r) + r), 20 + 21 * r, 15, mint, a * (1 - k))
    if not r:
        return
    with local(-460 * z, 0):
        T("Запуск кампании", 111, 253, 71, t, 284, 1 - z)
        T("в 5 раз", 96, 479, 197, t, 284.41, 1 - z, "grad", 750, dy=187)
        T("быстрее", 108, 599, 105, t, 284.86, 1 - z, white, 650, dy=114)
        T("11–15 дней", 114, 854, 73, t, 285.18, 1 - z, grey, 650)
        arrow(572, 830, k * (1 - z))
        T("2–3 дня", 680, 854, 86, t, 287.9, 1 - z, mint, 750)
        T("Результаты уже на следующий день", 113, 965, 42, t, 289.75, 1 - z, sub, 550)
        for i in range(15):
            a = S(t, 284.3 + 0.08 * i, 285.1 + 0.08 * i) * (1 - z)
            if not a:
                continue
            x = 114 + i * 62
            y = 706
            c = mint if i < 3 else grey
            b = R(t, 286, 287.3)
            box(
                x, y - 36, 49, 68, 10, c, a * b * (0.97 if i < 2 else 0.45) * (1 if i < 3 else 1 - k)
            )
            ln(x + 6, y - 12, x + 43, y - 12, black, a * b * 0.49)
            dot(x + 24, y + 8, 4, c if i >= 3 else black, a * b)
    p = S(t, 283.8, 286.1) * (1 - z)
    if p:
        with local(1426 - 80 * z, 594, 0, 0.44 + 0.56 * p):
            for j in range(60):
                u = j * pi / 30
                d = 306 if j % 5 else 286
                ln(
                    d * sin(u),
                    -d * cos(u),
                    325 * sin(u),
                    -325 * cos(u),
                    mint,
                    p * (0.3 if j % 5 else 0.94),
                    4,
                )
            u = (t - 284) * (0.7) + k * pi * 2
            ln(0, 0, 246 * sin(u), -246 * cos(u), mint, p, 9)
            ln(0, 0, 138 * sin(u * 0.35), -138 * cos(u * 0.35), white, p, 11)
            dot(0, 0, 19, ice, p)
            glow(246 * sin(u), -246 * cos(u), 95, 95, mint, 0.51 * p)


def campaign(i, t):
    # Authentic in-app messages (img52 and img53). eSIM uses only the globe, not the later 2.0 offer.
    b = S(t, 0.8, 2.04)
    c = R(t, 3.4, 4.2)
    pic(73, -195, -422, 390, 844)
    box(-195, -422, 390, 844, 0, black, 0.85 * b)
    with local(0, 250 * (1 - b)):
        name = ["Arbuz", "Моё здоровье", "eSIM"][i]
        icon([17, 19, 6][i], 0, -303, 92, b)
        txt(name, 0, -209, 37, white, 750, b, "m")
        if i == 0:
            pic(62, -175, -175, 350, None, b, 20)
            pic(52, -175, 25, 350, None, b, 18)
            touch(30, 278, t - 3, b)
        if i == 1:
            pic(53, -175, -154, 350, None, b, 18)
            touch(10, 18, t - 3, b)
            icon(19, 0, 209 + 220 * (1 - c), 115, c)
        if i == 2:
            pic(65, -174, -169, 348, 222, b, 24, src=(191, 234, 685, 422))
            txt("Вылет завтра", 0, 128, 38, white, 750, b, "m")
            txt("Подключить eSIM", 0, 256, 29, mint, 650, b, "m")
            box(-154, 204, 308, 78, 39, mint, b, 2)
            touch(7, 245, t - 4.42, b)
    box(-52, 396, 104, 5, 3, white, b)
    if i <= 1:
        u = S(t, 5.2, 6.43)
        if u:
            with local(0, 458 * (1 - u)):
                box(-190, 140, 380, 314, 37, "E9FFF5", u)
                dot(0, 212, 37, "00AC70", u)
                m.poly([(-17, 211), (-5, 222), (18, 198)], white, u, 6)
                txt(["1 144", "12"][i], 0, 325, 77, "073834", 750, u, "m")
                txt("покупателей за 7 дней", 0, 364, 26, "1F4750", 550, u, "m")


@lru_cache(12)
def baked(i, stage):
    saved = m.C
    surface = m.sk.Surface(390, 844)
    try:
        m.C = surface.getCanvas()
        m.C.translate(195, 422)
        campaign(i, stage)
        return surface.makeImageSnapshot()
    finally:
        m.C = saved


def cases(t):
    a = R(t, 294.3, 296.1)
    leave_phone = R(t, 332, 334.88)
    x = 1430 + 827 * (1 - a) + 31 * sin(0.55 * t)
    y = 608 + 9 * cos(t * 0.84)
    c1 = R(t, 306.59, 308.54)
    c2 = R(t, 318.58, 320.47)
    q = a * (1 - leave_phone)
    path(t, x, y, q * 0.65)
    if q:
        handset(
            x,
            y,
            (0.61 + 0.387 * a) * (1 - 0.999 * leave_phone),
            -7 + 12 * c1 - 9 * c2 + 2 * sin(0.42 * t),
            13 - 19 * c1 + 16 * c2,
            q,
        )
        for i, st in enumerate((295.25, 307.16, 319.58)):
            dx = 390 * (i - c1 - c2)
            if abs(dx) < 390:
                with local(dx, 0):
                    m.C.clipRect(m.sk.Rect.MakeXYWH(-195, -422, 390, 844))
                    dt = t - st
                    if dt > 6.44 or (i == 2 and dt > 5.68):
                        pic(baked(i, 7), -195, -422, 390, 844)
                    elif dt < 0.8:
                        pic(73, -195, -422, 390, 844)
                    else:
                        campaign(i, dt)
        leave()
    if t > 295:
        for j in range(3):
            u = G(t, 295 + j * 0.32, 333, 0.64)
            box(115 + 124 * j, 211, 109, 6, 3, grey, 0.31 * u)
            box(
                115 + 124 * j,
                211,
                109 * R(t, [295.5, 307.25, 319.5][j], [307.25, 319.5, 332.1][j]),
                6,
                3,
                mint,
                u,
            )
    for i, (st, en) in enumerate(((295.41, 307.79), (307.45, 319.85), (319.58, 333.62))):
        if t < st or t > en:
            continue
        k = t - st
        fade = R(t, en - 1.07, en)
        p = 1 - fade
        with local(-560 * fade, 0):
            T(["Arbuz", "Моё здоровье", "eSIM"][i], 111, 319, 65, k, 0.4, p, white, 650)
            T(
                ["«Цена решает»", "«Керуен-Medicus»", "Триггерные кампании"][i],
                112,
                392,
                45,
                k,
                0.58,
                p,
                sub,
                450,
            )
            if i < 2:
                T(["41,81%", "8,92%"][i], 98, 619, 213, k, 1.79, p, "grad", 750, dy=200)
                T(["CR в покупку", "CTR"][i], 111, 713, 74, k, 2.1, p, white, 650)
                T(["2 736 отправок", "796 отправок"][i], 114, 847, 42, k, 3.31, p, sub, 550)
                arrow(528, 833, S(k, 3.82, 4.68) * p)
                T(
                    ["1 144 покупателя за 7 дней", "71 переход"][i],
                    605,
                    847,
                    42,
                    k,
                    4.35,
                    p,
                    ice,
                    650,
                    limit=530,
                )
                T(
                    ["67,84% купили после клика", "12 покупателей за 7 дней"][i],
                    113,
                    967,
                    55,
                    k,
                    6.72,
                    p,
                    mint,
                    650,
                )
            else:
                T("«Вылет завтра»", 100, 590, 128, k, 1.51, p, "grad", 750, dy=115, limit=968)
                T("Главный источник продаж eSIM 1.0", 112, 690, 49, k, 2.51, p, white, 550)
                for j, (title, x) in enumerate(
                    [("Билет или тур", 116), ("Вылет", 537), ("Оплата за рубежом", 797)]
                ):
                    s = 4.1 + j * 1.92
                    b = S(k, s, s + 0.77) * p
                    dot(x + 11, 852, 12, mint, b)
                    if j < 2:
                        ln(
                            x + 11,
                            852,
                            x + 11 + ([421, 260][j]) * S(k, s + 0.25, s + 2.15),
                            852,
                            mint,
                            b,
                            3,
                        )
                    T(title, x, 939, 37, k, s + 0.04, p, ice, 550)


def future(t):
    # The eSIM handset contracts into a pulsating decision engine.
    q = S(t, 332.28, 334.83)
    e = R(t, 340.8, 342.98)
    f = R(t, 349.88, 352.54)
    x = 1420 - 570 * e + 561 * f
    y = 572 + 47 * sin(0.47 * t) * (1 - f)
    if not q:
        return
    tag("CVM    /    ПЛАНЫ НА 2027 ГОД", 110, 225, q)
    if f < 1:
        m.orbital(t, x, y, q * (1 - f), (0.38 + q * 0.97) * (1 - 0.49 * e))
        for i in range(2):
            u = S(t, 334.06 + i * 0.72, 335.21 + i * 0.72) * (1 - e)
            if u:
                with local(x, y, -24 + 55 * i):
                    m.C.drawOval(
                        m.sk.Rect.MakeXYWH(-359, -213, 718, 426), m.paint(mint, 0.47 * u, 1.7)
                    )
                    w = t * 0.79 + i * pi
                    dot(359 * cos(w), 213 * sin(w), 9, mint, u)
        with local(-856 * e, 0):
            T("ИИ-агенты", 103, 433, 132, t, 333.13, 1 - e, "grad", 750, dy=136)
            T("Accelera", 105, 562, 132, t, 333.45, 1 - e, white, 750, dy=121)
            T("По заявке подготовят аудиторию,", 112, 695, 50, t, 334.54, 1 - e, sub, 550)
            T("текст и сценарий кампании", 112, 758, 50, t, 334.74, 1 - e, sub, 550)
            T("Сотрудник согласует и запустит", 112, 898, 50, t, 336.5, 1 - e, mint, 650)
            T("Данные останутся внутри Банка", 113, 975, 34, t, 337.24, 1 - e, grey, 450)
        p = S(t, 336.43, 337.78) * (1 - e)
        if p:
            m.drawPerson(x + 194, y + 149, 102 * p, p)
            dot(x + 262, y + 204, 42, mint, p)
            m.poly([(x + 245, y + 204), (x + 256, y + 216), (x + 279, y + 191)], black, p, 7)
    if e and f < 1:
        a = e * (1 - f)
        for i, num in enumerate((17, 19, 6, 24, 4)):
            b = S(t, 341.38 + i * 0.23, 342.59 + i * 0.23) * a
            pts = [(326, 421 + 73 * i), (539, 421 + 73 * i), (534, 566), (739, 566)]
            m.spline(pts, mint, b * 0.55, 2.1, b)
            if b > 0.6:
                m.pulse(pts, t - 0.27 * i, ice, b, 2.5)
            icon(num, 275 - 193 * (1 - b), 421 + 73 * i, 63, b)
        target = 1536
        u = S(t, 343.71, 345.74) * a
        pts = [(990, 566), (1113, 566), (1263, 566), (1417, 566)]
        m.spline(pts, mint, u * 0.66, 3, u)
        if u > 0.76:
            m.pulse(pts, t, mint, u, 2.73)
        m.drawPerson(target, 566, 106 * u, u)
        icon(6, target + 73, 488, 87, S(t, 345.1, 346.35) * a, -7)
        for i, (xx, title, desc) in enumerate(
            (
                (272, "Offer Hub", "База предложений"),
                (850, "Offer Engine", "Выбор предложения"),
                (1536, "Real-time CJM", "Сценарий по событию"),
            )
        ):
            T(title, xx, 838, 59, t, 342.1 + 1.45 * i, a, mint if i == 1 else white, 650, "m")
            T(desc, xx, 910, 39, t, 342.32 + 1.45 * i, a, sub, 450, "m")
        T("От знакомства с сервисом до повторной покупки", 957, 322, 54, t, 347, a, white, 550, "m")
    if f:
        # Reward path grows toward a gold star as the channels fan out.
        b = S(t, 353.46, 355.66)
        c = S(t, 355.75, 357.93)
        for i, num in enumerate((70, 69, 73)):
            k = (b, b, c)[i]
            xx = x + [-208, 206, 0][i] * k
            yy = 623 + 58 * (1 - k) + 8 * sin(t * 0.72 + i)
            m.mobile(
                num,
                xx,
                yy,
                (0.22 + 0.78 * f) * [355, 356, 395][i],
                [-10 * k, 12 * k, 1 * sin(t)][i],
                [8, -7, 0][i],
                f if i == 1 else k,
                2.14,
            )
        T("Battle Pass", 100, 436, 139, t, 350.6, 1, "grad", 750, dy=140, limit=865)
        T("Мини-игры и сезонные задания", 111, 545, 49, t, 351.4, 1, white, 550, limit=844)
        for j in range(6):
            u = 352 + j * 0.82
            p = S(t, u, u + 0.93)
            xx = 161 + j * 149
            if j < 5:
                ln(xx, 703, xx + 149 * p, 703, mint, p * 0.73, 4)
            if j == 0:
                icon(18, xx, 703, 88, p, -4)
            elif j == 5:
                glow(xx, 703, 152, 152, "FFBB43", 0.76 * p)
                pts = []
                for idx in range(10):
                    rr = (62 if idx % 2 == 0 else 31) * p
                    ang = idx * pi / 5 - pi / 2 - 1.25 * (1 - p)
                    pts.append((xx + rr * cos(ang), 703 + rr * sin(ang)))
                m.poly(pts, amber, p, 0, True)
            else:
                dot(xx, 703, 23 * p, mint, p)
                m.poly([(xx - 10, 704), (xx - 3, 711), (xx + 11, 696)], black, p, 4)
        T("Персональные награды", 112, 852, 55, t, 354.68, 1, ice, 650)
        T("Опросы в Stories и отзывы в приложении", 114, 938, 38, t, 356.41, 1, sub, 450, limit=830)


def draw(t):
    if t < 266:
        intro(t)
    if 260.2 < t < 285.1:
        profile(t)
    if 277 < t < 296.92:
        speed(t)
    if 294.3 < t < 334.88:
        cases(t)
    if t > 332.28:
        future(t)
