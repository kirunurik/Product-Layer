"""Build all three versions in build/, without modifying published files."""

import subprocess, sys, json, argparse
from pathlib import Path

root = Path(__file__).resolve().parent
work = root / "build"
work.mkdir(exist_ok=True)
(work / "check").mkdir(exist_ok=True)


def call(name, *args):
    subprocess.run([sys.executable, str(root / name), *map(str, args)], cwd=work, check=True)


def main():
    parser = argparse.ArgumentParser()
    flags = parser.add_mutually_exclusive_group()
    flags.add_argument("--check", action="store_true", help="Render a frame for each chapter only")
    flags.add_argument(
        "--player", action="store_true", help="Refresh notes and player using existing build media"
    )
    arg = parser.parse_args()
    call("../board-film/prep.py")
    if arg.check:
        chapters = json.loads((root / "chapters.json").read_text())
        call("frames.py", "check", *[x["thumb"] for x in chapters])
        return
    if not arg.player:
        call("score.py")
        call("frames.py", 0, 60, 124, 168, 210, 250, 292, 316, 354, 402)
        call("encode.py")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-threads",
                "2",
                "-i",
                "board-full.mp4",
                "-map",
                "0:v",
                "-map",
                "0:a",
                "-map_chapters",
                "0",
                "-c:a",
                "copy",
                "-c:v",
                "libx264",
                "-threads",
                "3",
                "-crf",
                "22",
                "-preset",
                "fast",
                "-g",
                "72",
                "-movflags",
                "+faststart",
                "-t",
                "450",
                "extended.mp4",
            ],
            cwd=work,
            check=True,
        )
    call("notes.py")
    call("bundle.py")


if __name__ == "__main__":
    main()
