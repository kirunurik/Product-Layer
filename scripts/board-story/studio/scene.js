/* A deterministic 20-second sequence. t is the chapter's local time in seconds. */
(function(){
 const H=x=>Math.min(1,Math.max(0,x)), mix=(a,b,p)=>a+(b-a)*p
 const glyph={
  top:'M3 7h18M3 12h12M3 17h14',
  search:'M17 17l5 5M10.5 18.5a8 8 0 1 0 0-16 8 8 0 1 0 0 16',
  heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z',
  photo:'M3 3h18v18H3zM3 16l6-6 5 5 3-3 4 4M14.5 8h1',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  rows:'M3 3h18v5H3zM3 12h8v9H3zM15 12h6v9h-6z',
  nav:'M2 5h20v14H2zM2 13h20M7 16h.1M12 16h.1M17 16h.1',
  home:'M3 10l9-8 9 8v10h-6v-6H9v6H3z',
  check:'M4 12l5 5L20 6',
  order:'M4 3h16v18l-4-2-4 2-4-2-4 2zM9 9h6M9 13h4',
  cross:'M6 6l12 12M18 6 6 18',
  down:'M5 8l7 7 7-7',
  layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  plus:'M12 4v16M4 12h16',
  drag:'M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1',
  basket:'M3 10h18l-2 10H5zM2 10h20M6 10l4-7M18 10l-4-7M10 14v2M14 14v2'
 }
 const icon=(k,z=24,sw=1.8)=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[k]+'"/></svg>'
 const items=[
  ['Шапка сервиса','top',44,60,'Адрес и доставка','Покупатель видит, куда и как быстро привезут продукты.','Адрес доставки','Аль-Фараби, 123','Интервал','30 минут'],
  ['Поиск','search',112,48,'Поиск по каталогу','К строке поиска добавляем быстрый доступ к избранным товарам.','Поле','Поиск продуктов','Избранное','Включено'],
  ['Промобаннер','photo',171,184,'Предложение','В готовый шаблон подставляем баннер акции Arbuz.','Кампания','«Цена решает»','Переход','Подборка товаров'],
  ['Категории','grid',372,121,'Разделы магазина','Выбираем категории из каталога и задаём порядок на главной.','Вид','В один ряд','Категорий','4'],
  ['Товарная полка','rows',504,220,'Карточки товаров','Подключаем ассортимент, цены и кнопку добавления в корзину.','Источник','Каталог Arbuz','Действие','В корзину'],
  ['Навигация','nav',738,77,'Разделы сервиса','Закрепляем меню внизу экрана. Корзина доступна из любого раздела.','Расположение','Снизу','Пунктов меню','4']
 ]
 function init(el,A){
  const css=`
  .studio svg{display:inline-block; flex:none; max-width:none; position:static}
  .studio img{display:block; max-width:none; max-height:none; height:auto; border:none}
  .studio i{font-style:normal}
  .studio{position:absolute;inset:0;color:#f3fafb;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse 49% 80% at 52% 55%,#124443 0%,#0a232a 36%,transparent 86%),linear-gradient(120deg,#0c151b 0%,#070c12 75%);letter-spacing:-.35px;font-weight:500;line-height:1.22}
  .studio *{box-sizing:border-box}
  .studio .fds-grid{position:absolute;inset:0;background-image:radial-gradient(#a1dad735 1px,transparent 1.5px);background-size:26px 26px;mask-image:radial-gradient(ellipse at 53% 48%,#000 10%,#0004 73%,transparent)}
  .studio .fds-rail,.studio .fds-inspect,.studio .fds-fin{position:absolute;will-change:transform,opacity}
  .studio .fds-rail{top:91px;left:80px;width:390px}
  .studio .fds-brand{display:flex;align-items:center;gap:13px;color:#77f5cf;font-size:23px;font-weight:600}
  .studio .fds-big{font-size:51px;letter-spacing:-2.5px;font-weight:700;line-height:1.06;margin:21px 0 40px}
  .studio .fds-row{height:78px;margin-bottom:10px;padding:0 19px;display:flex;gap:15px;align-items:center;border-radius:17px;border:1px solid transparent;position:relative;font-size:22px}
  .studio .fds-row span{flex:1}
  .studio .fds-rIcon{display:grid;place-items:center;width:44px;height:44px;border-radius:11px;background:#ffffff0b}
  .studio .fds-rEnd{display:grid;place-items:center;width:25px}
  .studio .fds-inspect{top:158px;left:1120px;width:395px}
  .studio .fds-project{display:flex;align-items:center;gap:18px;font-size:34px;font-weight:700;letter-spacing:-1.2px}
  .studio .fds-project img{width:65px;height:65px;border-radius:17px}
  .studio .fds-sub{font-size:17px;letter-spacing:0;font-weight:500;color:#a4bac1;margin-top:4px}
  .studio .fds-progress{margin:38px 0 46px;display:flex;gap:6px}
  .studio .fds-progress>div{height:4px;flex:1;background:#ffffff17;border-radius:9px;overflow:hidden}
  .studio .fds-progress i{display:block;height:4px;background:#77f5cf;transform-origin:left}
  .studio .fds-step{font-variant-numeric:tabular-nums;font-size:19px;font-weight:600;color:#77f5cf}
  .studio .fds-spec{position:absolute;left:0;top:206px;width:100%}
  .studio .fds-specHead{font-size:36px;letter-spacing:-1.5px;font-weight:700;line-height:1.15}
  .studio .fds-detail{margin:23px 0 36px;color:#bfd0d5;font-size:23px;line-height:1.33;height:103px}
  .studio .fds-prop{border-top:1px solid #ffffff22;padding:17px 0;display:flex;justify-content:space-between;align-items:center;font-size:18px;color:#a4bac1}
  .studio .fds-prop strong{font-weight:600;color:#e3eef4}
  .studio .fds-device{position:absolute;top:29px;left:608px;width:414px;height:842px;border-radius:65px;padding:3px;
    background:linear-gradient(120deg,#52696c,#eef6f7 7%,#465555 16%,#a8c1c7 30%,#223637 47%,#849096 64%,#344348 83%,#bbc6c3);
    box-shadow:0 34px 64px #0007,0 10px 16px #0004,inset 0 0 1px 1px #e2efee88;transform-style:preserve-3d}
  .studio .fds-rim{position:absolute;inset:3px;border-radius:62px;background:#080b0d;box-shadow:inset 0 0 1px 1px #d8f0ff38}
  .studio .fds-lcd{position:absolute;inset:12px;overflow:hidden;background:#eff2f3;border-radius:54px;color:#10141c;letter-spacing:-.3px}
  .studio .fds-status{display:flex;align-items:center;padding:3px 26px 0 34px;justify-content:space-between;height:44px;font-weight:700;font-size:16px;background:white}
  .studio .fds-cutout{position:absolute;top:10px;left:141px;height:29px;width:108px;background:#050606;border-radius:24px}
  .studio .fds-cutout:after{content:"";position:absolute;top:7px;right:8px;width:14px;height:14px;background:radial-gradient(circle at 60% 64%,#293651,#121826 37%,#020609 61%);border-radius:50%}
  .studio .fds-homebar{position:absolute;bottom:6px;width:123px;height:5px;border-radius:9px;background:#10141c;left:133px}
  .studio .fds-slot,.studio .fds-block{position:absolute;left:16px;width:358px;border-radius:16px}
  .studio .fds-slot{background:#e2e8ea;border:1.3px dashed #b7c5c9;color:#aabac0;display:grid;place-items:center}
  .studio .fds-block{will-change:transform,opacity;transform-origin:50% 50%;background:white}
  .studio .fds-between{display:flex;align-items:center;justify-content:space-between;height:100%}
  .studio .fds-rnd{display:grid;place-items:center;width:39px;height:39px;border-radius:50%;background:#f1f3f4}
  .studio .fds-address{text-align:center;font-size:16px;font-weight:700}
  .studio .fds-address small{display:block;font-size:13px;font-weight:600;color:#098857;margin-top:3px}
  .studio .fds-query{display:flex;align-items:center;background:#f1f3f4;border-radius:17px;width:302px;height:44px;padding:0 13px;gap:9px;font-size:15px;color:#737d82}
  .studio .fds-banner{height:100%;width:100%;border-radius:17px;overflow:hidden}
  .studio .fds-banner img{display:block;width:100%;height:100%;object-fit:cover}
  .studio .fds-title{font-size:20px;letter-spacing:-.7px;display:flex;justify-content:space-between;align-items:center;font-weight:700;margin:0 0 10px}
  .studio .fds-title span{font-weight:600;font-size:14px;color:#068956;letter-spacing:-.25px}
  .studio .fds-shelf{display:flex;gap:8px}
  .studio .fds-tile{width:83.5px;height:85px;display:flex;flex-direction:column;align-items:center;background:#f8f8f8;justify-content:center;gap:4px;border-radius:15px;color:#24272c;font-size:12px;font-weight:600}
  .studio .fds-tilePic{width:58px;height:53px;border-radius:11px;overflow:hidden;position:relative}
  .studio .fds-prod{width:114px;position:relative;font-size:12px}
  .studio .fds-prodPic{position:relative;width:114px;height:105px;overflow:hidden;border-radius:15px;margin-bottom:6px}
  .studio .fds-prodPic img,.studio .fds-tilePic img{position:absolute;max-width:none}
  .studio .fds-price{font-size:16px;font-weight:700;margin:0 0 3px 2px}
  .studio .fds-itemName{font-size:13px;margin-left:2px;color:#414a50}
  .studio .fds-buy{position:absolute;top:77px;right:5px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:23px;background:#0bb66a;color:white;box-shadow:0 2px 5px #00542820}
  .studio .fds-navig{border-top:1px solid #e8eaeb;display:flex;padding-top:10px;align-items:center;color:#52595d;justify-content:space-around}
  .studio .fds-navig>div{text-align:center;display:grid;justify-items:center;font-size:11px;font-weight:600;gap:3px;width:70px;position:relative}
  .studio .fds-navig>div:first-child{color:#009852}
  .studio .fds-badge{position:absolute;right:9px;top:-4px;width:17px;height:17px;background:#ff385b;color:white;display:grid;place-items:center;border-radius:20px;font-size:11px}
  .studio .fds-flying{position:absolute;top:0;left:0;z-index:4}
  .studio .fds-flying .fds-block{position:absolute;color:#10141c;left:0;box-shadow:0 18px 50px #0004,0 0 0 2px #66efd5,0 0 0 12px white}
  .studio .fds-touch{position:absolute;top:0;left:0;z-index:7;width:46px;height:46px;will-change:transform,opacity;filter:drop-shadow(1px 2px 5px #0006)}
  .studio .fds-halo{position:absolute;top:-40px;left:-40px;width:80px;height:80px;z-index:6;border-radius:70px;box-shadow:0 0 0 3px #4beac1;background:#45ffd040}
  .studio .fds-fin{top:222px;left:112px;width:675px}
  .studio .fds-fin .big{font-size:73px;line-height:1.1;letter-spacing:-3.2px;margin:30px 0 44px}
  .studio .fds-fin .big span{color:#77f5cf}
  .studio .fds-fin .proof{display:flex;align-items:center;gap:15px;font-size:25px;line-height:1.32;font-weight:500;color:#e1eeef}
  .studio .fds-fin .proof>i{width:39px;height:39px;display:grid;place-items:center;border:1.5px solid #77f5cf66;border-radius:50%;color:#77f5cf;background:#77f5cf12}
  .studio .fds-fin .rule{height:1px;background:#bbfcf03b;width:495px;margin:30px 0}
`;
  const src=k=>A[k]||'';
  const maps=(a,fn)=>a.map(fn).join('');
  const tiles=maps([['Молочное',60,550],['Выпечка',172,550],['Фрукты',284,550],['Мясо',58,661]],([n,x,y])=>'<div class="fds-tile"><div class="fds-tilePic"><img src="'+src('studio/catalog.webp')+'" style="width:391px;left:-'+x+'px;top:-'+y+'px"></div>'+n+'</div>');
  const prods=maps([['Молоко, 1 л',23,386,650],['Лук, 1 кг',436,205,430],['Огурцы, 500 г',436,386,840]],([n,x,y,p])=>'<div class="fds-prod"><div class="fds-prodPic"><img src="'+src('studio/products.webp')+'" style="width:646px;left:-'+x*.615+'px;top:-'+y*.615+'px"></div><div class="fds-price">'+p+' ₸</div><div class="fds-itemName">'+n+'</div><div class="fds-buy">'+icon('plus',21,2.6)+'</div></div>');
  const nav=maps([['home','Главная'],['grid','Каталог'],['order','Заказы'],['basket','Корзина']],([k,t])=>'<div>'+icon(k,25)+'<div>'+t+'</div>'+(k==='basket'?'<i class="fds-badge">1</i>':'')+'</div>');
  const ui=[
    '<div class="fds-between"><div class="fds-rnd">'+icon('top',20)+'</div><div class="fds-address">Аль-Фараби, 123 '+icon('down',14)+'<small>Доставка за 30 минут</small></div><div class="fds-rnd">'+icon('cross',22)+'</div></div>',
    '<div class="fds-between"><div class="fds-query">'+icon('search',19)+'Поиск продуктов</div><div class="fds-rnd">'+icon('heart',21)+'</div></div>',
    '<div class="fds-banner"><img src="'+src('groceries/lactel.webp')+'"></div>',
    '<div class="fds-title">Категории<span>Все категории</span></div><div class="fds-shelf">'+tiles+'</div>',
    '<div class="fds-title">Покупают часто<span>Смотреть все</span></div><div class="fds-shelf">'+prods+'</div>',
    '<div class="fds-navig">'+nav+'</div>'
  ];
  const block=(a,i,fly)=>'<div class="fds-block" style="height:'+a[3]+'px;top:'+(fly?0:a[2])+'px">'+ui[i]+'</div>';
  const brands='<div class="fds-project"><img src="'+src('groceries/icon.png')+'"><div>Arbuz<div class="fds-sub">Главная магазина · Демо</div></div></div>';
  const helper='<div class="fds-brand">'+icon('layers',29)+'Дизайн-система</div>';
  el.innerHTML='<div class="studio"><style>'+css+'</style><div class="fds-grid"></div>'+
   '<div class="fds-rail">'+helper+'<div class="fds-big">Компоненты</div>'+
   maps(items,a=>'<div class="fds-row"><div class="fds-rIcon">'+icon(a[1])+'</div><span>'+a[0]+'</span><div class="fds-rEnd">'+icon('drag',23,3.3)+icon('check',22,2.7)+'</div></div>')+'</div>'+
   '<div class="fds-inspect">'+brands+'<div class="fds-progress">'+maps(items,()=>'<div><i></i></div>')+'</div><div class="fds-step"></div>'+
   maps(items,a=>'<div class="fds-spec"><div class="fds-specHead">'+a[4]+'</div><div class="fds-detail">'+a[5]+'</div><div class="fds-prop">'+a[6]+'<strong>'+a[7]+'</strong></div><div class="fds-prop">'+a[8]+'<strong>'+a[9]+'</strong></div></div>')+'</div>'+
   '<div class="fds-device"><div class="fds-rim"></div><div class="fds-lcd"><div class="fds-status">9:41<div class="fds-cutout"></div><svg width="65" height="17" viewBox="0 0 65 17" fill="#111"><path d="M0 14v-4h3v4zm5 0V7h3v7zm5 0V4h3v10zm5 0V1h3v13zm8-8q8-8 16 0l-8 9z"/><rect x="43" y="3" width="20" height="11" rx="3" fill="none" stroke="#777"/><rect x="45" y="5" width="16" height="7" rx="1.5"/></svg></div>'+
   maps(items,(a,i)=>'<div class="fds-slot" style="top:'+a[2]+'px;height:'+a[3]+'px">'+icon(a[1],24)+'</div>'+block(a,i,false))+
   '<div class="fds-homebar"></div></div></div>'+
   '<div class="fds-fin">'+brands+'<div class="fds-big">Один экран из<br><span>6 компонентов</span></div><div class="fds-proof">'+icon('layers',34)+'Готовые элементы дизайн-системы</div><div class="fds-rule"></div><div class="fds-proof fds-added"><i>'+icon('check')+'</i>Молоко в корзине</div></div>'+
   '<div class="fds-flying">'+maps(items,(a,i)=>block(a,i,true))+'</div><div class="fds-halo"></div><div class="fds-touch"><svg viewBox="0 0 46 46" width="46" height="46"><path d="M4 3L13 39L21 26L38 23Z" fill="#52ebc8" stroke="white" stroke-width="2.7" stroke-linejoin="round"/></svg></div></div>';
  const root=el.querySelector('.studio'), selector=k=>'.fds-'+k.replaceAll(' .',' .fds-'), get=k=>root.querySelector(selector(k)), all=k=>[...root.querySelectorAll(selector(k))];
  const S=Object.fromEntries(['grid','rail','inspect','fin','halo','touch','lcd','device','added','step','badge','buy'].map(k=>[k,get(k)]));
  const rows=all('row'), blocks=all('lcd .block'), fly=all('flying .block'),progress=all('progress i'),spec=all('spec'),slots=all('slot');
  function show(node,p,transform='none'){
    node.style.opacity=H(p);
    node.style.transform=transform;
  }
  const tr=(x,y,z=1)=>'translate3d('+x+'px,'+y+'px,0) scale('+z+')';
  return t=>{
    function anim(a,b){let x=H((t-a)/(b-a));return x*x*(3-2*x)}
    let intro=anim(0,1.1), exit=anim(13.55,14.55), close=anim(13.85,15.7), hit=anim(16.61,16.88), dip=Math.sin(Math.PI*hit);
    show(S.grid,1, tr(20*close,4*close,1+.09*close));
    show(S.device,.5+.5*intro,tr(close*325,(1-intro)*74,1-(1-intro)*.16+.036*Math.sin(Math.PI*close))+' perspective(1900px) rotateY('+(-24*(1-intro)-10*Math.sin(close*Math.PI))+'deg)');
    show(S.rail,intro*(1-exit),tr(-70*(1-intro)-85*exit,0));
    show(S.inspect,intro*(1-exit),tr(85*(1-intro)+135*exit,0));
    let fin=anim(14.4,15.85);
    show(S.fin,fin,tr(-60*(1-fin),14*(1-fin)));
    show(S.added,anim(17.15,17.87),tr(0,20*(1-anim(17.15,17.87))));
    show(S.badge,hit,tr(0,0,hit+.3*dip));S.badge.style.fontStyle='normal';
    show(S.buy,1,tr(0,0,1-.19*dip));S.buy.style.background=hit>.5?'#008f56':'#0bb66a';
    if(S.buy.dataset.done!==(hit>.5?'1':'0')){
      S.buy.innerHTML=icon(hit>.5?'check':'plus',21,2.6);
      S.buy.dataset.done=hit>.5?'1':'0'
    }
    S.lcd.style.background='white'
    let step=Math.max(0,Math.min(5,Math.floor((t-.95)/2.09)));
    const label='Компонент '+(step+1)+' из 6';
    if(S.step.textContent!==label)S.step.textContent=label
    const from=i=>[420,273+i*88], to=i=>[815,41+items[i][2]+items[i][3]/2]
    let x=340,y=566,pulse=0;
    items.forEach((a,i)=>{
      const st=1.12+2.09*i,go=anim(st+.42,st+1.52),placed=anim(st+1.49,st+1.64),lift=anim(st+.32,st+.65),travel=Math.sin(Math.PI*go),
        active=(i?anim(st-.28,st+.03):1)*(1-placed), done=placed>.5;
      let [u,v]=from(i),[w,h]=to(i),fx=mix(u,w,go),fy=mix(v,h,go)-travel*45;
      let row=rows[i],end=row.lastElementChild;
      row.style.color=done?'#d4e8e5':active>.2?'#77f5cf':'#99adb4';
      row.style.background='rgba(103,249,206,'+(.026+active*.085)+')';
      row.style.borderColor='rgba(119,245,207,'+(active*.45)+')';
      row.style.transform=tr(active*7,0);
      end.style.color=done?'#77f5cf':'#b2c4cb';
      end.children[0].style.display=done?'none':'block';
      end.children[1].style.display=done?'block':'none';
      show(slots[i],1-placed);
      slots[i].style.background=active>.2?'#d4f7ec':'#f4f6f7';
      slots[i].style.borderColor=active>.2?'#1fab87':'#d6dee1';
      slots[i].style.color=active>.2?'#10ae83':'#c1c9cc';
      progress[i].style.transform='scaleX('+anim(st,st+1.56)+')'
      const ss=i?anim(st-.16,st+.18):1;
      show(spec[i],ss*(i===5?1:1-anim(st+1.73,st+1.93)),tr(0,18*(1-ss)));
      show(blocks[i],placed,tr(0,0,1+.034*Math.sin(anim(st+1.5,st+1.94)*Math.PI)));
      show(fly[i],lift*(1-placed),tr(fx-179,fy-a[3]/2,.42+.58*go+.095*travel)+' rotate('+(travel*-4)+'deg)');
      if(t<st-.39)return;
      const [ox,oy]=i?to(i-1):[450,550];
      const reset=anim(st-.39,st+.30);
      x=mix(ox,fx,reset);y=mix(oy,fy,reset)+Math.sin(Math.PI*reset)*37;
      pulse=anim(st+.29,st+.74);
      if(t>st+1.45)pulse=anim(st+1.45,st+1.92)
    })
    let visibility=anim(.65,1.32)*(1-anim(13.31,13.77))
    if(t>14){
      const click=anim(15.58,16.56);
      x=mix(1420,636+325+93,click);y=mix(820,41+504+34+93,click);
      visibility=anim(15.53,16.05)*(1-anim(16.94,17.52));
      pulse=anim(16.59,17.4)
    }
    show(S.halo,visibility*4*pulse*(1-pulse),tr(x,y,.17+.82*pulse));
    show(S.touch,visibility,tr(x-4,y-3,1-.16*Math.sin(Math.PI*pulse)))
  }
 }
 const cache=new WeakMap()
 window.paintStudio=function(el,t,A){
   if(!cache.has(el)||!el.firstElementChild||!el.firstElementChild.classList.contains('studio'))cache.set(el,init(el,A))
   cache.get(el)(t)
 }
})();
