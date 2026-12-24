"""Упаковывает 18 оригинальных эпизодов в один автономный HTML для показа."""

import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
GROCERY_SHA256 = "8d5478da7ec95cfa9b0d75803ce2156171d151ad4d7903dd91c8e0ae6a920e17"

HEAD = r"""<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src blob:; font-src data:; img-src data:; form-action 'none'; base-uri 'none'">
<title>Freedom SuperApp 2026 · Совет директоров</title>
<style>
%%TYPE%%
:root{--mint:#a4ffd1;--ink:#f4faf7;--line:#d6f6f129;color-scheme:dark}
*{box-sizing:border-box}
body,html{margin:0;height:100%;overflow:hidden;background:black}
body{font:500 clamp(15px,1.15vw,22px)/1.3 Onest,Arial,sans-serif;color:var(--ink);touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:none}
button{border:0;color:inherit;font:inherit;padding:0;cursor:pointer;background:transparent;border-radius:8px}
button:focus-visible,input:focus-visible{outline:3px solid var(--mint);outline-offset:4px}
button:disabled{opacity:.35;cursor:default}
svg{display:block;width:1.4em;height:1.4em;pointer-events:none}
[hidden]{display:none!important}
#stage,video,#poster,#menu{position:fixed;inset:0;width:100%;height:100%}
video,#poster{object-fit:contain;pointer-events:none;background:#000;opacity:0}
video.current,#poster{opacity:1}
body.show,body.open{cursor:default}
#dock{position:fixed;display:flex;gap:1.35em;bottom:max(3vh,env(safe-area-inset-bottom));left:50%;align-items:center;
 transform:translate(-50%,20px);opacity:0;visibility:hidden;pointer-events:none;transition:transform .22s,opacity .18s,visibility .22s;
 padding:.68em .9em;border-radius:1em;background:#0b1313ed;border:1px solid var(--line);box-shadow:0 8px 50px #0006;
 max-width:95vw;font-size:clamp(14px,1.04vw,20px)}
body.show #dock{transform:translate(-50%,0);visibility:visible;opacity:1;pointer-events:auto}
.tools{display:flex;gap:.36em;align-items:center}
.tools button,#close{display:grid;place-items:center;width:2.7em;height:2.7em;border-radius:50%;flex:none}
.tools button:enabled:hover,#close:hover{background:#ffffff21}
#play,#play:hover{color:#081310;background:var(--mint)}
#indicator{display:grid;grid-template-columns:1fr auto;gap:.3em 1.1em;width:clamp(260px,31vw,590px);font-size:.94em;line-height:1.2}
#title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#time{font-variant-numeric:tabular-nums;color:var(--mint);font-weight:550;font-size:.9em;white-space:nowrap}
#timebar{grid-column:1/-1;position:relative;width:100%;padding:0;margin:0;height:12px;border:0;appearance:none;-webkit-appearance:none;
 background:linear-gradient(90deg,var(--mint) var(--percent,0%),#eafefe38 var(--percent,0%)) 50% 50%/100% 3px no-repeat;cursor:pointer}
#timebar::-webkit-slider-thumb{appearance:none;height:10px;width:10px;background:var(--mint);border:0;border-radius:8px}
#timebar::-moz-range-thumb{height:10px;width:10px;background:var(--mint);border:0;border-radius:8px}
#menu{display:grid;align-content:center;background:radial-gradient(ellipse at 12% 0%,#123d31cc,transparent 63%),#060b0bf7;
 z-index:2;overflow:auto;overscroll-behavior:contain;animation:enter .22s ease both}
@keyframes enter{from{opacity:0}to{opacity:1}}
main{width:min(86vw,1540px);margin:auto}
header,footer,.item,#chapter-title{display:flex;justify-content:space-between;align-items:center}
header{padding-bottom:min(4vh,2em);border-bottom:1px solid var(--line)}
#brand{display:flex;align-items:center;gap:1em}
#brand strong{font-size:1.45em;font-weight:660;letter-spacing:-.05em}
#brand span{color:#b6ceca;font-size:.92em;padding-left:1.2em;border-left:1px solid #d6f6f143}
#close{background:#e8fff70d;border:1px solid var(--line)}
#wings{display:grid;grid-template-columns:37% 1fr;gap:min(7vw,136px);margin:5.1vh 0 6vh}
#chapters{display:grid;gap:.2em}
.chapter{display:flex;align-items:center;gap:1.3em;text-align:left;padding:.87em .84em;color:#cad5d3;line-height:1.2;letter-spacing:-.02em}
.chapter small,.item small{color:#85a699;font-size:.74em;letter-spacing:.03em;min-width:1.6em;font-variant-numeric:tabular-nums}
.chapter.active{background:#dcfff00e;color:var(--mint)}
.chapter.active small,.chapter:hover,.item:hover,.item.current small{color:var(--mint)}
.chapter.active:after{content:'›';margin-left:auto}
#chapter-title{font-size:.8em;color:var(--mint);text-transform:uppercase;letter-spacing:.08em;font-weight:575;margin:1em 0 .5em}
#chapter-title output{font-size:.98em;color:#93ada5;font-variant-numeric:tabular-nums;letter-spacing:.02em}
h1{font-size:clamp(32px,3.5vw,64px);letter-spacing:-.05em;line-height:1.05;margin:.24em 0 .74em;font-weight:615;text-wrap:balance}
.item{padding:1em 0;gap:.9em;font-size:1.14em;width:100%;letter-spacing:-.025em;text-align:left;
 border-radius:0;border-top:1px solid var(--line)}
.item:last-child{border-bottom:1px solid var(--line)}
.item span{flex:1}
.item time{font-size:.77em;color:#a8bdb7;font-variant-numeric:tabular-nums}
.item svg{width:.87em;height:.87em;flex:none}
.item.current{color:var(--mint)}
footer{border-top:1px solid var(--line);gap:1em;flex-wrap:wrap;padding-top:min(4vh,2em);font-size:.86em;color:#abbbb6;font-weight:460}
kbd{font:550 .96em Onest,Arial,sans-serif;border:1px solid #baffdb50;border-radius:.35em;padding:.16em .56em;display:inline-block;margin-right:.48em;color:#e4eee9}
#notice{z-index:4;color:var(--ink);background:#0b1313e8;border-radius:.7em;position:fixed;top:5%;left:50%;transform:translateX(-50%);padding:.62em 1.1em}
@media (max-width:820px),(max-height:570px){
 #menu{align-content:start} main{width:91vw;padding:4vh 0}
 #wings{gap:3vw;margin:3vh 0} .chapter{padding:.75em .46em;gap:.6em} .item{font-size:1em}
 #dock{gap:.5em}.tools{gap:.08em}#indicator{width:33vw}#title{display:none}#time{grid-column:1/-1;text-align:center}
 footer{justify-content:flex-start;gap:1em 1.4em}
}
@media(max-width:675px){
 #brand span{display:none} #wings{grid-template-columns:1fr}
 #chapters{grid-template-columns:1fr 1fr;font-size:.86em}
 .chapter.active:after{display:none}.item{font-size:.95em}
 #dock{display:grid;grid-template-columns:1fr auto;gap:.2em .4em;padding:.62em 1em}
 #indicator{width:100%;grid-column:1/-1;grid-row:1}#title{display:block}#time{grid-column:auto}
 .tools button{width:10vw}.tools svg{width:1.26em;height:1.26em}
}
</style>
</head>
<body>
<div id="stage" aria-label="Клик запускает показ или следующий эпизод. Меню открывается клавишей M.">
 <video playsinline preload="auto" disablepictureinpicture></video>
 <video playsinline preload="auto" disablepictureinpicture></video>
 %%POSTER%%
</div>
<div id="dock" aria-label="Управление показом">
 <div class="tools"><button id="catalog"></button><button id="prev"></button><button id="play"></button><button id="next"></button></div>
 <div id="indicator"><span id="title"></span><span id="time"></span>
  <input type="range" id="timebar" aria-label="Позиция в эпизоде" value="0" min="0" max="10000">
 </div>
 <div class="tools"><button id="repeat"></button><button id="sound"></button><button id="fullscreen"></button></div>
</div>
<div id="menu" role="dialog" aria-modal="true" aria-label="Оглавление" hidden>
 <main>
  <header><div id="brand"><strong>Freedom SuperApp</strong><span>Совет директоров · 2026</span></div><button id="close"></button></header>
  <div id="wings">
   <nav id="chapters" aria-label="Главы"></nav>
   <section><div id="chapter-title"><span></span><output></output></div>
   <h1></h1><div id="items"></div></section>
  </div>
  <footer>
   <span><kbd>← →</kbd>Эпизоды</span><span><kbd>Пробел</kbd>Пауза</span>
   <span><kbd>R</kbd>Повтор</span><span><kbd>S</kbd>Звук</span>
   <span><kbd>F</kbd>Полный экран</span><span><kbd>M</kbd>Меню</span>
  </footer>
 </main>
</div>
<div id="notice" role="status" hidden></div>
<noscript>Для показа откройте файл в браузере с поддержкой JavaScript.</noscript>
"""

