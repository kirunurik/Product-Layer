/* Freedom SuperApp | Нить. Время каждой сцены задаётся в секундах. */
const ivy='#0c9c70',ice='#b9fce7',ash='#9eb7b4',coal='#030909',paper='#eaf5f0';
function wash(t,xy=0){
 c.fillStyle=gradient(0,0,1550,900,'#041016','#031111','#03100e','#061512');c.fillRect(0,0,W,H);
 glow(1130+180*Math.sin(t*.29+xy),422+110*Math.cos(t*.4),915,'#058563',.34);
 glow(125,850,760,'#064562',.22)
}
let silk;
function thread(t,y=620,r=0,opacity=1){
 if(!silk){
  silk=document.createElement('canvas');silk.width=2380;silk.height=1250;let g=silk.getContext('2d');
  g.translate(0,600);
  for(let j=0;j<168;j++){
   let u=j/167;
   let col=g.createLinearGradient(0,0,2380,0);
   ['#063e70','#1c6996','#2fc992','#c4fff4','#45fca3','#078663'].forEach((cl,i)=>col.addColorStop(i*.2,cl));
   g.beginPath();g.moveTo(-20,-183+440*u);
   g.bezierCurveTo(690,970-1000*u,995,-1000+960*u,1600,-120+190*u);
   g.bezierCurveTo(1930,395-520*u,2260,260-980*u,2450,-200);
   g.strokeStyle=col;g.globalAlpha=.035+.19*(1-u)**4+.1*(Math.sin(j*1.93)**10);g.lineWidth=(j%8===0?1.6:.66);g.stroke()
  }
  for(let j=0;j<3600;j++){
   let u=(Math.sin(j*179.19)+1)*.5,x=1190+1190*Math.cos(384.353*j),k=x/2380;
   let y=90*Math.sin(12*k)+u*u*470-260+145*Math.sin(7.5*k);
   g.fillStyle=j%3?'#4dffc3':'#bafdfd';g.globalAlpha=.22*((Math.sin(j*440)+1)*.5)**4;g.fillRect(x,y,1,1)
  }
 }
 alpha(opacity,()=>{save(800,y,1.08,r+.051*Math.sin(t*.3));c.globalCompositeOperation='screen';c.drawImage(silk,-1150+124*Math.sin(.33*t),-570+31*Math.cos(.5*t));end()})
}
function stack(t,x,y,size,phase,angle=0){
 let j=Math.round(limit(phase)*89).toString().padStart(2,'0');
 save(x,y+8*Math.sin(.92*t),size/864,angle);glow(0,120,458,'#00cc93',.18);
 image('glass/frames/'+j+'.webp',-432,-432,864,864);end()
}
function scene(t,label,dim=.19){wash(t);thread(t,770,-.06,dim);brand(label)}
function rise(t,a,text,x,y,z,col=white,b=625,w=1440,d=.86){
 let p=out(t,a,d);if(!p)return;
 save();c.beginPath();c.rect(x-8,y-z*1.05,w+24,z*1.31);c.clip();
 txt(text,x,y+(1-p)*z*1.36,z,col,b,w);end()
}
function flow(t,start,first,second,x=90,y=355,z=78,w=1400){
 rise(t,start,first,x,y,z,white,590,w);rise(t,start+.16,second,x,y+1.08*z,z,mint,625,w)
}
function divide(t,y,x=88,w=1420,start=0){let l=out(t,start,1.5);if(!l)return;
 line(x,y,x+w*l,y,gradient(x,y,x+w,y,'#9bebceaa','#a0d3d855'),1.5);
 let q=t*.17%1;alpha(l,()=>halo(t,x+w*l*q,y,3.8))}
function bign(s,x,y,z=120,w=830,cl=mint){txt(s,x,y,z,cl,650,w,'left',-.063)}
function money(text,x,y,z,label,w=490,cl=white){
 bign(text,x,y,z,w,cl);txt(label,x+3,y+51,29,soft,480,w)
}
const scaleData=[5184529,5392509,5547403,5677107,5811631,5934948,6343421,6797185,7143847,7274579];
function openShot(t,B){
 const slide=e(t,4.75,1.28),late=e(t,12.8,1);
 wash(t);thread(t,622+150*slide,-.16,.94-.7*slide);
 alpha(1-e(slide,0,.79),()=>{
  let zoom=B?e(t,0,2.56):1;
  stack(t,mix(800,1180,zoom)+slide*430,462, mix(2650,800,zoom),.02+.225*e(t,1.65,3.7),-.095+.094*zoom);
 });
 alpha(B?e(t,1.94,.67):1,()=>brand('Совет директоров    /    2026'));
 const p=B?e(t,1.5,.99):1;
 alpha(p,()=>{
  save(0,50*(1-p));cap('1 декабря 2026',91,233,mint,22);
  txt('7 274 579',77,410-16*slide,169-28*slide,gradient(82,335,795,432,'#f1fff9','#bcffe8','#68ffc1'),640,800-95*slide,'left',-.045);
  txt('зарегистрированных пользователей',90,481-16*slide,39,white,490,736-35*slide);
  alpha(1-e(t,4.4,.54),()=>{
   rise(t,B?2.45:.58,'Как ускорить запуск новых сервисов',90,670,37,white,490,790);
   rise(t,B?2.59:.82,'и помочь партнёрам расти?',90,718,37,white,490,765)
  });end()
 });
 alpha(e(slide,.72,.28),()=>{
  rise(t,5.67,'+40,3%',82,635,89,mint,650,570);rise(t,5.87,'с 1 марта 2026 года',91,688,32,soft,480,570);
  go(t,9.34,()=>sub('За девять месяцев к SuperApp присоединились ещё 2 090 050 человек.',90,819,1360));
  alpha(1-e(late,0,.46),()=>{
   let pts=scaleData.map((v,j)=>[839+73*j,620-(v-scaleData[0])*.000164]);
   let u=9*e(t,5.89,3.8),n=Math.floor(u),arr=pts.slice(0,n+1);
   if(n<9)arr.push(pts[n].map((a,k)=>mix(a,pts[n+1][k],u-n)));
   let [x,y]=arr.at(-1);
   for(let j=0;j<10;j++){
    let [a,b]=pts[j];line(a,269,a,658,'#afefdf1e');
    center(['Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'][j],a,698,21,soft,450)
   }
   c.beginPath();arr.forEach(([a,b])=>c.lineTo(a,b));c.lineWidth=5;c.strokeStyle=mint;c.stroke();
   c.lineTo(x,659);c.lineTo(839,659);c.fillStyle=gradient(0,257,0,660,'#45f2ac6e','#34eb9600');c.fill();
   arr.forEach(([a,b])=>dot(a,b,5,ice));halo(t,x,y,9);
   txt('5 184 529',822,570,29,white,590);
   go(t,9.35,()=>txt('7 274 579',1502,235,34,mint,625,275,'right'))
  });
  alpha(e(late,.44,.56),()=>{
   save((1-late)*90);line(826,206,826,711,'#8adec977',1.5);
   money('4 051 500',911,300,74,'активны за месяц · MAU');
   money('1 074 830',911,470,74,'в среднем за день · DAU за 30 дней',600);
   go(t,14.68,()=>money('1-е место',911,644,71,'в App Store и Google Play',560,mint));end()
  })
 })
}
function direct(i,t){
 if(i===0||i>=24){openShot(t,i===25);return}
 directors[i](t);
}

