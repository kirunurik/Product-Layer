"""Проверка финального MP4. Нужны Python 3, ffmpeg и ffprobe в PATH."""

import argparse
import hashlib
import itertools
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
ARB = 11
FPS = 30
TIMESCALE = 15360
TICKS = TIMESCALE // FPS
HZ = 48000
# SHA-256 предоставленного файла freedom-grocery-best-case-v2_oRACeOY6.mp4.
SOURCE_HASH = "8d5478da7ec95cfa9b0d75803ce2156171d151ad4d7903dd91c8e0ae6a920e17"


def require(test, message):
    if not test:
        raise ValueError(message)


def sha256(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def probe(path, *args):
    data = subprocess.check_output(
        ["ffprobe", "-v", "error", *args, "-of", "json", path]
    )
    return json.loads(data)


def timing(path):
    plan = json.loads(path.read_text(encoding="utf-8"))
    require(
        [s["i"] for s in plan] == list(range(18)),
        "В плане должны быть эпизоды 0–17 по порядку",
    )
    lengths = []
    for s in plan:
        n = s["len"] * FPS
        require(
            n > 0 and abs(n - round(n)) < 1e-6,
            f"Длина эпизода {s['i']} не кратна кадру",
        )
        lengths.append(round(n))
    return lengths


def inspect(path, lengths):
    """Проверяем формат, непрерывность сетки PTS и точки входа в эпизоды."""
    streams = probe(path, "-show_streams", "-show_data_hash", "md5")["streams"]
    require(
        sorted(s["codec_type"] for s in streams) == ["audio", "video"],
        f"{path.name} должен содержать одно видео и одну звуковую дорожку",
    )
    a, v = sorted(streams, key=lambda s: s["codec_type"])
    for stream, fields in (
        (
            v,
            {
                "codec_name": "h264",
                "width": 1920,
                "height": 1080,
                "pix_fmt": "yuv420p",
                "time_base": f"1/{TIMESCALE}",
                "r_frame_rate": f"{FPS}/1",
                "avg_frame_rate": f"{FPS}/1",
                "start_pts": 0,
                "nb_frames": str(sum(lengths)),
                "duration_ts": sum(lengths) * TICKS,
            },
        ),
        (
            a,
            {
                "codec_name": "aac",
                "channels": 2,
                "sample_rate": str(HZ),
                "time_base": f"1/{HZ}",
            },
        ),
    ):
        for key, value in fields.items():
            require(
                stream.get(key) == value,
                f"{path.name}, {key} = {stream.get(key)}, ожидалось {value}",
            )

    packets = probe(
        path, "-select_streams", "v:0", "-show_entries", "packet=pts,dts,flags"
    )["packets"]
    require(len(packets) == sum(lengths), f"{path.name}, неверное число видеопакетов")
    require(
        all(x["dts"] < y["dts"] for x, y in itertools.pairwise(packets)),
        f"{path.name}, нарушен порядок декодирования",
    )
    packets.sort(key=lambda p: p["pts"])
    for i, packet in enumerate(packets):
        require(packet["pts"] == i * TICKS, f"{path.name}, разрыв PTS у кадра {i}")
    for i in range(len(lengths)):
        require(
            "K" in packets[sum(lengths[:i])]["flags"],
            f"{path.name}, эпизод {i} начинается без ключевого кадра",
        )
    return a


def check_audio(source, movie, first, count, original, final):
    """Сравниваем сами пакеты AAC вместе с их точным положением на шкале 48 кГц."""
    # ffprobe может не указать профиль, когда первые минуты фильма без звука.
    require(original["profile"] == "LC", "Ожидался исходник AAC LC")
    require(
        original["extradata_hash"] == final["extradata_hash"],
        "Различается конфигурация AAC",
    )
    offset = first * HZ // FPS
    samples = count * HZ // FPS
    require(
        original["duration_ts"] == samples,
        "Длина звука отличается от длины исходного видео",
    )

    def packets(path):
        return probe(
            path,
            "-select_streams",
            "a:0",
            "-show_entries",
            "packet=pts,dts,data_hash",
            "-show_data_hash",
            "md5",
        )["packets"]

    src, dst = packets(source), packets(movie)
    require(
        len(src) == len(dst) and src,
        f"Пакеты AAC, исходник {len(src)}, результат {len(dst)}",
    )
    # Исходник содержит один пакет прогрева декодера с отрицательным PTS.
    # Учитываем его при склейке. Длина крайнего пакета в MP4 зависит от edit list.
    priming = -src[0]["pts"]
    require(
        final["start_pts"] == offset - priming,
        "Начало дорожки AAC не совпадает с планом",
    )
    require(final["duration_ts"] == samples + priming, "Изменилась длина дорожки AAC")
    for i, (x, y) in enumerate(zip(src, dst)):
        require(x["data_hash"] == y["data_hash"], f"Изменены данные пакета AAC {i}")
        require(
            y["pts"] == x["pts"] + offset and y["dts"] == x["dts"] + offset,
            f"Пакет AAC {i} смещён на {y['pts'] - x['pts'] - offset} отсчётов",
        )
    return {
        "codec": "AAC LC",
        "sample_rate": HZ,
        "channels": 2,
        "packets_md5_matched": len(src),
        "priming_samples": priming,
        "first_packet_pts": dst[0]["pts"],
        "content_start_sample": offset,
        "content_end_sample_exclusive": offset + samples,
    }


def decode(path, total, first, count):
    """Весь фильм декодируем покадрово, аудио проверяем отдельно."""
    # Первые 212 с идут без звука. Раздельная проверка исключает буферизацию
    # несжатого видеоряда до первого пакета AAC на компьютере выступающего.
    subprocess.run(
        [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-i",
            path,
            "-map",
            "0:a:0",
            "-f",
            "null",
            "-",
        ],
        check=True,
    )
    # При смене цветовых меток внутри MP4 сохраняем абсолютную нумерацию кадров.
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-v",
        "error",
        "-xerror",
        "-nostats",
        "-progress",
        "pipe:2",
        "-threads",
        "3",
        "-filter_threads",
        "1",
        "-reinit_filter",
        "0",
        "-i",
        path,
        "-map",
        "0:v:0",
        "-fps_mode",
        "passthrough",
        "-threads",
        "1",
        "-f",
        "framemd5",
        "pipe:1",
    ]
    p = subprocess.run(cmd, capture_output=True, text=True, check=False)
    require(p.returncode == 0, f"{path.name}, ошибка ffmpeg\n{p.stderr[-1800:]}")
    progress = dict(line.split("=", 1) for line in p.stderr.splitlines() if "=" in line)
    require(
        progress.get("progress") == "end" and int(progress["frame"]) == total,
        f"{path.name}, декодировано {progress.get('frame')} кадров из {total}",
    )
    require(
        int(progress["drop_frames"]) == int(progress["dup_frames"]) == 0,
        f"{path.name}, ffmpeg пропустил или повторил кадры",
    )
    hashes = []
    for line in p.stdout.splitlines():
        if not line or line[0] == "#":
            continue
        row = [c.strip() for c in line.split(",")]
        require(int(row[2]) == len(hashes), f"{path.name}, неверный PTS кадра {row[2]}")
        require(
            int(row[4]) == 1920 * 1080 * 3 // 2 and len(row[5]) == 32,
            f"{path.name}, неизвестный формат кадра {row[2]}",
        )
        hashes.append(row[5])
    require(
        len(hashes) == total, f"{path.name}, получено {len(hashes)} хешей из {total}"
    )
    return hashes[first : first + count]


