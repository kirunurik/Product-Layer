// Time in seconds. All animation is a pure function of local scene time.
const parts=['Результаты SuperApp','Проблема масштаба','Интеграция','CVM и аналитика','Дизайн-система','Интеграционная шина','Продуктовая экспертиза','Эффект и планы'];
const reel=[
[1,'Масштаб SuperApp','opening',19],
[1,'Что происходит после первого визита','usage',17],
[1,'Банковские продукты','bank',26.85],
[1,'Новые сервисы','launch',13],
[2,'Очередь на запуск','queue',16],
[2,'Как устроен Product Layer','layers',16],
[3,'Новый партнёр с сопровождением','guided',26],
[3,'Самостоятельный выпуск функции','self',25],
[3,'За счёт чего сокращается срок','speed',13],
[4,'От данных до кампании','profile',18],
[4,'Демо · 70 участников СД','segment',16],
[4,'Демо · предложение и отклик','push',16],
[4,'Freedom Grocery · аудитория','grocery',15,0],
[4,'Первые и повторные заказы','grocery',17,15],
[4,'Привлечение и возврат','grocery',25,32],
[4,'Результаты push-кампаний','grocery',24,57],
[4,'Размещения и путь покупателя','grocery',27,81],
[4,'Итог Freedom Grocery','grocery',5.55,108],
[5,'Как ускорить сборку экрана','design',14],
[5,'Демо · сборка витрины Arbuz','studio',20],
[6,'Подключение через Boxo','bus',17],
[7,'Как передать опыт следующей команде','fest',16],
[8,'Что меняется в 2027 году','plan',19],
[8,'Масштабирование экосистемы','close',14]
].map(([chapter,title,key,len,start=0],i)=>({chapter,title,key,len,start,i}));
const $=id=>document.getElementById(id),film=$('movie'), c=film.getContext('2d',{alpha:false}),imgs={};
const W=1600,H=900,PI=Math.PI,TAU=PI*2,soft='#acc4c0',white='#f5fbf8',mint='#74ffbb',jade='#23ec91',gold='#ffca8a',aqua='#6cddff';
const limit=n=>Math.min(1,Math.max(0,n)),mix=(a,b,t)=>a+(b-a)*t;
function e(t,a=0,d=1){const x=limit((t-a)/d);return x*x*(3-2*x)}
function out(t,a=0,d=1){return 1-Math.pow(1-limit((t-a)/d),3)}
function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
function pct(n){return n.toFixed(1).replace('.',',')+'%'}
function save(x=0,y=0,s=1,rot=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(rot)}
function end(){c.restore()}
function alpha(a,fn){if(a<=0)return;c.save();c.globalAlpha*=limit(a);fn();end()}
function go(t,start,fn,d=.85){let q=out(t,start,d);if(!q)return;save(0,30*(1-q));alpha(q,fn);end()}
function txt(str,x,y,z=32,col=white,weight=560,max=1600,align='left',space=-.035){
 c.font=weight+' '+z+'px Onest,Arial,sans-serif';c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;
 c.letterSpacing=(space*z)+'px';c.fillText(str,x,y,max)
}
const center=(s,x,y,z,col=white,w=640,max=1460)=>txt(s,x,y,z,col,w,max,'center');
function line(x,y,X,Y,col='#294238',wid=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=wid;c.stroke()}
function rr(x,y,w,h,r=0,col='#15231f',border=null,width=1){if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(col){c.fillStyle=col;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}}
function dot(x,y,r,col){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
function gradient(x,y,X,Y,...cols){const g=c.createLinearGradient(x,y,X,Y);cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a));return g}
function glow(x,y,r,col='#1ef6a3',strength=.3){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.45,col+'62');g.addColorStop(1,col+'00');
 alpha(strength,()=>{c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)})
}
function image(k,x,y,w,h,cover=false){
 let im=imgs[k]; if(!im||!im.naturalWidth)return;
 const r=(cover?Math.max:Math.min)(w/im.width,h/im.height);
 c.drawImage(im,x+(w-im.width*r)/2,y+(h-im.height*r)/2,im.width*r,im.height*r)
}
function cut(k,x,y,w,h,r=0){save();rr(x,y,w,h,r,'#0B1110');c.clip();image(k,x,y,w,h,true);end()}
function halo(t,x,y,r,color=mint){glow(x,y,r*5,color,.28);dot(x,y,r*1.5,'#ffffff33');dot(x,y,r,color);dot(x,y,r*.47,white)}
function backdrop(t,k=0){
 c.fillStyle='#040908';c.fillRect(0,0,W,H);
 glow(1370+95*Math.cos(.37*t),240+90*Math.sin(.41*t),755,'#08794f',.29);glow(280,890,800,'#074837',.2);
 for(let i=0;i<16;i++){
  let j=i*151.41+k*81;let u=(j+19*t)%2150-260,v=470+365*Math.sin(t*.24+j)+115*Math.sin(j*2.7);
  if(i%5===0){glow(u,v,140+80*Math.cos(j),i%2?'#10b887':'#268f73',.056)}
  else dot(u,v,1.3+Math.sin(j),'#9effd03b')
 }
}
function brand(tag){image('brand',74,39,315,42);txt(tag,1520,70,22,'#b7cec6',500,865,'right',-.005)}
function sub(s,x=84,y=826,max=1430){txt(s,x,y,21,'#9db6ad',450,max,'left',-.008)}
function cap(s,x=84,y=192,col=mint,z=20){dot(x+4,y-8,3.6,col);txt(s.toUpperCase(),x+21,y,z,col,650,1340,'left',.1)}
function ring(x,y,r,v,col=mint,w=10,a=-PI/2){
 if(v<=0)return;c.beginPath();c.arc(x,y,r,a,a+v*TAU);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()
}
function device(k,x,y,w,theta=0){
 save(x,y,1,theta);const h=w*2.105;
 glow(0,24,w*1.2,'#057852',.21);
 rr(-w*.5-4,-h*.5+1,w+8,h+7,w*.143,gradient(-w/2,-h/2,w/2,h/2,'#39443f','#e5ece6','#323636','#929d98','#1c2221'));
 rr(-w*.5,-h*.5,w,h,w*.14,'#020404');
 cut(k,-w*.5+8,-h*.5+8,w-16,h-16,w*.118);rr(-w*.14,-h*.5+14,w*.28,w*.069,40,'#040605');
 end()
}
function platform(t,x,y,size){
 save(x,y,size);
 glow(0,-150,495,'#15d281',.29);
 for(let i=0;i<4;i++){
  let ry=102-i*1.4,rx=308-i*8,v=-i*16;
  c.beginPath();c.ellipse(0,v,rx,ry,0,0,TAU);
  c.fillStyle=gradient(-rx,0,rx,0,'#05281e','#107e56','#052118','#093127','#15a871','#034c31');c.fill();
  c.strokeStyle='#5de8a3a0';c.lineWidth=1.5;c.stroke()
 }
 for(let i=0;i<3;i++){
  let u=t*.75+i*2.094;glow(285*Math.cos(u),-48+97*Math.sin(u),27,'#5affb6',.48)
 }
 end()
}
function cloud(t,x,y,q=1){
 for(let i=0;i<110;i++){
  let f=i*137.76,r=130+i*2.73,theta=f+t*(.12+i*.00031),u=x+Math.cos(theta)*r,v=y+.62*Math.sin(theta)*r+80*Math.cos(f*.13);
  let b=(.5+.5*Math.sin(t*.9+i*1.7))*q;
  if(i%17==0)glow(u,v,32,'#1ddba6',b*.29);
  alpha(b*.62,()=>dot(u,v,1+i%3*.55,mint))
 }
}
function kpi(x,y,a,b,z=54,m=395,col=mint){
 txt(a,x,y,z,col,720,m);txt(b,x,y+45,26,soft,490,m)
}
function opening(t){
 const g=e(t,5.1,1.15),u=e(t,12.9,1.1);
 backdrop(t);brand('Совет директоров   /   2026');
 alpha(1-g,()=>{
  save(-g*300,0);cloud(t,1180,465);
  cap('Итоги 2026 года',82,232);
  txt('Freedom',72,404,145,white,740,745);txt('SuperApp',72,547,145,gradient(80,440,741,520,'#87ffd9','#36f186'),740,765);
  line(86,616,203+251*out(t,0,4),616,'#8effbb81',2);
  txt('Как ускорить запуск новых сервисов',84,686,35,white,520,748);
  txt('и помочь партнёрам расти',84,734,35,soft,500,732);
  save(1183+23*Math.sin(t*.52),453+13*Math.cos(t*1.1),.93+.027*t,-.065+.014*t);
  glow(0,0,430,'#13e77c',.23);image('hero',-374,-352,761,704);end();end();
 });
 if(!g)return;
 alpha(g,()=>{
  save(170*(1-g));cap('Аудитория  /  1 декабря 2026');
  txt(fmt(mix(5184529,7274579,out(t,5.65,5.8))),74,365,117,mint,730,703);
  txt('зарегистрированных пользователей',85,428,37,white,550,696);
  go(t,8,()=>kpi(84,589,'+40,3%','с 1 марта 2026 года',65,560));
  go(t,10,()=>sub('За девять месяцев к SuperApp присоединились ещё 2 090 050 человек.',85,823,1220));
  alpha(1-u,()=>{
   const v=[5184529,5392509,5547403,5677107,5811631,5934948,6343421,6797185,7143847,7274579],q=e(t,5.45,5.7)*9;
   for(let j=0;j<4;j++)line(818,271+j*117,1519,271+j*117,'#264334');
   const pts=v.map((a,i)=>[831+i*74,620-(a-v[0])*.00016]);
   let n=Math.floor(q),pp=pts.slice(0,n+1);
   if(n<9)pp.push(pts[n].map((a,k)=>mix(a,pts[n+1][k],q-n)));
   let [x,y]=pp[pp.length-1];c.beginPath();c.moveTo(831,620);pp.forEach(p=>c.lineTo(...p));
   c.lineWidth=4;c.strokeStyle=mint;c.stroke();c.lineTo(x,643);c.lineTo(831,643);c.fillStyle=gradient(831,230,831,646,'#36fe8d66','#34eb9610');c.fill();
   pp.forEach(([a,b])=>dot(a,b,5,mint));halo(t,x,y,8);
   txt('5,18 млн',819,586,24,white,590);
   go(t,10.6,()=>txt('7,27 млн',1502,249,30,mint,630,209,'right'));
   ['Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'].forEach((m,i)=>center(m,831+i*74,695,20,soft,480))
  });
  alpha(u,()=>{
   save((1-u)*170,0);line(815,233,815,693,'#80edbd53',2);
   kpi(894,298,fmt(4051500*out(t,13.25,1.6)),'активны за месяц · MAU',61,565,white);
   kpi(894,472,fmt(1074830*out(t,13.7,1.7)),'в среднем за день · DAU за 30 дней',61,600,white);
   go(t,15.1,()=>kpi(894,645,'1-е место','в App Store и Google Play',57,565,mint));end()
  });end()
 })
}
function usage(t){
 backdrop(t);brand('Результаты   /   Lifestyle');
 const u=e(t,8,1.1);
 alpha(1-u,()=>{save(-u*420);cap('Моё здоровье   /   iDoctor');
  txt('Кто дошёл до покупки?',81,285,65,white,680,980);
  let q=out(t,.7,2.8);
  kpi(78,471,pct(15.7*q),'посетителей iDoctor стали покупателями',123,822);
  go(t,2.45,()=>kpi(84,659,'80 749','посетителей',52,277,white));
  go(t,3.15,()=>kpi(403,659,'12 673','покупателя',52,259,white));
  go(t,3.8,()=>kpi(694,659,'18 203','покупки',52,271,white));
  sub('Апрель — начало декабря 2026 года. Посетители и покупатели учтены без повторов.',84,827,1020);
  device('health',1256+270*(1-out(t,0,1.1)),467+8*Math.sin(t),323,-.075+.016*t);end()
 });
 alpha(u,()=>{save(185*(1-u));cap('Arbuz   /   Возврат за покупкой');
  txt('Кто вернулся в октябре?',80,285,70,white,670,1300);
  txt('Среди тех, кто покупал в январе 2026 года',82,349,34,soft,460);
  [[66.5,'С подпиской Friends'],[34.9,'Без подписки']].forEach(([v,l],i)=>{
    let y=486+i*155,q=out(t,9+i*.65,2.8);
    txt(l,85,y,32,white,580,413);
    rr(491,y-41,810,47,7,'#152a23');rr(491,y-41,810*v/100*q,47,7,i?'#84b1a4':gradient(491,0,1110,0,'#169b69','#81ffbe'));
    txt(pct(v*q),1515,y+4,58,i?white:mint,700,192,'right')
  });
  sub('Группы определены по подписке в январе. Между покупками могли быть перерывы.');end()
 })
}
const icons=['annuity','jurek','my-comfort','kasko-pro','esim-2','hotels','freedom-food','chess','health','privileges','freedom-lenta','freedom-restaurant','surveys','afisha-p2p'];
function launch(t){
 backdrop(t);brand('Результаты   /   Новые сервисы');
 let u=e(t,6.4,1.35);const names=['Аннуитет','Jurek','My Comfort','КАСКО PRO','eSIM 2.0','Отели','Freedom Food','Шахматы','Моё здоровье','Привилегии','Freedom Lenta','Рестораны','Опросы','Ticketon P2P'];
 alpha(1-u,()=>{cap('Запуски 2026 года');txt('14',72,404,193,mint,740);
  txt('новых сервисов',82,483,54,white,650,535);
  txt('за год',82,547,54,white,650);
  go(t,3.1,()=>txt('25 запусков за два года',85,700,32,soft,500,553))});
 alpha(u,()=>{cap('У одного клиента — много задач',84,207);txt('Что нужно,',80,351,79,white,680);txt('чтобы запустить',80,445,79,white,680,727);txt('следующий сервис?',80,539,79,mint,680,737);
  go(t,9,()=>txt('Каждый запуск проходит через команды банка.',84,671,29,soft,500,728))});
 let cx=1128+u*65,cy=472;glow(cx,cy,430,'#096849',.6);
 for(let i=0;i<14;i++){
  let q=out(t,.1+i*.21,1.1),ang=i*TAU/14+t*.105,sz=mix(105,85,u)*q;
  let x=mix(690+(i%5)*178+(i>9?86:0),cx+296*Math.cos(ang),u),y=mix(248+Math.floor(i/5)*213,cy+297*Math.sin(ang),u);
  save(mix(cx,x,q),mix(cy,y,q)+4*Math.sin(t+i),1,(1-q)*.6);
  if(sz>1)image('i/'+icons[i],-sz/2,-sz/2,sz,sz);
  alpha((1-u)*q,()=>center(names[i],0,87,21,white,510,157));end()
 }
 alpha(u,()=>image('home',cx-125,cy-214,250,428))
}