FOOT = r"""<script>
(()=>{
'use strict';
const shots=%%SHOTS%%;
const chapters=['Результаты SuperApp','Задача Product Layer','Интеграция','CVM и аналитика','UX/UI и дизайн-система','Интеграционная шина','Продуктовая экспертиза','Эффект и развитие'];
const $=id=>document.getElementById(id);
const pair=Array.from(document.querySelectorAll('video'));
const poster=$('poster'), body=document.body, menu=$('menu'), dock=$('dock');
const paths={
  menu:'M3 5h18M3 12h18M3 19h18',back:'M16 4l-8 8 8 8',next:'M8 4l8 8-8 8',
  run:'M6 3l15 9-15 9z',pause:'M7 4v16M17 4v16',
  repeat:'M4 5v6h6M4.5 11a8.3 8.3 0 1 1 2.2 7',
  open:'M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5',
  exit:'M4 9h5V4M15 4v5h5M4 15h5v5M15 20v-5h5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',close:'M6 6l12 12M18 6L6 18'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='run'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const button=(id,icon,label)=>{
 const e=$(id); if(e.title===label)return;
 e.innerHTML=svg(icon);e.title=label;e.setAttribute('aria-label',label)
};
const pad=x=>('0'+x).slice(-2);
const clock=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
let front=pair[0], index=0, started=false, muted=false, page=1, turn=0;
let idle,prepare,toast,wasPlaying=false;
button('catalog','menu','Оглавление · M');button('next','next','Следующий эпизод · →');
button('prev','back','Предыдущий эпизод · ←');button('close','close','Закрыть меню · M');
button('repeat','repeat','Повторить эпизод · R');
function update(){
 const paused=front.paused||front.ended;
 button('play',paused?'run':'pause',paused?'Воспроизвести · Пробел':'Пауза · Пробел');
 button('sound',muted?'mute':'sound',muted?'Включить звук · S':'Выключить звук · S');
 button('fullscreen',document.fullscreenElement?'exit':'open','Полный экран · F');
 $('prev').disabled=!index; $('next').disabled=started&&index===shots.length-1;
 $('title').textContent=pad(index+1)+'  '+shots[index].title;
}
function time(){
 const max=front.duration||shots[index].len,pos=front.currentTime||0;
 $('time').textContent=clock(front.ended?Math.round(max):pos)+' / '+clock(Math.round(max));
 $('timebar').value=Math.round(pos*10000/max);
 $('timebar').style.setProperty('--percent',(pos*100/max)+'%')
}
function tell(s){
 clearTimeout(toast);$('notice').textContent=s;$('notice').hidden=false;
 toast=setTimeout(()=>$('notice').hidden=true,1650)
}
function hide(){clearTimeout(idle);body.classList.remove('show')}
function controls(ms=1650){
 if(!menu.hidden)return;
 clearTimeout(idle);body.classList.add('show');
 idle=setTimeout(hide,ms)
}
function full(first=false){
 if(document.fullscreenElement){if(!first)document.exitFullscreen().catch(()=>{});return}
 const d=document.documentElement;
 if(d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{if(!first)tell('Для полного экрана нажмите F11')});
 else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen();
 else if(!first)tell('Для полного экрана нажмите F11')
}
function audio(){
 muted=!muted;
 pair.forEach(v=>v.muted=muted);update();tell(muted?'Звук выключен':'Звук включён')
}
// Текущий кадр виден, пока второй видеоплеер готовит следующий эпизод.
function objectURL(n){
 const data=$('file'+n).textContent,parts=[],size=4*262144;
 for(let j=0;j<data.length;j+=size){
  const piece=data.slice(j,j+size);
  if(Uint8Array.fromBase64){parts.push(Uint8Array.fromBase64(piece));continue}
  const raw=atob(piece),u=new Uint8Array(raw.length);
  for(let k=0;k<u.length;k++)u[k]=raw.charCodeAt(k);
  parts.push(u)
 }
 return URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
}
function load(v,n){
 if(v.dataset.index===String(n))return;
 v.pause();
 const prev=v.src;
 v.dataset.index=String(n);v.muted=muted;v.src=objectURL(n);
 if(prev)URL.revokeObjectURL(prev);
 v.load()
}
function warm(){
 clearTimeout(prepare);
 if(index+1<shots.length)prepare=setTimeout(()=>{
  const back=front===pair[0]?pair[1]:pair[0];
  if(!back.classList.contains('current'))load(back,index+1)
 },300)
}
function reveal(v){
 for(const q of pair)q.classList.toggle('current',q===v);
 if(poster&&started)poster.hidden=true;
 update();time();warm()
}
function go(n){
 if(n<0||n>=shots.length)return;
 if(!started)full(true);
 started=true;hide();clearTimeout(prepare);
 if(!menu.hidden)closeMenu(false);
 const seq=++turn;
 front.pause();
 index=n;
 const target=pair.find(v=>v.dataset.index===String(n))||pair.find(v=>!v.classList.contains('current'))||pair[0];
 front=target;
 load(target,n);
 if(target.currentTime>0||target.ended)target.currentTime=0;
 target.muted=muted;
 target.play().then(()=>{
   if(seq===turn)reveal(target)
 }).catch(err=>{
   if(seq!==turn||err.name==='AbortError')return;
   reveal(target);tell('Для воспроизведения нажмите пробел')
 });
 update();time()
}
function forward(){
 if(!started)go(0);
 else if(index<shots.length-1)go(index+1);
 else if(front.ended)openMenu()
}
function resume(){
 const now=front;
 now.play().then(()=>{if(front===now)reveal(now)}).catch(err=>{
  if(err.name!=='AbortError')tell('Нажмите пробел для продолжения')
 })
}
function toggle(){
 if(!started||front.ended){forward();return}
 if(front.paused)resume();else front.pause();
 update()
}
for(const v of pair){
 for(const type of ['play','pause','ended'])v.addEventListener(type,()=>{if(v===front)update()});
 for(const type of ['timeupdate','loadedmetadata','ended'])v.addEventListener(type,()=>{if(v===front)time()});
 v.addEventListener('error',()=>{if(v===front)tell('Не удалось открыть видео. Используйте актуальный Chrome или Edge.')})
}
function drawMenu(n){
 page=n;
 const group=shots.filter(s=>s.chapter===n);
 const a=$('chapters'), box=$('items'); box.replaceChildren();
 Array.from(a.children).forEach((el,i)=>{
  el.classList.toggle('active',i===n-1);el.setAttribute('aria-pressed',String(i===n-1))
 });
 $('chapter-title').firstChild.textContent='Глава '+pad(n)+'  /  08';
 $('chapter-title').lastChild.textContent=clock(Math.round(group.reduce((t,v)=>t+v.len,0)));
 document.querySelector('h1').textContent=chapters[n-1];
 for(const s of group){
  const b=document.createElement('button');b.className='item'+(s.i===index?' current':'');b.dataset.index=s.i;
  b.innerHTML='<small>'+pad(s.i+1)+'</small><span></span><time>'+clock(Math.round(s.len))+'</time>'+svg('run');
  b.querySelector('span').textContent=s.title;
  b.onclick=()=>go(s.i);box.appendChild(b)
 }
}
chapters.forEach((name,i)=>{
 const b=document.createElement('button');b.className='chapter';
 b.innerHTML='<small>'+pad(i+1)+'</small><span></span>';b.lastChild.textContent=name;
 b.onclick=()=>drawMenu(i+1);$('chapters').appendChild(b)
});
function openMenu(){
 if(!menu.hidden){closeMenu();return}
 clearTimeout(toast);$("notice").hidden=true;
 wasPlaying=!front.paused&&!front.ended;
 front.pause();hide();menu.hidden=false;body.classList.add('open');dock.inert=true;
 drawMenu(shots[index].chapter);menu.scrollTop=0
}
function closeMenu(play=true){
 menu.hidden=true;body.classList.remove('open');dock.inert=false;
 if(play&&wasPlaying)resume();
 wasPlaying=false
}
$('catalog').onclick=openMenu;$('close').onclick=()=>closeMenu();
$('fullscreen').onclick=()=>full();$('play').onclick=toggle;$('repeat').onclick=()=>go(index);
$('prev').onclick=()=>go(index-1);$('next').onclick=forward;$('sound').onclick=audio;
$('stage').onclick=e=>{
 if(e.pointerType==='touch'&&e.clientY>innerHeight*.87&&!body.classList.contains('show'))controls(3600);
 else forward()
};
$('stage').oncontextmenu=e=>{e.preventDefault();openMenu()};
$('timebar').oninput=e=>{
 if(!started){if(poster)poster.hidden=true;started=true}
 if(front.duration)front.currentTime=front.duration*Number(e.target.value)/10000;
 controls(2400)
};
document.addEventListener('fullscreenchange',update);
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 if(e.clientY>innerHeight*.83||e.target.closest('#dock'))controls(2350);
 else if(!started)controls();
 else hide()
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code||e.key;
 if(e.repeat&&k!=='Tab')return;
 if(k==='Tab'){controls(5000);return}
 if(k==='Enter'&&document.activeElement.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible')&&
   (!menu.hidden||body.classList.contains('show')))return;
 if(k==='KeyM')openMenu();
 else if(k==='KeyF')full();
 else if(k==='KeyS')audio();
 else if(!menu.hidden){
  if(k==='Escape')closeMenu();
  else if(k==='ArrowUp'||k==='ArrowLeft')drawMenu(Math.max(1,page-1));
  else if(k==='ArrowDown'||k==='ArrowRight')drawMenu(Math.min(chapters.length,page+1));
  else if(k==='Space'||k==='Enter')go(shots.find(s=>s.chapter===page).i);
  else return
 }
 else if(k==='KeyR')go(index);
 else if(['ArrowRight','PageDown','Enter','ArrowDown'].includes(k))forward();
 else if(['ArrowLeft','PageUp','ArrowUp'].includes(k))go(index-1);
 else if(k==='Space')toggle();
 else if(k==='Home')go(0);
 else if(k==='End')go(shots.length-1);
 else return;
 e.preventDefault()
});
load(front,0);front.classList.add('current');update();time();warm();controls(2700);
})();
</script>
</body>
</html>
"""