def verify(args):
    print("Проверяю исходник, видеопотоки и пакеты AAC…", flush=True)
    require(
        sha256(args.source) == SOURCE_HASH,
        "Исходник отличается от предоставленного ролика",
    )
    lengths = timing(args.shots)
    first, count, total = sum(lengths[:ARB]), lengths[ARB], sum(lengths)
    src = inspect(args.source, [count])
    dst = inspect(args.movie, lengths)
    sound = check_audio(args.source, args.movie, first, count, src, dst)
    print(
        f"Декодирую весь фильм ({total} кадров) и оригинал Arbuz ({count} кадров)…",
        flush=True,
    )
    with ThreadPoolExecutor(max_workers=2) as pool:
        reference = pool.submit(decode, args.source, count, 0, count)
        final = decode(args.movie, total, first, count)
        original = reference.result()
    diff = [i for i, (x, y) in enumerate(zip(original, final)) if x != y]
    if diff:
        raise ValueError(
            f"Различаются {len(diff)} кадров Arbuz. Первое отличие в кадре "
            f"{diff[0]} исходника, кадр {first + diff[0]} фильма (счёт от нуля)"
        )
    return {
        "ok": True,
        "file": args.movie.name,
        "sha256": sha256(args.movie),
        "bytes": args.movie.stat().st_size,
        "video": {
            "codec": "H.264",
            "width": 1920,
            "height": 1080,
            "fps": FPS,
            "timescale": TIMESCALE,
            "decoded_frames": total,
            "seconds": total / FPS,
            "keyframe_entries": len(lengths),
        },
        "arbuz": {
            "source_sha256": SOURCE_HASH,
            "first_frame": first,
            "end_frame_exclusive": first + count,
            "start_seconds": first / FPS,
            "end_seconds": (first + count) / FPS,
            "decoded_frames_md5_matched": count,
            "differing_frames": 0,
            "first_md5": original[0],
            "last_md5": original[-1],
            "audio": sound,
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--movie", type=Path, default=BUILD / "Freedom-Premiere.mp4")
    parser.add_argument("--source", type=Path, default=ROOT / "arbuz.mp4")
    parser.add_argument("--shots", type=Path, default=ROOT / "shots.json")
    parser.add_argument("--report", type=Path, default=BUILD / "verify.json")
    args = parser.parse_args()
    require(
        args.report.resolve()
        not in {x.resolve() for x in (args.movie, args.source, args.shots)},
        "Укажите для отчёта отдельный путь",
    )
    try:
        result = verify(args)
    except (ValueError, OSError, KeyError, subprocess.SubprocessError) as exc:
        result = {"ok": False, "file": args.movie.name, "error": str(exc)}
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    if not result["ok"]:
        print(result["error"], file=sys.stderr)
        return 1
    print(f"Проверка пройдена. Отчёт {args.report}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
