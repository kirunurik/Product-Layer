"""Freedom SuperApp 2026 — оригинальная музыка к докладу, 600 секунд.
Все инструменты синтезируются из синусоид и фильтрованного шума.
Команда для сборки — python music.py  (Python 3, NumPy, SciPy, FFmpeg).
"""

import json
import math
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io.wavfile import write

rng = np.random.default_rng(3317)
S = 48000
T = 600
N = S * T
B = 60 / 82
PI = np.pi
tau = 2 * PI
s = np.sin
er = np.exp


def sec(t):
    return round(S * t)


def clock(t):
    return np.arange(sec(t), dtype=np.float32) / S


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env(t, a, r):
    return (
        np.sin((PI / 2) * np.minimum(1, t / a)) ** 2
        * np.sin((PI / 2) * np.clip((t[-1] - t) / r, 0, 1)) ** 2
    )


def noise(t):
    return rng.standard_normal(len(t), dtype=np.float32)


def filt(y, Freq, kind="lowpass", order=2):
    return signal.sosfilt(
        signal.butter(order, Freq, fs=S, btype=kind, output="sos").astype(np.float32),
        y,
        axis=0,
    )


def band(y, lo, hi):
    return filt(y, [lo, hi], "bandpass")


def buf():
    return np.zeros((N, 2), dtype=np.float32)


def mono():
    return np.zeros(N, dtype=np.float32)


music, room, tape, drums = buf(), buf(), buf(), buf()
ducker = mono()


def put(t0, y, amp, pan=0, rev=0.2, delay=0, stem=music):
    i = sec(t0)
    if i >= N:
        return
    if i < 0:
        y = y[-i:]
        i = 0
    j = min(N, i + len(y))
    if i >= j:
        return
    v = (amp * math.sqrt(0.5)) * y[: j - i]
    for c, sign in enumerate([-1, 1]):
        p = v * math.sqrt(1 + sign * pan)
        stem[i:j, c] += p
        if rev:
            room[i:j, c] += p * rev
        if delay:
            tape[i:j, c] += p * delay


def velvet(t0, n, d, amp, pan):
    # Струнные постепенно нарастают. Голоса разнесены по стереопанораме.
    t = clock(d + 1.52)
    a = env(t, 0.62 + rng.uniform(0, 0.43), 1.61) * (0.89 + 0.11 * s(t * 2.5 + n))
    for k in [-1, 1]:
        f = hz(n) * 2 ** ((k * rng.uniform(2.2, 5.8)) / 1200)
        x = t * tau * f + rng.uniform(0, 6) + 0.18 * s(t * tau * 0.37 + n / 4)
        wave = (
            s(x)
            + 0.24 * s(2 * x + 0.3)
            + (0.105 + 0.045 * s(t * 2)) * s(3 * x)
            + 0.045 * s(4 * x)
            + 0.032 * s(5 * x + 0.3)
        )
        put(t0, wave * a, amp * 0.65, pan * 0.44 + k * 0.49, 0.51)


def keys(t0, n, d, amp, pan=0, dl=0.12):
    # Мягкий удар фетрового молоточка и лёгкая расстройка обертонов.
    t = clock(d + 0.74)
    x = t * tau * hz(n)
    click = band(noise(t), 650, 3800) * er(-t * 83)
    decay = er(-t * (0.74 + 0.012 * (n - 60)))
    a = env(t, 0.019, 0.74) * decay
    y = (
        s(x + 0.54 * er(-t * 8) * s(x * 2.003))
        + 0.34 * s(2.001 * x + 0.2) * er(-t * 1.2)
        + 0.145 * s(3.003 * x + 0.4) * er(-t * 2.7)
        + 0.106 * s(x * 4.013) * er(-t * 4.9)
        + 0.064 * s(x * 5.006) * er(-t * 5.5)
        + 0.083 * click
    )
    put(t0, y * a, amp, pan, 0.54, dl)


def chime(t0, n, d, amp, pan=0):
    t = clock(d + 0.85)
    x = t * tau * hz(n)
    bell = (
        0.70 * s(x + 0.33 * er(-t * 9) * s(2.003 * x))
        + 0.19 * s(x * 0.9986)
        + 0.14 * s(x * 1.002)
        + 0.198 * s(x * 2.003) * er(-t * 1.5)
        + 0.087 * s(3.008 * x) * er(-t * 5)
        + 0.036 * s(x * 4.008) * er(-t * 8)
    )
    put(t0, bell * env(t, 0.035, 0.85) * er(-t * 0.69), amp, pan, 0.65, 0.36)