function usage(t){
 let p=e(t,7.8,1.12);
 scene(t,'Результаты    /    2026',.32);
 alpha(1-e(p,0,.53),()=>{
  save(-195*p);cap('Моё здоровье    /    iDoctor',90,211);
  bign('15,7%',75,418,185,800);
  txt('посетителей совершили покупку',90,488,46,white,525,874);
  divide(t,554,91,818,.38);
  [['80 749','посетителей'],['12 673','покупателя'],['18 203','покупки']].forEach(([n,l],i)=>go(t,.95+i*.8,()=>money(n,90+291*i,660,55,l,256)));
  sub('Апрель — начало декабря 2026 года. Посетители и покупатели учтены без повторов.',90,824,991);
  end();
  device('health',1228+725*p+135*(1-out(t)),467+8*Math.cos(.85*t),328,-.105+.021*Math.sin(t*.74))
 });
 alpha(e(p,.46,.54),()=>{
  save(140*(1-p));cap('Arbuz    /    Возврат за покупкой',90,194);
  txt('Кто вернулся в октябре?',84,300,78,white,630,1420);
  txt('Среди тех, кто покупал в январе 2026 года',89,363,35,soft,460);
  [[66.5,'С подпиской Friends'],[34.9,'Без подписки']].forEach(([v,l],i)=>{
   let y=495+i*170,f=out(t,8.6+.67*i,1.68),width=1070,x=90;
   txt(l,x,y-4,35,white,530,455);line(x,y+49,x+width,y+49,'#d2ffe53b',4);
   let b=x+width*v/100*f;rr(x,y+40,b-x,18,9,gradient(x,0,b+1,0,i?'#426f74':'#087a76',i?'#a2c4c2':mint));
   dot(b,y+49,12,i?soft:mint);go(t,8.9+i*.67,()=>txt(pct(v),1510,y+44,95,i?white:mint,620,332,'right',-.06))
  });sub('Группы определены по подписке в январе. Между покупками могли быть перерывы.',90,823);end()
 })
}
function debit(t,x,y,a,premium=false){
 save(x,y,.94,a);
 let cc=premium?['#5e5348','#1e1b16','#090e10','#453531']:['#476f66','#09282d','#173e3a','#0a5042'];
 c.shadowColor='#010302bb';c.shadowBlur=42;c.shadowOffsetY=26;rr(-325,-202,650,404,34,gradient(-330,-240,321,187,...cc));
 c.shadowColor='transparent';rr(-325,-202,650,404,34,null,premium?'#b09167':'#7caa98',2);c.clip();
 for(let j=0;j<62;j++){
  c.beginPath();c.ellipse(233+43*Math.cos(t*.67),228,248+j*5,75+j*5,.49,-PI,PI);c.strokeStyle=premium?'#fac68f30':'#91f8c227';c.lineWidth=1;c.stroke()
 }
 image('brand',-291,-168,238,33);
 for(let k=0;k<3;k++)rr(-278,-38+k*20,79,18,4,gradient(-280,20,-201,5,'#ceb58c','#fff2c1','#bb975f'));
 txt(premium?'WORLD LEGEND':'Социальная карта',-281,146,28,premium?gold:white,510,460);
 if(premium){dot(191,118,40,'#eb4022');dot(236,118,40,'#f3a713df')}
 let b=1000*(t/4%1)-450;rr(b-146,-214,292,434,0,gradient(b-146,0,b+146,0,'#ffffff00','#ffffff15','#ffffff00'));end()
}
function coins(t){
 for(let k=0;k<8;k++){
  let u=out(t,.05+k*.13,.94);if(!u)continue;
  let flip=k===7,x=(flip?1225:1165)+14*Math.sin(k*.87),y=696-43*k-610*(1-u)-(flip?128:0);
  save(x,y,1,flip?.16*Math.cos(.66*t):0);let h=flip?181:63;
  c.scale(1,h/184);
  for(let d=flip?13:82;d>=0;d-=2){c.beginPath();c.ellipse(0,d,184,182,0,0,TAU);
   c.fillStyle=d?gradient(-182,0,182,0,'#342310','#af7f44','#ffe9aa','#90602c','#48311a','#fbcb8b','#835220'):gradient(-162,-120,178,181,'#7b481e','#efbc7f','#fff3bc','#d99547','#754e29');c.fill()}
  ring(0,0,163,1,'#965724',3);ring(0,-2,158,1,'#fae5b0',4);
  center('₸',3,77,193,'#804b1b',630);center('₸',0,73,193,'#ffda8c',630);end()
 }
}
function bank(t){
 let a=e(t,5.72,.75),b=e(t,11.18,.86),d=e(t,16.3,.9),h=e(t,21.1,.85);
 scene(t,'Банковские продукты    /    2026',.57);
 alpha(1-a,()=>{
  cap('Цифровой выпуск карт',92,204);
  flow(t,-.55,'От социальной','до премиальной',85,350,80,733);
  go(t,.84,()=>txt('Student Card для клиентов 14–15 лет',91,556,33,white,520,705));
  go(t,2,()=>txt('Travel Card × Air Astana',91,614,33,white,520,670));
  go(t,3.08,()=>txt('Premium Banking',91,672,33,gold,520,670));
  debit(t,1131+420*(1-out(t,-.38,1.38)),340-720*a,-.19+.025*Math.cos(t));
  debit(t,1220+520*(1-out(t,.4,1.34)),569+620*a,.07+.034*Math.sin(t),true)
 });
 alpha(a*(1-e(b,0,.5)),()=>{
  save(-110*b);cap('Накопления',91,208);rise(t,6.05,'«Копилка»',82,423,112,gold,620,746);
  go(t,6.7,()=>txt('Вознаграждение каждый день',90,504,35,ice,510));go(t,7.88,()=>{txt('Депозит «Успех»',88,609,53,white,590);txt('Открытие и закрытие онлайн',92,672,36,soft,480)});
  end();coins(t-5.86)
 });
 alpha(e(b,.47,.53),()=>{
  save(0,0);let dx=1-d;
  alpha(1-e(d,0,.48),()=>{
   cap('Самозанятые',91,205);flow(t,11.35,'Приём оплаты','по QR и счетам',84,355,80,780);
   go(t,12.5,()=>txt('Чеки и налоги в SuperApp',90,613,43,soft,510));
  });
  alpha(e(d,.48,.52)*(1-e(h,0,.48)),()=>{
   cap('SuperApp',91,205);flow(t,16.48,'Новый','главный экран',84,380,87,780);
   go(t,17.54,()=>txt('Обновили регистрацию',90,612,43,soft,510))
  });
  alpha(e(h,.48,.52),()=>{
   cap('Персональные сервисы',91,205);
   rise(t,21.27,'Freedom Рейтинг',85,352,85,mint,650,801);
   go(t,21.65,()=>{txt('Учитывает финансовую историю',91,451,41,white,480,760);txt('и активность клиента',91,510,41,white,480)});
   go(t,23.12,()=>txt('Дети могут платить по QR',91,687,43,ice,590))
  });
  end();
  alpha(d*(1-h),()=>{for(let k=0;k<3;k++){
   let v=out(t,16.67+k*.34,1.02);image('i/'+['privileges','jurek','freedom-food'][k],1130+250*v,210+k*186,138,138)}});
  save(1175+(1-b)*350-70*d+70*h,452+9*Math.cos(t*.71),1,-.075+.13*d);
  image('home',-236,-400,472,800);end();
  alpha(dx,()=>{
   save(1066,462,1,-.116);rr(-159,-179,318,358,27,paper);
   let N=21;
   for(let r=0;r<N;r++)for(let j=0;j<N;j++){
    let x=j<7?j:(j>13?j-14:9),y=r<7?r:(r>13?r-14:9);
    let black=(x<7&&y<7&&(j<7||r<7))?[0,2,3].includes(Math.min(x,6-x,y,6-y)):Math.sin(370*j+174*r+j*r)>0;
    if(black)rr(-116+11*j,-145+11*r,11,11,0,coal)
   }
   center('Оплата принята',0,143,29,coal,610,295);
   let ok=out(t,13.53,.69);dot(123,70,58*ok,'#0eb570');if(ok>.65){line(96,69,115,88,white,7);line(115,88,151,51,white,7)}end()
  })
 })
}
const icons=['annuity','jurek','my-comfort','kasko-pro','esim-2','hotels','freedom-food','chess','health','privileges','freedom-lenta','freedom-restaurant','surveys','afisha-p2p'];
function launch(t){
 let u=e(t,6.38,1.44);scene(t,'Новые сервисы    /    2026',.47);
 const names=['Аннуитет','Jurek','My Comfort','КАСКО PRO','eSIM 2.0','Отели','Freedom Food','Шахматы','Моё здоровье','Привилегии','Freedom Lenta','Рестораны','Опросы','Ticketon P2P'];
 alpha(1-e(u,0,.48),()=>{
  bign('14',76,412,277,390);txt('новых сервисов',90,506,58,white,610,516);
  txt('за 2026 год',90,577,54,white,610);
  go(t,2.2,()=>txt('25 запусков за два года',91,718,35,ice,510))
 });
 alpha(e(u,.44,.56),()=>{
  flow(t,6.88,'Как запустить','следующий сервис?',87,376,72,742);
  go(t,8.34,()=>{txt('В каждом запуске участвуют',91,582,38,white,490,733);txt('одни и те же команды банка.',91,634,38,white,490,733)})
 });
 let x=1179,y=451;
 for(let j=0;j<14;j++){
  let f=out(t,-.47+.14*j,.92),th=TAU*j/14+t*.095;
  let xx=mix(711+(j%5)*179+(j>9?89:0),x+304*Math.cos(th),u),yy=mix(209+213*Math.floor(j/5),y+311*Math.sin(th),u);
  save(mix(1220,xx,f),mix(466,yy,f)+5*Math.sin(j+.87*t),Math.max(.01,f)*(1-.18*u),.25*(1-f));
  alpha(f,()=>image('i/'+icons[j],-56,-56,112,112));alpha(f*(1-u),()=>center(names[j],0,92,22,white,510,169));end()
 }
 alpha(u,()=>image('home',x-128,y-217,256,434))
}
const directors={1:usage,2:bank,3:launch};


