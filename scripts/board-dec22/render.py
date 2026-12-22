"""Assemble motion design in a 1920x1080 canvas. Clock times in seconds."""

import os
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

D = Path(__file__).resolve().parent
os.chdir(D / "build")
sys.path.insert(0, str(D.parent / "board-film"))
import movie as m

FPS = 24
CUTS = [0, 44, 90, 146, 180, 226, 259, 290, 333, 377, 419, 435, 444, 612, 650, 660]
REUSE = {444: 124, 612: 316}


def content(t):
    if t < 44 or t >= 435:
        import identity

        identity.draw(t)
        return
    m.bg(t * 0.535)
    m.brand(t, 1)
    if t < 146:
        import products

        products.draw(t)
    elif t < 290:
        import platform_scene

        platform_scene.draw(t)
    else:
        import growth

        growth.draw(t)


# Blend the previous stop frame into the new section only after the speaker continues.
SECTIONS = [
    11,
    29,
    44,
    60,
    74,
    90,
    104,
    120,
    134,
    146,
    164,
    180,
    197,
    212,
    226,
    245,
    259,
    274,
    290,
    307,
    321,
    333,
    350,
    363,
    377,
    390,
    404,
    419,
    435,
]
holds = {}


def frame(t):
    mark = next((s for s in SECTIONS if s <= t < s + 0.74), None)
    if not mark:
        content(t)
        return
    if mark not in holds:
        main = m.C
        surf = m.sk.Surface(1920, 1080)
        m.C = surf.getCanvas()
        content(mark - 0.125)
        holds.clear()
        holds[mark] = surf.makeImageSnapshot()
        m.C = main
    content(t)
    f = m.ramp(t, mark, mark + 0.735)
    m.pic(holds[mark], 0, 0, 1920, 1080, 1 - f)
    m.silk(t * 0.71, 0.29 * m.sin(m.pi * f) ** 2)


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
        ("master", "fast", "24.0", 2),
        ("web", "veryfast", "24.5", 1),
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
