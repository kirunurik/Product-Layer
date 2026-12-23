// Freedom Grocery 00:00.00–01:57.60. Drawn from original final values, not from tween frames.
// Public entry uses local time. All easing is deterministic, including reverse scrubs.
(()=>{
 const L=84, R=1516, muted='#b2c9c0',ink='#061b14',bone='#effff7', bright='#8effc8';
 const g=(x,y,x1,y1)=>gradient(x,y,x1,y1,'#c2ffe1','#61ffaf','#22e98b');
 const right=(s,x,y,z,col=white,w=570,max=600)=>txt(s,x,y,z,col,w,max,'right');
 const small=(s,x,y,m=1432)=>txt(s,x,y,24,muted,450,m,'left',-.01);
 const head=(s,y=198)=>txt(s,L,y,66,white,675,1430);
 const major=(s,x,y,z,m=785)=>txt(s,x,y,z,g(x,y-z*.9,x+z*2.1,y+z*.08),745,m,'left',-.067);
 const eyebrow=(s,y=170)=>txt(s,L,y,25,bright,595,1400,'left',-.008);
 const stroke=(p,col,w=4)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke(p)};
 const fill=(p,col)=>{c.fillStyle=col;c.fill(p)};
 function flare(x,y,v=1){glow(x,y,61*v,'#21ff91',.54);dot(x,y,10*v,'#c7ffdf38');dot(x,y,5.4*v,bone)}
 // One moving highlight crosses the glass and reappears on the data line.
 function arc(x,y,r,h,angle,t,col=jade){
  save(x,y,1,angle);c.beginPath();c.ellipse(0,0,r,h,0,0,TAU);
  c.strokeStyle=col+'32';c.lineWidth=1.8;c.stroke();
  c.beginPath();c.ellipse(0,0,r,h,0,t-.75,t);
  const X=r*Math.cos(t),Y=h*Math.sin(t);
  c.strokeStyle=gradient(r*Math.cos(t-.75),h*Math.sin(t-.75),X,Y,col+'00',col);c.lineWidth=2.6;c.stroke();
  flare(X,Y,.85);end()
 }
 function badge(t,exit=0,closing=false){
  const q=out(t,0,1.45),a=closing?.58*t+3:.53*t;
  const x=1194+(1-q)*155+exit*545,y=446+14*Math.sin(a)+90*(1-q);
  save(x,y,.72+.28*q-exit*.5);
  glow(-10,23,526,'#05de76',.32);
  arc(9,3,517,188,-.49,t*.58+.5);
  arc(0,5,368,280,-.68,2.4-t*.3);
  // Machined sidewall, specular highlights and two distinct bevels.
  save(0,0,1,.038*Math.sin(a)-.075+(1-q)*.23);
  const turn=.22*Math.cos(a)+.15+(1-q)*.82;
  c.transform(Math.cos(turn),-.13*Math.sin(turn),0,.995,0,0);
  const d=69*Math.sin(turn);
  const edge=gradient(0,-238,8,253,'#012816','#5ff0a1','#074626','#012718','#39e28c','#264937','#aeffca','#04251d','#010c0b');
  for(let j=10;j>0;j--)rr(-230+j*d/10,-230+j*1.7,460,460,109,edge);
  rr(-230,-230,460,460,109,gradient(-220,-230,196,196,'#ecfff5','#65ff94','#0d873f','#013f27','#62ffad'));
  rr(-225,-225,450,450,105,gradient(-129,-208,158,238,'#13e95c','#1aba51','#009848','#06472d'));
  save();rr(-225,-225,450,450,105,null);c.clip();
  glow(-189,-192,301,'#b5ffb3',.72);glow(114,99,277,'#00ff91',.51);
  const u=-320+660*e(t,.2,3.6);
  rr(-240,-240,480,480,0,gradient(u-180,-190,u+96,34,'#ffffff00','#c1ffdb34','#ffffff00'));
  end();
  rr(-219,-219,438,438,100,null,'#fbffff42',2);
  // White Grocery mark rebuilt as silhouettes. Fruit and milk settle in turn.
  const items=[
   ['M-121 41 L121 41 L121 63 L103 63 L83 151 L-83 151 L-103 63 L-121 63 Z M-79 63 L-64 128 L64 128 L79 63Z M-43 78H43V99H-43Z',0,0],
   ['M-84 -72L-65 -72 L-65 -57 L-53 -47 L-53 14 L-98 14 L-98 -47 L-84 -57Z',-.26,.17],
   ['M-3 -121C7 -86 61 -87 66 -121Z',-.38,.35],
   ['M32 -40C-5 -57 -8 -2 22 14Q34 21 41 15Q56 20 66 9C90 -19 74 -54 46 -40Q37 -36 32 -40M39 -45Q38 -70 64 -68Q65 -49 39 -45',.14,.52]
  ];
  for(let i=0;i<items.length;i++){
   const [p,rot,offset]=items[i],arrive=out(t,offset,1.2);
   save(0,i?-140*(1-arrive)+5*Math.sin(t*1.55+i):0,1,rot+(i?(1-arrive)*.5:0));
   alpha(i?arrive:1,()=>{const path=new Path2D(p);
    for(let j=7;j>=1;j--){save(d*j/40,j*1.37);fill(path,j===7?'#006736':'#8cddac');end()}
    fill(path,gradient(-156,-183,74,140,'#e2ffe8','#ffffff','#e7fff1'))
   });end()
  }
  end();end()
 }
 const divider=(x,y,w)=>line(x,y,x+w,y,gradient(x,y,x+w,y,'#8df7be77','#6bdca211'),1.6);
 function wipe(progress,leading,draw){
  if(progress<=0||progress>=1){if(leading?progress===1:progress===0) draw();return}
  // A soft dark edge separates figures on opposing sides of the moving shutter.
  const x=progress*1980-190, from=leading?0:x, to=leading?x:1600;
  save();c.beginPath();c.rect(from,0,to-from,900);c.clip();draw();end();
  if(leading){
   save();c.beginPath();c.rect(0,99,1600,801);c.clip();
   rr(x-190,97,380,805,0,gradient(x-190,0,x+190,0,'#050e0b00','#061610dc','#03110e','#061610dc','#050e0b00'));
   line(x,133,x,870,gradient(x,133,x,870,'#66ffc300','#66ffc398','#66ffc300'),1.8);
   end()
  }
 }
 function opening(t){
  const q=e(t,5.25,1.04);
  wipe(q,false,()=>{
   badge(t,q);save(-180*q,0);
   eyebrow('Результаты Arbuz в Freedom SuperApp',227);
   go(t,-.45,()=>txt('Freedom',L-7,413,164,white,730,757,'left',-.07),1.2);
   go(t,-.11,()=>major('Grocery',L-7,568,164,760),1.2);
   divider(L,632,650*e(t,.54,.72));
   go(t,.86,()=>{txt('Поддержка команды CVM',L,700,39,white,580);
    txt('Апрель – июль 2026 и октябрь 2026 – январь 2027',L,749,27,muted,440,810)});
   end()
  });
  wipe(q,true,()=>{
   const u=t-5.3;
   save(122*(1-q),0);
   eyebrow('Активная аудитория за месяц',221);
   major('399,3',L-6,409,187,552);txt('тыс. пользователей в октябре',L,475,36,white,550,566);
   txt('Максимум за девять месяцев',L,521,28,muted,470);
   divider(L,574,531);
   [['+58,4%','октябрь к сентябрю'],['+41,3%','июль к марту']].forEach(([n,s],i)=>{
    go(u,1.2+i*.32,()=>{txt(n,L,661+i*73,53,i?white:mint,690,213);txt(s,302,655+i*73,29,muted,460,329)})
   });
   // Only the months explicitly labelled in the source carry a data point.
   // Source-chart heights, measured in screen coordinates at 1200×675, at time 00:14.5.
   // This keeps unlabeled April, May, June and August precisely on the source path
   // without deriving any business figure from a picture.
   const coords=[479,421,442,404,378,414,412,230,252];
   const vals=['197,7','','','','279,3','','252,0','399,3','380,7'];
   const months=['Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя'];
   const points=coords.map((y,m)=>[699+97*m,630+(y-479)*1.42,vals[m],months[m]]);
   for(const [x,w] of [[747,389],[1329,190]]){
    rr(x,155,w,552,22,gradient(x,155,x,704,'#8bffcb18','#69ffc40a'));
    center('CVM',x+w/2,194,23,bright,540);
   }
   const show=e(u,.22,3.14);
   line(653,706,1514,706,'#bbffdd47',1.5);
   const path=new Path2D();points.forEach(([x,y],i)=>{i?path.lineTo(x,y):path.moveTo(x,y)});
   const area=new Path2D(path);area.lineTo(1475,706);area.lineTo(699,706);area.closePath();
   const X=699+776*show;
   save();c.beginPath();c.rect(660,155,X-658,569);c.clip();
   fill(area,gradient(0,268,0,706,'#36ff8980','#21e08916','#21e08900'));
   stroke(path,'#3affe51c',19);stroke(path,g(1395,273,760,640),5.5);end();
   points.forEach(([x,y,n,l],i)=>{
    const hi=i===7;center(l,x,751,24,hi?white:muted,500,99);
    const a=limit((X-x+17)/17);
    alpha(a,()=>{if(hi)glow(x,y,91+Math.sin(t*2)*11,'#36ff94',.3);
     line(x,y,x,706,'#adffd545',1);dot(x,y,hi?14:9,hi?white:mint);dot(x,y,hi?8:5,ink);
     if(n)center(n,x,y+(i===8||i===6?53:-30),hi?45:31,hi?mint:white,670,hi?150:100)
    });
    if(i>0&&points[i-1][0]<=X&&X<x){const [xx,yy]=points[i-1];flare(X,mix(yy,y,(X-xx)/(x-xx)))}
   });
   small('MAU за полный месяц, тыс. человек. Выделены периоды поддержки CVM.',659,818,866);end()
  })
 }
 function group(t,start,dur,draw){
  if(t<start-.3||t>start+dur+.3)return;
  const a=start?e(t,start-.3,.6):1,b=e(t,start+dur-.3,.6);
  // Cut on a moving edge rather than double-exposing unrelated text.
  wipe(b>0?b:a,b<=0,()=>{
   save((1-a)*-48+b*48,0);draw(t-start);end()
  })
 }
 function customers(t){
  group(t,0,7.3,u=>{
   eyebrow('1–20 декабря к 1–20 ноября 2026 года');
   head('Выросли все четыре показателя',255);
   go(u,-.3,()=>{major('+16,3%',L-5,490,165,612);txt('Новые покупатели',L,563,49,white,590);
    txt('11 243   →   13 071',L,626,37,muted,490)});
   [['Оборот (GMV)','+13,3%','',13.3],['Заказы','+9,1%','142 312   →   155 298',9.1],['Вернувшиеся покупатели','+6,0%','49 996   →   53 003',6]].forEach(([s,n,m,p],i)=>{
    const y=368+i*144;go(u,.2+.32*i,()=>{
     txt(s,781,y,34,white,565,486);right(n,R,y+2,47,bright,650);
     rr(781,y+25,735,7,6,'#234336');rr(781,y+25,735*p/16.3*out(u,.33+i*.32,.99),7,6,g(800,y,R,y));
     if(m)txt(m,781,y+78,28,muted,510)
    })
   });
   small('Вернувшиеся покупатели — все покупатели за период за вычетом новых.',L,825)
  });
  group(t,7.3,11,u=>{
   eyebrow('Покупатели Freedom Grocery в SuperApp в среднем за месяц');
   txt('56,4 тыс.',L,318,115,white,690,540);
   line(620,281,665+137*out(u,.15,.94),281,bright,4);for(let s of [-1,1])line(665+137*out(u,.15,.94),281,641+137*out(u,.15,.94),281+22*s,bright,4);
   major('71,9 тыс.',882,318,119,610);
   txt('Январь – март 2026',L,370,30,muted,490);txt('Апрель – июнь 2026',889,370,30,muted,490);
   const rows=[['Первая покупка','15 136','20 465','+35,2%','12 862','16 786','+30,5%'],['Повторная покупка','33 832','40 072','+18,4%','40 006','38 274','−4,3%'],['Возврат после паузы','7 443','11 377','+52,9%','12 142','12 561','+3,5%']];
   ['Янв–мар','Апр–июн','Рост','Авг–сен','Окт–ноя','Изменение'].forEach((s,i)=>{const x=[580,749,919,1136,1307,1512][i];go(u,.44+(i>2?2.4:0),()=>right(s,x,488,25,muted,480))});
   rows.forEach(([s,...values],j)=>{
    const y=577+j*100;
    go(u,.49+j*.28,()=>{line(L,y-60,R,y-60,'#a0d6b934',1.5);txt(s,L,y,32,white,535,345)});
    values.forEach((v,i)=>{
     const x=[580,749,919,1136,1307,1512][i],strong=(i%3===2);
     go(u,.52+j*.28+(i>2?2.4:0),()=>right(v,x,y,strong?38:32,strong?(v.startsWith('−')?gold:mint):white,strong?680:485))
    })
   });
   alpha(e(u,2.8,.66),()=>line(975,456,975,809,'#a0d6b959',1.6));
  })
 }
 function orbit(t){
  glow(800,445,512,'#048859',.24);
  const labs=['Push','Сторис','Баннеры','Pop-up','Промокоды','Опросы','Триггеры','Кешбэк','Обучение','Реферальная программа'];
  arc(800,462,613,257,0,t*.8+.4);
  labs.forEach((s,i)=>{
   const a=i*TAU/10-.055*t, x=800+613*Math.cos(a),y=462+257*Math.sin(a);
   save(x,y);const w=s.length*15+44;rr(-w/2,-28,w,56,26,'#041410cc');center(s,0,9,25,muted,480);end()
  });
  center('Что сработало',800,463,95,white,670);center('в каждом сегменте?',800,557,76,mint,680)
 }
 function handset(t,p=1,scale=1){
  save(1212+(1-p)*335,539+99*(1-p)+9*Math.sin(.78*t)+410*(scale-1),scale*(.7+.3*p),.042*Math.cos(.44*t));
  glow(22,0,500,'#009960',.48);device('groceries/arbuz.webp',0,0,383);
  rr(-184,-395,368,790,48,gradient(0,-398,0,400,'#03110d1f','#021a1380','#02191563'));
  end()
 }
 function vignette(t){
  const ph=e(t,2.74,.85)-e(t,17.27,.83);
  if(ph>0)alpha(ph,()=>handset(t,ph));
  group(t,0,3.15,orbit);
  const rows=[
   ['Первый заказ','Сегмент 0','Октябрь','4,49%','179 486','722','Промокод на первый заказ'],
   ['Повторный заказ','Активные покупатели, 1+','Апрель','6,92%','97 610','2 401','Fresh Sale для клиентов с заказами'],
   ['Возврат после паузы','Реактивация','Октябрь','13,48%','48 673','1 260','Предложение за 1 ₸']
  ];
  rows.forEach(([title,segment,date,v,count,buy,msg],i)=>{
   group(t,3.15+i*4.77,4.77,u=>{
    eyebrow(segment+'    /    '+date+' 2026',186);txt(title,L,277,65,white,645,830);
    major(v,L-7,476,172,644);txt('CTR',Math.min(644,c.measureText(v).width)+111,474,44,muted,600);
    divider(L,536,740);
    go(u,.35,()=>{
     txt(count,L,614,54,white,630);txt('отправок',370,612,34,muted,480);
     txt(buy,L,691,54,bright,630);txt('покупателей после клика',370,689,34,white,480,461);
     small('Покупки в течение семи дней после клика',L,804)
    });
    let p=out(u,.18,.75);
    alpha(p,()=>{
     save(1218,480+(1-p)*107+8*Math.sin(t),.82+.18*p);
     glow(0,15,390,'#063326',.42);
     rr(-314,-75,628,158,43,gradient(-314,-75,314,82,'#ffffff','#d8ffeb'),'#defcf0',2);
     image('groceries/icon.png',-289,-39,85,85);
     txt('Freedom Grocery',-177,-10,29,ink,710);right('сейчас',282,-11,21,'#465d53',490);
     txt(msg,-177,36,28,ink,495,458);end()
    });
   })
  });
  group(t,17.46,9,u=>{
   eyebrow('Брошенная корзина    /    Июнь 2026',171);
   major('7 602',L-9,400,204,742);txt('покупателя за 7 дней после клика',L,470,40,white,575,778);
   txt('Лучший результат среди push-сценариев',L,511,27,muted,470,770);
   divider(L,536,751);
   go(u,.45,()=>{
    txt('14,12% CTR',L,613,46,white,645);txt('На 12,4 п. п. выше среднего по push',L,665,30,muted,455,729)
   });
   go(u,1.23,()=>{txt('В ноябре',L,779,30,muted,480);txt('3 001 покупатель   ·   57,33% CVR',263,779,33,white,590)});
   const q=.7*out(u,.01,1.5);
   save(1226,462);glow(0,0,400,'#087e53',.27);
   ring(0,0,249,1,'#224039',27);ring(0,0,249,q,g(112,230,-240,0),27);
   flare(249*Math.sin(TAU*q),-249*Math.cos(TAU*q),1.8);
   save(0,-97,1.2);stroke(new Path2D('M-45 -35H-30L-13 15H31L43 -21H-24'),mint,6);[-9,25].forEach(x=>ring(x,30,4.5,1,mint,5));end();
   center('70,00%',0,39,98,white,705,417);center('CVR после клика',0,99,32,muted,505);end()
  })
 }
 function push(t){
  group(t,0,5.98,u=>{
   eyebrow('Регулярные и триггерные push-уведомления    /    2026');
   head('За октябрь – декабрь 24,3% отправок',258);
   txt('и 55,3% покупателей после клика',L,331,66,mint,670,1400);
   const x=n=>397+n*12.05;
   const rows=[['Январь – март',58.8,79.6],['Апрель – июнь',15.2,74.9],['Июль – сентябрь',29.4,47.7],['Октябрь – декабрь',24.3,55.3]];
   rows.forEach(([s,a,b],i)=>{
    const y=452+92*i;
    go(u,i*.14-.18,()=>{
     txt(s,L,y+12,32,i===3?white:muted,570,284);
     const p=out(u,i*.18,.95);
     line(x(a),y,x(mix(a,b,p)),y,g(x(a),y,x(b),y),i===3?9:4);
     dot(x(a),y,10,muted);dot(x(mix(a,b,p)),y,12,bright);
     right(a.toFixed(1).replace('.',',')+'%',x(a)-24,y+13,36,muted,565);
     alpha(p,()=>txt(b.toFixed(1).replace('.',',')+'%',x(b)+26,y+13,i===3?48:36,bright,680));
    })
   });
   dot(96,815,10,muted);txt('Доля отправок',122,825,26,muted,520);
   dot(496,815,11,mint);txt('Доля покупателей после клика',522,825,26,mint,520)
  });
  group(t,5.98,6.27,u=>{
   eyebrow('Отправки push по месяцам в 2026 году, млн');
   head('В июне отправили 3,55 млн push',250);
   txt('15 616 человек совершили покупку после клика',L,312,38,bright,565);
   const vols=[1.21,1.47,1.03,2.1,1.52,3.55,2.39,1.36,1.08,.98,1.31,.93];
   const tags=['Янв','Фев','Мар','Апр','Май','Июн','Июл*','Авг','Сен','Окт','Ноя','Дек*'];
   line(78,679,1522,679,'#aaffcc63',1.2);
   vols.forEach((n,i)=>{
    const x=138+i*120,q=out(u,i*.066,.83),base=679,y=base-81*q*n;
    const sel=i===5,accent=(i>=3&&i<=6)||i>=9;
    rr(x-42,y,84,base-y,8,sel?g(x,y,x,base):accent?gradient(x,y,x,base,'#60bc9c','#176248'):gradient(x,y,x,base,'#86a9a1','#1c4139'));
    alpha(q,()=>center(n.toFixed(2).replace('.',','),x,y-18,sel?37:30,sel?mint:white,635,110));
    center(tags[i],x,722,26,sel?mint:muted,485)
   });
   small('Апрель – июль    9,56 млн отправок                 Октябрь – 22 декабря    3,22 млн отправок',L,790);
   small('* За июль и 1–22 декабря учтены только массовые рассылки.',L,836)
  });
  group(t,12.25,5.72,u=>{
   eyebrow('Массовые push-рассылки    /    Октябрь – декабрь 2026');
   head('В декабре чаще переходили по push',261);
   const rows=[['Октябрь','3,24%','11,72%','2 535'],['Ноябрь','3,02%','3,89%','989'],['1–22 декабря','4,08%','5,87%','2 233']];
   const X=[0,799,1161,1513];
   ['', 'CTR','CVR после клика','Покупатели'].forEach((s,i)=>{if(i)right(s,X[i],369,30,muted,495)});
   rows.forEach(([s,...vals],i)=>{
    const y=472+124*i;
    go(u,i*.21,()=>{
     line(L,y-69,R,y-69,'#90fad041',1.3);
     txt(s,L,y,40,i===2?white:muted,550);
     vals.forEach((v,j)=>{
      const x=X[j+1],hi=i===2&&j===0;
      right(v,x,y,hi?66:48,hi?mint:white,hi?730:585);
      const ratio=parseFloat(v.replace(' ','').replace(',','.'))/[4.08,11.72,2535][j];
      rr(x-246,y+21,246,6,4,'#213d36');rr(x-246,y+21,246*ratio*out(u,i*.2,.84),6,4,hi?mint:'#7fbba3')
     })
    });
   });
   small('CVR — доля покупателей среди тех, кто перешёл по push. Срок учёта покупки — семь дней после клика.',L,829);
  });
  group(t,17.97,8,u=>{
   eyebrow('Лучшие массовые рассылки    /    Октябрь – декабрь 2026');
   head('Два предложения с CTR около 13%',253);
   const rows=[['Предложение за 1 ₸','Октябрь','1+',13.48,'1 260'],['Мандарины','Декабрь','1+',12.89,'355'],['Цена решает','Декабрь','1+',6.27,'460'],['Цена решает','Ноябрь','0',2.83,'206']];
   txt('Сегмент',658,348,25,muted,470);right('CTR',1277,348,25,muted,470);right('Покупатели',R,348,25,muted,470);
   rows.forEach(([s,m,l,n,count],i)=>{
    const y=430+103*i,hi=i<2;
    go(u,i*.16,()=>{
     line(L,y-53,R,y-53,'#90fad032',1.25);
     txt(s,L,y+2,34,white,560,371);txt(m,477,y,28,muted,470);center(l,700,y,30,white,555);
     rr(802,y-17,313*n/13.48*out(u,.1+i*.16,.83),13,7,hi?g(807,y,1114,y):'#668b7c');
     right(n.toFixed(2).replace('.',',')+'%',1279,y+5,39,hi?mint:muted,650);
     right(count,R,y+5,39,white,590)
    })
   });
   small('Декабрь — с 1-го по 22-е число. Покупатели за семь дней после клика.',L,829)
  })
 }
 function orange(x,y,s,angle){
  save(x,y,s,angle);
  const light=c.createRadialGradient(-14,-19,9,-7,-7,82);
  light.addColorStop(0,'#ffde78');light.addColorStop(.28,'#ffb025');light.addColorStop(.77,'#f66c08');light.addColorStop(1,'#ab2f0d');
  dot(0,0,64,light);dot(5,-55,7,'#7f6d24');
  fill(new Path2D('M6 -54Q30 -105 89 -66Q44 -27 6 -54Z'),gradient(4,-67,85,-67,'#087343','#57dc5c'));
  end()
 }
 function story(t,smallSize){
  const w=smallSize?496:340,h=smallSize?266:382;
  save();rr(-w*.5,-h*.5,w,h,45,gradient(-175,-187,183,162,'#6827cf','#be66ff','#e09bf2'),'#dec3ff',4);
  c.clip();glow(100,80,196,'#cdff53',.68);
  if(smallSize){
   txt('20 000 ₸',-218,-15,54,white,720,226);
   txt('Розыгрыш',-218,42,32,white,565,203);
   save(130,48,1,.12);image('groceries/icon.png',-112,-112,224,224);end()
  }else{
   rr(-140,-164,280,5,3,'#FFFFFF40');rr(-140,-164,280*e(t,.04,4),5,3,white);
   save(13,-48,1.13,.15-.055*t);image('groceries/icon.png',-77,-77,154,154);end();
   center('20 000 ₸',0,103,53,white,725);center('Розыгрыш',0,148,31,bone,530)
  }
  end()
 }
 function ad(i,u){
  const q=out(u,-.15,.8);save(1205,481+119*(1-q),.57+.43*q,-.15*(1-q));
  glow(0,36,388,'#00140b',.48);
  if(i===0){
   cut('groceries/first.jpg',-298,-162,596,324,51);
   rr(-297,-161,594,322,51,null,'#ecfffdc6',2);
  }else if(i===1)story(u,false);
  else{
   rr(-250,-256,500,512,37,'#ffffff');
   cut('groceries/cheese.jpg',-243,-247,486,264,36);
   center('Скидка 4 000 ₸ на продукты',0,74,29,ink,680);
   center('На первый заказ от 10 000 ₸',0,119,23,'#445048',490);
   rr(-210,158,420,66,26,'#19af63');center('Заказать',0,201,29,white,620);
  }
  end()
 }
 function placements(t){
  // One device, changing focal plane from the store screen into its communication.
  const q=1-e(t,13,1);if(q>0)alpha(q,()=>handset(t,1,.97+.21*e(t,0,13)));
  const spots=[['Баннер','Декабрь','2,68 млн','Охват баннера первого заказа'],
               ['Сторис','Декабрь','1,32 млн','Охват среди клиентов без заказов'],
               ['Pop-up','Ноябрь','5,34%','CTR всплывающего предложения']];
  spots.forEach(([title,date,n,subtitle],i)=>{
   group(t,i*4.5,4.5,u=>{
    eyebrow('Размещения в SuperApp    /    '+date+' 2026',210);
    txt(title,L,316,77,white,640);major(n,L-7,508,156,749);
    txt(subtitle,L,582,40,white,525,781);
    ad(i,u);
    spots.forEach(([s],k)=>{
     const x=L+245*k;txt(s,x,743,29,k===i?white:muted,530);rr(x,767,205,5,3,k===i?mint:'#275041');
    });
   })
  });
  group(t,13.5,4.7,u=>{
   eyebrow('Размещения в SuperApp');head('Другие форматы на витрине',259);
   const v=out(u,-.2,.84);
   // Rebuilt representative placements. The metadata describes the actual formats.
   save(324,489+138*(1-v),.91,-.036);
   rr(-248,-133,496,266,45,gradient(-230,-133,141,123,'#ff7686','#ff5942','#ffa05d'));
   c.clip();txt('Мандарины',-218,-26,43,white,705,249);
   txt('с кешбэком',-218,21,30,white,550);
   orange(149,-28,1.12,.23);orange(168,53,1.04,.49);orange(75,53,.94,-.46);
   end();
   save(800,489+168*(1-out(u,.08,.84)),.91);story(u,true);end();
   save(1276,489+195*(1-out(u,.27,.84)),.91,.036);
   cut('groceries/lactel.webp',-248,-133,496,266,43);end();
   ['Полубаннер «Мандарины»','Полубаннер «Розыгрыш»','Баннер в «Сервисах»'].forEach((s,i)=>go(u,.37+i*.18,()=>center(s,324+i*476,704,30,white,565,451)));
   small('Примеры оформления',L,828)
  });
  group(t,18.2,12,u=>{
   eyebrow('Как CVM сопровождает покупателя');head('От первого до пятого заказа',262);
   const steps=[['Первый заказ','Push с промокодом,','баннеры и pop-up'],['Второй заказ','Предложение повторить','прошлую корзину'],['Третий заказ','Напоминание','о повышенном кешбэке'],['Четвёртый заказ','Реферальная','программа'],['Пятый заказ','«Выгодная полка»','с текущими скидками']];
   const p=limit((u+.09)/3.8),x=s=>179+1242*s,y=s=>459;
   const path=new Path2D();
   for(let i=0;i<=150;i++)path.lineTo(x(i/150),y(i/150));
   stroke(path,'#23453c',5);save();c.beginPath();c.rect(0,290,x(p),352);c.clip();stroke(path,g(179,429,1421,491),6);end();
   if(p<.99)flare(x(p),y(p),1.36);
   steps.forEach(([s,m,n],i)=>{
    const q=out(u,.95*i-.16,.58),X=x(i/4),Y=y(i/4);
    dot(X,Y,53,'#0a241d');dot(X,Y,53*q,g(X-45,Y-46,X+34,Y+68));
    if(q>.01)glow(X,Y,116,'#08f58a',.17*q);
    center(String(i+1),X,Y+20,55,q>.45?ink:soft,730);
    go(u,i*.95,()=>{center(s,X,647,31,white,615,285);center(m,X,696,25,muted,470,298);center(n,X,730,25,muted,470,295)})
   });
   go(u,4.05,()=>small('Напоминание о брошенной корзине работает для всех сегментов после открытия Freedom Grocery.',L,833))
  })
 }
 function close(t){
  badge(t,0,true);eyebrow('Freedom Grocery    /    Итоги 2026 года',178);
  major('+58,4%',L-6,355,159,746);
  txt('Активная аудитория',L,424,45,white,590);
  txt('Октябрь к сентябрю',L,473,30,muted,480);
  divider(L,527,701);
  go(t,1.1,()=>{
   txt('+16,3%',L,654,116,white,685,632);
   txt('Новые покупатели',L,724,45,white,590);
   txt('1–20 декабря к 1–20 ноября',L,776,30,muted,485)
  })
 }
 const scenes=[opening,customers,vignette,push,placements,close];
 window.groceryScene=(index,t)=>{
  save();
  stage(t,index===12?'CVM    /    Arbuz':'CVM    /    Freedom Grocery');
  scenes[index-12](t);
  end()
 }
})();
