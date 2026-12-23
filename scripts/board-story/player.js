let current=0,localT=0,playState='idle',auto=false,muted=true,playerTime=0,epoch=0,hideTimer=0,walk=null;
const vis=key=>key==='bank'?$('mBank'):key==='grocery'?$('mGrocery'):null;
function drawFrame(info,t){
 const {key,len}=info;
 const video=vis(key);
 film.hidden=!!video||key==='studio';$('studio').hidden=key!=='studio';
 $('mBank').hidden=key!=='bank';$('mGrocery').hidden=key!=='grocery';
 if(video)return;
 if(key==='studio'){paintStudio($('studio'),t,A);return}
 c.setTransform(film.width/1600,0,0,film.height/900,0,0);
 c.globalAlpha=1;c.lineCap='round';c.lineJoin='round';
 if(key==='guided'||key==='self')route(t,key,len);else if(key==='close')closeStory(t);else window[key](t);
}
function resize(){ $('box').style.transform='scale('+Math.min(innerWidth/1600,innerHeight/900)+')'}
addEventListener('resize',resize);resize();
window.capture=(i,t)=>{
 if(film.width!==1600){film.width=1600;film.height=900}
 document.body.classList.add('clean');$('bar').hidden=true;$('veil').hidden=true;
 drawFrame(reel[i],t);return reel[i].key==='studio'?'':film.toDataURL('image/jpeg',.939).split(',')[1]
};
function blobVideo(id,v){
 let a=$(id).textContent,parts=[];
 a=a.substring(a.indexOf(',')+1);
 for(let i=0;i<a.length;i+=524288){
 const dec=atob(a.substring(i,i+524288)),bytes=new Uint8Array(dec.length);
 for(let j=0;j<bytes.length;j++)bytes[j]=dec.charCodeAt(j);
 parts.push(bytes)
 }
 v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));$(id).remove()
}
async function init(){
 blobVideo('srcBank',$('mBank'));blobVideo('srcGrocery',$('mGrocery'));
 await Promise.all([document.fonts.load('700 32px Onest','Отчёт Freedom'),document.fonts.load('450 26px Onest','Отчёт Freedom'),...Object.entries(A).map(([k,url])=>{let im=imgs[k]=new Image;im.src=url;return im.decode()})]);
 await document.fonts.ready;drawFrame(reel[0],0);$('loading').hidden=true;window.ready=true;if(typeof controls==='function')controls()
}
init().catch(err=>{$('loading').innerText='Ошибка чтения презентации. Обновите страницу.';console.error(err)})

