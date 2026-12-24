"""Собирает страницу с копированием в Notion. Нужен Pandoc 2.17 или новее."""

import argparse
import base64
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAGE = """<!doctype html>
<html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>IV. CVM и аналитика · Product Layer</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:light dark;--bg:#fff;--ink:#282925;--faint:#656862;--soft:#f4f5f3;--stroke:#e1e4df;--green:#096c4c;--wash:#edf9f3;--shadow:#141e1809}
@media(prefers-color-scheme:dark){:root{--bg:#191919;--ink:#eeefec;--faint:#b7bab6;--soft:#232423;--stroke:#383a38;--green:#70dda8;--wash:#182c24;--shadow:#080b0960}}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.58 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
header{position:sticky;z-index:4;top:0;background:var(--bg);border-bottom:1px solid var(--stroke);box-shadow:0 3px 10px var(--shadow)}
nav,main,footer{max-width:1032px;margin:auto;padding:0 28px}
nav,summary,.tabs,.actions,footer{display:flex;gap:9px;align-items:center}
nav,footer{justify-content:space-between;padding-top:13px;padding-bottom:13px}
footer{padding-bottom:72px;color:var(--faint);font-size:14px}
.label{font-size:14px;font-weight:650}
.label span{color:var(--faint);font-weight:450}
button,.dl{font:600 14px/1.3 inherit;font-family:inherit;font-size:14px;line-height:1.3;font-weight:570;border-radius:7px;color:var(--ink);background:transparent;cursor:pointer;padding:9px 13px;border:1px solid var(--stroke);text-decoration:none}
button:hover,.dl:hover{background:var(--soft)}
.tabs{padding:3px;background:var(--soft);border-radius:9px;gap:0}
.tabs button{color:var(--faint);border:0;padding:7px 14px}
.tabs button[aria-pressed=true]{color:var(--ink);background:var(--bg);box-shadow:0 1px 5px var(--shadow)}
.main,button.main:hover{background:var(--green);color:var(--bg);border-color:var(--green)}
h1,h2,h3{line-height:1.21;letter-spacing:-.023em;text-wrap:balance}
h1{font-size:clamp(30px,5vw,44px);margin:48px 0 14px;letter-spacing:-.035em}
h2{font-size:clamp(22px,3vw,28px);margin:0 0 20px;padding-right:120px}
h3{font-size:20px;margin:28px 0 13px}
section{position:relative;margin-top:32px;border-bottom:1px solid var(--stroke);padding:0 0 24px;scroll-margin-top:90px}
section>button{position:absolute;top:0;right:0;color:var(--faint);font-size:13px;padding:6px 10px}
blockquote{background:var(--wash);padding:16px 22px;border-left:3px solid var(--green);margin:22px 0;border-radius:0 7px 7px 0}
blockquote p{font-size:18px;margin:2px 0;line-height:1.49}
strong,b{font-weight:660}
p{margin:13px 0}
li{margin:10px 0;padding-left:5px}
li::marker{color:var(--green);font-weight:650}
ol,ul{padding-left:25px}
.tbl{overflow-x:auto;margin:18px 0}
table{border-collapse:collapse;width:100%;font-size:16px;line-height:1.48}
td,th{border:1px solid var(--stroke);padding:11px 14px;vertical-align:top;text-align:left}
th{font-weight:600;background:var(--soft)}
td p,th p{margin:0}
#s16 th:first-child{width:40%}
#s18 th:first-child{width:26%}
#s21 td:not(:first-child){white-space:nowrap}
#s19 ol{padding-left:32px}
.jump{display:flex;flex-wrap:wrap;gap:7px 20px;margin:0 0 35px}
a{color:var(--green);text-decoration:none}
.jump a{font-size:14px}
.jump a:hover{text-decoration:underline}
details{border:1px solid var(--stroke);border-radius:9px;margin:20px 0 10px;overflow:hidden}
summary{cursor:pointer;background:var(--soft);list-style:none;padding:14px 18px;font-size:15px;font-weight:570}
summary::before{content:"▶";font-size:12px;color:var(--green)}
details[open] summary::before{content:"▼"}
video{display:block;max-height:68vh;width:100%;background:#000}
.media-tools{padding:10px 15px;font-size:14px;display:flex;justify-content:space-between;gap:14px}
output{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:6;padding:10px 20px;background:var(--ink);color:var(--bg);border-radius:12px;font-size:14px;text-align:center}
output:empty{display:none}
@media(max-width:855px){.label{display:none}body{font-size:16px}nav,main,footer{padding-left:18px;padding-right:18px}}
@media(max-width:570px){button,.dl,.tabs button{font-size:12px;padding:8px}.dl{display:none}h1{margin-top:28px}table{font-size:14px;min-width:500px}td,th{padding:9px}h2{padding:0}section{padding-bottom:18px}section>button{display:block;position:static;margin-bottom:12px}blockquote{padding:12px 15px}blockquote p{font-size:16px}.jump{gap:5px 13px}footer{flex-direction:column;align-items:start}}
@media print{header,footer,.jump,section>button,details,output{display:none}body{font:11pt/1.38 Arial;color:#141414;background:white}table{font-size:10pt}.tbl{overflow:visible}tr,blockquote,li{break-inside:avoid}h2,h3{break-after:avoid}h2{padding:0}}
</style>
<header><nav>
<div class="label">Freedom SuperApp <span> / Совет директоров</span></div>
<div class="tabs"><button data-mode="0">Кратко</button><button data-mode="1">Подробно</button></div>
<div class="actions"><a id="md" class="dl">Скачать .md</a><button class="main" id="copy">Скопировать всё</button></div>
</nav></header>
<main>
<h1>IV. CVM и аналитика</h1>
<div class="jump">__NAV__</div>
__SECTIONS__
</main>
<footer><span>Product Layer · Декабрь 2026</span><span>Текст и таблицы можно вставить в Notion. Видео загружаются отдельно.</span></footer>
<output role="status"></output>
<script>
const data=__CONTENT__,sections=[...document.querySelectorAll('section')];
let mode=1,timer,download;
function show(k){
 const top=sections.find(s=>s.getBoundingClientRect().bottom>92);
 const anchor=window.scrollY>180&&top;
 mode=k;
 document.querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===k));
 sections.forEach((s,j)=>s.querySelector('article').innerHTML=data[k].html[j]);
 if(download)URL.revokeObjectURL(download);
 download=URL.createObjectURL(new Blob([data[k].md],{type:'text/markdown;charset=utf-8'}));
 const md=document.querySelector('#md');md.href=download;md.download=data[k].name;
 if(anchor)anchor.scrollIntoView()
}
function notify(s){const o=document.querySelector('output');o.textContent=s;clearTimeout(timer);timer=setTimeout(()=>o.textContent='',3100)}
async function copy(n){
 let html=n===null?document.querySelector('h1').outerHTML+data[mode].html.join(''):data[mode].html[n];
 const raw=n===null?data[mode].md:data[mode].blocks[n];
 const d=document.createElement('div');d.innerHTML=html;
 d.querySelectorAll('div.tbl').forEach(w=>w.replaceWith(...w.childNodes));
 html=d.innerHTML;
 let success=false;
 try{
  await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([raw],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);success=true
 }catch{
  const listener=e=>{if(e.clipboardData){e.clipboardData.setData('text/plain',raw);e.clipboardData.setData('text/html',html);e.preventDefault()}};
  document.addEventListener('copy',listener);try{success=document.execCommand('copy')}catch{}finally{document.removeEventListener('copy',listener)}
 }
 if(success)notify(n===null?'Пункты 15–21 скопированы':'Скопирован пункт '+(15+n));
 else {const sel=getSelection();sel.removeAllRanges();const r=document.createRange();r.selectNodeContents(n===null?document.querySelector('main'):sections[n].querySelector('article'));sel.addRange(r);notify('Скопируйте выделенный текст сочетанием Ctrl+C или ⌘C')}
}
document.querySelectorAll('button[data-mode]').forEach(b=>b.onclick=()=>show(Number(b.dataset.mode)));
sections.forEach((s,n)=>s.querySelector('button').onclick=()=>copy(n));
document.querySelector('#copy').onclick=()=>copy(null);
document.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(!d.open)d.querySelector('video').pause()});
document.querySelectorAll('video').forEach(v=>v.onplay=()=>{document.querySelectorAll('video').forEach(z=>{if(v!==z)z.pause()})});
show(1)
</script>
</html>"""


