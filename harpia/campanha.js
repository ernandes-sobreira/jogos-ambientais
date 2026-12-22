'use strict';
const chapters=['Nas copas','Tempo fechado','Mata em risco','Últimos refúgios'];
const missions=[
 // name, objective, target, deadline, action, weather, preview image, variations
 ['Olhos da floresta','Registre 4 espécies',4,195,'eye','clear','olho-0'],
 ['Hora da caça','Alterne as presas',3,185,'eat','clear','olho-1',{start:48}],
 ['Galhos partidos','Cruze os aros',5,52,'race','clear','risco',{pace:159}],
 ['De olho no chão','Acerte os alvos',4,115,'high','clear','aerea',{tier:1}],
 ['Alarme na copa','Cace do poleiro',2,140,'ambush','clear','olho-5',{mob:1}],
 ['O primeiro ninho','Leve ao ninho',2,152,'nest','dusk','ninho'],
 ['Chuva de verão','Pouse em abrigos',3,68,'perch','rain','arvore-b',{need:1.6}],
 ['Contra o vento','Cruze os aros',6,51,'race','wind','visao-harpia',{pace:188,wind:.85}],
 ['Saltos na mata','Pegue macacos',3,174,'monkey','rain','olho-5',{start:57}],
 ['Defesa em grupo','Escape do bando',6,49,'race','clear','fauna-bird',{pace:192,mob:1}],
 ['O aperto da cobra','Capture a cobra',1,114,'boa','clear','boa-olho',{grips:3}],
 ['Entre as sombras','Ache a espécie',5,156,'high','dusk','aerea',{tier:2}],
 ['Frente de fogo','Fuja pelas copas',6,48,'race','fire','fogo',{pace:198,fire:true}],
 ['A grande clareira','Ligue os refúgios',4,66,'perch','cut','corte',{cut:true,need:1,wind:.54}],
 ['Fome na borda','Reponha energia',85,180,'fuel','cut','olho-4',{cut:true,start:32}],
 ['Fumaça e rajadas','Evite as chamas',7,49,'race','fire','fogo',{pace:211,fire:true,wind:.87}],
 ['Nós na chuva','Domine as cobras',2,134,'boa','rain','boa-olho',{grips:3,wind:.38}],
 ['Tempestade','Busque abrigo',5,76,'perch','storm','arvore-a',{need:1.9,wind:1,mob:1}],
 ['Um voo silencioso','Cace do poleiro',3,170,'ambush','dusk','olho-1',{mob:2,start:58}],
 ['O ninho isolado','Leve ao ninho',3,210,'nest','cut','ninho',{cut:true,mob:1,wind:.42}],
 ['Corrida no chão','Alterne as presas',6,164,'high','rain','aerea',{tier:3}],
 ['Olho do temporal','Cruze os aros',7,45,'race','storm','chuva',{pace:222,wind:1,mob:1}],
 ['Mosaico de cinzas','Fuja do incêndio',7,45,'race','fire','fogo',{pace:236,fire:true,wind:.8,mob:1,cut:true}],
 ['A última entrega','Salve o ninho',3,235,'nest','storm','filhote',{mob:2,cut:true,wind:.9,final:true}]
].map(([name,title,n,limit,kind,sky,photo,options],i)=>({name,title,n,limit,kind,sky,photo,i,chapter:Math.floor(i/6),...options}));
const modeKey='harpia-trilha-7';
const personal=(()=>{try{let a=JSON.parse(localStorage.getItem(modeKey));if(Array.isArray(a))return a.slice(0,missions.length).map(x=>Math.max(0,Math.min(3,Number(x)||0)))}catch{}return []})();
function remember(i,stars){
 personal[i]=Math.max(personal[i]||0,stars);
 try{localStorage.setItem(modeKey,JSON.stringify(personal))}catch{}
}
function nextStage(){const idx=missions.findIndex((m,i)=>!personal[i]);return idx<0?0:idx}
function stageList(ch){
 ch=Number.isInteger(ch)?ch:Math.floor((active?level:nextStage())/6);
 return '<div class="chapters">'+chapters.map((n,i)=>'<button data-ch="'+i+'" class="'+(i===ch?'sel':'')+'">'+(6*i+1)+'–'+(6*i+6)+'</button>').join('')+'</div><div class="chapterName">'+chapters[ch]+'<small>'+missions.filter((m,i)=>personal[i]).length+' de '+missions.length+' concluídas</small></div><div class="stages">'+missions.slice(ch*6,ch*6+6).map(({name,title,i,n,photo,kind})=>'<button data-stage="'+i+'"><img class="photo" alt="" src="'+photo+'.webp"><span class="copy">'+(i+1)+'. '+name+'<small>'+title+(kind==='eye'?'':' · '+n+(kind==='fuel'?'%':''))+'</small></span>'+(personal[i]?'<span class="stars">'+'★'.repeat(personal[i])+'</span>':icon('play'))+'</button>').join('')+'</div>';
}

// One star for finishing, one for avoiding injury and one for a stage-specific challenge.
let challenge;
function resetBonus(){
 challenge={bad:0,best:0,perfect:0,alarms:0,stealth:0,missGrip:0,dropped:0,wet:0,evade:0}
}
function bonusTask(){
 const c=challenge;
 const count=(label,a,b)=>({text:label+' '+Math.min(a,b)+'/'+b,ok:a>=b});
 const keep=(text,ok)=>({text,ok:goal()>=mission.n&&ok,failed:!ok});
 const speed=t=>keep('Em até '+t+' s',stageTime<=t);
 const center=n=>count('No centro',gates.filter(g=>g.perfect).length,n);
 switch(level){
  case 0:return speed(90);
  case 1:return count('Garras precisas',c.perfect,2);
  case 2:return center(3);
  case 3:return count('Em sequência',c.best,3);
  case 4:return keep('Sem assustar',!c.alarms);
  case 5:return keep('Sem perder a presa',!c.dropped);
  case 6:return keep('Chuva abaixo de 70%',c.wet<.7);
  case 7:return center(4);
  case 8:return keep('Sem errar o bote',!c.bad);
  case 9:return count('Bandos evitados',c.evade,3);
  case 10:return keep('Pegada sem erros',!c.missGrip);
  case 11:return keep('Sem errar o alvo',!c.bad);
  case 12:return speed(23);
  case 13:return speed(28);
  case 14:return keep('Até 3 mergulhos',stats.attempts-record.stats.attempts<=3);
  case 15:return center(3);
  case 16:return keep('Pegada sem erros',!c.missGrip);
  case 17:return keep('Chuva abaixo de 75%',c.wet<.75);
  case 18:return count('Garras precisas',c.perfect,2);
  case 19:return count('Ataques do galho',c.stealth,2);
  case 20:return count('Em sequência',c.best,5);
  case 21:return speed(24);
  case 22:return count('Bandos evitados',c.evade,2);
  case 23:return keep('Sem perder a presa',!c.dropped)
 }
}
