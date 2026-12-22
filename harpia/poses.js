/* The contact point follows the branch. All coordinates in the tables are
   measured on the 1536 x 1024 transparent sheets. The last column is the
   reference body span, so a reaching arm never shrinks the rest of the sloth. */
(() => {
 'use strict';
 const sloth = [
   [ 51, 24,588,437, 301, 56,572],
   [800, 25,716,438,1052, 58,572],
   [ 13,532,807,436, 268,568,575],
   [833,522,534,460,1040,567,569]
 ];
 const porcupine = [
   [  0, 12,766,464, 349,442,686],
   [770, 12,766,464,1105,441,687],
   [  0,521,766,464, 342,957,686],
   [770,527,766,464,1111,957,689]
 ];
 const capuchin = [
   [ 31,  2,629,482, 398,464,613],
   [762,  2,640,482,1139,463,613],
   [ 27,505,617,506, 396,988,612],
   [751,489,651,522,1139,988,613]
 ];
 function draw(c,name,frames,index,x,y,dir,span){
   const sheet=img(name);
   if(!ready(sheet)||!(span>0))return;
   const [sx,sy,w,h,ax,ay,ref]=frames[index], k=span/ref;
   c.save();
   c.translate(x,y);
   if(dir<0)c.scale(-1,1);
   c.drawImage(sheet,sx,sy,w,h,(sx-ax)*k,(sy-ay)*k,w*k,h*k);
   c.restore();
 }
 const cycle=p=>Number.isFinite(p)?p-Math.floor(p):0;
 window.Poses=Object.freeze({
   // y is the underside of the branch for a sloth, the upper edge otherwise.
   sloth(c,x,y,dir,phase,size=92){
     const t=cycle(phase), frame=t<.15?0:t<.32?1:t<.49?2:t<.59?1:t<.74?0:t<.9?3:0;
     draw(c,'poses-sloth',sloth,frame,x,y,dir,size);
   },
   porcupine(c,x,y,dir,phase,size=92){
     const t=cycle(phase), frame=t<.16?0:t<.30?3:t<.47?1:t<.63?2:t<.81?1:t<.95?3:0;
     draw(c,'poses-porcupine',porcupine,frame,x,y,dir,size);
   },
   capuchin(c,x,y,dir,phase,size=92){
     const t=cycle(phase), frame=t<.11?0:t<.31?1:t<.45?0:t<.60?2:t<.76?3:t<.88?2:0;
     draw(c,'poses-capuchin',capuchin,frame,x,y,dir,size);
   }
 });
})();
