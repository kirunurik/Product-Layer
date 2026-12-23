"""Резервный показ без пауз и звука. Выход в build/exports/NN.mp4 и build/story.mp4.

Сцены нумеруются от нуля, как в reel. Сборка по частям возможна в любом порядке.
    python export.py
    python export.py --scenes 0,2,5-9,studio,grocery
    python export.py --scenes studio --force
    python export.py --join-only

Завершённый клип переиспользуется при совпадении размера, fps и числа кадров.
Если менялась графика или содержание, повторите нужные сцены с --force.
"""

import argparse
import asyncio
import base64
import json
import os
import shutil
import subprocess
import threading
import time
from contextlib import contextmanager
from fractions import Fraction
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
OUT = BUILD / "exports"
HTML = BUILD / "story.html"
LIST = OUT / "reel.json"
MOVIE = BUILD / "story.mp4"
SOURCE = ROOT.parents[1] / "docs/sources/superapp/2026-12-23"
SIZE = (1600, 900)
START = time.monotonic()


def log(*msgs):
    print(f"[{time.monotonic() - START:6.1f}s]", *msgs, flush=True)


def parse():
    p = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    p.add_argument("--fps", type=int, default=20, choices=range(18, 25))
    p.add_argument("--jobs", type=int, default=2, choices=[1, 2])
    p.add_argument("--crf", type=int, default=20)
    p.add_argument("--preset", default="veryfast")
    p.add_argument(
        "--scenes", default="all", help="Номера, диапазоны и ключи через запятую, например 0,2-4,studio"
    )
    p.add_argument("--force", action="store_true", help="Пересобрать выбранные клипы")
    p.add_argument("--no-join", action="store_true", help="Сохранить только отдельные клипы")
    p.add_argument(
        "--join-only", action="store_true", help="Склеить имеющиеся клипы по сохранённому списку"
    )
    p.add_argument("--grocery", type=Path, help="Исходный ролик Grocery")
    p.add_argument("--output", type=Path, default=MOVIE, help="Путь к итоговому файлу")
    return p.parse_args()


@contextmanager
def serve():
    class Local(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != "/":
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(HTML.stat().st_size))
            self.end_headers()
            with HTML.open("rb") as f:
                shutil.copyfileobj(f, self.wfile, length=2**20)

        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(("127.0.0.1", 0), Local) as server:
        th = threading.Thread(target=server.serve_forever, daemon=True)
        th.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            th.join()


def select(reel, query):
    if query == "all":
        return set(range(len(reel)))
    indexes = set()
    for expr in query.split(","):
        token = expr.strip()
        if token.isdigit():
            indexes.add(int(token))
        elif "-" in token and token.replace("-", "").isdigit():
            first, last = map(int, token.split("-"))
            indexes.update(range(first, last + 1))
        else:
            ids = [q["i"] for q in reel if q["key"] == token]
            if not ids:
                raise ValueError(f"Не найдена сцена {token!r}")
            indexes.update(ids)
    if not indexes or min(indexes) < 0 or max(indexes) >= len(reel):
        raise ValueError(f"Допустимые индексы 0…{len(reel) - 1}")
    return indexes


def probe(file):
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=codec_name,pix_fmt,width,height,nb_frames,duration,r_frame_rate",
            "-of",
            "json",
            str(file),
        ]
    )
    return json.loads(out)["streams"][0]


def check(file, frames, fps):
    if not file.is_file() or file.stat().st_size < 1024:
        return False
    try:
        stream = probe(file)
        return (
            stream["codec_name"] == "h264"
            and stream["pix_fmt"] == "yuv420p"
            and (stream["width"], stream["height"]) == SIZE
            and int(stream["nb_frames"]) == frames
            and Fraction(stream["r_frame_rate"]) == fps
        )
    except (ValueError, KeyError, IndexError, subprocess.CalledProcessError):
        return False


def dest(q):
    return OUT / f"{q['i']:02}.mp4"