def build(
    manifest=ROOT / "shots.json",
    exports=BUILD / "exports",
    output=BUILD / "Freedom-Premiere.html",
    poster=BUILD / "poster.jpg",
):
    shots = json.loads(manifest.read_text(encoding="utf-8"))
    if [s["i"] for s in shots] != list(range(18)) or {
        s["chapter"] for s in shots
    } != set(range(1, 9)):
        raise ValueError("Ожидалось 18 последовательных эпизодов и восемь глав.")
    files = [exports / f"{s['i']:02}.mp4" for s in shots]
    for path in files:
        if path.stat().st_size < 256:
            raise ValueError(f"Пустой файл {path}")
    if hashlib.sha256(files[11].read_bytes()).hexdigest() != GROCERY_SHA256:
        raise ValueError("11.mp4 должен совпадать с исходным роликом Freedom Grocery.")
    cover = ""
    if poster.is_file():
        encoded = base64.b64encode(poster.read_bytes()).decode("ascii")
        cover = f'<img id="poster" src="data:image/jpeg;base64,{encoded}" alt="Freedom SuperApp 2026">'
    head = HEAD.replace(
        "%%TYPE%%", (ROOT / "type.css").read_text(encoding="utf-8")
    ).replace("%%POSTER%%", cover)
    foot = FOOT.replace(
        "%%SHOTS%%", json.dumps(shots, ensure_ascii=False).replace("<", r"\u003c")
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as out:
        tmp = Path(out.name)
        try:
            out.write(head.encode("utf-8"))
            for i, src in enumerate(files):
                out.write(
                    f'<script type="application/octet-stream" id="file{i}">'.encode()
                )
                with src.open("rb") as video:
                    while block := video.read(3 * 262144):
                        out.write(base64.b64encode(block))
                out.write(b"</script>\n")
            out.write(foot.encode("utf-8"))
        except BaseException:
            out.close()
            tmp.unlink(missing_ok=True)
            raise
    os.replace(tmp, output)
    print(f"{output} · 18 эпизодов · {output.stat().st_size / 1e6:.1f} МБ")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", type=Path, default=ROOT / "shots.json")
    cli.add_argument("--exports", type=Path, default=BUILD / "exports")
    cli.add_argument("--output", type=Path, default=BUILD / "Freedom-Premiere.html")
    cli.add_argument("--poster", type=Path, default=BUILD / "poster.jpg")
    build(**vars(cli.parse_args()))