function queue(t){
 backdrop(t);brand('Масштабирование   /   Текущая модель');
 const u=e(t,8.6,1.15);
 cap('Запуск партнёра');
 txt('Партнёров больше. Очередь одна.',80,278,75,white,690,1440);
 const labels=['Интеграция','Технический аудит','Безопасность','Путь клиента','Дизайн','Аналитика','CVM','Тестирование'];
 const tasks=['Подключить сервисы','Проверить архитектуру','Защитить данные','Упростить заказ','Сохранить общий стиль','Проверить события','Настроить коммуникации','Проверить релиз'];
 for(let i=0;i<8;i++){
  let a=out(t,.19+i*.42,.87),x=98,y=360+i*58;
  alpha(a,()=>{
   txt(u>.5?tasks[i]:labels[i],x-48*(1-a),y,26,i==Math.floor(t*1.1)%8?mint:white,550,357);
   const cy=y-8;
   let p=p=>[mix(485,935,p),cy+(548-cy)*p*p*(3-2*p)];
   c.beginPath();c.moveTo(485,cy);c.bezierCurveTo(660,cy,737,548,935,548);c.strokeStyle='#29684f';c.lineWidth=1.6;c.stroke();
   for(let j=0;j<4;j++){let b=(t*.24+i*.153+j*.25)%1;let [px,py]=p(b);dot(px,py,2+2*b,mint);if(j===2)glow(px,py,25,jade,.45)}
  })
 }
 glow(929,551,172,'#ffa953',.22);line(935,494,935,605,gold,3);
 for(let i=0;i<4;i++)alpha(e(t,3+i,.5),()=>dot(945+i*17,548,5,gold));
 alpha(1-u,()=>{txt('SuperApp',1090,487,51,white,660);txt('и банк',1090,549,51,white,660);
  txt('Одни и те же эксперты',1090,627,27,soft);txt('в каждом запуске',1090,664,27,soft)});
 alpha(u,()=>{kpi(1050,529,'3–4 месяца','на типовую интеграцию',65,460,gold);txt('Партнёрам нужна помощь',1051,639,26,white);txt('на разных этапах.',1051,676,26,white)});
}
function slab(x,y,w,h,t,i,fill){
 save(x,y);c.scale(1,h/w);c.rotate(PI/4);let d=w*.72;
 rr(-d/2+8,-d/2+8,d,d,42,'#093c29','#63e5b267',2);
 rr(-d/2,-d/2,d,d,42,fill||gradient(-d/2,-d/2,d/2,d/2,'#afffe0','#289d77','#064931'),'#beffe5c9',2.5);
 end();
}
function layers(t){
 backdrop(t);brand('Product Layer   /   Модель работы');
 let q=e(t,6.2,1.2);
 const x=mix(801,1130,q),y=mix(435,447,q);
 cloud(t,x,y,.85);glow(x,y,545,'#006d50',.5);
 alpha(1-q,()=>{
  center('Что можно передать партнёру?',800,178,68,white,650);
  go(t,3,()=>center('Подготовку релиза и самопроверку по правилам банка.',800,786,37,mint,560,1390))
 });
 for(let j=3;j>=0;j--){
  let a=out(t,.45*(3-j),1.25),v=y+mix(73,116,q)*(j-1.5)-161*(1-a)+Math.sin(t*1.48-j*.69)*7;
  alpha(a,()=>{
   slab(x,v,509-44*q,230,t,j,gradient(x-220,v-104,x+20,v+128,['#aaffde','#77ffbf','#61dcaa','#0fae86'][j],['#22a77b','#06684c','#17533f','#06362c'][j]));
   alpha(q,()=>{line(x-150,v+3,x-305,v+3,'#b1ffdaaa',1);dot(x-150,v+3,4,mint);
    txt(['Запуск','CVM и аналитика','Дизайн','Экспертиза'][j],x-323,v+10,26,white,600,253,'right')})
  })
 }
 alpha(q,()=>{
  cap('Решение');txt('Product',78,328,109,white,715);txt('Layer',78,438,109,mint,715);
  txt('Один кабинет',83,554,41,white,640);
  txt('для первого запуска',84,617,35,soft);txt('и развития сервиса.',84,660,35,soft);
  go(t,9.7,()=>{line(84,755,1515,755,'#426352');txt('Общая основа',84,815,27,mint,620);txt('Шина Boxo',459,815,27,white,610);txt('Стандарты и чек-листы',830,815,27,white,610);txt('База знаний',1516,815,27,white,610,320,'right')})
 });
}
function pointer(x,y,p=0,hit=0){
 if(hit>0&&hit<1)alpha(1-hit,()=>ring(x,y,14+hit*45,1,mint,3));
 save(x,y,1-p*.21,-.25);c.shadowColor='#000a';c.shadowBlur=10;c.fillStyle='white';c.strokeStyle='#051814';c.lineWidth=2;
 c.beginPath();[[0,0],[0,31],[8,24],[14,36],[20,33],[14,21],[25,21]].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.stroke();c.fill();end()
}
function route(t,type,duration){
 const guided=type==='guided',frames=routes[type],intro=3.65;
 const step=(duration-intro)/5;
 if(t<intro+.75){
  backdrop(t);brand('Product Layer   /   Демо кабинета');
  cap(guided?'01    С сопровождением':'02    Самостоятельно',84,239);
  txt(guided?'Маркетплейс':'Продукты',75,416,125,white,720,1062);
  txt(guided?'Первый запуск с экспертом банка':'Повтор заказа в один клик',80,535,55,mint,600,1107);
  go(t,.55,()=>txt(guided?'Как исправить замечание и пройти проверку?':'Как выпустить новую функцию без ожидания?',84,659,32,soft));
  glow(1300,448,318,'#13ad78',.27);
  if(guided){image('layer',1085,200,425,491)}else{image('groceries/icon.png',1130,266,365,365)}
 }
 if(t<intro)return;
 const q=(t-intro)/step;let i=Math.min(4,Math.floor(q)),f=limit(q-i),row=frames[i];
 function show(j,p){
  let k=frames[j],img=imgs['route/'+k.file],target=k.click||[.63,.5];
  let z=j==4?1:1+.17*e(p,.05,.74),x=limit((target[0]-.15)/.7),y=limit((target[1]-.17)/.66);
  save(-x*W*(z-1),-y*H*(z-1),z);c.drawImage(img,0,0,1600,900);
  if(k.click){
   let b=e(p,.23,.49);
   alpha(e(p,.06,.13),()=>pointer(mix(1240+Math.cos(j)*160,W*target[0],b),mix(331+Math.sin(j)*175,H*target[1],b)-Math.sin(b*PI)*62,e(p,.76,.065)-e(p,.825,.07),limit((p-.84)/.16)))
  }
  end()
 }
 if(i&&f<.105)show(i-1,1);
 alpha(i?e(f,0,.105):e(t,intro,.7),()=>show(i,f))
}
function speed(t){
 backdrop(t);brand('Интеграция   /   Целевая модель');cap('Срок типовой интеграции');
 const u=e(t,5.6,1.5);
 txt('3–4 месяца',80,315,85,soft,640,720);alpha(u,()=>{txt('→',830,307,88,mint,470);txt('1 месяц',1006,316,101,mint,740,503);txt('цель',1012,376,28,soft)});
 const names=['Документы и аудит','Дизайн и контент','Доступы к аналитике','Интеграция и тест'];
 for(let i=0;i<4;i++){
  const n=out(t,.65+i*.62,1.22),x=mix(515+i*158,515+[0,36,41,307][i],u),w=mix([430,435,371,530][i],[286,296,125,275][i],u),y=432+i*76;
  alpha(n,()=>{txt(names[i],83,y+23,27,white,520,398);rr(515,y,1004-411*u,25,18,'#192b24');rr(x,y,w*n,25,14,gradient(x,0,x+w,0,'#039266','#84ffc2'))})
 }
 go(t,7.6,()=>{line(1100,410,1100,723,'#8fffc273',2);txt('Одна заявка',1151,493,30,white,600);txt('на пять систем',1151,533,30,white,600);txt('Цель по доступам',1151,618,23,soft);txt('3–5 дней',1151,677,47,mint,720)});
 sub('Работы идут параллельно. Длины полос условны. Проверки безопасности и качества сохраняются.')
}
function profile(t){
 backdrop(t);brand('CVM и аналитика   /   Freedom Profile');let u=e(t,8.25,1.18);
 alpha(1-u,()=>{
  cap('После запуска');txt('Кому предложить первый заказ?',80,275,70,white,650,1450);
  [0,1,2].forEach(i=>{
   const y=400+i*122;
   go(t,.4+.48*i,()=>{txt(['Данные банка','События SuperApp','Покупки у партнёра'][i],84,y,31,white,540);line(418,y-8,723,518,'#387464',1.3);
    let v=(t*.44+i*.33)%1;halo(t,mix(418,723,v),mix(y-8,518,v),5)})
  });
  glow(827,516,292,'#0ac87e',.32);ring(827,516,136,1,'#244d39',1.5);ring(827,516,151,out(t,1,2.9),mint,3);
  center('23',827,532,92,mint,730);center('витрины',827,580,27,white,600);
  go(t,3.25,()=>{line(1000,516,1133,516,'#73ce9a',2);halo(t,1000+(t*.6%1)*133,516,6);txt('Один профиль',1172,513,40,white,620,348);txt('и одна аудитория',1172,565,32,soft,490,348)});
  sub('Действующие витрины на 23 ноября 2026 года. Партнёр работает с доступными ему сегментами.')
 });
 alpha(u,()=>{
  cap('Запуск массовой кампании');txt('11–15 дней',74,364,108,soft,650,682);
  go(t,9.3,()=>{txt('→',779,353,86,mint,440);txt('2–3 дня',947,361,129,mint,750,592)});
  ['Аудитория','Согласование','Результат'].forEach((a,i)=>{
   let x=87+i*488;
   go(t,10+i*1.1,()=>{
    line(x,489,x+440,489,'#366d56',1.5);txt(a,x,558,33,mint,630);txt(['Вместо ручной выборки','Вместо писем и чатов','Вместо ручной выгрузки'][i],x,630,26,soft,490,433);
    txt(['Конструктор сегментов','Одна заявка','Отчёт на следующий день'][i],x,698,30,white,620,436)
   })
  });
  sub('Покажем на примере аудитории из 70 участников Совета директоров.')
 })
}
function person(x,y,color,a=1){
 alpha(a,()=>{dot(x,y-11,9,color);rr(x-15,y+2,30,15,7,color)})
}
function segment(t){
 backdrop(t);brand('Демонстрация   /   Условные данные');cap('Freedom Profile   /   Arbuz');
 const p=e(t,5.1,2),q=e(t,9.25,1.95),r=e(t,11.6,1.4);
 txt('Кто ещё не заказывал в Arbuz?',80,265,70,white,680,1427);
 for(let j=0;j<70;j++){
  const k=j*23%70,yes=k<24,n=yes?k:k-24;
  let x=103+(j%10)*76,y=380+Math.floor(j/10)*62;
  const u=e(t,8.6+(k%11)*.1,1.66);
  let tx=yes?133+(n%8)*87:133+(n%12)*58,ty=yes?385+Math.floor(n/8)*48:576+Math.floor(n/12)*53;
  let col=p>(j%8)/9?(yes?'#6c9686':mint):'#e3efe8';
  person(mix(x,tx,u),mix(y,ty,u),col,out(t,.04*j,.42)*(yes?1-.57*r:1))
 }
 line(902,338,902,789,'#477763');
 alpha(1-p,()=>{
  kpi(988,527,String(Math.round(70*limit(t/2.76))),'участников СД',137,490);
  go(t,2.9,()=>{rr(983,631,520,98,18,'#142d25','#61d39c');txt('Покупки в Arbuz',1007,672,25,soft,520,445);txt('Разделить на две группы',1007,706,26,mint,650,449)})
 });
 alpha(p,()=>{
   kpi(986,420,'24','уже покупали',68,464,soft);glow(1201,656,287,'#008958',.19*r);
   kpi(980,661,'46','пока не покупали',102,462);
   go(t,11.8,()=>txt('Им предложим первый заказ',983,776,28,white,600,530))
 });
 if(t>2.8&&t<6.7)alpha(e(t,2.8,.5)*(1-e(t,6.1,.5)),()=>pointer(mix(1441,1300,e(t,2.8,1.96)),mix(727,686,e(t,2.8,1.96)),0,e(t,4.81,.8)));
 sub('Модель сегментации. Без персональных данных и подключения к банковским системам.',84,856)
}
function push(t){
 backdrop(t);brand('Демо   /   Отправка смоделирована');cap('Arbuz   /   Первый заказ');
 let u=e(t,4.5,1.1),v=e(t,8.3,1.4);
 device('groceries/arbuz.webp',1194,465+8*Math.sin(t*.9),327,.035*Math.cos(t*.51));
 alpha(1-u,()=>{
  txt('46 получателей',76,357,87,mint,700,739);
  txt('Пока не заказывали в Arbuz',82,436,36,white,500);
  rr(83,550,554,102,55,mint);
  center('Отправить тестовый push',360,614,32,'#07251c',650,502);
  alpha(e(t,1,.35),()=>pointer(mix(779,455,e(t,1,2.25)),mix(746,613,e(t,1,2.25)),e(t,3.21,.18)-e(t,3.41,.15),e(t,3.39,.91)))
 });
 alpha(u,()=>{
  txt('Первый отклик',80,339,77,white,680);
  [['46','получателей'],['12','переходов'],['3','первых заказа']].forEach(([n,l],i)=>go(t,5.2+i*2.1,()=>{
    let y=481+i*108;txt(fmt(+n*out(t,5.2+i*2.1,1.6)),83,y,73,mint,710);txt(l,281,y-7,36,white,540);
    line(84,y+25,755,y+25,'#315845')
  }))
 });
 alpha(out(t,4.45,1.06),()=>{save(1175,365+mix(-172,0,out(t,4.45,1.06))+v*88,1-.07*v);
  c.shadowColor='#0007';c.shadowBlur=34;rr(-311,-92,622,184,42,'#f5fffaef');c.shadowBlur=0;
  image('groceries/icon.png',-284,-48,84,84);txt('Arbuz',-170,-43,25,'#091813',750);txt('Скидка 4 000 ₸ на первый заказ',-170,5,28,'#0a221a',670,454);txt('От 10 000 ₸ по промокоду START1',-170,45,23,'#3c514a',490,455);end()});
 sub('Условный пример. Уведомления не отправляются, результаты смоделированы.',84,837,980)
}


