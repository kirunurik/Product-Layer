"""Build the board speaker's cue sheets. Offline. Usage: python speaker.py"""

import json
import os
import re
import shutil
from html import escape
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PDF = ROOT / "build" / "Speaker.pdf"

# One spoken bridge for each film segment. Figures and caveats in evidence.md.
CUES = [
    "За год число регистраций выросло на <b>68%</b>, до 7,27 млн. За месяц в приложение заходят 4,05 млн человек. Что они делают после входа?",
    "В iDoctor услуги купили <b>12 673 человека</b> из 80 749 посетителей. Как часто клиенты возвращаются? В Arbuz в следующем месяце снова делали заказ 85,7% покупателей с Friends и 52,5% без подписки.",
    "За два месяца после запуска мы выпустили <b>80 тысяч социальных карт</b>. За год в Lifestyle добавили 14 сервисов, в том числе бронирование отелей. Какой путь проходит каждый из этих сервисов?",
    "Клиент видит одну кнопку. За ней <b>восемь этапов</b>, от технической интеграции до тестирования. Когда одни и те же специалисты подключаются к каждому запуску, партнёры ждут своей очереди.",
    "В Product Layer мы объединяем <b>четыре направления</b>. Помогаем запустить сервис, изучить аудиторию и настроить кампании, собрать интерфейс и перенять опыт других команд.",
    "Сегодня на получение доступа к пяти системам уходит месяц и больше. Цель — <b>одна заявка</b> и 3–5 дней ожидания. Покажу в прототипе две модели работы с партнёрами.",
    "Новому партнёру помогает эксперт. Юрист просит перечень полей прямо в заявке. Пока партнёр уточняет документы, другие специалисты <b>параллельно проверяют</b> дизайн и техническую часть.",
    "Действующий партнёр добавляет повтор заказа в один клик. Команда сама проходит <b>11 проверок</b> и фиксирует выпуск. За помощью можно обратиться на любом этапе.",
    "После запуска важно понять, кому предложить сервис. Команда сама выбирает аудиторию в Freedom Profile. Полный цикл массовой кампании уже сократился с 11–15 до <b>2–3 дней</b>.",
    "В трёх кампаниях Arbuz предложение было одинаковым. По нему перешли 0,7% обычной аудитории и <b>2,5%</b> тех, кого отобрали через Profile. Как работает такой отбор?",
    "Представим, что в зале <b>70 участников</b>. Разделим их по истории покупок в Arbuz. Покажем, как меняется предложение и где команда увидит первые отклики.",
    "Мы показали механику на условном примере. Теперь посмотрим, как команда Arbuz привлекала новых покупателей и возвращала их за повторным заказом.",
    "Как ускорить выпуск экранов? Сейчас шесть из восьми шагов требуют ручной работы. Набор элементов готов, переносим их в React. Цель — <b>четыре шага</b> от задачи до запуска.",
    "Соберём экран «Кино и ТВ» из <b>пяти компонентов</b>. Обратите внимание, как меняется обложка без переделки экрана. Теперь нажмём кнопку и проверим, запускается ли трейлер.",
    "Через Boxo партнёр подключает доступные функции один раз. Затем он может обновлять мини-приложение, не дожидаясь <b>новой версии SuperApp</b>.",
    "Aviata напоминает о прерванном поиске через 30 минут, а Ticketon о бронировании — через 10. На Product Fest команды могут разобрать такие примеры и выбрать, <b>что проверить у себя</b>.",
    "Первую версию Product Layer планируем на <b>январь 2027 года</b>. Дальше хотим автоматизировать проверки и подготовку кампаний. Решение о запуске кампании останется за сотрудником.",
    "Хотим, чтобы партнёр проходил весь путь до запуска <b>примерно за месяц</b>. Так Банк сможет подключать больше сервисов и сохранять качество без пропорционального роста штата.",
]