def prepare(reel, args):
    assert [s["i"] for s in reel] == list(range(len(reel)))
    grocery = args.grocery or next(SOURCE.glob("*.mp4"), None)
    pieces = [s for s in reel if s["key"] == "grocery"]
    if pieces:
        if not grocery:
            raise FileNotFoundError("Не найден исходный ролик Grocery. Задайте --grocery.")
        length = float(probe(grocery)["duration"])
        # Любые паузы в интерактивном показе убираем. Исходный ролик входит целиком.
        for j, s in enumerate(pieces):
            start = 0 if j == 0 else float(s["start"])
            stop = float(pieces[j + 1]["start"]) if j + 1 < len(pieces) else length
            s["start"] = start
            s["len"] = stop - start
            assert s["len"] > 0
            s["frames"] = round(stop * args.fps) - round(start * args.fps)
    for q in reel:
        q["frames"] = q.get("frames") or max(1, round(float(q["len"]) * args.fps))
    LIST.write_text(json.dumps({"fps": args.fps, "scenes": reel}, ensure_ascii=False, indent=2))
    return {"bank": BUILD / "products.mp4", "grocery": grocery}


def ffcommand(q, args, paths, tmp):
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-nostdin",
        "-y",
        "-filter_threads",
        "1",
        "-threads",
        "2",
    ]
    if q["key"] in paths:
        cmd += ["-ss", str(q.get("start", 0)), "-i", str(paths[q["key"]])]
        vf = (
            f"fps={args.fps},scale=1600:900:flags=bicubic,tpad=stop_mode=clone:stop_duration=1,setsar=1"
        )
    else:
        cmd += ["-f", "image2pipe", "-framerate", str(args.fps), "-vcodec", "mjpeg", "-i", "pipe:0"]
        vf = "scale=1600:900:flags=fast_bilinear:in_range=pc:out_range=tv,setsar=1"
    return cmd + [
        "-map",
        "0:v:0",
        "-an",
        "-sn",
        "-dn",
        "-map_metadata",
        "-1",
        "-map_chapters",
        "-1",
        "-vf",
        vf,
        "-frames:v",
        str(q["frames"]),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-threads",
        "2",
        "-crf",
        str(args.crf),
        "-preset",
        args.preset,
        "-g",
        str(args.fps * 2),
        "-video_track_timescale",
        str(args.fps * 1000),
        "-movflags",
        "+faststart",
        str(tmp),
    ]


async def open_tab(browser, url):
    page = await browser.new_page(viewport={"width": SIZE[0], "height": SIZE[1]}, device_scale_factor=1)
    page.on("pageerror", lambda exc: log("JS", exc))
    await page.goto(url, wait_until="load", timeout=120000)
    await page.wait_for_function("window.ready && typeof window.capture === 'function'", timeout=120000)
    await page.evaluate("() => document.fonts.ready.then(()=>true)")
    await page.add_style_tag(
        content="*{transition:none!important;animation:none!important;caret-color:transparent!important}"
    )
    cdp = await page.context.new_cdp_session(page)
    return page, cdp


async def frames(cdp, q, fps):
    # Direct CDP avoids nesting base64 frames in Playwright's generic object serializer.
    i, n = q["i"], q["frames"]
    if q["key"] == "studio":
        await cdp.send(
            "Runtime.evaluate",
            {
                "expression": f"window.capture({i},0);Promise.all([...document.images].filter(m=>m.src).map(m=>m.decode().catch(()=>null))).then(()=>true)",
                "awaitPromise": True,
                "returnByValue": True,
            },
        )
        for j in range(n):
            result = await cdp.send(
                "Runtime.evaluate", {"expression": f"window.capture({i},{j / fps:.6f});void 0"}
            )
            if "exceptionDetails" in result:
                raise RuntimeError(result["exceptionDetails"])
            shot = await cdp.send(
                "Page.captureScreenshot",
                {
                    "format": "jpeg",
                    "quality": 93,
                    "fromSurface": True,
                    "captureBeyondViewport": False,
                    "optimizeForSpeed": True,
                },
            )
            yield base64.b64decode(shot["data"])
    else:
        # Batching amortizes browser roundtrips while keeping memory bounded.
        for j in range(0, n, 4):
            expr = f"Array.from({{length:{min(n - j, 4)}}},(_,k)=>window.capture({i},({j}+k)/{fps}))"
            result = await cdp.send("Runtime.evaluate", {"expression": expr, "returnByValue": True})
            if "exceptionDetails" in result:
                raise RuntimeError(result["exceptionDetails"])
            for data in result["result"]["value"]:
                if not data or not data.startswith("/9j/"):
                    raise ValueError(f"Кадр сцены {i} не в формате JPEG")
                yield base64.b64decode(data)


