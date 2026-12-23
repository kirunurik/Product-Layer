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
 let im=imgs[k]; if(!im||!im.naturalWidth)throw Error('Нет изображения '+k);
 const r=(cover?Math.max:Math.min)(w/im.width,h/im.height);
 c.drawImage(im,x+(w-im.width*r)/2,y+(h-im.height*r)/2,im.width*r,im.height*r)
}
function cut(k,x,y,w,h,r=0){save();rr(x,y,w,h,r,'#0B1110');c.clip();image(k,x,y,w,h,true);end()}
function halo(t,x,y,r,color=mint){glow(x,y,r*5,color,.28);dot(x,y,r*1.5,'#ffffff33');dot(x,y,r,color);dot(x,y,r*.47,white)}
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
function pointer(x,y,p=0,hit=0){
 if(hit>0&&hit<1)alpha(1-hit,()=>ring(x,y,14+hit*45,1,mint,3));
 save(x,y,1-p*.21,-.25);c.shadowColor='#000a';c.shadowBlur=10;c.fillStyle='white';c.strokeStyle='#051814';c.lineWidth=2;
 c.beginPath();[[0,0],[0,31],[8,24],[14,36],[20,33],[14,21],[25,21]].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.stroke();c.fill();end()
}
function person(x,y,color,a=1){
 alpha(a,()=>{dot(x,y-11,9,color);rr(x-15,y+2,30,15,7,color)})
}

function stage(t,label){c.fillStyle='#050d0c';c.fillRect(0,0,W,H);
 glow(1280+100*Math.sin(t*.39),385,850,'#086e53',.265);brand(label)}
