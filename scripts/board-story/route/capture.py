"""Полноэкранные этапы двух маршрутов из прототипа кабинета, декабрь 2026."""

import io
import json
import os
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
src = (here.parents[2] / "docs/sources/superapp/2026-12-23/product-layer-cabinet.html").read_bytes()
routes = {"self": [], "guided": []}
canvas = Image.new("RGB", (1288, 5 * 366), "#273136")
css = """
.demo,.themesw,.toast,.toasts,.wrap:has(.track)>.card,.wrap:has(.track) .seg,
.cols:has(.self-chk) .r,.cols:has(.self-chk) .card .sub,.cols:has(.self-chk)>.stack>div:not(:first-child),
.flow-step:first-child,.flow-step:last-child,.flow-step .drop,.flow-step .fg>.lbl:has(.req),
.flow-step .hint,.flow-step .num,.flow-step .call .ic,.wrap:has(.flow) .cols>.stack>div:nth-child(2),
.stepnav,.wrap:has(.newtask)>.card:last-child{display:none!important}
.side{top:16px!important;height:calc(100vh - 32px)!important}
*{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html{scrollbar-width:none}
.cols:has(.self-chk){grid-template-columns:1fr!important}
.self-chk{display:grid!important;grid-template-columns:repeat(2,1fr);gap:6px!important}
.self-it{min-height:0!important;padding:6px 12px!important;font-size:14px!important}
.rc-t{font-size:14px!important;line-height:1.2!important}
.wrap:has(.self-chk){padding-top:14px!important}
.cols:has(.self-chk) .card{padding:16px!important;gap:12px!important}
.cols:has(.self-chk) .acts{flex-wrap:nowrap!important}
.stagehead h1{font-size:30px!important}
.flow-step .stack{gap:12px!important}.flow-step .call{padding:12px!important}
.flow-step .fg{gap:1px!important}.wrap:has(.flow) .cols>.stack>div{padding:18px!important}
.flow-step textarea{min-height:52px!important;height:61px!important}

.wrap:has(.newtask)>.card:not(:nth-child(3)),
.cols:has(.self-chk)>.stack>.card:not(:first-child),
.wrap:has(.flow)>.cols>.stack>.card:nth-child(2),
.wrap:has(.track) .lane:nth-of-type(n+2),
.wrap:has(.track) .call {display:none!important}
.wrap:has(.newtask)>.card:nth-child(3){display:flex!important;flex-direction:column;gap:20px}
#root .wrap:has(.flow)>.cols>.stack>.card:nth-child(2),
#root .cols:has(.self-chk)>.stack>.card:not(:first-child){display:none!important}
#root .stage-3 .lane:nth-of-type(2){display:flex!important}
#root .stage-3>.cols>.card>.stack>.sub,
#root .stage-3 .card-h,
#root .stage-3 .r{display:none!important}
#root .stage-3>.cols{grid-template-columns:1fr}
#root .stage-3>.cols>.card>.stack>.stack{display:grid;grid-template-columns:1fr 1fr}
#root .stage-3 .line{padding:12px!important;grid-template-columns:27px 1fr}
#root .stage-3 .line>.cv{display:none}
#root .stage-3 .line>.badge{grid-column:2;justify-self:start}
#root .stage-1>.cols{grid-template-columns:1fr}
#root .stage-1 .r, #root .stage-1 .line>.cv, #root .stage-1 .card-h{display:none!important}
#root .stage-1 .lane:first-child{display:grid!important;grid-template-columns:1fr 1fr}
#root .stage-1 .lane-h{grid-column:1/-1}
#root .stage-1 .lane:first-child .line{padding:10px 12px!important;grid-template-columns:27px 1fr}
#root .stage-1 .line>.badge{grid-column:2;justify-self:start}

"""


def capture(track, title, note, target=None):
    p.mouse.move(0, 0)
    p.evaluate("document.activeElement.blur();window.scrollTo(0,0)")
    p.wait_for_timeout(220)
    loc = None
    if target:
        b = target.bounding_box()
        loc = [round((b["x"] + 0.5 * b["width"]) / 1280, 5), round((b["y"] + 0.5 * b["height"]) / 720, 5)]
        assert max(loc) < 1 and min(loc) > 0, loc
    n = len(routes[track])
    file = f"{track}-{n + 1}.webp"
    frame = Image.open(io.BytesIO(p.screenshot()))
    assert frame.size == (1920, 1080)
    frame.save(here / file, quality=95, method=4)
    routes[track].append(dict(file=file, title=title, click=loc, note=note))
    img = frame.resize((640, 360), Image.Resampling.LANCZOS)
    if loc:
        x, y = loc[0] * 640, loc[1] * 360
        ImageDraw.Draw(img).ellipse((x - 4, y - 4, x + 4, y + 4), fill="#ff4040")
    canvas.paste(img, (644 * int(track == "guided"), n * 366))
    print(file, loc, flush=True)


def tt(v):
    return p.get_by_text(v, exact=True).first


def ready():
    p.add_style_tag(content=css)
    p.wait_for_timeout(200)


