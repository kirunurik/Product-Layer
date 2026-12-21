from pathlib import Path
import json, os, subprocess

root = Path(__file__).resolve().parent
os.chdir(root / "build")
chapters = json.loads((root / "chapters.json").read_text())
cuts = [0, 60, 124, 168, 210, 250, 292, 316, 354, 402]
Path("concat.txt").write_text("".join(f"file 'cut{i:03}.mp4'\n" for i in cuts))
info = (
    ";FFMETADATA1\ntitle=Freedom SuperApp • Итоги 2026 года и планы на 2027 год\nartist=Freedom Bank\n"
)
for q in chapters:
    info += "[CHAPTER]\nTIMEBASE=1/1000\nSTART=%d\nEND=%d\ntitle=%s\n" % (
        q["start"] * 1000,
        q["end"] * 1000,
        q["title"],
    )
Path("meta.txt").write_text(info)


def run(args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y"] + args, check=True)


def inspect(file):
    r = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-show_chapters", "-of", "json", file]
        )
    )
    v, a = r["streams"][:2]
    assert (v["nb_frames"], v["duration"], a["duration"]) == ("10800", "450.000000", "450.000000"), (
        v["nb_frames"],
        v["duration"],
        a["duration"],
    )
    print(file, Path(file).stat().st_size, v["width"], v["height"], len(r["chapters"]), flush=True)


run(
    [
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        "concat.txt",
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
        "2",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-movflags",
        "+faststart",
        "-t",
        "450",
        "board-full.mp4",
    ]
)
inspect("board-full.mp4")
run(
    [
        "-threads",
        "2",
        "-i",
        "board-full.mp4",
        "-i",
        "score.wav",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-map_chapters",
        "-1",
        "-vf",
        "scale=1440:810:flags=lanczos",
        "-threads",
        "4",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "23",
        "-g",
        "48",
        "-force_key_frames",
        ",".join(str(q["start"]) for q in chapters),
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "112k",
        "-movflags",
        "+faststart",
        "-progress",
        "encoding.log",
        "-t",
        "450",
        "board-web.mp4",
    ]
)
inspect("board-web.mp4")
