/* Atlas de vegetação. Os pivôs seguem a inserção do caule e do galho. */
'use strict';
window.Mata=(()=>{
 const names=['mata-verde','mata-galho','mata-cipo'],images=[];
 // folha, recorte em pixels, pivô em pixels locais
 const frames={
  broad:   [0,14,45,734,437,376,429],
  fern:    [0,777,26,745,456,342,448],
  bromelia:[0,14,548,748,417,368,404],
  shrub:   [0,774,557,751,403,306,396],
  berries: [1,9,8,1509,488,18,358],
  branch:  [1,8,584,1518,430,19,162],
  vine:    [2,107,15,310,1498,162,9],
  roots:   [2,557,15,373,1495,200,9]
 };
 function preload(){
  names.forEach((name,i)=>{
   if(images[i])return;
   if(typeof img==='function')images[i]=img(name);
   else{const im=images[i]=new Image();im.src=name+'.webp'}
  });
 }
 function draw(ctx,id,x,y,width,flip=false){
  const f=frames[id];
  if(!f||!(width>0))return false;
  if(!images.length)preload();
  const [n,sx,sy,sw,sh,ax,ay]=f,im=images[n];
  if(!im.complete||!im.naturalWidth)return false;
  const k=width/sw;
  if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);x=y=0}
  ctx.drawImage(im,sx,sy,sw,sh,x-ax*k,y-ay*k,width,sh*k);
  if(flip)ctx.restore();
  return true;
 }
 return {draw,preload};
})();
