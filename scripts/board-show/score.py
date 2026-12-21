"""Freedom SuperApp 2026 — оригинальная музыка к докладу, 450 секунд.
Все инструменты синтезируются из синусоид и фильтрованного шума.
Команда для сборки — python score.py  (Python 3, NumPy, SciPy, FFmpeg).
"""

import numpy as np
from scipy import signal
from scipy.io.wavfile import write
import subprocess, json
import math

rng = np.random.default_rng(2771)
S = 48000
T = 450
N = S * T
B = 60 / 80
bar = 4 * B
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
        signal.butter(order, Freq, fs=S, btype=kind, output="sos").astype(np.float32), y, axis=0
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
    # Slowly evolving analog string bed with independently panned partials.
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
    # Piano-like mallets with a slightly inharmonic tine and a soft felt strike.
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
        + 0.10 * click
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
    a += 0.76 * s(x) * er(-t * 24) + 0.48 * s(x * 1.581) * er(-t * 38) + 0.19 * s(x * 3.16) * er(-t * 76)
    put(t0, env(t, 0.0045, 0.05) * a, amp, pan, 0.33, stem=drums)


def hat(t0, amp, p, op=False):
    t = clock(0.31 if op else 0.14)
    y = filt(noise(t), 7500, "highpass") * 0.63 + band(noise(t), 4800, 7350) * 0.81
    put(t0, y * env(t, 0.003, 0.05) * er(-t * (14 if op else 41)), amp, p, 0.21, stem=drums)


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


# Harmony: D major with a short relative-minor bridge and suspended dominant.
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
    # Quiet bowed harmonics; the attack enters gradually around the plucked motif.
    t = clock(d + 1.55)
    x = tau * hz(n) * t + 0.105 * s(tau * 4.54 * t) * np.minimum(t, 1)
    a = env(t, 0.64, 1.47) * (0.88 + 0.08 * s(1.97 * t))
    put(t0, (s(x) + 0.13 * s(x * 2 + 0.32) + 0.055 * s(x * 3 + 0.41)) * a, amp, pan, 0.86, 0.08)
    put(t0, (s(x * 1.0023 + 0.37) + 0.11 * s(2.001 * x)) * a, 0.44 * amp, -pan, 0.73, 0.08)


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
# Each passage has a start/end time, harmonic rhythm and its own orchestration.
# The rubato over the first three passages lands the release on 114.000 s.
passages = [
    (0, 24, "D:2 Ac:2 Bm7:2 G:2", "opening"),
    (24, 48, "D9:2 A6:2 Bm2 Ds G A4", "growth"),
    (48, 72, "D G Bm7 A6 Ds G Em A", "motion"),
    (72, 80, "D6 Ac A4", "turn"),
    (80, 98, "Bm2:2 Fm:2 G Em9", "pressure"),
    (98, 114, "Bm7:2 G GA A", "wait"),
    (114, 124, "Dmaj:2 D9", "reveal"),
    (124, 148, "G:2 Ds:2 Em:2 A4:2", "browse"),
    (148, 172, "D9:2 Ac:2 GB:2 G:2", "input"),
    (172, 196, "Bm2:2 A6:2 G:2 GD A4", "preview"),
    (196, 220, "D:2 G:2 Fs:2 Em A6", "browse"),
    (220, 244, "Bm7:2 Ds:2 G:2 A6:2", "input"),
    (244, 268, "D6:2 GB:2 Em:2 Ds A", "sketch"),
    (268, 292, "G:2 A6:2 Bm7 Ds Em A4", "complete"),
    (292, 316, "Dmaj:2 A6:2 Bm G Em A", "success"),
    (316, 340, "D9:2 G:2 Em:2 D6:2", "analysis"),
    (340, 364, "Em9:2 Ds:2 G:2 A6:2", "profile"),
    (364, 378, "Bm2:2 G Em A4", "profile2"),
    (378, 402, "D2:2 Ac:2 Bm7 A6 G A", "result"),
    (402, 420, "Em:2 Ds:2 G A4", "spark"),
    (420, 444, "D6:2 Ac:2 Bm7 Ds G A", "closing"),
    (444, 450, "Dend:2", "resolve"),
]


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
        if act in ("reveal", "success", "opening", "spark", "resolve", "closing") and counter in (0, 4):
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
                    bass(p + beat * q, root, 0.83 * beat, va * (1 if q % 2 == 0 else 0.78))
            elif (
                act in ("growth", "motion", "success", "result", "input", "profile", "complete")
                and k % 2 == 1
            ):
                bass(p, root, 1.47 * beat, va)
                bass(p + 1.5 * beat, root, 0.90 * beat, va * 0.82)
                bass(p + 2.5 * beat, root, 1.41 * beat, va * 0.87)
            else:
                bass(p, root, (3.91 if act != "resolve" else 6.75) * beat, va * (0.80 if p < 5 else 1))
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
            if act in ("pressure", "wait", "motion", "complete", "profile2", "success", "result"):
                timbre = pulse
            else:
                timbre = harp
            if not (p < 9):
                for q, j in ar:
                    if isend and q > 10:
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
                    timbre(st, note, 0.15, vq * rng.uniform(0.056, 0.085), 0.51 * s(q * 0.86 + p))
            if p < 15 or act == "resolve":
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
                kick(p + q * beat / 4, 0.595 * groove * (0.81 if q % 4 else 1))
            if vd > 0.42 and act != "wait":
                for q in [4, 12]:
                    if isend and q == 12:
                        continue
                    rim(p + beat * q / 4 + 0.012, 0.186 * groove, (-1) ** k * 0.09)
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
            if act in ("opening", "analysis", "browse", "sketch", "input", "spark", "closing"):
                for q in (4, 12):
                    brush(
                        p + beat * q / 4 - 0.075, 0.067 * (0.80 + groove / 3), 0.40 if q == 4 else -0.41
                    )
            if act in ("pressure", "wait", "profile2"):
                for q in (3, 11, 14):
                    tick(p + q * beat / 4, 0.036, 0.30 * (-1) ** q)
        counter += length


