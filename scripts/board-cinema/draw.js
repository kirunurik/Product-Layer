function draw(i,t){
 const s=i===19;film.hidden=s;$('studio').hidden=!s;
 if(s){paintStudio($('studio'),t,A);return}
 save();
 try{
  if(i>=12&&i<=17)window.groceryScene(i,t);
  else direct(i,t);
 }finally{end()}
}
window.capture=(i,t)=>{draw(i,t);if(i!==19)return film.toDataURL('image/jpeg',.955).split(',')[1]};
(async()=>{
 await Promise.all([document.fonts.load('600 34px Onest','Клиенты 2026 Freedom'),document.fonts.load('460 80px Onest','Масштаб SuperApp')]);
 await Promise.all(Object.keys(A).map(async k=>{let im=imgs[k]=new Image;im.src=A[k];await im.decode()}));
 await document.fonts.ready;
 window.ready=true;
})();