CHAPTERS = [
    "I. Результаты SuperApp",
    "II. Задача Product Layer",
    "III. Интеграция",
    "IV. CVM и аналитика",
    "V. UX/UI и дизайн-система",
    "VI. Интеграционная шина",
    "VII. Продуктовая экспертиза",
    "VIII. Эффект и развитие",
]
TITLES = [
    "Как рост меняет работу с партнёрами",
    "От заявки до повторной покупки",
    "Как ускорить следующие запуски",
]
NOTES = [
    (
        "Управление показом",
        (
            "<b>Клик или →</b> запускает показ на весь экран. Следующий клик сразу переключит эпизод. Если дождаться конца, последний кадр останется на экране до клика."
            '<div class="keys"><b>←</b> Назад　 <b>Пробел</b> Пауза　 <b>R</b> Повтор　 <b>M</b> Главы　 <b>F</b> Весь экран　 <b>S</b> Звук</div>'
        ),
    ),
    (
        "Перед эпизодами 11 и 12",
        "В демо аудитория и отклики условные. Реальной рассылки нет. Следующий эпизод — отдельный оригинальный ролик Arbuz <b>со звуком</b>. Проверьте громкость заранее. После подводки дайте ролику прозвучать целиком.",
    ),
    (
        "Если спросят о сроках",
        "<b>Вся интеграция</b> занимает 3–4 месяца. <b>Техническое подключение</b> в её составе занимает 2–3 месяца. Оба срока планируем сократить примерно до месяца. Часть работ идёт параллельно, складывать сроки нельзя.",
    ),
]
STYLE = """
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}
body{font-family:Onest,sans-serif;color:#112723;font-size:10.7pt;font-weight:440}
article{width:209.8mm;height:296.6mm;padding:12.3mm 15.3mm 11.8mm;break-after:page;display:flex;flex-direction:column}
article:last-child{break-after:auto}
header,footer,.track,h2,.cue{display:flex;align-items:baseline;justify-content:space-between}
header{color:#006447;font-weight:690;font-size:10.5pt;line-height:1.24}
header span{color:#455f58;font-weight:480;font-size:9.5pt}
h1{margin:4mm 0 2.4mm;font-size:23pt;letter-spacing:-.68pt;line-height:1.16;font-weight:740;white-space:nowrap}
.track{font-size:9.6pt;color:#405f55;font-weight:490}
.track b{font-weight:650}
main{display:flex;flex-direction:column;justify-content:space-evenly;flex-grow:1;gap:1.7mm;margin:4.5mm 0}
h2{border-top:1.2pt solid #0b7957;margin:0;padding-top:1.8mm;color:#006748;font-size:13.1pt;line-height:1.23;font-weight:730;letter-spacing:-.17pt}
h2 span{font-size:9.3pt;font-weight:570;letter-spacing:0}
.cue{gap:1.1mm;align-items:flex-start}
.rail{flex:none;width:18mm;line-height:1.24;color:#45605b;font-size:9pt;font-weight:570;display:flex;flex-direction:column;gap:.9mm}
.rail strong{font-size:13.4pt;color:#057352;line-height:1.1;font-weight:680}
.body{flex:1 1 auto;min-width:0}
.head{display:flex;justify-content:space-between;align-items:baseline;gap:3mm}
h3{margin:0;font-size:11.5pt;font-weight:705;line-height:1.18;letter-spacing:-.12pt;color:#112521}
.head span{flex-shrink:0;color:#506860;font-size:9.2pt;font-weight:535}
p{margin:1mm 0 0;line-height:1.31;color:#263d38;text-wrap:pretty}
b{color:#075a40;font-weight:675}
aside{background:#edf6f1;color:#24483d;padding:3.25mm 4.1mm 3.45mm;font-size:9.95pt;line-height:1.32;border-left:2.3pt solid #087c55}
aside h4{font-size:10.7pt;color:#075b42;margin:0 0 1mm;font-weight:720}
.keys{margin-top:1.5mm;font-size:9.45pt;white-space:nowrap}
footer{font-size:8.9pt;line-height:1.15;margin-top:4mm;color:#50665f}
footer strong{color:#135b45;font-weight:640}
.p1 p{font-size:11.2pt;line-height:1.38}
.p1 main{gap:2mm}
.p2 main{gap:1.2mm}
.p2 p{font-size:10.35pt}
"""


def clock(seconds):
    mm, ss = divmod(round(seconds), 60)
    return f"{mm:02}:{ss:02}"