// Один поток задач → несколько независимых слоёв.
function cable(t,x,y,X,Y,col,phase=0,a=1,w=2){
 let h=(X-x)*.48;
 c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+h,y,X-h,Y,X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 let q=(t*.318+phase)%1,v=1-q;
 let px=x*v**3+3*v*v*q*(x+h)+3*v*q*q*(X-h)+X*q**3;
 let py=(v**3+3*v*v*q)*y+(3*v*q*q+q**3)*Y;
 alpha(a,()=>halo(t,px,py,4.3))
}
function bottleneck(t){
 scene(t,'Запуск партнёров',.21);
 const u=e(t,7.4,1.35),v=e(t,12,1.5);
 rise(t,-.82,'Партнёров больше.',81,226,78,white,615);
 rise(t,.62,'Очередь одна.',823,226,78,mint,615,666);
 const labels=['Интеграция','Технический аудит','Безопасность','Путь клиента','Дизайн','Аналитика','CVM','Тестирование'];
 for(let j=0;j<8;j++){
  const p=out(t,.05+.33*j,1.28),y=349+62*j;
  alpha(p,()=>{
   txt(labels[j],90,y,32,white,480,391);
   let x=460,Y=557+v*(j-3.5)*19;
   dot(x,y-10,4,mint);
   for(let k=-2;k<3;k++)cable(t,x,y-10+k*3,927,Y+k*1.8,k?'#0acaa527':'#37c591aa',j*.143+.5+k*.03,k?0:1,k?.96:2);
  })
 }
 glow(927,558,160,gold,.16*(1-v));line(927,464,927,650,gold,2);halo(t,927,557,10,gold);
 alpha(1-e(u,0,.6),()=>{
  flow(t,1.7,'Эксперты','SuperApp и банка',1014,505,53,480);
  go(t,3.42,()=>txt('участвуют в каждом запуске',1017,648,31,soft,500,477))
 });
 alpha(e(u,.51,.49),()=>{
  bign('3–4 месяца',997,524,89,515,gold);txt('занимает типовая',1013,605,38,white,490);txt('интеграция',1013,653,38,white,490);
  go(t,11.6,()=>txt('Что партнёр может сделать сам?',1014,753,29,ice,530,508))
 })
}
function layers(t){
 let p=e(t,3.34,3.5),l=e(t,3.23,1.61),f=e(t,11,.88);
 scene(t,'Product Layer',.85-.7*l);
 let x=mix(1153,460,l),y=mix(452,462,l);
 stack(t,x,y,879,p);
 alpha(1-e(l,0,.57),()=>{

  flow(t,-.49,'Подготовку релиза','и самопроверку',86,368,57,642);
  go(t,.48,()=>txt('по правилам банка',90,535,40,ice,550))
 });
 alpha(e(l,.49,.51),()=>{
  rise(t,3.98,'Product Layer',845,231,84,white,630,667);
  rise(t,4.32,'Единый кабинет партнёра',854,294,36,ice,490,658);
  ['Запуск','Аналитика и CVM','Дизайн','Продуктовая экспертиза'].forEach((s,j)=>{
   let a=out(t,6.29+j*.54,.83);
   let y=393+86*j;
   alpha(a,()=>{
    dot(872,y-13,6.5,mint);line(872,y-13,913,y-13,'#9bffe5af',2);
    if(j<3)line(872,y-13,872,y+73,'#9bffe556',1.45);
    txt(s,938+(1-a)*59,y,41,white,530,567)
   })
  });
  alpha(f,()=>{divide(t,742,850,652,10.98);txt('Boxo, стандарты, чек-листы и база знаний',855,804,30,ice,520,664)})
 })
}
// Полноэкранные тестовые экраны кабинета. Подсветка и курсор привязаны к элементам.
const epGuide=[
 ['Заявка принята','Юрист просит дополнить соглашение.'],
 ['Ответ юристу','Добавляем перечень полей и возвращаем документ на проверку.'],
 ['Интеграция','Подключаем Boxo и готовим контакт-центр банка.'],
 ['Перед выпуском','Проходим тесты, закрытый запуск и демонстрацию руководству.'],
 ['Маркетплейс запущен','В кабинете доступны показатели и создание новых задач.']
];
const epSelf=[
 ['Новая задача','Описываем повтор заказа, прикладываем макет и указываем срок.'],
 ['11 проверок','Партнёр сразу получает чек-лист для выпуска функции.'],
 ['Сверка макета','Подтверждаем соответствие или запрашиваем помощь эксперта.'],
 ['Всё проверено','Технический аудит и безопасность остаются в списке.'],
 ['Функция выпущена','Команда справилась самостоятельно. Эксперт доступен по запросу.']
];
function routeScene(t,self){
 let typ=self?'self':'guided',duration=self?25:26,intro=3.14,step=(duration-intro)/5;
 let rows=routes[typ],q=Math.max(0,(t-intro)/step),j=Math.min(4,Math.floor(q)),u=q-j,row=rows[j];
 let p=e(t,intro-.53,.77);
 if(p<1){
  scene(t,'Product Layer    /    Демо',.59);
  if(!self)stack(t,1175,454,753,1-e(t,0,3.2));
  else image('groceries/icon.png',937,232+10*Math.sin(t),498,498);
  cap(self?'Действующий партнёр':'С сопровождением банка',91,248);
  bign(self?'Продукты':'Маркетплейс',80,436,112,844,white);
  rise(t,-.06,self?'Повтор заказа в один клик':'Первый запуск в SuperApp',90,548,52,mint,540,837);
  go(t,.69,()=>txt(self?'Команда сама проверяет новую функцию.':'Партнёр видит все замечания в одной заявке.',91,663,34,soft,470,852))
 }
 if(!p)return;
 const imageName='route/'+row.file;
 const [sx,sy]=row.click||[.74,.22];
 const z=[1.39,1.36,1.43,1.32,1.24][j]-(self&&j===2?.16:0);
 let f=e(u,.12,.36),scale=mix(1,z,f);
 let ox=Math.max(W-W*scale,Math.min(0,784-sx*W*scale)),oy=Math.max(H-H*scale,Math.min(0,535-sy*H*scale));
 let x=sx*W*scale+ox,y=sy*H*scale+oy;
 let [head,info]=(self?epSelf:epGuide)[j];
 let offset=j===4 ? (self?62:0) : (self&&j===2?142:101);
 alpha(p,()=>{
  save();
  rr(0,0,W,H,0,'#0c1010');
  c.drawImage(imgs[imageName],ox,oy-offset,1600*scale,900*scale);
  end();
  y-=offset;
  if(row.click){
   let h=c.createRadialGradient(x,y,83,x,y,555);h.addColorStop(0,'#00000000');h.addColorStop(1,'#020b12aa');
   alpha(e(u,.25,.27),()=>rr(0,0,W,H,0,h));
   let move=e(u,.37,.36),hit=e(u,.73,.24);
   alpha(e(u,.12,.19),()=>{
    let a=mix(1100,x,move),b=mix(318,y,move)+Math.sin(move*PI)*52;
    glow(a,b,55,mint,.23);pointer(a,b,Math.sin(hit*PI),hit)
   });
  }
  rr(0,0,1600,91,0,gradient(0,0,0,87,'#060f11ba','#07151500'));
  rr(41,28,238,54,24,'#102320f7','#7afac05e');center('Демо   /   '+(j+1)+' из 5',160,64,24,ice,530);
  rr(0,758,1600,142,0,'#041211');
  line(0,758,1600,758,'#254438',2);
  let pos=Math.max(0,Math.min(5,q))*320;
  line(0,758,pos,758,mint,3);halo(t,pos,758,5);
  txt(head,76,842,37,mint,630,423);txt(info,535,841,29,white,475,991)
 })
}
function speed(t){
 scene(t,'Типовая интеграция    /    Целевая модель',.26);
 let u=e(t,4.23,1.46);
 txt('Сейчас',92,211,34,soft,460);
 bign('3–4 месяца',77,352,114,674,white);
 line(90,436,1503,436,'#b6f7e34f',2);
 const a=['Документы и аудит','Дизайн и контент','Доступы к аналитике','Интеграция и тест'];
 a.forEach((s,j)=>{
  let x=mix(92+362*j,92+(j%2)*484,u),y=mix(583,560+Math.floor(j/2)*107,u),o=out(t,j*.54,.93);
  alpha(o,()=>{dot(x+6,y-11,5.5,mint);txt(s,x+30,y,31,white,495,319);
   if(j<3)alpha(1-u,()=>{line(x+11,y+43,x+361,y+43,'#52976f',1.5);halo(t,x+11+350*(t*.6%1),y+43,3)})
  })
 });
 alpha(u,()=>{
  line(774,308,903,308,mint,3);line(882,288,903,308,mint,3);line(882,328,903,308,mint,3);
  txt('Цель',974,211,34,mint,500);bign('1 месяц',958,352,130,551);
  go(t,5.73,()=>txt('Команды работают параллельно',91,487,29,ice,540));
  go(t,6.7,()=>{
   line(966,506,966,710,'#b6f7e34f',2);txt('Одна заявка на пять систем',1015,539,32,white,510,499);
   bign('3–5 дней',1009,648,77,460);txt('цель по выдаче доступов',1017,704,30,soft,490)
  })
 });
 sub('Проверки безопасности и качества сохраняются.',90,824)
}
Object.assign(directors,{4:bottleneck,5:layers,6:t=>routeScene(t,false),7:t=>routeScene(t,true),8:speed});


