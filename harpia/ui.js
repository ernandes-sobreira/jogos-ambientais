"use strict";
const $=id=>document.getElementById(id);
const paths={
 heart:'M12 20C9 17 2 13 2 7.5A5.3 5.3 0 0 1 12 5.6a5.3 5.3 0 0 1 10 1.9C22 13 15 17 12 20Z',
 play:'M6 4 20 12 6 20Z',pause:'M8 5V19M16 5V19',help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 1 1 5 2.2c-1 1-2 1.1-2 2.5M12 17h.01',
 tune:'M3 7h5m5 0h8M3 17h10m5 0h3M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',close:'M6 6 18 18M6 18 18 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'m4 12 5 5L20 6',bolt:'M14 2 4 14h6l-1 8 11-13h-7Z',
 layers:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',
 net:'M15 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM22 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM10 8l-4 7m8-7 4 7M8 18h8',
 trophy:'M7 3h10v6a5 5 0 0 1-10 0ZM7 5H3v2q0 5 5 5m9-7h4v2q0 5-5 5m-4 2v6m-5 1h10',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
 move:'M12 3v18m-9-9h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3',
 land:'M12 3v13m-6-6 6 6 6-6M4 20h16',fly:'M12 21 4 6l8 4 8-4ZM12 10V3',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 focus:'M3 8V4h5m8 0h5v4m0 8v4h-5m-8 0H3v-4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
 aim:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01',
 again:'M3 10a9 9 0 1 1 2 8M3 4v6h6',back:'M20 12H4m6-6-6 6 6 6',
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z'
};
function icon(type){
 return '<i class="ico"><svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 24 24" fill="'+(type==='play'||type==='heart'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(type==='pause'?4:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[type]+'"/></svg></i>';
}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const animalNames=['Preguiça','Macaco-prego','Quati','Ouriço-cacheiro','','','','','Cobra'];
const ui={detailed:false,sound:false,panel:'',previous:'',rankSaved:false};
const sec=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pts=n=>Math.round(n).toLocaleString('pt-BR');
const panel=$('sheet'), body=$('panelBody');
function ranks(){
 try{const v=JSON.parse(localStorage.getItem('harpia-rank-v7')||'[]');return Array.isArray(v)?v:[];}catch{return [];}
}
function saveRank(){
 if(ui.rankSaved)return;
 const entry={name:$('playerName').value.trim().slice(0,18)||'Explorador',score,level:level+1,seconds:Math.floor(elapsed),accuracy:stats.attempts?Math.round(stats.hunt/stats.attempts*100):0,from:firstStage};
 try{localStorage.setItem('harpia-rank-v7',JSON.stringify([...ranks(),entry].sort((a,b)=>b.score-a.score||a.seconds-b.seconds).slice(0,30)));ui.rankSaved=true;showPanel('rank');}
 catch{$('saveRank').textContent='Armazenamento indisponível';}
}
function audioState(){return ui.sound?'Desativar som':'Ativar som'}
function toggleAudio(){
 ui.sound=!!window.ForestAudio?.enable(!ui.sound);
 for(const b of document.querySelectorAll('.sound')){
  b.innerHTML=icon(ui.sound?'sound':'mute')+(b.closest('dialog')?audioState():'');
  b.setAttribute('aria-label',audioState());
 }
 if(ui.sound)window.ForestAudio.pause(panel.open||document.hidden);
}
function closePanel(){
 if(panel.open)panel.close();
 ui.panel='';clearInput();last=performance.now();window.ForestAudio?.pause(document.hidden);
}
function showPanel(type){
 const was=ui.panel;
 ui.panel=type;clearInput();window.ForestAudio?.pause(true);
 let title='',html='';
 const row=(to,ic,label,txt='')=>'<button data-panel="'+to+'">'+icon(ic)+'<span class="copy">'+label+(txt?'<small>'+txt+'</small>':'')+'</span>'+icon('next')+'</button>';
 const button=(id,ic,label,cl='')=>'<button class="'+cl+'" id="'+id+'">'+icon(ic)+label+'</button>';
 if(type==='stages'){
  title='Escolha a fase';
  html=stageList();
 }else if(type==='pause'){
  title='Pausa';
  html=button('resume','play','Continuar','main')+button('retry','again','Recomeçar fase')+row('stages','layers','Fases')+row('meal','tune','Alimentação · '+(ui.detailed?'Anatômica':'Escolar'))+row('net','net','Rede de interações',[...known].filter(n=>n<8).length+' de 8 descobertas')+row('map','map','Território')+row('rank','trophy','Ranking')+row('help','help','Como jogar')+button('soundAlt',ui.sound?'sound':'mute',audioState(),'sound')+button('goHome','home','Início');
 }else if(type==='meal'){
  title='Alimentação';
  html='<button data-detail="0" class="'+(!ui.detailed?'chosen':'')+'">'+icon(!ui.detailed?'check':'eye')+'<span class="copy">Escolar<small>Captura e alimentação sem ferimentos visíveis.</small></span></button><button data-detail="1" class="'+(ui.detailed?'chosen':'')+'">'+icon(ui.detailed?'check':'eye')+'<span class="copy">Anatômica<small>Mostra sangue, vísceras e a retirada de alimento em close. Conteúdo gráfico.</small></span></button>';
 }else if(type==='help'){
  title='Como jogar';
  html='<p><b>Voe</b> com o controle ou toque na altura desejada. No teclado, use as setas.</p><p><b>Sobreviva.</b> Pousar poupa energia. Comer recupera a reserva. Abaixo de 20%, o voo livre fica mais lento. Sem energia, tempo ou vidas, tente a fase de novo.</p><p><b>Procure</b> arrastando a mata. Toque no animal e acompanhe o movimento até o círculo fechar. Use Registrar na fase 1. Toque na faixa de sete trechos para mudar de área. No ar, você tem 14 segundos de observação. No galho, pode esperar.</p><p><b>Mergulhe</b> e toque em Garras quando o ponto entrar no verde. Voe até o galho e pouse. Mire no verde claro para ganhar precisão. Na segunda fase, alterne macaco e preguiça.</p><details><summary>Desafios da floresta</summary><p>Uma estrela por concluir, uma por manter as três vidas e outra pela meta extra, que vale 350 pontos.</p><p>Passe pelos aros. Galhos quebrados, fogo e passagens perdidas custam uma vida.</p><p>O bando anuncia a investida com uma faixa. Saia dela ou use Esquivar quando disponível.</p><p>Na chuva, pouse nos abrigos antes de atingir 100% de exposição.</p><p>Na vista de cima, arraste a mira junto da presa e solte quando o anel ficar verde.</p><p>Com a cobra, aperte Firmar quando o ponto entrar no verde.</p></details><p class="subtle">V observa · Espaço registra ou ataca · C pousa · F foca · Esc pausa</p>';
 }else if(type==='net'||type==='map'){
  title=type==='net'?'Rede de interações':'Território';html=fieldNotes(type,known);
 }else if(type==='rank'){
  title='Ranking local';let r=ranks();
  html=r.length?'<table><thead><tr><th>Jogador</th><th>Fases</th><th>Pontos</th><th>Tempo</th></tr></thead><tbody>'+r.map((v,i)=>'<tr><td>'+ (i+1)+'. '+clean(v.name)+'</td><td>'+((v.from||0)+1)+'–'+Number(v.level)+'</td><td>'+pts(v.score)+'</td><td>'+sec(v.seconds)+'</td></tr>').join('')+'</tbody></table>':'<p>Finalize uma partida para registrar seu resultado neste aparelho.</p>';
  if(finished)html+=button('goHome','home','Início','main');
 }else if(type==='finish'){
  title=defeat||'Voo concluído';
  html=(defeat?'<p>Fase '+(level+1)+' · '+mission.name+'</p>'+button('retry','again','Tentar de novo','main')+row('stages','layers','Escolher fase'):'')+'<p><b>'+pts(score)+' pontos</b> · '+sec(elapsed)+' · '+stats.hunt+' capturas</p><label>Apelido<input id="playerName" placeholder="Explorador" autocomplete="off" maxlength="18"></label>'+button('saveRank','trophy','Salvar pontuação',defeat?'':'main')+button('goHome','home','Início');
 }
 if(was==='pause'&&type!=='pause')ui.previous='pause';else if(type==='pause'||!was)ui.previous='';
 $('panelTitle').textContent=title;body.innerHTML=html;panel.scrollTop=0;
 if(!panel.open)panel.showModal();
 $('close').hidden=type==='finish';
}
function dismiss(){
 if(ui.panel==='finish')return;
 if(ui.panel==='stages'&&finished){showPanel('finish');return}
 if(ui.previous==='pause')showPanel('pause');else if(finished)toHome();else closePanel();
}
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-ch')){body.innerHTML=stageList(+b.dataset.ch);panel.scrollTop=0;return}
 if(b.hasAttribute('data-stage')){startGame(+b.dataset.stage);return}
 if(b.hasAttribute('data-detail')){
  ui.detailed=b.dataset.detail==='1';document.querySelectorAll('.selectedMode').forEach(v=>v.textContent=ui.detailed?'Anatômica':'Escolar');
  dismiss();return;
 }
 if(b.dataset.panel){showPanel(b.dataset.panel);return}
 if(b.classList.contains('sound')){toggleAudio();return}
 switch(b.id){
  case 'close':dismiss();break;
  case 'resume':closePanel();break;
  case 'goHome':toHome();break;
  case 'play':startGame(nextStage());break;
  case 'retry':retryStage();break;
  case 'saveRank':saveRank();break;
 }
});
