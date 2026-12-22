'use strict';
const $=s=>document.getElementById(s);
const symbols={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
 play:'<path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5V19M16 5V19" stroke-width="4"/>',
 prev:'<path d="M5 5V19M19 5L9 12 19 19Z"/>',next:'<path d="M19 5V19M5 5L15 12 5 19Z"/>',
 restart:'<path d="M3 5V11H9M3.4 11A9 9 0 1 1 5 18"/>',
 notes:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8H16M8 12H16M8 16H13"/>',
 full:'<path d="M3 9V4H8M3 15V20H8M21 9V4H16M21 15V20H16"/>',
 small:'<path d="M9 3V9H3M3 15H9V21M21 9H15V3M15 21V15H21"/>',
 mute:'<path d="M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10"/>',
 sound:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19"/>',
 close:'<path d="M5 5L19 19M5 19L19 5"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+symbols[k]+'</svg>';
for(const b of document.querySelectorAll('[data-icon]')){b.insertAdjacentHTML('afterbegin',svg(b.dataset.icon));if(b.title)b.setAttribute('aria-label',b.title)}
const data=JSON.parse($('chapters').textContent),v=$('movie'),app=$('app'),toc=$('toc'),startButton=$('main'),peek=$('peek');
const N=data.length,pad=n=>String(n).padStart(2,'0'),time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
let index=0,mode='idle',pace='slides',volume=.58,generation=0,pending=false,isFS=false,lastFocus,toastTimer,fstimer;
const strip=[],cards=[],tabs=[];
const iconButton=(id,shape,label)=>{const b=$(id);b.innerHTML=svg(shape);b.title=label;b.setAttribute('aria-label',label)};
function feedback(text){
 clearTimeout(toastTimer);$('status').textContent=text;$('status').hidden=false;
 toastTimer=setTimeout(()=>{$('status').hidden=true},1800)
}
function wake(){
 app.classList.remove('idle');clearTimeout(fstimer);
 if(isFS)fstimer=setTimeout(()=>{if(!toc.open)app.classList.add('idle');peek.hidden=true},2100)
}
function btn(where,label,action){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=action;where.append(b);return b}
function setGroup(i){tabs.forEach((b,j)=>b.setAttribute('aria-current',String(j===data[i].group-1)))}
function clockAt(e,i){
 const b=strip[i].getBoundingClientRect(),q=data[i];
 if(e.type==='click' && e.detail===0)return q.start;
 const ratio=Math.min(1,Math.max(0,(e.clientX-b.left)/b.width));
 return Math.min(q.hold-.44,q.start+(q.end-q.start)*ratio)
}
function preview(i,e){
 const rect=strip[i].getBoundingClientRect();peek.hidden=false;
 peek.querySelector('img').src=data[i].image;
 peek.querySelector('div').textContent=time(clockAt(e,i))+'  ·  '+data[i].title;
 peek.style.left=Math.max(6,Math.min(innerWidth-230,e.clientX-112))+'px';
 peek.style.top=Math.max(4,rect.top-peek.offsetHeight-4)+(isFS?0:scrollY)+'px'
}
const grid=$('tocBody');grid.className='tiles';
data.forEach((row,i)=>{
 const label=pad(i+1)+' · '+row.title+' · '+time(row.start);
 const first=i===0||row.group!==data[i-1].group;
 if(first){
  const g=btn($('tabs'),'Раздел «'+row.nav+'»',()=>go(i));
  g.textContent=row.nav; g.title='Начать раздел «'+row.nav+'»';tabs.push(g);
  const h=document.createElement('h2');
  h.textContent=row.nav;
  const range=document.createElement('small');
  range.textContent=time(row.start)+' – '+time(data.filter(it=>it.group===row.group).at(-1).end);
  h.append(range);grid.append(h)
 }
 const p=btn($('progress'),label,e=>{peek.hidden=true;go(i,clockAt(e,i))});
 p.style.flex=row.end-row.start;if(first&&i)p.classList.add('groupStart');
 p.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')preview(i,e)});
 p.addEventListener('pointerleave',()=>peek.hidden=true);
 strip.push(p);
 const card=btn(grid,label,()=>{toc.close();go(i)});
 card.innerHTML='<span class="pic"><img alt="" src="'+row.image+'"><span class="code">'+time(Math.round(row.end-row.start))+'</span></span><span class="row"><span class="code">'+pad(i+1)+'</span><span>'+row.title+'</span></span>';
 cards.push(card);
});
const holding=()=>mode==='hold'||mode==='end';
let activeCue=-1,lastSection=-1;
function syncText(pos){
 const idx=Math.max(0,data[index].cues.findLastIndex(c=>c[0]<=pos+.02));
 if(idx===activeCue||$('notes').hidden)return;
 activeCue=idx;
 const list=$('cueText').children;
 [...list].forEach((el,i)=>el.setAttribute('aria-current',String(i===idx)));
 const root=$('notes'),r=list[idx].getBoundingClientRect(),r0=root.getBoundingClientRect();
 root.scrollTo({top:idx?root.scrollTop+r.top-r0.top-88:0,behavior:mode==='play'?'smooth':'instant'})
}
function paint(){
 const q=data[index],last=index===N-1;
 const action=({idle:'Начать показ',pause:'Продолжить',hold:'Дальше',end:'Сначала',play:'Пауза'})[mode];
 startButton.innerHTML=svg(mode==='play'?'pause':mode==='end'?'restart':'play')+'<span>'+action+'</span>';
 startButton.title=action+' (Пробел)';startButton.setAttribute('aria-label',action);
 $('stage').setAttribute('aria-label',action+' · '+q.title);
 $('prev').disabled=index===0;$('next').disabled=last;
 $('count').textContent=pad(index+1)+' / '+pad(N);
 $('current').textContent=mode==='hold'&&!last?'Далее · '+data[index+1].title:q.title;
 $('mobileNow').innerHTML='<span>'+$('current').textContent+'</span><small>'+pad(index+1)+' / '+pad(N)+'</small>';
 $('cueNumber').textContent='Слайд '+pad(index+1)+'   ·   '+time(Math.round(q.end-q.start));
 $('cueTitle').textContent=q.title;
 if(lastSection!==index){
    lastSection=index;activeCue=-1;const block=$('cueText');block.replaceChildren();
    q.cues.forEach(([t,body])=>{
      const el=btn(block,time(t)+'  '+body,()=>go(index,t));
      el.innerHTML='<small>'+time(t)+'</small><span>'+body+'</span>';
    });
 }
 $('cueAfter').hidden=last;$('cueNext').textContent=last?'':data[index+1].title+' →';
 $('switch').value=pace;
 $('notesToggle').setAttribute('aria-pressed',String(!$('notes').hidden));
 iconButton('sound',v.muted?'mute':'sound',v.muted?'Включить музыку (M)':'Выключить музыку (M)');
 iconButton('full',isFS?'small':'full',isFS?'Выйти из полноэкранного режима (F)':'На весь экран (F)');
 for(let i=0;i<N;i++){
  const b=strip[i];b.classList.toggle('seen',i<index);b.setAttribute('aria-current',String(i===index));cards[i].setAttribute('aria-current',String(i===index));
  if(i!==index)b.style.removeProperty('--pct')
 }
 setGroup(index);tickUI();
}
function tickUI(){
 const q=data[index],pos=holding()?q.end:v.currentTime;
 $('time').textContent=time(Math.min(data[N-1].end,pos));
 syncText(pos);
 const pct=Math.max(0,Math.min(1,(pos-q.start)/(q.end-q.start)));
 strip[index].style.setProperty('--pct',100*pct+'%')
}
function finish(){
 if(mode!=='play')return;
 ++generation;v.pause();pending=false;
 mode=index===N-1?'end':'hold';
 paint()
}
const holdAt=i=>data[i].hold;
const boundary=i=>i===N-1 || pace==='slides' || (pace==='groups' && data[i+1].group!==data[i].group);
let playbackOrigin=0;
function tick(){
 if(mode!=='play'||pending||v.seeking)return;
 const now=v.currentTime;
 let updated=false;
 while(index<N-1 && now>=data[index].end&&!boundary(index)){
   index++;updated=true;
 }
 if(updated)paint();
 if(pace!=='auto'&&boundary(index)&&now>=holdAt(index)){
   const at=holdAt(index);finish();
   if(now-at>.045)v.currentTime=at;
   return
 }
 if(!v.muted){
   const easeIn=Math.max(0,(now-playbackOrigin+.02)/.19);
   const easeOut=pace!=='auto'&&boundary(index)?Math.max(0,(holdAt(index)-now)/.32):1;
   const target=volume*Math.min(easeIn,easeOut,1);
   if(Math.abs(v.volume-target)>.011)v.volume=target
 }
 tickUI()
}
function drawLoop(){if(mode!=='play')return;tick();if(mode==='play')frameId=requestAnimationFrame(drawLoop)}
let frameId=0;
function play(from){
 const k=++generation;
 pending=true;mode='play';$('status').hidden=true;
 if(typeof from==='number')v.currentTime=from;
 playbackOrigin=typeof from==='number'?from:v.currentTime;
 if(!v.muted)v.volume=.06;
 const promise=v.play();paint();wake();
 promise.then(()=>{
  if(generation!==k)return;
  pending=false;$('cover').classList.add('off');cancelAnimationFrame(frameId);drawLoop()
 }).catch(err=>{
  if(k!==generation)return;
  pending=false;mode='pause';paint();
  if(err.name==='NotSupportedError')$('error').hidden=false;
  else if(err.name!=='AbortError')feedback('Нажмите «Продолжить», чтобы запустить видео')
 })
}
function pause(){
 if(mode!=='play')return;generation++;v.pause();pending=false;mode='pause';paint();wake()
}
function go(i,stamp){
 if(i<0||i>=N)return;
 const fromHold=mode==='hold' && i===index+1;
 const skipOverlap=!fromHold && [116,240,360,380].includes(data[i].start);
 index=i;peek.hidden=true;$('notes').scrollTop=0;
 if(i!==0)$('cover').classList.add('off');
 play(stamp??(data[i].start+(skipOverlap?1.05:0)))
}
function toggle(){
 if(mode==='play')pause();
 else if(mode==='hold')go(index+1);
 else if(mode==='end'||mode==='idle')go(0);
 else play()
}
function sound(){
 v.muted=!v.muted;v.volume=volume;paint();feedback(v.muted?'Музыка выключена':'Музыка включена')
}
function selectMode(){
 pace=$('switch').value;
 paint();
 if(mode==='hold'&&!boundary(index))go(index+1);
 $('switch').blur();
 feedback({slides:'Пауза после каждого слайда',groups:'Паузы между пятью разделами',auto:'Весь фильм без пауз'}[pace])
}
function menu(){
 pause();peek.hidden=true;lastFocus=document.activeElement;toc.showModal();
 requestAnimationFrame(()=>{cards[index].focus({preventScroll:true});cards[index].scrollIntoView({block:'center',behavior:'instant'})})
}
function notes(){
 if(isFS)fullscreen();
 activeCue=-1;$('notes').hidden=!$('notes').hidden;paint()
}
function screenState(value){
 isFS=value;app.classList.toggle('screen',value);
 if(isFS)$('notes').hidden=true;
 paint();wake()
}
async function fullscreen(){
 if(isFS){
  if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});
  screenState(false)
 }else{
  screenState(true);
  if(app.requestFullscreen)try{await app.requestFullscreen({navigationUI:'hide'})}catch{}
 }
}
document.addEventListener('fullscreenchange',()=>screenState(Boolean(document.fullscreenElement)));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
v.addEventListener('ended',finish);
v.addEventListener('timeupdate',tick);
v.addEventListener('error',()=>{$('error').hidden=false});
$('stage').onclick=ev=>{if(!ev.target.closest('#error'))toggle()};
$('demo').onclick=()=>go(data.findIndex(q=>q.start===380),380.98);startButton.onclick=toggle;$('prev').onclick=()=>go(index-1);$('next').onclick=$('cueNext').onclick=()=>go(index+1);
$('replay').onclick=()=>go(index);$('chaptersButton').onclick=menu;
$('notesToggle').onclick=$('closeNotes').onclick=notes;
$('full').onclick=fullscreen;$('sound').onclick=sound;$('switch').onchange=selectMode;
$('speed').onclick=()=>{
 const speeds=[1,.85,.75,1.25];
 v.playbackRate=speeds[(speeds.indexOf(v.playbackRate)+1)%speeds.length];
 $('speed').textContent=v.playbackRate.toLocaleString('ru')+'×'
};
$('dismiss').onclick=()=>toc.close();toc.onclick=e=>{if(e.target===toc)toc.close()};
toc.onclose=()=>{if(lastFocus)lastFocus.focus({preventScroll:true});wake()};
document.addEventListener('pointermove',wake);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||toc.open||e.target.closest('select'))return;
 if(e.repeat)return;
 if(e.code==='Enter'&&e.target.closest('button')&&!isFS)return;
 const actions={
 Space:toggle,Enter:toggle,ArrowRight:()=>go(index+1),PageDown:()=>mode==='idle'?go(0):go(index+1),
 ArrowLeft:()=>go(index-1),PageUp:()=>go(index-1),KeyR:()=>go(index),
 KeyD:()=>go(data.findIndex(q=>q.start===380),380.98),KeyM:sound,KeyF:fullscreen,KeyC:menu,KeyN:notes,Home:()=>go(0),End:()=>go(N-1),
 Escape:()=>{if(isFS)fullscreen();else if(!$('notes').hidden)notes()}
 };
 if(actions[e.code]){e.preventDefault();actions[e.code]()}
});
v.volume=volume;v.muted=true;
paint();
{
const payload=$('source');
const bytes=payload.textContent.trim();
const parts=[];
for(let i=0;i<bytes.length;i+=524288){
 const decoded=atob(bytes.slice(i,i+524288)),buf=new Uint8Array(decoded.length);
 for(let j=0;j<buf.length;j++)buf[j]=decoded.charCodeAt(j);
 parts.push(buf)
}
const url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));payload.remove();parts.length=0;
v.src=url;$('save').href=url;
window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url)});
}
