"""Build a Full HD chaptered film and a 720p browser copy, including the new score."""

import json
import subprocess
from pathlib import Path

from render import CUTS, FPS, REUSE, D

chapters = json.loads((D / "chapters.json").read_text())
assert chapters[-1]["end"] == CUTS[-1]
assert all(
    a["end"] == b["start"] and a["start"] <= a["thumb"] < a["end"]
    for a, b in zip(chapters, chapters[1:])
)
info = ";FFMETADATA1\ntitle=Freedom SuperApp · Совет директоров · Итоги 2026 года\nartist=Freedom Bank\n"
for row in chapters:
    info += "[CHAPTER]\nTIMEBASE=1/1000\nSTART=%d\nEND=%d\ntitle=%s\n" % (
        row["start"] * 1000,
        row["end"] * 1000,
        row["title"],
    )
Path("meta.txt").write_text(info)


def inspect(name):
    return json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-show_chapters", "-of", "json", name]
        )
    )


def pack(variant):
    main = variant == "master"
    files = []
    for start, end in zip(CUTS, CUTS[1:]):
        v = "demo" if main and start in REUSE else variant
        clip = Path(f"cut{start:03}-{v}.mp4")
        header = inspect(str(clip))["streams"][0]
        assert int(header["nb_frames"]) == (end - start) * FPS, (clip, header["nb_frames"])
        files.append(clip)
    Path("files-" + variant + ".txt").write_text("".join("file '%s'\n" % s for s in files))
    bitrate = 112 if main else 96
    target = "board-full.mp4" if main else "board-web.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            "files-" + variant + ".txt",
            "-i",
            "score.wav",
            "-f",
            "ffmetadata",
            "-i",
            "meta.txt",
            "-map",
            "0:v",
            "-map",
            "1:a",
            "-map_metadata",
            "2",
            "-map_chapters",
            "2" if main else "-1",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            str(bitrate) + "k",
            "-movflags",
            "+faststart",
            "-t",
            str(CUTS[-1]),
            target,
        ],
        check=True,
    )
    meta = inspect(target)
    v, a = meta["streams"][:2]
    print(
        target,
        Path(target).stat().st_size,
        v["width"],
        v["height"],
        v["nb_frames"],
        v["duration"],
        a["duration"],
        len(meta["chapters"]),
        flush=True,
    )
    assert int(v["nb_frames"]) == FPS * CUTS[-1]
    assert float(v["duration"]) == float(a["duration"]) == CUTS[-1]
    assert len(meta["chapters"]) == (len(chapters) if main else 0)


if __name__ == "__main__":
    pack("web")
    pack("master")