// CVM: каждый луч отвечает за одну витрину. Участники демо не связаны с реальными лицами.
function profile(t){
 scene(t,'Freedom Profile    /    CVM',.21);
 let p=e(t,7.77,1.1);
 alpha(1-e(p,0,.49),()=>{
  rise(t,-.66,'Кому предложить первый заказ?',82,231,74,white,610,1424);
  const x=815,y=525;
  let items=['Данные банка','События SuperApp','Покупки у партнёра'];
  items.forEach((label,j)=>go(t,.13+j*.42,()=>{
   let b=416+j*114;
   txt(label,89,b,35,white,500,375);cable(t+j*.51,473,b-12,626,y,'#5cfab7ac',.18)
  }));
  glow(x,y,260,'#36fcb8',.19);
  for(let j=0;j<23;j++){
   let rot=TAU*j/23+.128*t,amp=.68+.32*Math.cos(6*rot-t),r=161+12*amp;
   alpha(out(t,.04*j-.56),()=>{
    ring(x,y,r,.035,j%3===0?white:mint,4.5,rot);let a=rot+.103;
    dot(x+Math.cos(a)*(r+18),y+Math.sin(a)*(r+18),2,soft)
   })
  }
  center('23',x,y+27,119,mint,635);center('витрины',x,y+78,30,white,530);
  go(t,2.94,()=>{
   cable(t,1003,y,1113,y,'#abffdb99',0);
   txt('Один профиль',1146,514,46,white,610,363);txt('и одна аудитория',1146,567,36,ice,490,370)
  });
  sub('Действующие витрины на 23 ноября 2026 года. Партнёр видит только доступные ему сегменты.',90,827)
 });
 alpha(e(p,.46,.54),()=>{
  txt('Подготовка массовой кампании',87,212,56,white,560,1390);
  bign('11–15 дней',75,394,124,671,soft);let u=out(t,8.86,1.06);
  line(743,356,743+142*u,356,mint,3);
  alpha(u,()=>{line(743+142*u,356,722+142*u,333,mint,3);line(743+142*u,356,722+142*u,379,mint,3)});
  rise(t,9.64,'2–3 дня',928,402,148,mint,650,598);
  divide(t,510,91,1420,9.81);
  [['Аудитория','Конструктор сегментов'],['Согласование','Одна заявка'],['Результат','Отчёт на следующий день']].forEach(([h,s],j)=>{
   go(t,10.18+.74*j,()=>{let x=[90,610,1043][j];txt(h,x,617,39,ice,570);txt(s,x,678,32,white,460,465)})
  });go(t,14,()=>sub('Покажем, как это работает, на примере 70 условных участников Совета директоров.',90,822))
 })
}
function audience(t){
 scene(t,'Демонстрация    /    Условные данные',.19);
 cap('Freedom Profile    /    Arbuz',89,184);
 txt('Кто ещё не заказывал в Arbuz?',82,289,78,white,620,1452);
 let p=e(t,5.71,2.03),v=e(t,9.8,1.3);
 for(let j=0;j<70;j++){
  let order=j*23%70,yes=order<24,n=yes?order:order-24;
  let a=out(t,-.34+.018*j,1.18);
  let x=mix(150+j%10*73,112+n%12*61,p),y=mix(384+Math.floor(j/10)*60,yes?382+65*Math.floor(n/12):568+58*Math.floor(n/12),p);
  let col=p<.45?ice:yes?'#88a7a4':mint;
  save(x,y+44*(1-a),.89+.14*a);if(!yes&&p>.5)glow(0,0,51,'#42ef95',.085*v);person(0,0,col,a);end()
 }
 alpha(1-e(p,0,.54),()=>{
  bign('70',972,520,170,422);txt('участников СД',983,580,42,white,510);
  go(t,2.08,()=>{
   let x=991,y=656;rr(x,y,482,87,44,ice);center('Разделить по покупкам',x+241,y+55,31,coal,580,436);
   let q=e(t,2.8,2.32);pointer(mix(1511,1312,q),mix(807,700,q),Math.sin(e(t,5.15,.43)*PI),e(t,5.25,.65))
  })
 });
 alpha(e(p,.45,.55),()=>{
  bign('24',931,450,94,184,soft);txt('уже покупали',1104,441,39,white,480,395);
  divide(t,504,937,554,6.58);
  bign('46',923,639,124,186);txt('ещё не покупали',1104,622,40,white,510,399);
  go(t,10.08,()=>txt('Им предложим первый заказ',936,738,35,ice,520,579))
 });
 sub('Демо без персональных данных и подключения к банковским системам.',90,837)
}
function pushDemo(t){
 scene(t,'Arbuz    /    Демонстрация без отправки',.47);
 let p=e(t,4.65,.88),q=out(t,3.62,.95);
 device('groceries/arbuz.webp',1191,456+7*Math.cos(t*.75),326,.044-.045*q);
 alpha(1-p,()=>{
  cap('Предложение первого заказа',89,204);
  bign('46 получателей',80,389,100,782);txt('Пока не заказывали в Arbuz',90,463,40,white,510,784);
  rr(90,573,575,104,53,mint);center('Отправить тестовый push',377,636,34,coal,610,531);
  alpha(e(t,.7,.3),()=>pointer(mix(808,512,e(t,.74,2.26)),mix(744,634,e(t,.7,2.3)),Math.sin(e(t,3,.4)*PI),e(t,3.15,.63)))
 });
 alpha(p,()=>{
  rise(t,4.98,'Первый отклик',83,247,78,white,615);
  [['46','получателей'],['12','переходов'],['3','первых заказа']].forEach(([s,h],j)=>{
   let y=403+j*142;go(t,5.06+2.07*j,()=>{
    bign(s,82,y,97,172,j===2?mint:white);txt(h,273,y-11,43,j===2?mint:ice,480,548);
    line(92,y+42,749,y+42,'#b6ffce40',1.48)
   })
  })
 });
 alpha(q,()=>{
  save(1187,321+q*93+23*e(t,6.06,1.2),.85+.15*q);
  c.shadowColor='#0008';c.shadowBlur=40;rr(-329,-96,658,192,42,gradient(-329,-96,329,110,'#ffffff','#dcffee'));c.shadowBlur=0;
  image('groceries/icon.png',-293,-51,102,102);
  txt('Arbuz',-162,-40,27,coal,710);
  txt('Скидка 4 000 ₸ на первый заказ',-162,6,30,coal,610,463);
  txt('От 10 000 ₸ по промокоду START1',-162,51,25,'#2c4842',495,462);end()
 });
 sub('Условный пример. Уведомления не отправляются, результаты смоделированы.',90,827,1060)
}
Object.assign(directors,{9:profile,10:audience,11:pushDemo});


