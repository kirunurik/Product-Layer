import base64

from PIL import Image
from playwright.sync_api import sync_playwright

from export import BUILD, SOURCE, serve


def screenshot(k):
    pg.screenshot(path=str(BUILD / (k + ".jpg")), quality=93)
    im = Image.open(BUILD / (k + ".jpg"))
    im.thumbnail((890, 620))
    im.save(BUILD / (k + "-sm.jpg"), quality=92)


with serve() as url, sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/chromium")
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.set_default_timeout(12000)
    errors = []
    network = []
    pg.on("pageerror", lambda x: (errors.append(str(x)), print("PAGE ERROR", x, flush=True)))
    pg.on(
        "console",
        lambda msg: print(msg.type, msg.text[:200], flush=True) if msg.type == "error" else None,
    )
    pg.on(
        "request",
        lambda r: network.append(r.url[:93]) if r.url.startswith("http") and r.url != url else None,
    )
    pg.goto(url, timeout=60000)
    pg.wait_for_function("window.ready", timeout=40000)
    pg.context.set_offline(True)
    print(
        "ready",
        pg.evaluate("[reel.length,mGrocery.duration,mBank.duration,JSON.stringify(entries.length)]"),
        flush=True,
    )
    for w, h in [
        (390, 812),
        (1280, 720),
        (1366, 768),
        (1920, 1080),
        (1024, 768),
        (844, 390),
        (1440, 900),
    ]:
        pg.set_viewport_size({"width": w, "height": h})
        assert pg.evaluate("row.scrollWidth<=row.clientWidth+2"), w
    screenshot("start")
    pg.keyboard.press("c")
    screenshot("agenda")
    pg.keyboard.press("Escape")
    pg.locator("#play").click()
    pg.wait_for_function('playState==="play" && localT>.2')
    pg.keyboard.press("Space")
    pg.wait_for_function('playState==="pause"')
    print("Fullscreen", pg.evaluate("!!document.fullscreenElement"), flush=True)
    pg.keyboard.press("d")
    pg.wait_for_timeout(1100)
    fr = pg.frames[-1]
    print("PROTOTYPE", fr.locator("body").inner_text()[:320], flush=True)
    screenshot("live")
    fr.locator("#persona").select_option("grocery", force=True)
    fr.get_by_text("Новая задача", exact=True).first.click()
    fr.locator("input").first.fill("Быстрый повтор заказа")
    screenshot("task")
    fr.locator("#persona").select_option("marketplace", force=True)
    pg.wait_for_timeout(370)
    screenshot("market")
    print("ROLE", fr.locator("body").inner_text()[200:610], flush=True)
    pg.locator("#back").click()
    pg.keyboard.press("ArrowRight")
    pg.wait_for_function('current===1 && playState==="play"')
    pg.keyboard.press("c")
    pg.locator("#caseGo").click()
    pg.wait_for_function("current===12 && localT>.65")
    pg.keyboard.press("m")
    assert pg.evaluate("!mGrocery.muted")
    pg.keyboard.press("m")
    pg.keyboard.press("r")
    pg.wait_for_function("localT<.6")
    pg.evaluate("goTo(12,3.3)")
    pg.wait_for_timeout(700)
    screenshot("grocery")
    pg.evaluate("goTo(19,13.3)")
    pg.wait_for_timeout(500)
    screenshot("studio")
    pg.evaluate("goTo(6,11.2)")
    pg.wait_for_timeout(580)
    screenshot("demo")
    pg.evaluate("goTo(18,12.2)")
    pg.wait_for_timeout(590)
    screenshot("design")
    pg.evaluate("goTo(10,3.9)")
    pg.wait_for_timeout(240)
    screenshot("filter")
    for j in range(24):
        pg.evaluate(f"goTo({j},reel[{j}].len-.22)")
        pg.wait_for_function("playState==='hold'||playState==='end'", timeout=9000)
        assert pg.evaluate("current") == j
        print(j + 1, end=" ", flush=True)
        if j in [12, 13, 14, 15, 16, 17]:
            screenshot("cut" + str(j))
    print("stops ok", flush=True)
    pg.keyboard.press("Space")
    pg.wait_for_function('current===0 && playState==="play"')
    pg.evaluate("auto=true;goTo(12,14.75)")
    pg.wait_for_function("current===13&&localT>.2")
    pg.evaluate("goTo(19,19.77)")
    pg.wait_for_function("current===20&&localT>.1")
    assert len(fr.locator("body").inner_text()) > 150
    print("Autoplay, keyboard, standalone demo ok", errors, network, flush=True)
    assert not errors and not network
    b.close()
import re

ref = next(SOURCE.glob("*.mp4")).read_bytes()
original = base64.b64decode(
    re.search('id="srcGrocery">data:video/mp4;base64,([^<]+)', (BUILD / "story.html").read_text())[1]
)
assert original == ref
print("Arbuz embedded byte-for-byte", len(ref))
