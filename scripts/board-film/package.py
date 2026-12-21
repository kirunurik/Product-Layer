from pathlib import Path
import subprocess, json

chapters = [
    (0, "Freedom SuperApp. Итоги 2026 года"),
    (12.5, "Банковские продукты и платежи"),
    (22.5, "Активность клиентов и сервисы партнёров"),
    (40, "Нагрузка на команды CVM и FADS"),
    (52.5, "Что занимает три-четыре месяца"),
    (60, "Product Layer"),
    (64.6, "Демонстрация кабинета партнёра"),
    (85.91, "Аналитика после запуска"),
    (100.3, "Сбор аудитории в Freedom Profile"),
    (112.5, "Сроки и результаты кампаний"),
    (126, "ИИ-агенты Accelera"),
    (135, "Запуск Product Layer и ориентиры на 2027 год"),
]
clips = [0, 32, 64, 99, 125]
Path("concat.txt").write_text("".join(f"file 'chunk{x:03d}.mp4'\n" for x in clips))
meta = ";FFMETADATA1\ntitle=Freedom SuperApp • Итоги 2026 года и планы на 2027 год\nartist=Freedom Bank\ncomment=Материалы к выступлению на Совете директоров\n"
for (t, cap), (t2, _) in zip(chapters, chapters[1:] + [(150, "")]):
    meta += f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(1000 * t)}\nEND={round(1000 * t2)}\ntitle={cap}\n"
Path("marks.txt").write_text(meta)
dst = Path("superapp-board-2026.mp4")
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-nostdin",
        "-y",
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
        "marks.txt",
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
        "224k",
        "-metadata:s:a:0",
        "title=Музыка",
        "-movflags",
        "+faststart",
        "-t",
        "150",
        str(dst),
    ],
    check=True,
)
check = json.loads(
    subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_format",
            "-show_streams",
            "-show_chapters",
            "-of",
            "json",
            str(dst),
        ]
    )
)
v, a = check["streams"][:2]
print(
    v["width"],
    v["height"],
    v["r_frame_rate"],
    v["nb_frames"],
    v["duration"],
    a["duration"],
    a["sample_rate"],
    len(check["chapters"]),
    dst.stat().st_size,
)
assert (v["nb_frames"], v["width"], v["height"], len(check["chapters"])) == (
    "4500",
    1920,
    1080,
    len(chapters),
)
assert abs(float(a["duration"]) - 150) < 0.03
subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-xerror",
        "-threads",
        "3",
        "-i",
        str(dst),
        "-map",
        "0:v",
        "-map",
        "0:a",
        "-f",
        "null",
        "-",
    ],
    check=True,
)
print("Decode OK")