function design(t){
 backdrop(t);brand('Дизайн-система   /   UX и UI');
 const u=e(t,4.75,1.35),v=e(t,9.15,1.25);
 alpha(1-u,()=>{
  cap('Один и тот же экран');txt('40+ партнёров',78,355,94,mint,730,814);
  txt('Сколько раз придётся',82,477,57,white,630,838);txt('рисовать корзину?',82,545,57,white,630);
  go(t,1.1,()=>txt('Макет, ревью, вёрстка, исправления…',84,701,32,soft,490,819))
 });
 alpha(u,()=>{
  cap('Готовые компоненты в коде');
  txt('С нескольких недель',79,321,67,white,650,889);
  txt('до двух дней',75,447,101,mint,710,851);
  txt('Цель для типового экрана',82,519,36,soft,505);
  go(t,8.1,()=>{txt('До 70%',80,660,54,white,650);txt('ориентир снижения трудозатрат фронтенда',83,719,29,white,510,830)});
  sub('Оценка на конец 2027 года. Экономию ещё предстоит проверить на сопоставимых задачах.',84,828,1340)
 });
 for(let i=4;i>=0;i--){
  const p=out(t,i*.38,.9);
  save(1224+(i-2)*66*(1-u),437-i*11*(1-u)+325*(1-p),.89+.09*u,(i-2)*.15*(1-u));
  alpha(p*(i===0?1:1-u),()=>{
   c.shadowColor='#0008';c.shadowBlur=27;rr(-199,-296,398,588,29,'#14231f','#6ebca564',1.5);c.shadowBlur=0;
   txt('Корзина',-158,-224,34,white,660);
   for(let k=0;k<3;k++){
    let q=out(t,5.6+k*.54,1.45),y=-181+k*108;
    save((k%2?1:-1)*62*4*q*(1-q),0);
    rr(-166,y,332,95,15,'#253b32',q>.1&&q<.98?mint:'#8ee9cd15');
    if(v>.3&&i===0){save(-155,y+12);rr(0,0,70,70,12,white);c.clip();const im=imgs['studio/catalog.webp'];let sc=391/im.width;c.drawImage(im,-[60,172,284][k],-550,391,im.height*sc);end()}
    else rr(-155,y+12,70,70,12,'#90bcac50');
    txt(['Молоко','Выпечка','Фрукты'][k],-65,y+44,23,white,600);txt('−    1    +',-65,y+73,19,mint,620);
    end()
   }
   rr(-166,184,332,69,20,u>.5?mint:'#a8c0b8');center('Оформить заказ',0,227,25,'#082e20',650)
  });end()
 }
}
function bus(t){
 backdrop(t);brand('Технологии   /   Boxo');
 const u=e(t,4.1,1.37);
 alpha(1-u,()=>{
  cap('До подключения шины');txt('Каждая функция ждёт релиза',78,291,72,white,690);
  const step=['Заявка','Планирование','Доработка кода','Релиз SuperApp'];
  for(let i=0;i<4;i++)go(t,i*.54,()=>{
   let x=91+i*370;dot(x,502,10,gold);
   if(i<3)line(x+28,502,x+338,502,'#ffd2a372',2);
   txt(step[i],x-6,579,32,white,620,340)
  });
  txt('Даже когда такая возможность уже есть в приложении.',83,723,33,soft,500)
 });
 alpha(u,()=>{
  cap('Подключение через Boxo');txt('Один SDK для готовых функций',79,271,67,white,660,1450);
  let xs=553;glow(800,476,378,'#0bb371',.23);
  for(let i=0;i<5;i++){
   let p=out(t,4.65+i*.52,1.1),y=366+i*58;
   alpha(p,()=>{
    for(let k=0;k<2;k++){
     let x=k?1264:335,X=k?1001:592;
     c.beginPath();c.moveTo(x,482);c.bezierCurveTo(mix(x,X,.48),482,mix(x,X,.72),y,X,y);c.strokeStyle='#35765b';c.lineWidth=1.65;c.stroke();
     let r=(t*.59+i*.27)%1;if(k)r=1-r;
     halo(t,mix(x,X,r),mix(482,y,r*r*(3-2*r)),4)
    }
    center(['Вход без регистрации','Оплата и возврат','Обмен событиями','Аналитика','Push-уведомления'][i],800,y+10,28,i===Math.floor(t)%5?mint:white,600,378)
   })
  }
  image('groceries/icon.png',113,365,157,157);center('Мини-приложение',199,573,26,white,630,286);
  image('hero',1288,334,207,190);center('SuperApp',1394,573,26,white,630);
  go(t,8.2,()=>{line(78,680,1522,680,'#365340');kpi(84,763,'0','доработок нативного приложения',47,492);kpi(627,763,'24/7','выпуск обновлений партнёром',47,466);kpi(1161,763,'9 сервисов','на подключении к 3 декабря',47,360)})
 })
}
function fest(t){
 backdrop(t);brand('Продуктовая экспертиза   /   Product Fest');
 let p=e(t,6.2,1.5);
 cap('Как передать найденное решение другим командам');
 txt('Клиент прервал оформление',79,275,67,white,670);
 alpha(1-p,()=>{
  go(t,.15,()=>{cut('groceries/lactel.webp',86,359,516,282,30);txt('Arbuz',88,708,41,mint,650)});
  go(t,1,()=>{txt('7 602',746,494,120,mint,730);txt('покупателя после клика',755,568,43,white,610);txt('в сценарии брошенной корзины',755,629,35,soft,530)});
  sub('Freedom Grocery, июнь 2026 года. Покупка учитывается после клика по сообщению.')
 });
 alpha(p,()=>{
  const heads=['Разбор на Product Fest','Адаптация для отелей','Общая база знаний'];
  const lines=[['Команда Arbuz показывает,','когда уместно напомнить','о незавершённом заказе.'],['Если гость не завершил','бронь, проверяем наличие','номера и актуальную цену.'],['Сохраняем условия, текст','и метрики. Сравниваем','возврат к покупке и отказы.']];
  for(let i=0;i<3;i++){
   go(t,6.25+i*1.37,()=>{
    const x=85+i*488;
    glow(x+85,443,174,'#138f5a',.16);
    if(i===0)image('groceries/icon.png',x,368,133,133);
    if(i===1)image('i/hotels',x,363,149,146);
    if(i===2)image('layer',x,354,153,155);
    if(i<2){line(x+173,441,x+431,441,'#418663',2);halo(t,x+175+(t*.38%1)*254,441,4)}
    txt(heads[i],x,576,32,mint,630,436);
    lines[i].forEach((l,j)=>txt(l,x,641+j*40,28,white,500,433))
   })
  }
  sub('Пример переноса практики. Эффект для отелей нужно измерить отдельно.')
 })
}
function plan(t){
 backdrop(t);brand('Дальнейшее развитие   /   2027');
 cap('План работы');
 txt('Что получат партнёры в 2027 году',80,279,70,white,660,1455);
 let topics=[
 ['Январь','Кабинет партнёра','Заявка, требования, чек-листы и статусы проверок.'],
 ['Данные','Аналитика и CVM','ИИ-аналитик, авторазметка и подготовка кампаний.'],
 ['Интерфейс','Дизайн и код','Библиотека React, Code Connect и сборка экранов с ИИ.'],
 ['Технологии','Интеграция','Новые сервисы на Boxo, лояльность и проверки ИБ.'],
 ['Экспертиза','Product Fest','Разборы запусков и библиотека проверенных решений.']
 ];
 for(let i=0;i<5;i++){
  let y=384+i*88;
  go(t,.38+i*2.27,()=>{
   const active=Math.floor((t-.38)/2.27)===i;
   if(active)glow(345,y-6,257,'#0dce88',.13);
   txt(topics[i][0],84,y,22,soft,500,222);
   halo(t,320,y-10,active?9:5);
   if(i)line(320,y-82,320,y-25,'#4c9f7b',1.5);
   txt(topics[i][1],365,y,30,mint,645,353);txt(topics[i][2],743,y,27,white,480,780);
   line(365,y+32,1516,y+32,'#214338')
  })
 }
 go(t,12.6,()=>sub('В сценариях с ИИ сотрудник проверяет и запускает кампанию. Данные остаются в банке.',84,849))
}
function closeStory(t){
 backdrop(t);brand('Совет директоров   /   2026');const q=e(t,5.25,1.3);
 alpha(1-q,()=>{
  cap('Ожидаемый эффект');
  txt('Больше запусков',78,339,97,white,700);
  txt('с той же командой',77,452,97,mint,710);
  go(t,1.2,()=>txt('Партнёры выпускают типовые изменения сами.',83,604,34,white,500));
  go(t,2.4,()=>txt('Эксперты банка подключаются к сложным задачам.',83,667,34,soft,500))
 });
 alpha(q,()=>{
  cap('Цель Product Layer');txt('1 месяц',72,394,147,mint,740,762);
  txt('от заявки до запуска',83,497,58,white,650,820);
  go(t,7.95,()=>{txt('После запуска партнёр сам анализирует',84,643,34,white,510,816);txt('продажи и проверяет гипотезы роста.',84,691,34,soft,510,816)});
  go(t,10,()=>sub('Критерии результата — срок запуска, часы команды, число согласований и повторные покупки.',84,832))
 });
 let x=1243,y=496;glow(x,y,434,'#0ee78a',.24);cloud(t,x,y);
 for(let i=0;i<4;i++)slab(x,y+(i-1.5)*mix(96,67,q)+35+8*Math.cos(t+i*.9),443,190,t,i);
 alpha(q,()=>{save(x,254,1+.07*Math.sin(t));image('hero',-151,-164,293,286);end()})
}
