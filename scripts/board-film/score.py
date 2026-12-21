"""Freedom SuperApp 2026 — оригинальная музыка к докладу, 150 секунд.
Все инструменты синтезируются из синусоид и фильтрованного шума.
Сборка музыки с помощью NumPy, SciPy и FFmpeg.
"""

import numpy as np
from scipy import signal
from scipy.io.wavfile import write
import subprocess, json
import math

rng = np.random.default_rng(936)
S = 48000
T = 150
N = S * T
B = 60 / 96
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
        put(t0, wave * a, amp * 0.65, pan * 0.50 + k * 0.42, 0.51)


def keys(t0, n, d, amp, pan=0, dl=0.12):
    # Piano-like mallets with a slightly inharmonic tine and a soft felt strike.
    t = clock(d + 0.74)
    x = t * tau * hz(n)
    click = band(noise(t), 650, 3800) * er(-t * 83)
    decay = er(-t * (0.74 + 0.012 * (n - 60)))
    a = env(t, 0.010, 0.74) * decay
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
    put(t0, bell * env(t, 0.018, 0.85) * er(-t * 0.76), amp, pan, 0.65, 0.36)


def pulse(t0, n, d, amp, pan):
    t = clock(d + 0.3)
    x = t * tau * hz(n)
    y = (
        s(x + 0.29 * er(-t * 15) * s(2.00 * x))
        + 0.50 * s(x * 2.001) * er(-t * 7)
        + 0.32 * s(3 * x) * er(-t * 12)
        + 0.115 * s(4 * x) * er(-t * 19)
    )
    put(t0, y * env(t, 0.006, 0.26) * er(-t * 7), amp, pan, 0.21, 0.22)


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
    put(t0, env(t, 0.0015, 0.06) * y, amp, 0, 0.038, stem=drums)
    i = sec(t0)
    ducker[i : i + len(t)] += env(t, 0.009, 0.1) * 0.31 * amp * er(-t * 8)


def rim(t0, amp, pan=0.06):
    t = clock(0.32)
    a = band(noise(t), 1000, 8500) * er(-t * 19) + 0.5 * band(noise(t), 1800, 4200) * er(-t * 25)
    for i in [0.008, 0.017]:
        a += 0.48 * band(noise(t), 800, 6200) * np.where(t < i, 0, er((i - t) * 96))
    x = t * tau * 207 + 0.3 * (1 - er(-t * 31))
    a += 0.76 * s(x) * er(-t * 24) + 0.48 * s(x * 1.581) * er(-t * 38) + 0.19 * s(x * 3.16) * er(-t * 76)
    put(t0, env(t, 0.0015, 0.05) * a, amp, pan, 0.33, stem=drums)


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
sequence = [
    ("D", 2),
    ("Ac", 2),
    ("Bm", 2),
    ("G", 2),
    ("D", 2),
    ("A", 2),
    ("Bm", 1),
    ("Ds", 1),
    ("G", 1),
    ("A", 1),
    ("Bm2", 2),
    ("Fm", 2),
    ("G", 1),
    ("Em", 1),
    ("As", 1),
    ("A", 1),
    ("D2", 2),
    ("Ac", 2),
    ("Bm", 2),
    ("G", 2),
    ("Ds", 2),
    ("G", 2),
    ("Em", 1),
    ("Ds", 1),
    ("G", 1),
    ("A", 1),
    ("Bm", 2),
    ("G", 2),
    ("D", 2),
    ("A", 2),
    ("Em", 1),
    ("Ds", 1),
    ("Gs", 1),
    ("A", 1),
    ("Bm", 1),
    ("A", 1),
    ("G", 2),
    ("As", 1),
    ("A", 1),
    ("Dend", 2),
]
grid = []
for ch, length in sequence:
    i = len(grid)
    pos = i * bar
    root, notes = H[ch]
    grid += [ch] * length
    for j, n in enumerate(notes):
        a = [0.059, 0.060, 0.052, 0.043, 0.033][j]
        velvet(
            pos - 0.17, n, length * bar, a * (0.77 if 16 <= i < 24 else 1), np.sin(j * 2.7 + 1) * 0.68
        )
        keys(
            pos + j * 0.021,
            n,
            length * bar - 0.15,
            [0.134, 0.13, 0.086, 0.060, 0.039][j] * (0.90 if i < 16 else 0.72),
            -0.32 + j * 0.138,
            0.105,
        )
    if i in [0, 4, 8, 16, 24, 32, 40, 48, 54, 58]:
        velvet(pos, notes[0] + 12, length * bar, 0.024, 0.42)
    if i in [0, 2, 4, 6, 20, 24, 26, 28, 30, 54, 56, 58]:
        keys(pos + 0.038, root + 12, bar - 0.1, 0.106, -0.03)