def edition(name):
    md = (ROOT / name).read_text(encoding="utf-8")
    blocks = re.split(r"(?m)(?=^## \d+\.)", md)[1:]
    assert len(blocks) == 7
    parts = []
    for item in blocks:
        body = subprocess.check_output(
            ["pandoc", "-f", "gfm", "-t", "html5", "--wrap=none"],
            input=item.encode(),
        ).decode()
        body = body.replace("<table>", '<div class="tbl"><table>').replace(
            "</table>", "</table></div>"
        )
        parts.append(body)
    return dict(md=md, name=name, blocks=blocks, html=parts)


def create(output, offline):
    data = [edition("CVM-Brief.md"), edition("CVM-Notion.md")]
    links, sections = [], []
    for i, name in enumerate(
        ["Вступление", "Потребности", "Product Layer", "Эффект", "Демо", "Arbuz", "Friends"], 15
    ):
        links.append(f'<a href="#s{i}">{i}. {name}</a>')
        video = ""
        if i in (20, 21):
            filename, label = (
                ("Arbuz-CVM.mp4", "Кампании для разных сегментов · 30 с")
                if i == 20
                else ("Arbuz-Orders.mp4", "От первого до пятого заказа · 17 с")
            )
            src = filename
            if offline:
                src = "data:video/mp4;base64," + base64.b64encode((ROOT / filename).read_bytes()).decode()
            video = (
                f'<details><summary>{label}</summary>'
                f'<video playsinline controls preload="metadata" src="{src}"></video>'
                f'<div class="media-tools"><span>Фрагмент Freedom Grocery</span>'
                f'<a download="{filename}" href="{filename}">Скачать MP4</a></div></details>'
            )
        sections.append(
            f'<section id="s{i}"><button>Копировать</button><article></article>{video}</section>'
        )
    doc = (
        PAGE.replace("__CONTENT__", json.dumps(data, ensure_ascii=False))
        .replace("__NAV__", "".join(links))
        .replace("__SECTIONS__", "".join(sections))
        .replace("show(1)\n", "document.querySelectorAll('details').forEach(d=>d.querySelector('a').href=d.querySelector('video').src);\nshow(1)\n")
    )
    output.write_text(doc, encoding="utf-8")


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    arg.add_argument("--offline", type=Path)
    args = arg.parse_args()
    create(args.offline or (ROOT / "index.html"), bool(args.offline))
