"""Обмен практиками, вход в кабинет и итоговый кадр."""

from math import cos, pi, sin

import movie as m
from movie import (
    glow,
    icon,
    ln,
    mint,
    ramp,
    rise,
    seq,
    sub,
    tag,
    white,
)


def draw(t):
    if t < 380:
        q = ramp(t, 369, 375.9)
        a = seq(t, 360, 362.14)
        g = 1 - ramp(t, 370.73, 373.35)
        k = ramp(t, 373, 376.54)
        x = 1429 - 469 * q
        y = 551 - 117 * q
        if t < 376.7:
            glow(x, y, 611, 672, "0ADEA8", 0.33 * a * (1 - k))
            for j, img in enumerate([0, 2, 6, 8, 12, 14, 16, 17, 20, 24]):
                ang = pi * j / 5.0 + t * 0.14
                theta = ang + pi * 0.86 * cos(ang + j)
                r = (363 + 101 * (1 - a) + 37 * sin(t + j * 1.7)) * (1 - k)
                xx = x + cos(ang) * r
                yy = y + sin(ang) * r
                z = a * (1 - k)
                p = [(xx, yy), (x, yy), (xx, y), (x + r * cos(theta), y + r * sin(theta))]
                m.spline(p, mint, z * 0.23, 2)
                m.pulse(p, t * 0.62 + j, mint, z, 3.76)
                icon(img, xx, yy, 92 * (1 - k), z, 6 * sin(t + j))
            m.symbol(x - 75, y - 85, 150, a * (1 - k))
        if g:
            tag("ПРОДУКТОВОЕ СООБЩЕСТВО", 111, 307, a * g)
            rise("Product Fest", 100, 508, 132, t, 361.21, g, "grad", 750, dy=110)
            rise("Партнёры делятся", 111, 651, 70, t, 362.16, g, white, 650)
            rise("опытом запусков", 111, 729, 70, t, 362.58, g, white, 650)
            rise(
                "Разбираем кейсы и публикуем решения",
                113,
                878,
                41,
                t,
                365.68,
                g,
                sub,
                450,
                limit=890,
            )
        if t > 374.2:
            m.layer(63.67 + (t - 380) * 0.806)
    else:
        q = seq(t, 586, 588.88)
        h = 1 - ramp(t, 590.75, 594.67)
        x = 1356 + 59 * q + 9 * sin(t * 0.71)
        y = 603 + 12 * cos(t * 0.54)
        glow(x, y, 741, 656, "0DA579", 0.23 * q)
        m.swirl(t * 0.38, x, y, 530, 156, -19, 0.8 * q)
        if h:
            for j, col in enumerate(["14B482", "40E4BB", "B7FFDB"]):
                m.glasslayer(
                    x,
                    y + (1 - j) * (138 + 19 * cos(t) + 350 * (1 - h)),
                    1.48 + 0.12 * (1 - h),
                    col,
                    q * h,
                    13 * (1 - h),
                )
        if h < 1:
            m.hero(t * 0.38, x + 41, 688 + 166 * h, 1026 - 221 * h, 1 - h)
        tag("PRODUCT LAYER    /    ЦЕЛЬ", 113, 305, q)
        rise("1 месяц", 95, 546, 200, t, 586.57, 1, "grad", 750, dy=171)
        rise("от заявки до запуска", 103, 652, 76, t, 587.37, 1, white, 650, limit=873)
        ln(115, 744, 115 + 530 * seq(t, 588.67, 591), 744, mint, q * 0.7, 3)
        rise("После запуска партнёр сам", 111, 830, 46, t, 590.82, 1, sub, 550)
        rise("развивает сервис в том же кабинете", 111, 889, 46, t, 591.23, 1, sub, 550, limit=859)
