"""Animate the board film, keeping the last frame of each chapter legible."""

from pathlib import Path
import os, sys, time
from subprocess import Popen, PIPE
import numpy as np

SOURCE = Path(__file__).resolve().parent
os.chdir(SOURCE / "build")
sys.path.insert(0, str(SOURCE.parent / "board-film"))
import movie as m

FPS = 24
CHUNKS = [0, 60, 124, 168, 210, 250, 292, 316, 354, 402, 450]
TIMING = [
    (0, 0),
    (7, 4.01),
    (9, 5.65),
    (18, 11.67),
    (20, 12.85),
    (27, 16.55),
    (29, 17.87),
    (36, 21.68),
    (38, 22.96),
    (47, 26.15),
    (49, 27.54),
    (60, 30.83),
    (62, 32.6),
    (70, 35.41),
    (72, 36.76),
    (80, 39.3),
    (82, 40.82),
    (85, 42.28),
    (87, 43.96),
    (90, 46.87),
    (92, 48.31),
    (98, 51.38),
    (100, 53.05),
    (114, 58.6),
    (117, 60.96),
    (124, 63.67),
    (354, 100.28),
    (355.45, 101.15),
    (378, 111.91),
    (380, 113.39),
    (390, 119.08),
    (392, 120.65),
    (402, 125.32),
    (404, 126.76),
    (420, 134.31),
    (422, 135.88),
    (438, 143.9),
    (440, 145.42),
    (450, 149.98),
]
xx, yy = zip(*TIMING)
m.demo = lambda _: None


def frame(t):
    if t < 124 or t >= 354:
        old = float(np.interp(t, xx, yy))
        m.paintframe(old)
        if 354 <= t < 355:
            m.silk(t, 0.77 * (1 - m.ramp(t, 354, 355.0)))
    else:
        import partner

        partner.draw(t)


def test(t, scale):
    surface = m.sk.Surface(round(1920 * scale), round(1080 * scale))
    m.C = surface.getCanvas()
    m.C.scale(scale, scale)
    frame(t)
    surface.makeImageSnapshot().save(f"check/{t:g}.jpg", m.sk.kJPEG, 95)


def render(start, end):
    w, h = 1920, 1080
    pixels = np.zeros((h, w, 4), np.uint8)
    surface = m.sk.Surface.MakeRasterDirect(m.sk.ImageInfo.MakeN32Premul(w, h), pixels)
    m.C = surface.getCanvas()
    name = f"cut{start:03d}"
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-nostdin",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "bgra",
        "-s",
        f"{w}x{h}",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-an",
        "-vf",
        "scale=out_color_matrix=bt709:flags=bicubic,format=yuv420p",
        "-c:v",
        "libx264",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-threads",
        "2",
        "-g",
        str(FPS * 2),
        "-force_key_frames",
        "expr:gte(t,n_forced*2)",
        "-preset",
        "veryfast",
        "-crf",
        "21",
        "-movflags",
        "+faststart",
        name + ".temp.mp4",
    ]
    startTime = time.time()
    with Popen(cmd, stdin=PIPE) as p:
        for i in range(start * FPS, end * FPS):
            frame(i / FPS)
            p.stdin.write(pixels.data)
            if (i + 1) % (FPS * 10) == 0:
                print(
                    start,
                    (i + 1) // FPS,
                    round((i + 1 - start * FPS) / (time.time() - startTime), 2),
                    "fps",
                    flush=True,
                )
        p.stdin.close()
        if p.wait():
            raise RuntimeError("Video encoding failed")
    Path(name + ".temp.mp4").replace(name + ".mp4")
    print("Ready", name, Path(name + ".mp4").stat().st_size, flush=True)


if __name__ == "__main__":
    if sys.argv[1] == "check":
        for v in sys.argv[2:]:
            test(float(v), float(os.environ.get("SCALE", 0.35)))
    else:
        for v in sys.argv[1:]:
            t = int(v)
            render(t, CHUNKS[CHUNKS.index(t) + 1])
