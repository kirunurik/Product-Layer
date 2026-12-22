"""Монтаж пяти глав. Внутри глав анимация движется по общему времени."""

import os
import subprocess
import sys
import time
from math import cos, pi, sin
from pathlib import Path

import numpy as np

D = Path(__file__).resolve().parent
os.chdir(D / "build")
sys.path[:0] = [str(D.parent / "board-film"), str(D.parent / "board-dec22")]
import movie as m

FPS = 24
CUTS = [0, 32, 75, 116, 154, 190, 240, 296, 333, 360, 380, 548, 586, 600]
REUSE = {380: 124, 548: 316}
marks = [116, 190, 240, 360]


def backdrop(t):
    m.bg(t * 0.74)
    # An uninterrupted light path, with a subtler background during UI close-ups.
    for i in range(3):
        u = t * 0.22 + i * 0.21
        l = [
            (-230, 717 + 288 * sin(u)),
            (625, 1170 + 510 * sin(u + 2.16)),
            (1110, -60 + 455 * cos(u * 1.44)),
            (2110, 297 + 451 * sin(u + 0.57)),
        ]
        m.spline(l, m.mint, 0.052, 2)
        if i == 0:
            k = (t / 22 + 0.38) % 1
            m.spline(l, m.mint, 0.21, 2.5, k, max(0, k - 0.09))
            x, y = m.bez(*l, k)
            m.glow(x, y, 59, 59, m.ice, 0.26)
            m.dot(x, y, 3, m.white, 0.58)


def brand(t, a):
    m.symbol(94, 61, 34, a)
    m.txt("Freedom SuperApp", 143, 95, 32, m.white, 650, a)
    m.txt("СД 2026", 1825, 95, 25, m.sub, 550, a, "r", 0.064)


def scene(t):
    backdrop(t)
    if t < 116:
        import launch

        launch.draw(t)
    elif t < 240:
        import layer

        layer.draw(t)
    elif t < 360:
        import cvm

        cvm.draw(t)
    else:
        import closing

        closing.draw(t)
    brand(t, (1 - m.ramp(t, 376, 379)) if t < 586 else m.seq(t, 586, 587.4))


cache = {}


def frame(t):
    s = next((p for p in (116, 240, 360) if p <= t < p + 1.12), None)
    if s is None:
        scene(t)
        return
    if s not in cache:
        prev = m.C
        surf = m.sk.Surface(1920, 1080)
        m.C = surf.getCanvas()
        scene(s - 1 / FPS)
        cache.clear()
        cache[s] = surf.makeImageSnapshot()
        m.C = prev
    scene(t)
    q = m.ramp(t, s, s + 1.11)
    with m.local(960, 540, 0, 1 + 0.17 * q):
        m.pic(cache[s], -960, -540, 1920, 1080, 1 - q)
    m.silk(t * 0.84, 0.51 * sin(q * pi) ** 2)


def still(t, scale=0.37):
    surf = m.sk.Surface(round(1920 * scale), round(1080 * scale))
    m.C = surf.getCanvas()
    m.C.scale(scale, scale)
    frame(t)
    surf.makeImageSnapshot().save(f"check/{t:g}.jpg", m.sk.kJPEG, 95)


def encode(start):
    end = CUTS[CUTS.index(start) + 1]
    name = f"cut{start:03}"
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-y"]
    if start in REUSE:
        cmd += [
            "-ss",
            str(REUSE[start]),
            "-t",
            str(end - start),
            "-threads",
            "1",
            "-i",
            str(D.parents[1] / "docs/video/superapp-board-2026-extended.mp4"),
        ]
        scale = "format=yuv420p"
    else:
        cmd += ["-f", "rawvideo", "-pix_fmt", "bgra", "-s", "1920x1080", "-r", str(FPS), "-i", "-"]
        scale = "scale=out_color_matrix=bt709:flags=bicubic,format=yuv420p"
    cmd += [
        "-filter_complex_threads",
        "1",
        "-filter_complex",
        f"[0:v]{scale},split=2[master][web1];[web1]scale=1280:720:flags=lanczos[web]",
    ]
    for stream, preset, crf, threads in [
        ("master", "fast", "25.8", 2),
        ("web", "veryfast", "25.1", 1),
    ]:
        gop = 60
        if stream == "master" and start in REUSE:
            preset, crf, threads, gop = "medium", "27", 3, 96
        cmd += [
            "-map",
            "[" + stream + "]",
            "-an",
            "-map_chapters",
            "-1",
            "-map_metadata",
            "-1",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-threads",
            str(threads),
            "-preset",
            preset,
            "-crf",
            crf,
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-colorspace",
            "bt709",
            "-g",
            str(gop),
            "-movflags",
            "faststart",
            name + "-" + stream + ".temp.mp4",
        ]
    ts = time.time()
    if start in REUSE:
        subprocess.run(cmd, check=True)
    else:
        pixels = np.zeros((1080, 1920, 4), np.uint8)
        surface = m.sk.Surface.MakeRasterDirect(m.sk.ImageInfo.MakeN32Premul(1920, 1080), pixels)
        m.C = surface.getCanvas()
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as p:
            for i in range(start * FPS, end * FPS):
                frame(i / FPS)
                p.stdin.write(pixels.data)
                if (i + 1) % (FPS * 10) == 0:
                    print(
                        name,
                        (i + 1) // FPS,
                        round((i + 1 - start * FPS) / (time.time() - ts), 1),
                        "fps",
                        flush=True,
                    )
            p.stdin.close()
            if p.wait():
                raise RuntimeError("Ошибка рендера")
    for s in ["master", "web"]:
        f = Path(name + "-" + ("demo" if s == "master" and start in REUSE else s) + ".mp4")
        Path(name + "-" + s + ".temp.mp4").replace(f)
        print(f, int(f.stat().st_size / 1000), "kB", flush=True)


if __name__ == "__main__":
    if sys.argv[1] == "check":
        for val in sys.argv[2:]:
            still(float(val), float(os.environ.get("SCALE", 0.37)))
    else:
        for val in sys.argv[1:]:
            encode(int(val))