// Один товарный экран собирается из одних и тех же компонентов.
function basket(t,x,y,progress=1,sc=1,tilt=0){
 save(x,y,sc,tilt);
 let bend=1-progress;
 let im=imgs['studio/catalog.webp'];
 let rows=['Молоко','Выпечка','Фрукты'];
 for(let i=0;i<5;i++){
  let v=i===0?-251:(i===4?259:-125+(i-1)*127),yy=v+Math.sin(i*1.3+t*.87)*4*bend;
  let ww=452,hh=i===0||i===4?108:120;
  save(bend*[25,-54,35,-3,-62][i],yy,1,.03*bend*Math.cos(i+t));
  c.shadowBlur=24*bend;c.shadowColor='#00000088';
  rr(-ww/2,-hh/2,ww,hh,20,i===4?mint:gradient(-177,-55,213,65,'#213d39','#0d201f'),i===4?mint:'#83beaa65',1.2);
  c.shadowColor='transparent';
  if(i===0){txt('Корзина',-192,15,43,white,590);txt('3 товара',194,10,25,ice,510,154,'right')}
  else if(i===4){center('Оформить заказ',0,13,35,coal,590)}
  else{
   save(-207,-46);rr(0,0,92,92,17,paper);c.clip();
   let f=391/im.width; c.drawImage(im,-[60,172,284][i-1]*1.22,-550*1.22,391*1.22,im.height*f*1.22);end();
   txt(rows[i-1],-90,10,29,white,535,162);txt('−   1   +',194,11,31,mint,570,121,'right')
  }
  end()
 }
 end()
}
function design(t){
 let p=e(t,5.32,1.28);
 scene(t,'Дизайн-система',.39);
 for(let j=3;j>0;j--){
  alpha((1-p)*(.47-j*.1),()=>basket(t,1180+j*66,470-j*10,0,.86,-.1+j*.14))
 }
 basket(t,1137+61*p,465+8*Math.sin(t*.71),e(t,4.6,2.2),1.03,-.084*(1-p));
 alpha(1-e(p,0,.54),()=>{
  cap('Один и тот же экран',91,194);
  bign('40+ партнёров',80,358,103,764);
  flow(t,-.3,'Сколько раз придётся','рисовать корзину?',88,483,55,709);
  go(t,1.45,()=>txt('Макет, проверка, вёрстка, исправления…',91,708,31,soft,490,713))
 });
 alpha(e(p,.44,.55),()=>{
  cap('Цель для типового экрана',90,190);
  txt('С нескольких недель',86,315,62,white,540,785);
  bign('до двух дней',78,439,111,789);
  txt('с готовыми компонентами в коде',90,517,39,white,480,786);
  go(t,7.33,()=>{
   txt('До 70%',88,661,68,ice,580);txt('ориентир снижения трудозатрат фронтенда',91,717,30,soft,470,791)
  });
  sub('Оценка на конец 2027 года. Экономию предстоит проверить на сопоставимых задачах.',90,838,1398)
 })
}
function boxo(t){
 let p=e(t,5.84,1.18);
 scene(t,'Интеграционная шина    /    Boxo',.43-.29*p);
 alpha(1-e(p,.01,.54),()=>{
  cap('До подключения Boxo',91,193);
  rise(t,-.58,'Каждая функция ждёт релиза',84,315,81,white,620,1437);
  line(99,496,1490,496,'#8affc855',2);
  let turn=out(t,.06,4.96);
  line(99,496,99+1391*turn,496,mint,4);halo(t,99+1391*turn,496,9);
  ['Заявка','Планирование','Доработка кода','Релиз SuperApp'].forEach((a,j)=>{
   let x=100+j*381;
   go(t,.16+j*.76,()=>{dot(x,496,13,ice);txt(a,x-9,595,35,white,560,340)})
  });
  txt('Даже если SuperApp уже поддерживает такую функцию.',90,751,37,ice,485,1375)
 });
 alpha(e(p,.48,.52),()=>{
  center('Один SDK для готовых функций',800,211,68,white,590);
  glow(803,438,503,'#00d9a5',.21);
  let list=['Вход без регистрации','Оплата и возврат','Обмен событиями','Аналитика','Push-уведомления'];
  list.forEach((s,j)=>{
   let v=out(t,6.55+j*.3,.81),y=324+j*67;
   alpha(v,()=>{
    cable(t,297,455,571,y,'#49c792a5',j*.16);
    cable(t,1029,y,1302,455,'#49c792a5',j*.16+.57);
    center(s,800,y+10,31,ice,540,414)
   })
  });
  image('groceries/icon.png',117,362,167,167);center('Мини-приложение',203,587,26,white,575,300);
  stack(t,1410,442,222,.05);center('SuperApp',1402,588,27,white,575,257);
  divide(t,680,90,1411,7.72);
  [['0','доработок самого SuperApp'],['24/7','партнёр выпускает обновления'],['9 сервисов','на подключении к 3 декабря']].forEach(([s,l],j)=>{
   let x=[90,605,1120][j];go(t,8.07+j*.94,()=>money(s,x,770,62,l,418,mint))
  })
 })
}
function fest(t){
 let p=e(t,5.54,1.13),z=e(t,11,1.03);
 scene(t,'Product Fest    /    Обмен опытом',.47);
 alpha(1-e(p,0,.56),()=>{
  basket(t,1190,458,1,.97,.069);
  cap('Freedom Grocery    /    Июнь 2026',92,197);
  txt('Брошенная корзина',87,314,67,white,590,748);
  bign('7 602',75,523,181,729);
  txt('покупателя за семь дней',91,606,44,white,490,755);
  txt('после клика по напоминанию',91,667,44,white,490,774)
 });
 alpha(e(p,.47,.53)*(1-e(z,0,.58)),()=>{
  device('hotels',1181,451+6*Math.sin(.75*t),331,.072);
  cap('Пример адаптации',90,207);
  flow(t,5.97,'А если гость','не завершил бронь?',85,359,74,819);
  go(t,7.65,()=>{
   txt('Перед напоминанием проверяем,',91,585,39,white,470,816);
   txt('свободен ли номер и не изменилась ли цена.',91,645,37,white,470,812)
  });
  sub('Эффект для отелей нужно измерить отдельно.',91,823)
 });
 alpha(e(z,.38,.62),()=>{
  rise(t,11.18,'Как передать решение другой команде?',82,277,69,white,620,1443);
  let steps=['Разбор на Product Fest','Адаптация для отелей','Общая база знаний'];
  let info=[['Кому и когда напомнили','о брошенной корзине'],['Какие условия проверить','для нового сервиса'],['Как повторить запуск','и измерить результат']];
  divide(t,421,92,1417,11.15);
  steps.forEach((s,j)=>go(t,11.48+j*.51,()=>{let x=[90,598,1098][j];dot(x+6,421,7,mint);
   txt(s,x,527,36,mint,610,421);info[j].forEach((a,k)=>txt(a,x,614+47*k,32,white,470,426))
  }));
  sub('Пример переноса практики. Эффект для отелей нужно измерить отдельно.',90,823)
 })
}
function plan(t){
 let p=e(t,10.47,1.11);
 scene(t,'Планы    /    2027',.29);
 alpha(1-e(p,0,.53),()=>{
  txt('Что получат партнёры в 2027 году',83,211,71,white,620,1440);
  const subjects=[
   ['Кабинет партнёра','В январе — заявка, требования и статусы проверок.'],
   ['Аналитика и CVM','Авторазметка и подготовка кампаний с ИИ.'],
   ['Дизайн и код','Библиотека React, Code Connect и сборка экранов с ИИ.'],
   ['Интеграция','Новые сервисы на Boxo, лояльность и проверки безопасности.'],
   ['Product Fest','Разбор запусков и библиотека проверенных решений.']
  ];
  subjects.forEach(([h,l],j)=>{
   let y=345+107*j,x=91;
   go(t,.05+1.04*j,()=>{
    line(x,y-60,1506,y-60,'#70c8a061',1);
    dot(x+6,y-11,5.5,mint);txt(h,x+34,y,37,ice,575,402);txt(l,582,y,31,white,465,925)
   })
  })
 });
 alpha(e(p,.49,.51),()=>{
  stack(t,1190,447,716,1-.76*e(t,10.98,6.66));
  cap('Планы на 2027 год',91,194);
  txt('ИИ-аналитик',87,318,79,white,590);
  txt('Пока в прототипе',91,378,37,soft,455);
  go(t,12.03,()=>{
   txt('ИИ-агенты Accelera',85,516,67,mint,600,788);
   txt('Подготовят аудиторию, контент',92,591,38,white,455,798);
   txt('и сценарий кампании.',92,644,38,white,455,778)
  });
  go(t,13.22,()=>{divide(t,728,91,1420,13.24);txt('Сотрудник проверяет и запускает кампанию. Данные остаются в банке.',92,813,34,ice,515,1407)})
 })
}
function closeShot(t){
 let u=e(t,5.74,.99);
 wash(t);thread(t,622,-.16,.97);brand('Product Layer    /    Ожидаемый эффект');
 stack(t,1180,462,800,.24+.76*e(t,0,4.82)-.98*e(t,5.1,5.7));
 alpha(1-e(u,0,.55),()=>{
  flow(t,-.54,'Больше запусков','с той же командой',84,361,78,817);
  go(t,.63,()=>txt('Партнёры сами выпускают типовые изменения.',91,611,35,white,475,809));
  go(t,1.8,()=>txt('Эксперты банка решают сложные задачи.',90,673,35,ice,475,779))
 });
 alpha(e(u,.45,.55),()=>{
  cap('Цель Product Layer',90,229);
  bign('1 месяц',73,422,165,769,gradient(78,300,790,420,'#f1fff9','#bdffdd','#61ffbb'));
  txt('от заявки до запуска',90,516,55,white,530,792);
  go(t,6.85,()=>{
   txt('После запуска партнёр сам анализирует',91,646,35,white,475,791);
   txt('продажи и проверяет гипотезы.',91,693,35,white,475,791)
  });
  go(t,8.2,()=>sub('Критерии результата — срок запуска, часы команды, число согласований и повторные покупки.',91,830,1418))
 })
}
Object.assign(directors,{18:design,20:boxo,21:fest,22:plan,23:closeShot});