for part in passages:
    print("Scoring", part[0], part[-1], flush=True)
    toc(part)
# Motif A opens the report. Its response returns first on the piano, then on
# bowed synth; during the demonstration only a few isolated notes remain.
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
C = [(0, 2, 74), (3, 0.6, 73), (4, 1.38, 69), (6.5, 0.5, 66), (8, 1.1, 69), (10, 1.2, 71), (13, 1.5, 73)]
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


for at, phr, vel in [
    (0, A, 0.086),
    (12, R, 0.082),
    (24, C, 0.081),
    (36, D, 0.080),
    (48, F, 0.072),
    (60, E, 0.067),
    (114, [(0, 1.3, 69), (2, 1, 73), (4, 1.35, 76), (7, 1.5, 78), (9, 1.7, 76)], 0.078),
    (292, A, 0.084),
    (304, R, 0.079),
    (378, C, 0.075),
    (390, D, 0.073),
    (420, A, 0.081),
    (432, R, 0.076),
    (444, [(0, 4.4, 74)], 0.082),
]:
    line(at, phr, vel)
for at, phrase in [
    (5, [(0, 2, 62), (3, 2, 64)]),
    (72, [(0, 2, 69), (5, 2, 64), (8, 1.5, 62)]),
    (80, [(1, 2, 62), (5, 2, 61), (8, 1.5, 57), (12, 2, 59), (18, 2, 59), (21, 2, 62)]),
    (98, [(0, 1.5, 66), (4, 2, 64), (8, 2.5, 62), (13.5, 1.6, 64), (17, 2.5, 61)]),
    (127, E),
    (148, F),
    (172, E),
    (197, F),
    (222, R),
    (249, F),
    (272, E),
    (316, F),
    (340, E),
    (365, F),
    (402, E),
]:
    line(at, phrase, 0.066, keys, -12 if at in (127, 148, 172, 222, 272, 340) else 0)
