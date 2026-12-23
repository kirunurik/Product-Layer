"""Собирает автономный HTML с отдельным MP4 для каждого фрагмента.

python show.py build/story.mp4 build/show.html

Точное удержание последнего кадра обеспечивает окончание файла. Из каталога
exports рядом с фильмом читаются только номера из shots.json. Полный фильм
повторно не встраивается. Для упаковки достаточно стандартной библиотеки Python.
"""

import argparse
import base64
import json
import os
import subprocess
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parent
HEAD = r"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; media-src blob:; img-src data:; base-uri 'none'; form-action 'none'">
<title>Freedom SuperApp · Совет директоров · 2026</title>
<style>
@@FONT@@
:root{color-scheme:dark;--green:#81ffbf;--fg:#f0faf6;--mid:#b2c7c2;--bg:#030909}
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#000;color:var(--fg);font-family:Onest,Arial,sans-serif}
body{user-select:none;-webkit-user-select:none;touch-action:manipulation}
button{font:inherit;color:inherit;border:0;background:transparent;padding:0;cursor:pointer}
button:disabled{opacity:.42;cursor:default}
button:focus-visible,input:focus-visible{outline:3px solid var(--green);outline-offset:4px}
button svg{width:1.3em;height:1.3em;pointer-events:none}
[hidden]{display:none!important}
#cinema,video,#cover{position:fixed;inset:0;width:100%;height:100%;overflow:hidden}
video{object-fit:contain;opacity:0;pointer-events:none;background:#000}
video.current{opacity:1}
#cinema{cursor:none}
body.peek #cinema{cursor:pointer}
#cover{cursor:pointer;background:radial-gradient(ellipse 45% 85% at 76% 53%,#0d4435 0%,transparent 91%),radial-gradient(ellipse 74% 68% at 18% 120%,#073234,transparent 90%),linear-gradient(130deg,#041014,#040e0b 80%);display:flex;align-items:center;padding-left:7.2vw}
#cover .logo{position:absolute;top:7.8vh;width:min(24vw,36vh);left:7.2vw}
#cover .chip{position:absolute;top:49%;right:2.4vw;width:min(47vw,84vh);transform:translateY(-50%);pointer-events:none;filter:drop-shadow(0 24px 24px #00151166)}
#briefing{position:relative}
#briefing p{font-weight:500;letter-spacing:.02em;color:var(--green);margin:0 0 2.1vh;font-size:clamp(15px,1.53vw,2.8vh)}
h1{font-size:min(6.1vw,11.2vh);line-height:1;letter-spacing:-.064em;font-weight:605;margin:0 0 5.1vh}
h1 span{color:var(--green)}
#cta{display:flex;gap:11px}
#cta button{border-radius:50px;display:flex;align-items:center;justify-content:center;gap:.58em;padding:.91em 1.38em;font-weight:570;letter-spacing:-.025em;font-size:clamp(14px,1.32vw,2.6vh);transition:background .17s}
#start{background:var(--green);color:#02211a}
#start:enabled:hover{background:#caffdf}
#contents{box-shadow:inset 0 0 0 1px #bcfff83a;background:#14342d4a}
#contents:hover{background:#1c493c}
#tips{position:absolute;left:7.2vw;bottom:7.4vh;display:flex;align-items:center;gap:2.3vw;font-size:clamp(12px,1.12vw,2.1vh);color:var(--mid)}
#tips span{display:inline-flex;gap:.45em;align-items:center}
kbd{font:inherit;display:inline-block;font-size:.92em;font-weight:530;border:1px solid #d3f8ee38;border-radius:5px;padding:.16em .48em;color:var(--fg)}
#dock{display:flex;align-items:center;gap:3px;position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translate(-50%,20px);background:#071a18f7;padding:8px 10px;box-shadow:0 5px 50px #0007;border:1px solid #caffdc22;border-radius:19px;opacity:0;pointer-events:none;transition:opacity .18s, transform .18s;width:max-content;max-width:96vw}
body.peek #dock,#dock:focus-within{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#dock button,.icon{width:42px;height:42px;display:grid;place-items:center;border-radius:11px;font-size:17px;flex:none}
#dock button:enabled:hover,.icon:hover{background:#b2edd71c}
#dock #toggle{color:#082820;background:var(--green)}
#dock #toggle:hover{background:#b7ffda}
#dock #where{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:7px;padding:0 12px;width:min(41vw,390px);overflow:hidden;flex:1 1 auto;font-size:14px;text-align:left}
#title{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#number{color:var(--green);margin-right:.56em;font-variant-numeric:tabular-nums}
#track{display:block;background:#e9fffc22;height:2px}
#bar{display:block;background:var(--green);height:100%;transform-origin:left center;transform:scaleX(0)}
#time{font-size:13px;color:var(--mid);font-variant-numeric:tabular-nums;margin-right:6px}
dialog{max-width:none;max-height:none;width:100%;height:100%;padding:0;border:none;color:var(--fg);overflow:auto;overscroll-behavior:contain;background:radial-gradient(ellipse 52% 80% at 86% 12%,#0e362e,transparent 92%),#04110f}
dialog::backdrop{background:#001713e0}
#menu .inner{margin:auto;width:min(93vw,1520px);padding-bottom:4vh}
#menu header{padding:5vh 0 3.5vh;display:flex;gap:18px;align-items:center}
#menu h2{font-size:clamp(29px,3.2vw,62px);line-height:1.1;letter-spacing:-.045em;margin:0;font-weight:570}
#menu .summary{color:var(--mid);margin-right:auto;font-size:clamp(13px,1vw,22px);padding-top:.4em}
#close{border:1px solid #fff3;border-radius:50%;margin-left:auto}
#list{display:grid;grid-auto-flow:column;grid-template-rows:repeat(var(--rows),minmax(min(9vh,92px),auto));grid-template-columns:repeat(3,minmax(0,1fr));column-gap:3.4vw}
#list button{border-top:1px solid #f0fffb24;display:flex;gap:.87em;align-items:center;padding:.72em .44em;text-align:left;line-height:1.18;font-size:clamp(15px,1.34vw,25px);font-weight:500;letter-spacing:-.02em}
#list button:hover,#list button[aria-current=true]{background:#56f3ac11;color:var(--green)}
#list .num{color:#7cc9ac;font-variant-numeric:tabular-nums;font-size:.83em}
#list .duration{color:#9fbcb0;font-variant-numeric:tabular-nums;font-size:.74em;margin-left:auto}
#issue{position:fixed;bottom:2.5vh;left:50%;transform:translateX(-50%);z-index:10;background:#1f2e2d;border-radius:14px;padding:.9em 1.1em}
@media(max-width:950px){
 #list{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--rows2),minmax(60px,auto))}
 #tips span:last-child{display:none}
}
@media(max-width:660px),(max-aspect-ratio:3/4){
 #cover{align-items:start;padding-top:14vh}
 #cover .chip{width:min(82vw,45vh);top:64%;right:50%;transform:translate(50%,-50%)}
 #cover .logo{width:42vw;top:5.6vh}
 h1{font-size:min(11.2vw,8vh);margin-bottom:3.6vh}
 #tips{bottom:4vh}#tips span:nth-child(n+3){display:none}
 #cta button{font-size:14px;gap:.42em;padding:.8em 1em}
 #list{display:flex;flex-direction:column}#list button{min-height:55px}
 #menu .summary,#time,#dock #where{display:none}
 #dock button{width:38px;height:38px}#menu header{padding:3vh 0}
}
@media(max-height:500px) and (orientation:landscape){
 #cover{padding-top:0;align-items:center}
 #cover .chip{width:42vw;top:50%;right:1vw;transform:translateY(-50%)}
 #cover .logo{top:4vh;width:23vw}
 #briefing p{font-size:13px}
 h1{font-size:min(7vw,12vh);margin-bottom:4vh}
 #tips{bottom:4vh}#tips span:nth-child(n+3){display:none}
 #cta button{padding:.68em 1em;font-size:13px}
}
</style>
</head>
<body>
<svg width="0" height="0" style="position:fixed;pointer-events:none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs><symbol id="play" viewBox="0 0 24 24"><path d="M6 4L21 12 6 20Z" stroke-linejoin="round" fill="currentColor"/></symbol>
<symbol id="pause" viewBox="0 0 24 24"><path d="M8 5v14m8-14v14" stroke-width="4"/></symbol>
<symbol id="rewind" viewBox="0 0 24 24"><path d="M4 10a8.3 8.3 0 1 1 .8 7M4 4v6h6"/></symbol>
<symbol id="back" viewBox="0 0 24 24"><path d="M15 5L8 12 15 19"/></symbol>
<symbol id="fwd" viewBox="0 0 24 24"><path d="M9 5L16 12 9 19"/></symbol>
<symbol id="expand" viewBox="0 0 24 24"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/></symbol>
<symbol id="grid" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1" stroke-width="2.2"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path d="M6 6L18 18M18 6 6 18"/></symbol>
</defs></svg>
<main id="cinema" aria-label="Показ презентации">
<video id="a" muted playsinline preload="auto" disablepictureinpicture></video>
<video id="b" muted playsinline preload="auto" disablepictureinpicture></video>
</main>
<section id="cover">
<img class="logo" src="@@LOGO@@" alt="Freedom SuperApp">
<img class="chip" src="@@CHIP@@" alt="">
<div id="briefing"><p>Совет директоров</p><h1>Итоги <span>2026 года</span></h1>
<div id="cta">
<button id="start" disabled data-icon="play"><span id="ready">Подготовка…</span></button>
<button id="contents" disabled data-icon="grid">Оглавление</button>
</div></div>
<div id="tips">
<span><kbd>Клик</kbd> следующий фрагмент</span>
<span><kbd>Пробел</kbd> пауза</span>
<span><kbd>M</kbd> оглавление</span>
<span><kbd>F</kbd> полный экран</span>
<span><kbd>S</kbd> <span id="soundstate">звук Grocery выключен</span></span>
</div>
</section>
<nav id="dock" hidden aria-label="Управление показом">
<button id="prev" data-icon="back" title="Предыдущий фрагмент (←)"></button>
<button id="toggle" data-icon="pause" title="Пауза (пробел)"></button>
<button id="next" data-icon="fwd" title="Следующий фрагмент (→)"></button>
<button id="replay" data-icon="rewind" title="Повторить фрагмент (R)"></button>
<button id="where" title="Оглавление (M)">
<span id="title"><span id="number"></span><span id="label"></span></span>
<span id="track"><span id="bar"></span></span>
</button>
<span id="time"></span>
<button id="chapters" data-icon="grid" title="Оглавление (M)"></button>
<button id="full" data-icon="expand" title="Полный экран (F)"></button>
</nav>
<dialog id="menu" aria-labelledby="toc">
 <div class="inner"><header><h2 id="toc">Оглавление</h2><span class="summary"></span>
 <button id="close" data-icon="x" title="Закрыть (Esc)"></button></header><div id="list"></div></div>
</dialog>
<div role="alert" id="issue" hidden></div>
"""

FOOT = r"""<script>
'use strict';
const shots=@@SHOTS@@, $=id=>document.getElementById(id), menu=$('menu'), dock=$('dock');
const videos=[$('a'),$('b')], count=shots.length;
let front=videos[0], at=0, started=false, wasPlaying=false, pending=null;
let sound=false;
let hideTimer=0, warmTimer=0, request=0, lastX=-1, lastY=-1;
const num=x=>String(x).padStart(2,'0');
const clock=s=>Math.floor(s/60)+':'+num(Math.floor(s%60));
function icon(id){return '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><use href="#'+id+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));if(b.title)b.setAttribute('aria-label',b.title)});
function errorShow(msg){$('issue').textContent=msg;$('issue').hidden=false}
function bin64(s){
  if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(s);
  const out=new Uint8Array(s.length/4*3);let n=0;
  for(let i=0;i<s.length;i+=65536){
    const data=atob(s.slice(i,i+65536));
    for(let j=0;j<data.length;j++)out[n++]=data.charCodeAt(j)
  }
  return out.subarray(0,n);
}
function mount(v,i){
  if(v.number===i&&!v.error)return;
  v.onloadeddata=null;v.pause();
  const old=v.getAttribute('src'), source=$('file'+i);
  if(!source)throw Error('Нет видео '+num(i+1));
  const bytes=bin64(source.textContent);
  v.number=i;
  v.src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  if(old)URL.revokeObjectURL(old);
  v.load();
}
function fullscreen(){
  try{
    const e=document.documentElement;
    if(document.fullscreenElement){document.exitFullscreen()?.catch(()=>{});return}
    if(e.requestFullscreen)e.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
    else e.webkitRequestFullscreen?.()
  }catch(_){}
}
function play(v){
  v.play().catch(e=>{
    if(e.name!=='AbortError'&&v===front&&!menu.open){
      peek();errorShow('Для запуска нажмите пробел. Рекомендуем открыть файл в Chrome или Edge.')
    }
  })
}
function update(){
  const stop=front.paused||front.ended;
  const b=$('toggle');
  b.innerHTML=icon(front.ended?'rewind':stop?'play':'pause');
  b.title=(front.ended?'Повторить':stop?'Продолжить':'Пауза')+' (пробел)';
  b.setAttribute('aria-label',b.title);
  $('number').textContent=num(at+1)+' / '+num(count);
  $('label').textContent=shots[at].title+(at>=12&&at<=17&&sound?'  ·  Звук включён':'');
  $('prev').disabled=at===0;
  $('next').disabled=at===count-1;
  for(let i=0;i<count;i++)$('list').children[i].setAttribute('aria-current',String(i===at));
  progress()
}
function progress(){
  let duration=front.duration;
  if(!isFinite(duration)||duration<.01)duration=shots[at].len;
  const value=Math.min(1,front.currentTime/duration);
  $('bar').style.transform='scaleX('+value+')';
  $('time').textContent=clock(Math.ceil(Math.max(0,duration-front.currentTime)))
}
function hide(){
  clearTimeout(hideTimer);
  document.body.classList.remove('peek');
  if(dock.contains(document.activeElement))document.activeElement.blur()
}
function peek(){
  if(!started||menu.open)return;
  document.body.classList.add('peek');
  clearTimeout(hideTimer);hideTimer=setTimeout(hide,2400)
}
function select(i){
  if(i<0||i>=count)return;
  if(!started&&!document.fullscreenElement)fullscreen();
  if(menu.open){wasPlaying=false;menu.close()}
  hide();$('issue').hidden=true;
  clearTimeout(warmTimer);
  const ticket=++request;
  const target=front.number===i?front:(front===videos[0]?videos[1]:videos[0]);
  front.pause();
  pending=i;
  try{mount(target,i)}
  catch(e){pending=null;errorShow('Не удалось открыть фрагмент '+num(i+1)+'. '+e.message);return}
  const switchTo=()=>{
    if(ticket!==request)return;
    target.onloadeddata=null;
    if(target.currentTime>0||target.ended)target.currentTime=0;
    front.classList.remove('current');
    front=target;at=i;started=true;pending=null;
    front.muted=!sound;
    front.classList.add('current');
    $('cover').hidden=true;dock.hidden=false;
    update();
    if(!menu.open)play(front);
    warmTimer=setTimeout(()=>{
      if(ticket!==request||i===count-1)return;
      const other=front===videos[0]?videos[1]:videos[0];
      mount(other,i+1)
    },300)
  };
  if(target.readyState>=2)switchTo();else target.onloadeddata=switchTo
}
function advance(dir){
  if(!started){select(0);return}
  const i=(pending??at)+dir;
  if(i<count&&i>=0)select(i);
  else if(i===count&&front.ended)showMenu()
}
function toggle(){
  if(!started){select(0);return}
  if(pending!==null)return;
  $('issue').hidden=true;
  if(front.ended){select(at);return}
  if(front.paused)play(front);else front.pause()
}
function showMenu(){
  if(menu.open){closeMenu();return}
  wasPlaying=started&&!front.paused&&!front.ended;
  front.pause();hide();
  menu.showModal();
  const item=$('list').children[at];item.focus({preventScroll:true});
  item.scrollIntoView({block:'nearest'})
}
function closeMenu(){
  menu.close();
  if(wasPlaying&&started)play(front);
  wasPlaying=false;hide()
}
for(const v of videos){
  for(const ev of ['play','pause','ended'])v.addEventListener(ev,()=>{if(v===front)update()});
  v.ontimeupdate=()=>{if(v===front)progress()};
  v.onerror=()=>{
    if(v===front||pending===v.number){
      pending=null;errorShow('Видео не открылось. Сохраните HTML на компьютере и откройте его в Chrome или Edge с поддержкой H.264.')
    }
  }
}
const list=$('list');
list.style.setProperty('--rows',Math.ceil(count/3));list.style.setProperty('--rows2',Math.ceil(count/2));
shots.forEach((s,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span class="num">'+num(i+1)+'</span><span></span><span class="duration">'+clock(Math.round(s.len))+'</span>';
  b.children[1].textContent=s.title;b.onclick=()=>select(i);list.appendChild(b)
});
$('menu').querySelector('.summary').textContent=count+' '+(count%100>10&&count%100<15?'фрагментов':count%10===1?'фрагмент':count%10>=2&&count%10<=4?'фрагмента':'фрагментов')+' · '+clock(Math.round(shots.reduce((t,s)=>t+s.len,0)));
$('cover').onclick=e=>{if(!e.target.closest('button'))select(0)};
$('start').onclick=()=>select(0);$('contents').onclick=showMenu;
$('cinema').onclick=()=>advance(1);
$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);
$('toggle').onclick=toggle;$('replay').onclick=()=>select(at);
$('where').onclick=$('chapters').onclick=showMenu;
$('close').onclick=closeMenu;$('full').onclick=fullscreen;
menu.oncancel=e=>{e.preventDefault();closeMenu()};
document.oncontextmenu=e=>{e.preventDefault();showMenu()};
document.addEventListener('pointermove',e=>{
  if(!started||menu.open)return;
  if(Math.abs(e.clientX-lastX)+Math.abs(e.clientY-lastY)<4)return;
  lastX=e.clientX;lastY=e.clientY;
  if(e.clientY>window.innerHeight-120)peek();
  else if(document.body.classList.contains('peek'))hide()
});
document.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
  if(ev.code==='KeyS'){
    ev.preventDefault();
    if(!ev.repeat){
      sound=!sound;front.muted=!sound;
      $('soundstate').textContent='звук Grocery '+(sound?'включён':'выключен');
      if(started){update();peek()}
    }
    return
  }
  if(ev.code==='KeyM'){ev.preventDefault();if(!ev.repeat)showMenu();return}
  if(menu.open){
    const i=[...list.children].indexOf(document.activeElement);
    if(i>=0){
      const cols=window.getComputedStyle(list).display==='flex'?1:window.innerWidth<=950?2:3;
      const rows=Math.ceil(count/cols);
      const step={ArrowDown:1,ArrowUp:-1,ArrowRight:rows,ArrowLeft:-rows}[ev.code];
      if(step){ev.preventDefault();list.children[Math.max(0,Math.min(count-1,i+step))].focus()}
    }
    return
  }
  if(ev.target.closest('button')&&ev.code==='Enter')return;
  const action={
    Space:toggle,KeyP:toggle,KeyR:()=>select(at),KeyF:fullscreen,
    ArrowRight:()=>advance(1),PageDown:()=>advance(1),Enter:()=>advance(1),
    ArrowLeft:()=>advance(-1),PageUp:()=>advance(-1),Backspace:()=>advance(-1),
    Home:()=>select(0),End:()=>select(count-1),KeyH:()=>document.body.classList.contains('peek')?hide():peek(),
  }[ev.code];
  if(action){ev.preventDefault();if(!ev.repeat)action()}
});
if(!$('a').canPlayType('video/mp4; codecs="avc1.4d401f"')){
  errorShow('Для показа необходим Chrome или Edge с поддержкой H.264.')
}else{
  mount(front,0);update();
  $('start').disabled=$('contents').disabled=false;
  $('ready').textContent='Начать показ'
}
</script>
</body></html>
"""


def inline_image(path):
    ext = path.suffix.lower().lstrip(".")
    return f"data:image/{ext};base64," + base64.b64encode(path.read_bytes()).decode(
        "ascii"
    )


def build(movie, output, manifest, export_dir=None):
    source = export_dir or movie.parent / "exports"
    all_shots = json.loads(manifest.read_text(encoding="utf-8"))
    shots = [{"title": s["title"], "len": float(s["len"])} for s in all_shots]
    paths = [source / f"{int(s['i']):02d}.mp4" for s in all_shots]
    if not shots or not all(s["title"] and 0 < s["len"] < 3600 for s in shots):
        raise ValueError("Проверьте названия и длительность фрагментов в манифесте.")
    if output.suffix.lower() not in {".htm", ".html"}:
        raise ValueError("Укажите имя HTML для экспорта.")
    missing = [p.name for p in paths if not p.is_file() or p.stat().st_size < 40]
    if missing:
        raise FileNotFoundError(f"В {source} пока нет файлов " + ", ".join(missing))
    for p in paths:
        with p.open("rb") as raw:
            if raw.read(8)[4:] != b"ftyp":
                raise ValueError(f"Ожидался MP4 в файле {p}")
    # В базовом MP4 нет звука. В HTML звук прежнего кейса доступен по S.
    case = ROOT / "media/grocery.m4a"
    if case.is_file():
        audio = source.parent / "sound"
        audio.mkdir(parents=True, exist_ok=True)
        for s in all_shots:
            if s["key"] != "grocery":
                continue
            i = s["i"]
            duration = float(s["len"])
            dest = audio / paths[i].name
            subprocess.run(
                [
                    "ffmpeg",
                    "-nostdin",
                    "-v",
                    "error",
                    "-y",
                    "-i",
                    str(paths[i]),
                    "-ss",
                    str(s["start"]),
                    "-t",
                    str(duration),
                    "-i",
                    str(case),
                    "-map",
                    "0:v",
                    "-map",
                    "1:a",
                    "-c:v",
                    "copy",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "192k",
                    "-af",
                    f"afade=t=in:d=0.055,afade=t=out:st={duration - 0.09:.4f}:d=0.085",
                    "-movflags",
                    "+faststart",
                    str(dest),
                ],
                check=True,
            )
            paths[i] = dest
    header = HEAD.replace("@@FONT@@", (ROOT / "type.css").read_text(encoding="utf-8"))
    header = header.replace("@@LOGO@@", inline_image(ROOT / "media/brand.png"))
    header = header.replace("@@CHIP@@", inline_image(ROOT / "glass/frames/67.webp"))
    tail = FOOT.replace(
        "@@SHOTS@@", json.dumps(shots, ensure_ascii=False).replace("<", r"\u003c")
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as out:
        tmp = Path(out.name)
        try:
            out.write(header.encode("utf-8"))
            for i, path in enumerate(paths):
                out.write(
                    f'<script type="application/octet-stream" id="file{i}">'.encode()
                )
                with path.open("rb") as src:
                    # Keep each block divisible by three to avoid internal padding.
                    while chunk := src.read(3 * 256 * 1024):
                        out.write(base64.b64encode(chunk))
                out.write(b"</script>\n")
            out.write(tail.encode("utf-8"))
        except BaseException:
            out.close()
            tmp.unlink(missing_ok=True)
            raise
    os.replace(tmp, output)
    print(f"{output} · {len(paths)} MP4 · {output.stat().st_size / 1e6:.1f} МБ")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "movie", type=Path, help="Фильм, рядом с которым находится папка exports"
    )
    ap.add_argument("output", type=Path, help="Путь для автономной презентации .html")
    ap.add_argument(
        "--shots", type=Path, default=ROOT / "shots.json", help="Манифест фрагментов"
    )
    ap.add_argument("--exports", type=Path, help="Другой каталог с отдельными MP4")
    opt = ap.parse_args()
    build(opt.movie, opt.output, opt.shots, opt.exports)
