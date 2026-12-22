"""Create slide markers, stills, and frame-accurate H.264 PowerPoint clips from v3."""

import json
import subprocess
import sys
from pathlib import Path

import av

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
SOURCE = ROOT.parents[1] / "docs/video/superapp-sd-2026-v3.mp4"
FPS = 24
# End of slide (seconds), representative poster, label.
MARKS = [
    (30, 18.83, "Аудитория SuperApp"),
    (59, 37.51, "Карты и банковские сервисы"),
    (73.75, 71.2, "Переводы и межбанковский QR"),
    (87.75, 80.08, "Путешествия и сервисы"),
    (116, 109.5, "Моё здоровье и Моё авто"),
    (142.5, 127.74, "От 3–4 месяцев до одного"),
    (156, 155.4, "Подключение через Boxo"),
    (171.75, 170.88, "Дизайн для 40+ партнёров"),
    (190, 182.1, "От макета к коду"),
    (210.25, 201.5, "Доступы и разметка событий"),
    (240, 237.1, "Отчёты и ИИ-аналитик"),
    (259.25, 248.6, "Результаты CVM"),
    (282.5, 282, "Аудитории в Freedom Profile"),
    (294.125, 293.5, "Запуск кампаний в пять раз быстрее"),
    (306.5, 306.25, "Arbuz · «Цена решает»"),
    (318.75, 318.15, "Моё здоровье · «Керуен-Medicus»"),
    (332, 331.3, "eSIM · «Вылет завтра»"),
    (360, 339.8, "Персонализация в 2027 году"),
    (380, 367.9, "Продуктовое сообщество"),
    (404, 395.6, "Заявка маркетплейса"),
    (424, 412.4, "Маршрут и документы"),
    (446, 433.6, "Проверка макетов"),
    (466, 454.2, "Доступы команды"),
    (486, 484.68, "Интеграция через Boxo"),
    (506, 500.4, "Тестовая сборка"),
    (528, 515.2, "Совместная проверка"),
    (548, 543, "Запуск в SuperApp"),
    (572, 560.75, "Аналитика партнёра"),
    (586, 579.4, "Первая кампания"),
    (600, 597.25, "Цель интеграции"),
]


def prepare():
    chapters = json.loads((ROOT.parent / "board-v3/chapters.json").read_text())
    slides = []
    start = 0
    for i, (end, thumb, title) in enumerate(MARKS):
        group = next(j for j, q in enumerate(chapters) if q["start"] <= start < q["end"])
        row = chapters[group]
        cues = [[t, s] for t, s in row["cues"] if start <= t < end]
        hold = 585.08 if end == 586 else end - 0.145
        assert start <= thumb <= hold and cues and end <= row["end"] and end * FPS == int(end * FPS)
        slides.append(
            dict(
                start=start,
                end=end,
                group=group + 1,
                nav=row["nav"],
                title=title,
                thumb=thumb,
                hold=hold,
                cues=cues,
            )
        )
        start = end
    assert start == 600 and len(slides) == 30
    (ROOT / "slides.json").write_text(json.dumps(slides, ensure_ascii=False, indent=2) + "\n")
    return slides


def stills(slides):
    folder = BUILD / "stills"
    folder.mkdir(exist_ok=True, parents=True)
    with av.open(str(SOURCE)) as source:
        stream = source.streams.video[0]
        for i, row in enumerate(slides, 1):
            t = row["thumb"]
            source.seek(int(t / stream.time_base), stream=stream)
            frame = next(f for f in source.decode(video=0) if f.time >= t - 0.019)
            frame.to_image().save(folder / f"{i:02}.jpg", quality=93, subsampling=0)


def clips(slides):
    folder = BUILD / "clips"
    folder.mkdir(exist_ok=True, parents=True)
    for i, row in enumerate(slides, 1):
        if i >= 20 and "--skip-demo" in sys.argv:
            break
        # The final campaign ends in a dissolve. Retain its fully visible last frame instead.
        n = round((row["end"] - row["start"]) * FPS)
        target = folder / f"{i:02}.mp4"
        cmd = [
            "ffmpeg",
            "-nostdin",
            "-y",
            "-v",
            "error",
            "-ss",
            str(row["start"]),
            "-threads",
            "2",
            "-i",
            str(SOURCE),
            "-map",
            "0:v:0",
            "-map_metadata",
            "-1",
            "-map_chapters",
            "-1",
            "-an",
            "-frames:v",
            str(n),
        ]
        if row["end"] == 586:
            cmd += ["-vf", "trim=end_frame=313,tpad=stop_mode=clone:stop=23"]
        cmd += [
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-threads",
            "4",
            "-preset",
            "veryfast",
            "-crf",
            "26" if i < 20 else "23",
            "-g",
            "48",
            "-movflags",
            "+faststart",
            str(target),
        ]
        if not target.is_file() or "--force" in sys.argv:
            tmp = target.with_suffix(".tmp.mp4")
            subprocess.run([*cmd[:-1], str(tmp)], check=True)
            tmp.replace(target)
        with av.open(str(target)) as src:
            st = src.streams.video[0]
            assert st.frames == n and st.cctx.width == 1920 and st.cctx.height == 1080, (
                i,
                n,
                st.frames,
            )
        print(i, row["title"], n, target.stat().st_size, flush=True)


if __name__ == "__main__":
    slides = prepare()
    if "--clips-only" not in sys.argv:
        stills(slides)
    if "--stills-only" not in sys.argv:
        clips(slides)
