/* ---------- gnômon: modelo de equinócio a 16° sul ---------- */
var LAT=-16*Math.PI/180;
function solV(h){const H=(h-12)*15*Math.PI/180;return {e:-Math.sin(H),n:-Math.sin(LAT)*Math.cos(H),u:Math.cos(LAT)*Math.cos(H)};}
function sombra(h,alt){const s=solV(h);if(s.u<=0.02)return null;return {x:-s.e/s.u*alt,y:s.n/s.u*alt};}/* tela: x leste+, y sul+ (para baixo) */
function chao(c,x,y,r){c.fillStyle='#bbf7d0';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#16a34a';c.lineWidth=1.5;c.stroke();c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText('N',x,y-r+16);c.fillText('S',x,y+r-6);c.fillText('L',x+r-12,y+4);c.fillText('O',x-r+12,y+4);}
function gno(c,x,y,h,alt,cor){const s=sombra(h,alt);if(s){c.strokeStyle=cor||'rgba(30,41,59,.75)';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+s.x,y+s.y);c.stroke();}c.fillStyle='#7c2d12';c.beginPath();c.arc(x,y,6,0,7);c.fill();return s;}
/* declinação aproximada do Sol no dia d do ano (modelo do jogo) */
function decl(d){return 23.44*Math.sin((d-81)*2*Math.PI/365);}
/* sombra do meio-dia a 16 S: valor com sinal, positivo = aponta para o sul, em unidades da altura */
function sombraMD(d){const z=(-16)-decl(d);return Math.tan(Math.abs(z)*Math.PI/180)*(z<0?1:-1);}