def pulse(t0, n, d, amp, pan):
    t = clock(d + 0.3)
    x = t * tau * hz(n)
    y = (
        s(x + 0.29 * er(-t * 15) * s(2.00 * x))
        + 0.50 * s(x * 2.001) * er(-t * 7)
        + 0.32 * s(3 * x) * er(-t * 12)
        + 0.115 * s(4 * x) * er(-t * 19)
    )
    put(t0, y * env(t, 0.014, 0.26) * er(-t * 7), amp, pan, 0.21, 0.22)


def bass(t0, n, d, amp):
    t = clock(d + 0.04)
    x = t * tau * hz(n) + 0.1 * (1 - er(-t * 43))
    wave = np.tanh(
        1.15
        * (
            s(x)
            + 0.32 * s(x * 2 + 0.12)
            + 0.12 * s(x * 3 + 0.16) * (0.27 + 0.73 * er(-t * 4))
            + 0.11 * s(4 * x) * er(-t * 7)
        )
    )
    put(t0, wave * env(t, 0.026, 0.113) * (0.76 + 0.24 * er(-t * 4)), amp, 0, 0.01)


def kick(t0, amp):
    t = clock(0.41)
    x = tau * (49 * t + 78 * (1 - er(-27 * t)) / 27 + 187 * (1 - er(-170 * t)) / 170)
    y = np.tanh(1.32 * (s(x) * er(-8 * t) + 0.048 * noise(t) * er(-230 * t)))
    put(t0, env(t, 0.004, 0.06) * y, amp, 0, 0.038, stem=drums)
    i = sec(t0)
    ducker[i : i + len(t)] += env(t, 0.009, 0.1) * 0.31 * amp * er(-t * 8)


def rim(t0, amp, pan=0.06):
    t = clock(0.32)
    a = band(noise(t), 1000, 8500) * er(-t * 19) + 0.5 * band(noise(t), 1800, 4200) * er(-t * 25)
    for i in [0.008, 0.017]:
        a += 0.48 * band(noise(t), 800, 6200) * np.where(t < i, 0, er((i - t) * 96))
    x = t * tau * 207 + 0.3 * (1 - er(-t * 31))
    a += (
        0.76 * s(x) * er(-t * 24)
        + 0.48 * s(x * 1.581) * er(-t * 38)
        + 0.19 * s(x * 3.16) * er(-t * 76)
    )
    put(t0, env(t, 0.0045, 0.05) * a, amp, pan, 0.33, stem=drums)


def hat(t0, amp, p, op=False):
    t = clock(0.31 if op else 0.14)
    y = filt(noise(t), 7500, "highpass") * 0.63 + band(noise(t), 4800, 7350) * 0.81
    put(
        t0,
        y * env(t, 0.003, 0.05) * er(-t * (14 if op else 41)),
        amp,
        p,
        0.21,
        stem=drums,
    )


def tick(t0, amp, p):
    t = clock(0.15)
    y = (
        s(t * tau * 971) * er(-t * 63)
        + 0.4 * s(t * tau * 1540) * er(-t * 143)
        + 0.2 * noise(t) * er(-t * 83)
    )
    put(t0, y * env(t, 0.001, 0.03), amp, p, 0.46, 0.25, stem=drums)


def sweep(t0, d, amp, reverse=True):
    t = clock(d)
    shape = np.sin(t * PI / (d * 2)) ** 3
    for side in [-1, 1]:
        y = band(noise(t), 880, 6200) * 0.45 + band(noise(t), 260, 1250)
        y = y * shape * env(t, 0.01, 0.07)
        put(t0 - d if reverse else t0, y if reverse else y[::-1], amp, 0.61 * side, 0.55)


def lift(t0, root, amp):
    t = clock(2.8)
    x = tau * hz(root) * (t + 0.027 * (1 - er(-t * 33)))
    put(t0, (s(x) + 0.31 * s(x * 2)) * env(t, 0.012, 0.56) * er(-t * 1.78), amp, 0, 0.25)
    sweep(t0, 2.4, amp * 0.27, False)