for t, nts in [
    (136, [62, 64, 69]),
    (162, [59, 62, 66]),
    (184, [69, 66, 62]),
    (209, [64, 61, 57]),
    (233, [62, 59, 57]),
    (259, [67, 64, 62]),
    (283, [62, 64, 69]),
    (329, [59, 62, 64]),
    (353, [62, 66, 69]),
    (410, [62, 66, 69]),
]:
    for j, n in enumerate(nts):
        air(t + 3 * j, n, 2.27, 0.028 * (-0.08 * j + 1), 0.45 * (-1) ** j)
for t, ch, amp in [
    (0, 38, 0.130),
    (24, 38, 0.094),
    (48, 38, 0.080),
    (80, 35, 0.076),
    (114, 38, 0.155),
    (124, 31, 0.075),
    (196, 38, 0.065),
    (268, 31, 0.061),
    (292, 38, 0.133),
    (316, 38, 0.070),
    (378, 38, 0.127),
    (402, 40, 0.074),
    (420, 38, 0.096),
    (444, 38, 0.118),
]:
    lift(t, ch, amp)
for t in [
    12,
    24,
    48,
    66,
    80,
    98,
    114,
    124,
    148,
    172,
    196,
    220,
    244,
    268,
    292,
    316,
    340,
    364,
    378,
    402,
    420,
    444,
]:
    power = 0.063 if t in (24, 80, 114, 292, 378, 420, 444) else 0.035
    sweep(t, 3.85, power)
    sweep(t, 2.66, power * 0.68, False)
# Tape echoes, diffuse long space, low-cut reverb send.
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

# Controlled low-end, air and articulations for the conference-room PA.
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
        u = g * np.array([g + 1 + (g - 1) * c + h, -2 * (g - 1 + (g + 1) * c), g + 1 + (g - 1) * c - h])
        v = [g + 1 - (g - 1) * c + h, 2 * (g - 1 - (g + 1) * c), g + 1 - (g - 1) * c - h]
    return signal.lfilter(u, v, mix, axis=0).astype("float32")


mix = shelf(122, 4.1, 0.65, "high")
mix = shelf(1170, 2.9, 0.86, "bell")
mix = shelf(3450, 2.75, 0.7, "high")
width = filt(mix[:, 0] - mix[:, 1], 200, "highpass") * 0.26
mix[:, 0] += width
mix[:, 1] -= width
mix[: sec(0.16)] *= np.linspace(0, 1, sec(0.16))[:, None]
mix[-sec(4.33) :] *= (np.cos(np.linspace(0, PI / 2, sec(4.33))) ** 2)[:, None]
mix = np.tanh(mix * 0.79)
write("premaster.wav", S, mix.astype(np.float32))


def loud(p):
    a = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            p,
            "-af",
            "loudnorm=I=-21:LRA=9:TP=-2:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(a.stderr[a.stderr.rfind("{") : a.stderr.rfind("}") + 1])


v = loud("premaster.wav")
print("Before:", v, flush=True)
g = 10 ** ((-21 - float(v["input_i"])) / 20)
mix *= g
# Transparent peak control, only above the knee
x = np.abs(mix)
y = np.minimum(x, 0.55) + 0.205 * np.tanh(np.maximum(x - 0.55, 0) / 0.205)
mix = y * np.sign(mix)
write("score.wav", S, np.int16(np.round(mix * 32767)))
print("Finished:", loud("score.wav"))
print("Stereo correlation", np.corrcoef(mix.T)[0, 1])
print("RMS dB, five-second windows:", np.round(10 * np.log10((mix.reshape(90, -1) ** 2).mean(1)), 1))