def persona(role):
    p.locator("#persona").select_option(role, force=True)
    p.wait_for_timeout(160)


def advance():
    assert "Перемотать" in p.locator(".demo>button").first.inner_text()
    p.locator(".demo>button").first.evaluate("el=>el.click()")
    p.wait_for_timeout(240)


with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    p = br.new_page(
        viewport={"width": 1280, "height": 720},
        device_scale_factor=1.5,
        timezone_id="Asia/Almaty",
        locale="ru-RU",
    )
    p.route(
        "**/*",
        lambda r: (
            r.fulfill(content_type="text/html", body=src)
            if r.request.url == "http://localhost/"
            else r.abort()
        ),
    )
    p.add_init_script("localStorage.setItem('pl-theme-v2','dark'); Date.now=()=>Date.UTC(2026,9,16,6,20)")
    p.goto("http://localhost/")
    p.set_default_timeout(20000)
    if p.locator("html").get_attribute("data-theme") != "dark":
        p.locator('[aria-label="Сменить тему"]').click()
    ready()
    persona("grocery")
    tt("Новая задача").click()
    p.locator("input").nth(0).fill("Повтор заказа в один клик")
    p.locator("textarea").first.fill(
        "В истории покупок появится кнопка «Повторить». Доступные товары сразу попадут в корзину."
    )
    p.locator("input").nth(1).fill("https://figma.com/design/repeat-order")
    p.locator("input").nth(2).fill("Февраль 2027")
    capture(
        "self",
        "Новая функция",
        "Сервис «Продукты» уже работает в SuperApp. Команда добавляет повтор заказа из истории. Описывает изменение, прикладывает макет и указывает срок.",
        tt("Отправить"),
    )
    tt("Отправить").click()
    capture(
        "self",
        "Самопроверка",
        "Задача уходит в Product Layer для информации. Чек-лист из 11 пунктов открывается сразу. Команда проверяет всё от дизайна до тестирования.",
        p.locator(".self-it").first,
    )
    p.locator(".self-it").first.click()
    capture(
        "self",
        "Проверка макета",
        "У каждого требования есть критерии. Команда сверяет макет с библиотекой и подтверждает соответствие. Если что-то непонятно, здесь же можно пригласить эксперта.",
        tt("Да, соответствует"),
    )
    for i in range(11):
        tt("Да, соответствует").click()
    capture(
        "self",
        "Все проверки пройдены",
        "После проверки остальных пунктов партнёр сам отмечает выпуск. Требования банка, включая техаудит и безопасность, остаются в списке.",
        tt("Функционал выпущен"),
    )
    tt("Функционал выпущен").click()
    capture(
        "self",
        "Функция выпущена",
        "В кабинете виден результат. Команда Product Layer подключалась бы по запросу партнёра.",
    )
    persona("marketplace")
    p.locator(".wrap").evaluate("el=>el.classList.add('stage-1')")
    capture(
        "guided",
        "Первое подключение",
        "Маркетплейс впервые выходит в SuperApp. После отправки заявки сразу видны этапы, ответственные и конкретное замечание юриста банка.",
        tt("Юридические документы"),
    )
    tt("Юридические документы").click()
    p.locator("input[type=file]").set_input_files(
        dict(name="Приложение 2.pdf", mimeType="application/pdf", buffer=b"demo")
    )
    p.locator("textarea").first.fill("Перечень полей добавили. Просим проверить новую версию.")
    capture(
        "guided",
        "Ответ эксперту банка",
        "Юрист указал, что в соглашении не хватает перечня полей. Партнёр добавляет приложение к договору и отправляет новую версию на проверку в той же заявке.",
        tt("Отправить дополненную версию"),
    )
    tt("Отправить дополненную версию").click()
    p.wait_for_timeout(160)
    advance()
    p.locator(".wrap").evaluate("el=>el.classList.remove('stage-1','stage-3')")
    capture(
        "guided",
        "Подготовка интеграции",
        "Когда специалисты завершают проверку документов и технический аудит, партнёр переходит к разработке через Boxo и обучает контакт-центр банка.",
        tt("Разработка"),
    )
    advance()
    p.reload()
    ready()
    p.locator(".wrap").evaluate("el=>el.classList.add('stage-3')")
    capture(
        "guided",
        "Тест и запуск",
        "После интеграции команда проходит тестирование, закрытый запуск и демонстрацию руководству. После проверки сервис можно открыть всем клиентам.",
        tt("Раскатка на всех"),
    )
    advance()
    p.locator(".wrap").evaluate("el=>el.classList.remove('stage-1','stage-3')")
    capture(
        "guided",
        "Сервис запущен",
        "Маркетплейс работает в SuperApp. Теперь та же команда сможет добавлять новые функции как действующий партнёр и отслеживать показатели продукта.",
    )
    br.close()
(here / "routes.json").write_text(json.dumps(routes, ensure_ascii=False, indent=2) + "\n")
(here.parent / "build").mkdir(exist_ok=True)
canvas.resize((1100, 1562)).save(here.parent / "build/routes.jpg", quality=94)