# Ре мажор с коротким переходом в си минор и задержанием на доминанте.
H = {
    "D": (38, [50, 54, 57, 61, 64]),
    "Ac": (37, [52, 57, 59, 61, 64]),
    "Bm": (35, [50, 54, 57, 61, 66]),
    "G": (31, [50, 54, 57, 59, 62]),
    "Em": (40, [52, 55, 59, 62, 66]),
    "A": (33, [52, 57, 59, 61, 64]),
    "Gs": (43, [50, 54, 57, 59, 62]),
    "Ds": (42, [50, 54, 57, 62, 64]),
    "As": (33, [52, 55, 57, 62, 64]),
    "Bm2": (35, [50, 54, 59, 61, 64]),
    "Fm": (30, [49, 52, 57, 61, 66]),
    "D2": (38, [50, 54, 57, 62, 64]),
    "D6": (38, [50, 54, 57, 59, 64]),
    "Dend": (38, [50, 54, 57, 62, 66]),
}


def air(t0, n, d, amp, pan=0):
    # Поверх щипковых звуков плавно вступают тихие флажолеты.
    t = clock(d + 1.55)
    x = tau * hz(n) * t + 0.105 * s(tau * 4.54 * t) * np.minimum(t, 1)
    a = env(t, 0.64, 1.47) * (0.88 + 0.08 * s(1.97 * t))
    put(
        t0,
        (s(x) + 0.13 * s(x * 2 + 0.32) + 0.055 * s(x * 3 + 0.41)) * a,
        amp,
        pan,
        0.86,
        0.08,
    )
    put(
        t0,
        (s(x * 1.0023 + 0.37) + 0.11 * s(2.001 * x)) * a,
        0.44 * amp,
        -pan,
        0.73,
        0.08,
    )


def harp(t0, n, d, amp, pan):
    t = clock(d + 0.6)
    x = hz(n) * tau * t
    y = (
        0.84 * s(x + 0.33 * er(-7 * t) * s(2.001 * x))
        + 0.32 * s(2.001 * x) * er(-6 * t)
        + 0.094 * s(x * 3.012) * er(-12 * t)
    )
    put(t0, y * er(-3.15 * t) * env(t, 0.012, 0.62), amp, pan, 0.53, 0.34)


def brush(t0, amp, pan):
    t = clock(0.395)
    y = band(noise(t), 3800, 8300) + 0.34 * band(noise(t), 2000, 3000)
    put(t0, env(t, 0.092, 0.26) * y * er(-t * 7), amp, pan, 0.33, 0.01, drums)