async def export_one(q, cdp, paths, args):
    final = dest(q)
    tmp = final.with_suffix(".partial.mp4")
    key = q["key"]
    direct = key in paths
    log("Старт", final.stem, key, q["frames"], "кадров")
    proc = await asyncio.create_subprocess_exec(
        *ffcommand(q, args, paths, tmp),
        stdin=asyncio.subprocess.DEVNULL if direct else asyncio.subprocess.PIPE,
    )
    try:
        if not direct:
            async for frame in frames(cdp, q, args.fps):
                proc.stdin.write(frame)
                await proc.stdin.drain()
            proc.stdin.close()
        if await proc.wait() != 0:
            raise RuntimeError(f"Ошибка ffmpeg при кодировании {final}")
        if not await asyncio.to_thread(check, tmp, q["frames"], args.fps):
            raise RuntimeError(f"Неверное количество кадров или формат в {tmp}")
        tmp.replace(final)
    finally:
        if proc.returncode is None:
            proc.kill()
            await proc.wait()
    log("Готово", final.stem, key, f"{final.stat().st_size / 1e6:.1f} МБ")


def join(reel, args):
    missing = [s["i"] for s in reel if not check(dest(s), s["frames"], args.fps)]
    if missing:
        log("Для склейки осталось собрать сцены", missing)
        if args.join_only or args.scenes == "all":
            raise RuntimeError("Не все фрагменты прошли проверку.")
        return
    concat = OUT / "concat.txt"
    concat.write_text("".join(f"file '{dest(q).name}'\n" for q in reel))
    movie = args.output
    movie.parent.mkdir(parents=True, exist_ok=True)
    tmp = movie.with_suffix(".partial.mp4")
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-nostdin",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat),
            "-an",
            "-c:v",
            "copy",
            "-movflags",
            "+faststart",
            str(tmp),
        ],
        check=True,
    )
    info = probe(tmp)
    n = sum(s["frames"] for s in reel)
    if int(info["nb_frames"]) != n or abs(float(info["duration"]) - n / args.fps) > 0.15:
        raise RuntimeError(f"Рассинхронизация после склейки, ожидалось {n} кадров. {info}")
    tmp.replace(movie)
    log(movie, f"{n / args.fps:.2f} с, {movie.stat().st_size / 1e6:.1f} МБ")


async def build(args):
    if args.join_only:
        saved = json.loads(LIST.read_text())
        args.fps = saved["fps"]
        join(saved["scenes"], args)
        return
    if not HTML.is_file():
        raise FileNotFoundError(HTML)
    OUT.mkdir(exist_ok=True)
    with serve() as url:
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(
                executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
                args=[
                    "--disable-background-timer-throttling",
                    "--disable-renderer-backgrounding",
                    "--disable-backgrounding-occluded-windows",
                    "--mute-audio",
                ],
            )
            first = await open_tab(browser, url)
            reel = await first[0].evaluate("reel")
            paths = prepare(reel, args)
            wanted = select(reel, args.scenes)
            pending = asyncio.Queue()
            # Put DOM capture first so the second tab keeps working during compositor waits.
            for q in sorted(reel, key=lambda s: s["key"] != "studio"):
                if q["i"] not in wanted:
                    continue
                if not args.force and check(dest(q), q["frames"], args.fps):
                    log("Уже готово", dest(q).stem, q["key"])
                    continue
                pending.put_nowait(q)

            async def worker(tab=None):
                page, cdp = tab or await open_tab(browser, url)
                while not pending.empty():
                    q = pending.get_nowait()
                    await export_one(q, cdp, paths, args)
                await page.close()

            tasks = [worker(first)]
            if pending.qsize() > 1 and args.jobs == 2:
                tasks.append(worker())
            await asyncio.gather(*tasks)
            await browser.close()
    if not args.no_join:
        join(reel, args)


if __name__ == "__main__":
    asyncio.run(build(parse()))
