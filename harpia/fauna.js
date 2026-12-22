/* Natural-history poses, in local world coordinates. The game supplies the
   trajectory, direction and phase. All poses are original transparent cutouts. */
(() => {
 'use strict';
 // Crop x, y, w, h, anatomical anchor x/y (atlas pixels), and reference span.
 // These are measured from the alpha silhouettes, not an even grid. The long
 // reaching hands of the jumping monkey cross the sheet's nominal midline.
 const birds = [
   [33,  1,347,257,206,212,337],
   [404,77,347,182,578,212,337],
   [32,318,349,120,206,365,339],
   [405,318,347,212,579,365,337]
 ];
 const monkeys = [
   [14, 17,296,233,165,243,391],
   [413,14,375,244,603,251,397],
   [8,287,416,200,216,480,406],
   [432,274,356,245,610,512,396]
 ];
 const coatis = [
   [12,12,374,209,199,215,364],
   [409,11,377,236,598,241,367],
   [11,277,376,233,199,504,366],
   [407,275,380,241,597,509,370]
 ];
 function paint(c,name,r,x,y,dir,span){
   const picture=img(name);
   if(!ready(picture)||!(span>0))return;
   const [left,top,width,height,ax,ay,scale]=r, k=span/scale;
   c.save();
   c.translate(x,y);
   if(dir<0)c.scale(-1,1);
   c.drawImage(picture,left,top,width,height,(left-ax)*k,(top-ay)*k,width*k,height*k);
   c.restore();
 }
 const cycle=t=>Number.isFinite(t)?t-Math.floor(t):0;
 const wing=[0,1,2,3,2,1];
 window.Fauna=Object.freeze({
   bird(c,x,y,dir,phase,size=48){
     // Align the head across strokes to stabilize the flight path.
     const frame=wing[Math.floor(cycle(phase)*6)];
     paint(c,'fauna-bird',birds[frame],x,y,dir,size);
   },
   monkey(c,x,y,dir,phase,size=93){
     // Size is the outstretched length. Crouching shortens the silhouette,
     // preserving head dimensions rather than stretching the animal.
     const t=cycle(phase), frame=t<.105||t>=.93?0:t<.335?1:t<.685?2:3;
     paint(c,'fauna-monkey',monkeys[frame],x,y,dir,size);
   },
   coati(c,x,y,dir,phase,size=94){
     const t=cycle(phase),frame=t<.185?0:t<.465?1:t<.745?2:3;
     paint(c,'fauna-coati',coatis[frame],x,y,dir,size);
   }
 });
})();
