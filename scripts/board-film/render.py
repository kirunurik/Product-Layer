import movie as m
from subprocess import Popen, PIPE
import sys, time
from pathlib import Path
import numpy as np

fps = 30


def render(start, end):
    w, h = 1920, 1080
    buff = np.zeros((h, w, 4), np.uint8)
    surface = m.sk.Surface.MakeRasterDirect(m.sk.ImageInfo.MakeN32Premul(w, h), buff)
    assert surface is not None
    m.C = surface.getCanvas()
    num = f"chunk{start:03d}"
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "bgra",
        "-s",
        f"{w}x{h}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-an",
        "-vf",
        "scale=out_color_matrix=bt709:flags=bicubic,format=yuv420p",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-threads",
        "2",
        "-g",
        "60",
        "-preset",
        "veryfast",
        "-crf",
        "16",
        "-movflags",
        "faststart",
        num + "-tmp.mp4",
    ]
    p = Popen(cmd, stdin=PIPE)
    then = time.time()
    for i in range(start * fps, end * fps):
        m.paintframe(i / fps)
        p.stdin.write(buff.data)
        if (i + 1) % 150 == 0:
            print(
                start,
                round((i + 1) / fps, 2),
                "s",
                round((i + 1 - start * fps) / (time.time() - then), 1),
                "fps",
                flush=True,
            )
    p.stdin.close()
    assert p.wait() == 0
    Path(num + "-tmp.mp4").replace(num + ".mp4")
    print("Done", start, end, flush=True)


if __name__ == "__main__":
    if sys.argv[1:] == ["check"]:
        for t in (
            2.5,
            10.5,
            15,
            20,
            24,
            29.6,
            34.7,
            38,
            41.5,
            45.5,
            49,
            57,
            62,
            65.6,
            70.5,
            74.5,
            77.8,
            80,
            82,
            84,
            87.5,
            90.4,
            95.7,
            98,
            107,
            111,
            118,
            123.83,
            133,
            142,
            148.7,
        ):
            m.still(t, 0.4)
    else:
        render(int(sys.argv[1]), int(sys.argv[2]))
