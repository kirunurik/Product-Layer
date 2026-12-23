"""Полный локальный рендер: python make.py. Дополнительные тесты: python make.py --tests."""

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

from assemble import assemble
from render import probe
from show import build

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
OUT = ROOT / "build"
MOVIE = OUT / "story.mp4"
LIST = OUT / "exports/reel.json"
SHOTS = ROOT / "shots.json"


def run(*args):
    subprocess.run([sys.executable, *args], check=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument(
        "--tests", action="store_true", help="Пересобрать только два теста вступления"
    )
    cli.add_argument(
        "--scenes", default="all", help="Пересобрать сцены, например 1,2,6-8"
    )
    cli.add_argument(
        "--verify",
        action="store_true",
        help="Дополнительный контроль яркости и показ в браузере",
    )
    cli.add_argument(
        "--show-only",
        action="store_true",
        help="Собрать HTML из уже готовых фрагментов",
    )
    args = cli.parse_args()
    for name in ("ffmpeg", "ffprobe"):
        if not shutil.which(name):
            raise SystemExit("Не найден " + name)
    if not os.environ.get("CHROMIUM"):
        for app in [
            "chromium",
            "chromium-browser",
            "google-chrome",
            "chrome",
            "msedge",
        ]:
            if file := shutil.which(app):
                os.environ["CHROMIUM"] = file
                break
        else:
            raise SystemExit("Задайте CHROMIUM — путь к Chrome, Edge или Chromium.")
    if args.tests:
        assemble(True)
        try:
            run("render.py", "--scenes", "24,25", "--no-join", "--force")
            for n, letter in [(24, "A"), (25, "B")]:
                shutil.copy2(OUT / f"exports/{n}.mp4", OUT / f"{letter}.mp4")
        finally:
            assemble()
            LIST.write_text(
                json.dumps(
                    {"fps": 20, "scenes": json.loads(SHOTS.read_text(encoding="utf-8"))}
                )
            )
        return
    if not args.show_only:
        assemble()
        run("render.py", "--scenes", args.scenes, "--force")
        movies = json.loads(SHOTS.read_text(encoding="utf-8"))
        if int(probe(MOVIE)["nb_frames"]) != sum(x["frames"] for x in movies):
            raise RuntimeError("Проверьте состав эпизодов.")
        subprocess.run(
            [
                "ffmpeg",
                "-nostdin",
                "-v",
                "error",
                "-xerror",
                "-i",
                str(MOVIE),
                "-f",
                "null",
                "-",
            ],
            check=True,
        )
    build(MOVIE, OUT / "show.html", SHOTS)
    if args.verify:
        run("inspect_movie.py", str(MOVIE), "final")
        run("check_show.py", str(OUT / "show.html"))


if __name__ == "__main__":
    main()