H.update(
    {
        "D9": (38, [52, 54, 57, 62, 64]),
        "D45": (38, [50, 55, 57, 62, 64]),
        "Em9": (40, [50, 54, 55, 59, 64]),
        "Bm7": (35, [54, 57, 59, 62, 66]),
        "A6": (33, [52, 54, 57, 61, 64]),
        "GD": (38, [50, 55, 59, 62, 66]),
        "A4": (33, [52, 57, 59, 62, 64]),
        "GB": (35, [50, 55, 57, 59, 62]),
        "Fs": (42, [52, 57, 61, 64, 69]),
        "Dmaj": (38, [54, 57, 61, 64, 66]),
        "GA": (33, [50, 55, 59, 62, 64]),
    }
)
# Во всех частях тактовые доли приходятся на точки монтажа.
# В демо сохраняем устойчивый пульс в 80 ударов в минуту.
passages = [
    # Аудитория, банк, сервисы экосистемы.
    (0, 23, "D:2 Ac:2 Bm7:2 G:2", "opening"),
    (23, 46, "D9:2 Fs:2 GB G Em A4", "growth"),
    (46, 64, "Dmaj:2 Bm7:2 G A6", "motion"),
    (64, 81, "Bm2 Ds G:2 Em9 A", "turn"),
    (81, 99, "D9:2 Fs G Em A6", "success"),
    (99, 116, "D6 G GB:2 GA A", "sketch"),
    # Product Layer. Ровный пульс переходит в широкие струнные на показе платформы.
    (116, 134, "Bm:2 A6 Ds G A4", "pressure"),
    (134, 154, "Dmaj:2 G:2 Em A4 A", "reveal"),
    (154, 172, "D9 Ac Bm2:2 G A", "input"),
    (172, 190, "D2:2 GB G Em9 A4", "spark"),
    # Партнёрская аналитика.
    (190, 207, "D:2 Bm7:2 G Ds", "analysis"),
    (207, 222, "Em9 G:2 GA A6", "profile"),
    (222, 240, "Bm2 A6 G:2 Em A", "preview"),
    # CVM, Freedom Profile и автоматизация.
    (240, 257, "Dmaj:2 G Bm7 A6 Ac", "result"),
    (257, 277, "D6:2 GB:2 Ds Em A4", "browse"),
    (277, 296, "Bm7:2 Ds G:2 GA A", "profile2"),
    # Эффект для продаж и планы развития CVM.
    (296, 313, "D9:2 G:2 Em A", "success"),
    (313, 331, "Bm2:2 A6 G Em9 A4", "motion"),
    (331, 346, "Dmaj:2 Ds G Ac", "spark"),
    (346, 360, "Bm7 G Ds GA A", "complete"),
    # Продуктовое сообщество и показ кабинета партнёра.
    (360, 380, "D6:2 G:2 Em A4 A", "reveal"),
    (380, 404, "D9:2 Ac:2 GB:2 G:2", "browse"),
    (404, 425, "Bm2:2 Ds G:2 Em A4", "input"),
    (425, 449, "Dmaj:2 G:2 Em:2 A:2", "analysis"),
    (449, 470, "G:2 Ds:2 Bm7 A6 Ac", "sketch"),
    (470, 494, "D6:2 G:2 Ds Em A4:2", "preview"),
    (494, 518, "D9:2 A6:2 Bm2:2 G:2", "browse"),
    (518, 542, "Em:2 G:2 D6:2 A4 A", "profile"),
    (542, 566, "Bm7:2 Ds:2 G:2 A6:2", "analysis"),
    (566, 586, "Dmaj:2 G:2 Em9 GA A", "complete"),
    (586, 592, "D6 A4", "closing"),
    (592, 600, "Dend:2", "resolve"),
]
assert passages[0][0] == 0 and passages[-1][1] == T
assert all(a[1] == b[0] for a, b in zip(passages, passages[1:]))