def document(shots):
    assert len(CUES) == len(shots) == 18
    stamps = [0.0]
    for i, s in enumerate(shots):
        assert s["i"] == i
        stamps.append(stamps[-1] + s["len"])
    pages = []
    for page, (start, end) in enumerate([(0, 5), (5, 12), (12, 18)]):
        parts = []
        for i in range(start, end):
            s = shots[i]
            n = s["chapter"]
            if i == start or shots[i - 1]["chapter"] != n:
                until = sum(x["len"] for x in shots if x["chapter"] == n)
                parts.append(f"<h2>{CHAPTERS[n - 1]}<span>{clock(until)}</span></h2>")
            seconds = s["len"]
            label = (
                f"{seconds:g} с".replace(".", ",")
                if seconds < 60
                else f"{clock(seconds)}"
            )
            title = escape(s["title"])
            cue = re.sub(r"\b([А-Яа-яЁё]{1,2}) (?=\S)", r"\1&nbsp;", CUES[i])
            cue = re.sub(r"(?<=\d) (?=\d|млн|тысяч)", "&nbsp;", cue)
            parts.append(
                f'<div class="cue"><div class="rail"><strong>{i + 1:02}</strong>{clock(stamps[i])}</div>'
                f'<div class="body"><div class="head"><h3>{title}</h3><span>{label}</span></div>'
                f"<p>{cue}</p></div></div>"
            )
        left = f"Эпизоды {start + 1:02}–{end:02}　 ·　 {clock(stamps[start])}–{clock(stamps[end])}"
        pages.append(f"""<article class="p{page + 1}">
        <header>Freedom SuperApp　 /　 Product Layer<span>Совет директоров　 ·　 2026</span></header>
        <h1>{TITLES[page]}</h1>
        <div class="track"><b>{left}</b><span>Общее время без пауз　{clock(stamps[-1])}</span></div>
        <main>{"".join(parts)}</main>
        <aside><h4>{NOTES[page][0]}</h4>{NOTES[page][1]}</aside>
        <footer><strong>Памятка выступающему</strong><span>Слева — начало эпизода, справа — длительность</span><span>0{page + 1} / 03</span></footer>
        </article>""")
    return (
        '<!doctype html><html lang="ru"><head><meta charset="utf-8">'
        "<title>Freedom SuperApp · Памятка выступающему</title><style>"
        + (ROOT / "type.css").read_text(encoding="utf-8")
        + STYLE
        + "</style></head><body>"
        + "".join(pages).replace("　", "&nbsp;&nbsp;")
        + "</body></html>"
    )


def build():
    shots = json.loads((ROOT / "shots.json").read_text(encoding="utf-8"))
    PDF.parent.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROMIUM")
            or shutil.which("chromium")
            or shutil.which("google-chrome"),
            args=["--no-sandbox"],
        )
        page = browser.new_page()
        page.emulate_media(media="print")
        page.set_content(document(shots), wait_until="load")
        page.evaluate("document.fonts.ready")
        ok = page.evaluate("""() => {
          for(const article of document.querySelectorAll('article')){
            const bounds = article.getBoundingClientRect();
            const footer = article.querySelector('footer').getBoundingClientRect();
            const space = bounds.bottom-footer.bottom;
            if(space<34) return 'Footer clearance '+space+' in '+article.className;
            for(const el of article.querySelectorAll('h1,h2,h3,.head,.track,.keys,p,.cue')){
              if(el.scrollWidth>el.clientWidth+1) return 'Horizontal overflow: '+el.textContent;
            }
          }
          return 'ok';
        }""")
        assert ok == "ok", ok
        page.pdf(
            path=str(PDF),
            prefer_css_page_size=True,
            print_background=True,
            tagged=True,
            outline=True,
        )
        browser.close()
    # Check the saved document itself where PyMuPDF is installed.
    try:
        import fitz
    except ImportError:
        return
    with fitz.open(PDF) as doc:
        assert len(doc) == 3
        text = " ".join(" ".join(p.get_text() for p in doc).split())
        for shot in shots:
            assert shot["title"] in text, shot["title"]
        for page in doc:
            assert all(
                20 < word[0] < word[2] < page.rect.width - 20
                and 20 < word[1] < word[3] < page.rect.height - 20
                for word in page.get_text("words")
            )
    print(PDF)


if __name__ == "__main__":
    build()