const ico={
 menu:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 prev:'<path d="M6 6v12M19 5 9 12l10 7Z"/>',next:'<path d="M18 6v12M5 5l10 7-10 7Z"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',play:'<path d="m6 4 13 8-13 8Z" fill="currentColor"/>',
 repeat:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 live:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8m-4-3v3m-1-6V8l6 3.5Z"/>',
 mute:'<path d="M11 5 6 9H3v6h3l5 4Zm5 5 5 5m0-5-5 5"/>',sound:'<path d="M11 5 6 9H3v6h3l5 4Zm4 4q3 3 0 6m3-9q6 6 0 12"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ico[k]+'</svg>',two=n=>String(n).padStart(2,'0'),sec=n=>Math.floor(n/60)+':'+two(Math.floor(n%60));
let lastTick=0,layoutState='',arrows=[],entries=[];
const qNow=()=>reel[current];
function wake(){
 if(!window.ready)return;
 clearTimeout(hideTimer);
 document.body.classList.remove('clean');
 if(playState!=='idle'&&$('agenda').hidden&&$('live').hidden)hideTimer=setTimeout(()=>{if(!$('bar').matches(':hover'))dark()},2350)
}
function dark(){clearTimeout(hideTimer);document.body.classList.add('clean')}
function controls(){
 for(let [k,v] of Object.entries({chapters:'menu',prev:'prev',next:'next',full:'full',repeat:'repeat',liveOpen:'live'}))$(k).innerHTML=svg(v);
 parts.forEach((name,id)=>{
   let block=document.createElement('article');block.innerHTML='<h2>'+two(id+1)+' &nbsp; '+name+'</h2>';$('list').append(block);
   for(const q of reel.filter(x=>x.chapter===id+1)){
    let node=document.createElement('button');node.innerHTML='<i>'+two(q.i+1)+'</i> '+q.title+' <small>'+sec(Math.round(q.len))+'</small>';
    node.onclick=()=>goTo(q.i);block.append(node);entries.push(node);
    const item=document.createElement('button');item.title=two(q.i+1)+' · '+q.title;item.setAttribute('aria-label',item.title);
    if(q.i&&reel[q.i-1].chapter!==id+1)item.style.marginLeft='5px';
    item.onclick=()=>goTo(q.i);$('timeline').append(item);arrows.push(item)
   }
 });
 $('prev').onclick=()=>goTo(current-1);$('next').onclick=forward;
 $('repeat').onclick=()=>goTo(current);$('play').onclick=toggle;
 $('full').onclick=full;$('liveOpen').onclick=openLive;$('demoLink').onclick=openLive;
 $('back').onclick=closeLive;$('dismiss').onclick=agenda;$('chapters').onclick=agenda;
 $('autoLink').onclick=()=>{auto=!auto;sync()};$('mode').onclick=()=>{auto=!auto;sync();wake()};
 $('sound').onclick=sound;$('caseGo').onclick=()=>goTo(12);
 $('screen').onclick=toggle;
 $('bar').onmouseleave=wake;window.addEventListener('pointermove',ev=>{if(ev.pointerType!=='touch'&&$('live').hidden)wake()});
 document.addEventListener('fullscreenchange',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 document.addEventListener('keydown',key);
 $('row').addEventListener('click',ev=>{if(ev.target.closest('button'))ev.target.closest('button').blur()});
 sync()
}
function sync(){
 const q=qNow(),playing=playState==='play',hold=playState==='hold';
 let label=({idle:'Начать показ',play:'Пауза',pause:'Продолжить',hold:'Дальше',end:'Сначала'})[playState];
 $('play').innerHTML=svg(playing?'pause':playState==='end'?'repeat':'play')+'<span id="label">'+label+'</span>';
 $('index').textContent=two(current+1)+' / '+reel.length;
 $('name').textContent=hold?'Далее · '+reel[current+1].title:q.title;
 $('prev').disabled=current===0;$('next').disabled=current===reel.length-1&&playState==='end';
 $('mode').textContent=auto?'Автопоказ':'По клику';$('mode').title='Изменить режим показа';
 $('autoLink').textContent=auto?'Включить паузы':'Включить автопоказ';
 $('sound').innerHTML=svg(muted?'mute':'sound');$('sound').setAttribute('aria-label',muted?'Включить звук кейса':'Выключить звук кейса');
 entries.forEach((n,i)=>n.classList.toggle('here',i===current));
 arrows.forEach((n,i)=>{n.style.setProperty('--p',i<current?'100%':'0%');n.classList.toggle('now',i===current)});
 clockUI()
}
function clockUI(){
 if(!arrows[current])return;
 let total=qNow().len;
 $('clock').textContent=sec(Math.min(Math.round(total),Math.round(localT)))+' / '+sec(Math.round(total));
 arrows[current].style.setProperty('--p',limit(localT/total)*100+'%')
}
function full(){
 try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}catch{}
}
function sound(){muted=!muted;$('mGrocery').muted=muted;sync();wake()}
function pause(){
 if(playState!=='play')return;
 epoch++;const v=vis(qNow().key);if(v)v.pause();
 playState='pause';sync();wake()
}
function forward(){
 if(playState==='idle')return goTo(0);
 if(playState==='end')return goTo(0);
 if(current<reel.length-1)goTo(current+1);
 else {pause();localT=qNow().len;playState='end';drawFrame(qNow(),localT);sync()}
}
function toggle(){
 if(playState==='idle'){if(!document.fullscreenElement)full();goTo(0)}
 else if(playState==='play')pause();
 else if(playState==='pause')goTo(current,localT);
 else forward()
}
function finish(){
 let m=vis(qNow().key);if(m)m.pause();
 localT=qNow().len;epoch++;
 if(auto&&current<reel.length-1){goTo(current+1);return}
 playState=current===reel.length-1?'end':'hold';sync()
}
function frame(serial,now){
 if(serial!==epoch||playState!=='play')return;
 let q=qNow(),movie=vis(q.key);
 if(movie){
  if(!movie.seeking)localT=Math.max(0,movie.currentTime-q.start);
  if(auto&&q.key==='grocery'&&current<17&&localT>=q.len){
   current++;localT-=q.len;sync()
  }else if(movie.ended||localT>=q.len-.024){finish();return}
 }else{
  localT=Math.min((now-playerTime)/1000,q.len);
  drawFrame(q,Math.max(0,localT));
  if(localT>=q.len){finish();return}
 }
 if(now-lastTick>120){clockUI();lastTick=now}
 requestAnimationFrame(t=>frame(serial,t))
}
function goTo(i,t=0){
 if(i<0||i>=reel.length)return;
 if(!$('live').hidden)closeLive();
 $('agenda').hidden=true;
 const prev=vis(qNow().key);if(prev)prev.pause();
 const serial=++epoch;current=i;localT=t;playState='play';let q=qNow(),m=vis(q.key);
 sync();drawFrame(q,t);dark();
 if(m){
  m.muted=muted||q.key==='bank';
  if(Math.abs(m.currentTime-q.start-t)>.018||m.ended)m.currentTime=q.start+t;
  m.play().then(()=>{if(serial===epoch)requestAnimationFrame(n=>frame(serial,n))}).catch(err=>{if(serial===epoch){console.warn(err);pause()}})
 }else{playerTime=performance.now()-t*1000;requestAnimationFrame(n=>frame(serial,n))}
}
function agenda(){
 if($('agenda').hidden){
  pause();$('agenda').hidden=false;wake();entries[current].scrollIntoView({block:'nearest'})
 }else{$('agenda').hidden=true;wake()}
}
function openLive(){
 pause();$('agenda').hidden=true;$('live').hidden=false;wake();
 if(!walk){
  walk=document.createElement('iframe');walk.title='Product Layer — интерактивный кабинет';
  walk.setAttribute('sandbox','allow-scripts');
  const raw=atob($('cabinet').textContent.trim()),bytes=new Uint8Array(raw.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
  const safety='<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; script-src &apos;unsafe-inline&apos; &apos;unsafe-eval&apos; data: blob:; img-src data: blob:; media-src data: blob:; font-src data:; style-src &apos;unsafe-inline&apos; data:; connect-src &apos;none&apos;; form-action &apos;none&apos;;">'+
  '<scr'+'ipt>document.addEventListener("keydown",e=>{if(e.key==="Escape")parent.postMessage("cabinet-return","*")});</scr'+'ipt>';
  const fonts='<style>'+$('localfont').textContent+'</style>';
  // Give the isolated srcdoc a local history. Browsers forbid replacing
  // about:srcdoc with a relative URL and may otherwise reload the mock.
  const router='<scr'+'ipt>'+function simulatedNavigation(){
   let pos=0, entries=[{state:null,hash:''}];
   const location={origin:'https://cabinet.invalid',href:'https://cabinet.invalid/',hash:''};
   function set(state,path){
     if(path)location.hash=path.slice(path.indexOf('#'));
     entries[pos]={hash:location.hash,state}
   }
   const history={
     get state(){return entries[pos].state},
     replaceState(state,_,path){set(state,path)},
     pushState(state,_,path){pos++;entries.length=pos;set(state,path)},
     go(d){pos=Math.max(0,Math.min(entries.length-1,pos+d));location.hash=entries[pos].hash;window.dispatchEvent(new Event('popstate'))}
   };
   window.mockWindow={document,history,location,addEventListener:window.addEventListener.bind(window),removeEventListener:window.removeEventListener.bind(window)}
  }.toString()+';simulatedNavigation();</scr'+'ipt>';
  const cabinet=new TextDecoder().decode(bytes)
   .replace(/<link [^>]*https:\/\/fonts\.[^>]*>/g,'')
   .replace('return M(t,n,r,e)}function T','return M(t,n,r,{...e,window:window.mockWindow})}function T')
   .replace('li(ui);return e===','li(ui)||"dark";return e===');
  walk.srcdoc=cabinet.replace('<head>','<head>'+safety+fonts+router);
  $('live').appendChild(walk)
 }
}
window.addEventListener('message',ev=>{if(walk&&ev.source===walk.contentWindow&&ev.data==='cabinet-return')closeLive()});
function closeLive(){$('live').hidden=true;window.focus();wake()}
function key(e){
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(!$('live').hidden){if(e.key==='Escape'||e.code==='KeyD')closeLive();return}
 if(!$('agenda').hidden){if(e.key==='Escape'||e.code==='KeyC')agenda();return}
 if(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.code==='Space'))return;
 const map={Space:toggle,Enter:toggle,ArrowRight:forward,PageDown:forward,ArrowLeft:()=>goTo(current-1),PageUp:()=>goTo(current-1),KeyC:agenda,KeyD:openLive,KeyF:full,KeyR:()=>goTo(current),KeyM:sound,Home:()=>goTo(0),End:()=>goTo(reel.length-1),KeyH:()=>document.body.classList.contains('clean')?wake():dark()};
 if(map[e.code]){e.preventDefault();map[e.code]()}
}