def toc(part):
    a, b, spec, act = part
    nodes = [q.split(":") for q in spec.split()]
    nodes = [(q[0], 1 if len(q) == 1 else int(q[1])) for q in nodes]
    bars = sum(n for key, n in nodes)
    beat = (b - a) / (4 * bars)
    vols = {
        "opening": (0.155, 0.96, 0.76, 0.08, 0.2),
        "growth": (0.19, 1, 0.84, 0.59, 0.67),
        "motion": (0.20, 0.92, 0.78, 0.72, 0.78),
        "turn": (0.16, 1, 0.75, 0.40, 0.46),
        "pressure": (0.158, 0.85, 0.65, 0.31, 0.82),
        "wait": (0.169, 0.91, 0.71, 0.46, 0.75),
        "reveal": (0.17, 1.13, 0.87, 0.31, 0.50),
        "browse": (0.162, 0.94, 0.75, 0.23, 0.26),
        "input": (0.177, 0.91, 0.65, 0.52, 0.53),
        "preview": (0.171, 0.99, 0.72, 0.35, 0.57),
        "sketch": (0.151, 1.02, 0.82, 0.16, 0.28),
        "complete": (0.186, 0.99, 0.81, 0.58, 0.69),
        "success": (0.19, 0.96, 0.75, 0.72, 0.87),
        "analysis": (0.161, 1, 0.77, 0.30, 0.37),
        "profile": (0.177, 1, 0.80, 0.52, 0.53),
        "profile2": (0.176, 0.9, 0.71, 0.54, 0.58),
        "result": (0.193, 0.98, 0.78, 0.72, 0.83),
        "spark": (0.171, 1.03, 0.74, 0.42, 0.56),
        "closing": (0.186, 0.99, 0.83, 0.67, 0.64),
        "resolve": (0.151, 1, 0.85, 0.0, 0.0),
    }
    va, vp, vk, vd, vq = vols[act]
    if 380 <= a < 586:
        vd *= 0.80
        vq *= 0.80
        vk *= 0.91
    if act in ("wait", "pressure"):
        vd *= 0.83
        vq *= 0.71
    arps = {
        "browse": [(0, 0), (3, 2), (6, 1), (10, 3), (14, 1)],
        "input": [(0, 0), (2, 3), (6, 1), (8, 2), (11, 1), (14, 3)],
        "sketch": [(0, 2), (4, 1), (7, 3), (11, 0), (14, 2)],
        "analysis": [(0, 0), (3, 1), (6, 2), (10, 3), (13, 4)],
        "preview": [(1, 2), (4, 1), (7, 3), (10, 1), (14, 2)],
        "wait": [(0, 0), (2, 2), (4, 0), (6, 2), (8, 1), (10, 2), (12, 0), (14, 2)],
        "pressure": [(0, 0), (2, 1), (4, 2), (6, 1), (8, 0), (10, 1), (12, 3), (14, 2)],
        "profile": [(0, 3), (2, 1), (3, 2), (6, 1), (8, 3), (11, 1), (14, 0)],
        "spark": [(0, 0), (2, 3), (6, 1), (8, 4), (10, 2), (14, 3)],
    }
    ar = arps.get(act, [(0, 0), (2, 2), (3, 1), (6, 2), (8, 0), (10, 3), (11, 1), (14, 2)])
    counter = 0
    for label, length in nodes:
        root, notes = H[label]
        pos = a + counter * beat * 4
        d = length * beat * 4
        for j, n in enumerate(notes):
            gain = vp * [0.058, 0.053, 0.048, 0.044, 0.033][j]
            velvet(pos - 0.24, n, d, gain, rng.uniform(-0.78, 0.78))
            if j == 4 and act in ("input", "pressure", "wait", "preview"):
                continue
            keys(
                pos + 0.029 * j,
                n,
                min(3.4, d - 0.07),
                vk * [0.117, 0.109, 0.08, 0.066, 0.045][j],
                -0.27 + 0.14 * j,
                0.13,
            )
        if act in (
            "reveal",
            "success",
            "opening",
            "spark",
            "resolve",
            "closing",
        ) and counter in (0, 4):
            air(pos + 0.05, notes[2] + 12, d - 0.6, 0.030, 0.38)
        if act in ("browse", "sketch", "profile", "analysis", "preview") and counter % 4 == 0:
            air(pos + 0.33, notes[3], d - 0.6, 0.022, -0.52)
        if counter == 0 or act in ("sketch", "closing", "resolve"):
            keys(pos + 0.021, root + 12, d - 0.05, 0.067, -0.3)
        for i in range(length):
            k = counter + i
            p = a + k * 4 * beat
            if act == "resolve" and i > 0:
                continue
            isend = k + 1 == bars
            groove = vd * (0.70 if isend else 1)
            if act in ("pressure", "wait"):
                for q in range(4):
                    bass(
                        p + beat * q,
                        root,
                        0.83 * beat,
                        va * (1 if q % 2 == 0 else 0.78),
                    )
            elif (
                act
                in (
                    "growth",
                    "motion",
                    "success",
                    "result",
                    "input",
                    "profile",
                    "complete",
                )
                and k % 2 == 1
            ):
                bass(p, root, 1.47 * beat, va)
                bass(p + 1.5 * beat, root, 0.90 * beat, va * 0.82)
                bass(p + 2.5 * beat, root, 1.41 * beat, va * 0.87)
            else:
                bass(
                    p,
                    root,
                    (3.91 if act != "resolve" else 6.75) * beat,
                    va * (0.80 if p < 5 else 1),
                )
            if i and act != "resolve":
                jset = [0, 2, 3] if k % 4 == 1 else [1, 2, 4]
                for m, j in enumerate(jset):
                    keys(
                        p + beat * (0.47 if k % 4 == 1 else 1.48) + m * 0.027,
                        notes[j],
                        1.72,
                        vk * (0.081 - m * 0.013),
                        0.12 * (m - 1),
                        0.20,
                    )
            if act == "resolve":
                continue
            if act in (
                "pressure",
                "wait",
                "motion",
                "complete",
                "profile2",
                "success",
                "result",
            ):
                timbre = pulse
            else:
                timbre = harp
            if p >= 5:
                for q, j in ar:
                    if isend and q > 10:
                        continue
                    if 380 <= a < 586 and (k % 4 == 3 or a in (425, 494)) and (j + q) % 3 == 1:
                        continue
                    note = notes[j]
                    if act in (
                        "spark",
                        "sketch",
                        "profile",
                        "analysis",
                        "motion",
                        "input",
                        "opening",
                    ) and q in [2, 3, 8, 13]:
                        note += 12
                    if k % 2 == 1 and q == 6:
                        note = notes[3]
                    if act in ("wait", "pressure"):
                        note -= 12 if note >= 60 else 0
                    st = p + q * beat * 0.25 + 0.008 * (q % 2) + rng.uniform(-0.004, 0.004)
                    timbre(
                        st,
                        note,
                        0.15,
                        vq * rng.uniform(0.056, 0.085),
                        0.51 * s(q * 0.86 + p),
                    )
            if p < 11 or act == "resolve":
                continue
            if vd >= 0.55:
                qs = [0, 6, 10] if k % 2 == 0 else [0, 8, 11]
                if act == "result" and k >= 4:
                    qs = [0, 4, 8, 12]
            else:
                qs = [0, 8] if k % 2 == 0 else [0]
            for q in qs:
                if isend and q >= 7:
                    continue
                kick(p + q * beat / 4, 0.554 * groove * (0.81 if q % 4 else 1))
            if vd > 0.42 and act != "wait":
                for q in [4, 12]:
                    if isend and q == 12:
                        continue
                    rim(p + beat * q / 4 + 0.012, 0.159 * groove, (-1) ** k * 0.09)
            for q in [0, 2, 4, 6, 7, 8, 10, 12, 14, 15] if vd > 0.56 else [2, 6, 10, 14]:
                if isend and q > 10:
                    continue
                gain = 0.079 if q % 4 == 2 else 0.038 if q % 2 == 0 else 0.027
                hat(
                    p + q * beat * 0.25 + 0.012 * (q % 2) + rng.uniform(-0.006, 0.006),
                    groove * gain * rng.uniform(0.75, 1.12),
                    0.26 * (-1) ** (q // 2),
                    q == 14 and k % 2 == 1,
                )
            if act in (
                "opening",
                "analysis",
                "browse",
                "sketch",
                "input",
                "spark",
                "closing",
            ):
                for q in (4, 12):
                    brush(
                        p + beat * q / 4 - 0.075,
                        0.067 * (0.80 + groove / 3),
                        0.40 if q == 4 else -0.41,
                    )
            if act in ("pressure", "wait", "profile2"):
                for q in (3, 11, 14):
                    tick(p + q * beat / 4, 0.036, 0.30 * (-1) ** q)
        counter += length


for part in passages:
    print("Фрагмент с секунды", part[0], part[-1], flush=True)
    toc(part)
# Мотив A открывает доклад. В демо тему напоминают отдельные ноты фортепиано.
A = [
    (0, 1, 69),
    (1.5, 1.4, 73),
    (3, 0.5, 76),
    (5, 1.6, 78),
    (8, 1.6, 76),
    (10.5, 0.6, 73),
    (12.5, 1.5, 71),
    (15, 0.5, 69),
]
R = [
    (0, 1.4, 66),
    (2.5, 1, 69),
    (4, 1.2, 73),
    (6, 0.84, 74),
    (8, 1.6, 71),
    (11, 0.55, 69),
    (12.5, 1.85, 66),
]
C = [
    (0, 2, 74),
    (3, 0.6, 73),
    (4, 1.38, 69),
    (6.5, 0.5, 66),
    (8, 1.1, 69),
    (10, 1.2, 71),
    (13, 1.5, 73),
]
D = [
    (0, 1.5, 74),
    (2, 0.78, 76),
    (3, 1.5, 78),
    (6, 1.7, 76),
    (9, 1.1, 74),
    (11, 0.55, 71),
    (12.5, 1.6, 69),
]
E = [(0, 2, 71), (3.5, 2.1, 69), (7.5, 2, 66), (10, 2, 64), (13.5, 2.2, 69)]
F = [(1.5, 2.4, 66), (5, 1, 69), (8, 1.8, 71), (12.5, 2.4, 74)]


def line(t, phrase, g, inst=chime, shift=0, beat=0.75):
    for k, (b, d, n) in enumerate(phrase):
        t0 = t + b * beat + 0.02
        gain = g * rng.uniform(0.88, 1.07) * (0.75 if d < 1 else 1)
        inst(t0, n + shift, d * beat, gain, 0.20 * s(k + 0.3 * t))


def theme(at, phrase, velocity, inst=chime, shift=0, offset=0):
    start, end, spec, _ = next(p for p in passages if p[0] == at)
    bars = sum(int(part.split(":")[1]) if ":" in part else 1 for part in spec.split())
    beat = (end - start) / (4 * bars)
    line(at + offset * beat, phrase, velocity, inst, shift, beat)


# Короткая цитата из вступления соединяет основные разделы выступления.
J = [(0, 1.7, 69), (1.5, 1, 73), (3, 1.1, 76), (5, 1.9, 78)]
K = [(0, 2.0, 74), (3, 1.4, 69), (7, 2.7, 66), (11, 1.4, 64)]
for at, phr, vel in [
    (0, A, 0.085),
    (23, C, 0.079),
    (46, F, 0.073),
    (81, D, 0.070),
    (116, J, 0.065),
    (134, A, 0.077),
    (172, F, 0.071),
    (190, K, 0.070),
    (240, A, 0.075),
    (296, D, 0.078),
    (313, E, 0.067),
    (346, F, 0.068),
    (360, A, 0.076),
    (380, K, 0.060),
    (586, J, 0.082),
    (592, [(0, 4.75, 74)], 0.085),
]:
    theme(at, phr, vel)
theme(0, R, 0.074, offset=16)
theme(296, [(0, 0.65, 66), (2, 1.05, 69), (5, 1.8, 73)], 0.062, keys, offset=16)
for at, phrase in [
    (64, E),
    (99, R),
    (154, E),
    (207, F),
    (222, E),
    (257, E),
    (277, R),
    (331, D),
    (404, F),
    (425, E),
    (449, A),
    (470, R),
    (494, F),
    (518, C),
    (542, D),
    (566, R),
]:
    low = at in (64, 154, 207, 277, 404, 449, 494, 542)
    theme(at, phrase, 0.055 if at >= 380 else 0.066, keys, -12 if low else 0)
for t, notes in [
    (34, [62, 64, 69]),
    (54, [69, 66, 62]),
    (73, [62, 59, 57]),
    (90, [67, 64, 69]),
    (107, [64, 62, 57]),
    (123, [69, 66, 62]),
    (146, [64, 62, 61]),
    (163, [66, 62, 64]),
    (181, [66, 64, 62]),
    (199, [66, 62, 64]),
    (231, [62, 64, 69]),
    (249, [66, 64, 61]),
    (267, [59, 62, 64]),
    (287, [69, 67, 64]),
    (305, [62, 64, 69]),
    (322, [67, 64, 62]),
    (338, [66, 62, 64]),
    (371, [62, 64, 69]),
    (392, [59, 62, 66]),
    (415, [69, 66, 62]),
    (437, [64, 61, 57]),
    (461, [62, 59, 57]),
    (482, [66, 64, 62]),
    (506, [62, 64, 69]),
    (530, [59, 62, 64]),
    (554, [62, 66, 69]),
    (576, [62, 64, 69]),
    (590, [64, 62]),
]:
    for j, n in enumerate(notes):
        air(t + 3 * j, n, 2.27, 0.026 * (-0.08 * j + 1), 0.45 * (-1) ** j)
# Акценты следуют за басовой нотой текущего такта.
accents = {
    0: 0.127,
    23: 0.075,
    46: 0.085,
    81: 0.078,
    116: 0.117,
    134: 0.125,
    172: 0.073,
    190: 0.103,
    240: 0.120,
    277: 0.074,
    296: 0.118,
    331: 0.076,
    360: 0.099,
    380: 0.089,
    425: 0.055,
    470: 0.053,
    518: 0.049,
    566: 0.063,
    586: 0.112,
    592: 0.079,
}
for t, _, spec, _ in passages:
    if t in accents:
        root = H[spec.split()[0].split(":")[0]][0]
        lift(t, root, accents[t])
    if 0 < t < 592:
        power = 0.055 if t in (116, 190, 240, 296, 360, 380, 586) else 0.027
        sweep(t, 3.85, power)
        sweep(t, 2.66, power * 0.68, False)
# Ленточное эхо и реверберация с фильтром низких частот.
tape = band(tape, 285, 4250)
for i in range(1, 6):
    delay = sec(B * 0.75 * i)
    tap = tape[:-delay, :: -1 if i % 2 else 1] * (0.53 ** (i - 1))
    music[delay:] += tap
    room[delay:] += tap * 0.73
room = band(room, 175, 6350)
for c in [0, 1]:
    t = clock(3.55)
    ir = noise(t) * er(-t * 2.37) * env(t, 0.065, 0.46)
    ir[: sec(0.024)] = 0
    ir = ir / (np.linalg.norm(ir) + 1e-8)
    for p, a in [(0.023, 0.35), (0.041, 0.26), (0.079, 0.21), (0.118, 0.17)]:
        ir[sec(p + 0.003 * c)] += a
    wet = signal.oaconvolve(room[:, c] * 0.68 + room[:, 1 - c] * 0.32, ir, mode="full")[:N]
    music[:, c] += wet * 0.64
music *= 1 - ducker[:, None]
mix = filt(music + drums, 35, "highpass")
room = tape = tap = drums = music = ducker = None

# Смягчаем низкие частоты и оставляем место для голоса спикера.
mix = filt(mix, 15200)


def shelf(fq, gainDb, Q, shape):
    w = tau * fq / S
    g = 10 ** (gainDb / 40)
    c = np.cos(w)
    a = s(w) / (2 * Q)
    if shape == "bell":
        u = [1 + a * g, -2 * c, 1 - a * g]
        v = [1 + a / g, -2 * c, 1 - a / g]
    elif shape == "high":
        h = 2 * np.sqrt(g) * a
        u = g * np.array(
            [
                g + 1 + (g - 1) * c + h,
                -2 * (g - 1 + (g + 1) * c),
                g + 1 + (g - 1) * c - h,
            ]
        )
        v = [
            g + 1 - (g - 1) * c + h,
            2 * (g - 1 - (g + 1) * c),
            g + 1 - (g - 1) * c - h,
        ]
    return signal.lfilter(u, v, mix, axis=0).astype("float32")


mix = shelf(122, 4.1, 0.65, "high")
mix = shelf(1170, 1.7, 0.86, "bell")
mix = shelf(2530, -1.65, 0.7, "bell")
mix = shelf(4280, 2.55, 0.7, "high")
width = filt(mix[:, 0] - mix[:, 1], 200, "highpass") * 0.26
mix[:, 0] += width
mix[:, 1] -= width
mix[: sec(0.16)] *= np.linspace(0, 1, sec(0.16))[:, None]
mix[-sec(4.86) :] *= (np.cos(np.linspace(0, PI / 2, sec(4.86))) ** 2)[:, None]
mix = np.tanh(mix * 0.79)


def loud(y):
    """Измерить интегральную громкость и пиковый уровень без промежуточных файлов."""
    p = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-f",
            "f32le" if y.dtype == np.float32 else "s16le",
            "-ar",
            str(S),
            "-ac",
            "2",
            "-i",
            "pipe:0",
            "-af",
            "loudnorm=I=-21:LRA=9:TP=-2:print_format=json",
            "-f",
            "null",
            "-",
        ],
        input=memoryview(np.ascontiguousarray(y)).cast("B"),
        capture_output=True,
        check=True,
    )
    return json.loads(p.stderr[p.stderr.rfind(b"{") : p.stderr.rfind(b"}") + 1])


v = loud(mix)
print("До мастеринга", v, flush=True)
mix *= 10 ** ((-21 - float(v["input_i"])) / 20)
x = np.abs(mix)
y = np.minimum(x, 0.55) + 0.205 * np.tanh(np.maximum(x - 0.55, 0) / 0.205)
mix = y * np.sign(mix)
pcm = np.int16(np.round(mix * 32767))
result = loud(pcm)
print("После мастеринга", result, flush=True)
assert pcm.shape == (S * 600, 2)
assert abs(float(result["input_i"]) + 21) < 0.1
assert float(result["input_tp"]) <= -2
print("Корреляция стереоканалов", np.corrcoef(mix.T)[0, 1])
print(
    "Средний уровень (дБ) за каждые 5 секунд",
    np.round(10 * np.log10((mix.reshape(T // 5, -1) ** 2).mean(1)), 1),
)
path = Path(__file__).resolve().parent / "build" / "score.wav"
path.parent.mkdir(parents=True, exist_ok=True)
write(path, S, pcm)
print("Готово", path, flush=True)