assert len(grid) == 60
for i, ch in enumerate(grid):
    pos = i * bar
    root, notes = H[ch]
    busy = 8 <= i < 16 or 24 <= i < 54
    if i == 59:
        continue
    if i in (15, 23, 39, 53, 57):
        bass(pos, root, 2.55 * B, 0.29)
    elif 16 <= i < 23:
        for step in range(4):
            bass(pos + step * B, root, 0.55 * B, 0.236 if step == 0 else 0.184)
    elif busy and i % 4 in [1, 3]:
        bass(pos, root, 1.49 * B, 0.285)
        bass(pos + 1.5 * B, root, 0.8 * B, 0.25)
        bass(pos + 2.5 * B, root, 1.38 * B, 0.244)
    else:
        bass(pos, root, 4.75 if i == 58 else 3.91 * B, 0.265 if i >= 4 else 0.185)
    if i in [1, 3, 5, 7, 14, 17, 19, 25, 27, 29, 31, 33, 35, 37, 41, 43, 45, 47, 55]:
        for j, n in enumerate(notes[1:4]):
            keys(pos + B * 2.45 + 0.022 * j, n, 1.06, 0.065 - 0.012 * j, 0.15 * j, 0.22)
    # Sixteenth note pulse, leaving room for the melody
    if 2 <= i < 57:
        if i < 8:
            steps = [0, 3, 6, 8, 11, 14]
        elif 16 <= i < 24:
            steps = [0, 2, 4, 6, 8, 10, 12, 14] if i < 20 else [0, 2, 3, 5, 6, 8, 10, 11, 12, 14, 15]
        elif i >= 54:
            steps = [0, 3, 6, 11]
        elif i >= 40:
            steps = [0, 2, 3, 5, 6, 8, 10, 11, 12, 14, 15]
        else:
            steps = [0, 2, 3, 6, 8, 10, 11, 14]
        if i in [15, 23, 39, 53]:
            steps = [q for q in steps if q <= 9]
        for q in steps:
            note_index = [0, 1, 2, 1, 0, 3, 2, 2, 0, 1, 2, 4, 1, 0, 3, 2][q]
            if i % 2 == 1 and q in [3, 10]:
                note_index = 3
            n = notes[note_index] + (12 if q in (0, 3, 5, 8, 12) else 0)
            if 16 <= i < 24:
                n -= 12 if n >= 60 else 0
            amp = 0.073 * (0.56 if i < 4 else 0.87 if i < 16 else 1.09 if i >= 40 else 0.91)
            pulse(
                pos + q * B * 0.25 + 0.008 * (q % 2) + rng.uniform(-0.005, 0.005),
                n,
                0.135,
                amp * rng.uniform(0.70, 1.15),
                0.38 * np.sin(q * 0.83 + i),
            )
    if 4 <= i < 54:
        if i < 8:
            beats = [0, 8]
        elif i in [15, 23, 39, 53]:
            beats = [0, 6]
        elif i < 16:
            beats = [0, 6, 10] if i % 2 == 0 else [0, 7, 10, 14]
        elif i < 20:
            beats = [0]
        elif i < 23:
            beats = [0, 8]
        elif i >= 40:
            beats = [0, 4, 8, 12]
        else:
            beats = [0, 6, 10] if i % 2 == 0 else [0, 6, 8, 14]
        for q in beats:
            kick(
                pos + q * B / 4,
                0.68 * (0.66 if i < 8 or 16 <= i < 23 else 1) * (0.83 if q in [6, 7, 14] else 1),
            )
        if busy:
            for q in [4] if i in (15, 39, 53) else [4, 12]:
                rim(pos + q * B / 4 + 0.008, 0.20 * (1.12 if i >= 40 else 1))
            if i % 4 == 2:
                rim(pos + 15 * B / 4, 0.062, -0.31)
        if i < 8 or 16 <= i < 20:
            hats = [2, 6, 10, 14]
        elif 20 <= i < 24:
            hats = [0, 2, 4, 6, 8, 10, 12, 14]
        elif 40 <= i < 54:
            hats = range(16)
        else:
            hats = [0, 2, 4, 6, 7, 8, 10, 12, 14, 15]
        for q in hats:
            if i in (15, 23, 39, 53) and q > 8:
                continue
            a = 0.086 if q % 4 == 2 else 0.048 if q % 2 == 0 else 0.032
            hat(
                pos + q * B / 4 + 0.01 * (q % 2) + rng.uniform(-0.005, 0.006),
                a * rng.uniform(0.72, 1.09),
                0.25 * (-1) ** (q // 2),
                q == 14 and i % 2 == 1,
            )
        if i % 4 in [0, 2] or 16 <= i < 23:
            for q in [3, 11, 14]:
                tick(pos + q * B / 4, 0.05, 0.35 if q == 3 else -0.31)
# An original two-part chime motif with a reply from the felt piano.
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
Bpart = [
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
for at, phrase, volume in [
    (0, A, 0.118),
    (4, Bpart, 0.106),
    (8, C, 0.129),
    (12, D, 0.098),
    (24, A, 0.12),
    (28, Bpart, 0.104),
    (32, C, 0.097),
    (36, [(0, 1, 71), (2, 1, 69), (4.5, 1, 66), (7, 1, 69), (8, 2, 71), (12, 1.4, 73)], 0.102),
    (40, D, 0.114),
    (44, A, 0.107),
    (
        48,
        [
            (0, 1.2, 76),
            (2, 1.3, 74),
            (4, 1.5, 69),
            (7, 1, 66),
            (8, 1.3, 71),
            (10.5, 0.55, 74),
            (12, 1.8, 76),
        ],
        0.109,
    ),
    (52, [(0, 2, 78), (4, 1, 76), (6, 1, 73), (8, 2.3, 74), (11, 1, 71), (14.5, 1, 69)], 0.11),
    (56, [(0, 1.2, 69), (2.5, 1.25, 71), (4, 1.4, 73), (8, 2.9, 74)], 0.124),
]:
    for k, (beat, length, note) in enumerate(phrase):
        p = at * bar + beat * B + 0.025
        gain = volume * rng.uniform(0.87, 1.07) * (0.74 if length < 1 else 1.0)
        chime(p, note, length * B, gain, 0.17 * math.sin(k))
        if k % 3 == 0:
            keys(p + 0.008, note - 12, length * B, 0.085, -0.23)
for i, n in [(16, 66), (17, 64), (18, 61), (19, 57), (20, 59), (21, 62), (22, 64), (23, 61)]:
    keys(i * bar + 0.09, n, 1.25, 0.118, -0.2, 0.26)
    chime(i * bar + B * 2.5, n + 12, 1, 0.048, 0.4)
for at, n in [
    (0, 38),
    (10, 35),
    (20, 38),
    (40, 35),
    (60, 38),
    (80, 42),
    (100, 35),
    (120, 40),
    (135, 31),
    (145, 38),
]:
    lift(at, n, 0.25 if at in (0, 60, 100, 145) else 0.15)
for at, d, amp in [
    (5, 1.4, 0.055),
    (10, 2.2, 0.075),
    (20, 3.2, 0.105),
    (30, 1.8, 0.067),
    (40, 2.85, 0.114),
    (50, 2.8, 0.076),
    (60, 4.8, 0.132),
    (70, 1.2, 0.066),
    (80, 2.0, 0.072),
    (90, 1.7, 0.068),
    (100, 3.7, 0.109),
    (110, 1.1, 0.047),
    (120, 2.3, 0.079),
    (130, 1.7, 0.064),
    (135, 2.7, 0.099),
    (145, 3.3, 0.11),
]:
    sweep(at, d, amp)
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
mix = filt(music + drums, 29, "highpass")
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


mix = shelf(122, 3.9, 0.65, "high")
mix = shelf(1170, 4.2, 0.86, "bell")
mix = shelf(3450, 2.9, 0.7, "high")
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
            "loudnorm=I=-18:LRA=9:TP=-2:print_format=json",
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
g = 10 ** ((-18 - float(v["input_i"])) / 20)
mix *= g
# Transparent peak control, only above the knee
x = np.abs(mix)
y = np.minimum(x, 0.55) + 0.205 * np.tanh(np.maximum(x - 0.55, 0) / 0.205)
mix = y * np.sign(mix)
write("score.wav", S, np.int16(np.round(mix * 32767)))
print("Finished:", loud("score.wav"))
print("Stereo correlation", np.corrcoef(mix.T)[0, 1])
print("RMS dB, five-second windows:", np.round(10 * np.log10((mix.reshape(30, -1) ** 2).mean(1)), 1))
