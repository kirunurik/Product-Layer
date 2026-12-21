"""Rebuild the board film or check one frame per scene without encoding."""

from pathlib import Path
import shutil
import subprocess
import sys
import argparse

source = Path(__file__).resolve().parent
work = source / "build"


def step(name, *args):
    subprocess.run([sys.executable, str(source / name), *map(str, args)], cwd=work, check=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check", action="store_true", help="Render stills only")
    p.add_argument("--notes", action="store_true", help="Build speaker notes from the published video")
    args = p.parse_args()
    work.mkdir(exist_ok=True)
    (work / "check").mkdir(exist_ok=True)
    step("prep.py")
    if args.notes:
        shutil.copyfile(
            source.parents[1] / "docs/video/superapp-board-2026.mp4", work / "superapp-board-2026.mp4"
        )
        step("speaker.py")
    else:
        shutil.copytree(source / "layer", work / "layer", dirs_exist_ok=True)
        if args.check:
            step("render.py", "check")
        else:
            step("score.py")
            cuts = [0, 32, 64, 99, 125, 150]
            for start, end in zip(cuts, cuts[1:]):
                step("render.py", start, end)
            step("package.py")
            step("speaker.py")
