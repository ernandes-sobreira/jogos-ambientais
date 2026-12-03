
/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Misturas e transformações',fita:'Mistura ou transformação?',bg:['#bae6fd','#fde68a'],cor:['#0284c7','#a16207','#dc2626'],lab:['homogênea','heterogênea','transformação'],cd:['homogênea','heterogênea','química'],bt:['Mistura homogênea','Mistura heterogênea','Transformação química'],dica:'dá para ver as partes? surgiu um material novo?',des:(c,k,x,y,t)=>icoV(c,k,x,y,1.3),
 IT:[['Água e sal','sal',0,'O sal dissolvido não se vê: homogênea.'],['Água e óleo','oleo',1,'Duas fases visíveis: heterogênea.'],['Bolo assando','bolo',2,'Os ingredientes viram um material novo.'],['Água e areia','areia',1,'A areia fica visível no fundo.'],['Bicarbonato','bicarb',2,'Formam gás: evidência de transformação.'],['Água e álcool','alcool',0,'Uma fase só: homogênea.']],
 P:['Revisão do ano. Primeira parada: a unidade Matéria e energia, das semanas 01 a 09.','Lembre: na mistura homogênea não se distinguem as partes; na heterogênea, sim. Numa transformação química surgem materiais novos, com evidências como gás, mudança de cor ou de cheiro.','São seis casos. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: dá para ver as partes? Surgiu algum material novo?',ini:'Primeiro caso: água e sal.',fim:'Seis casos classificados.',
 sint:'Água e sal e água e álcool são misturas homogêneas. Água e óleo e água e areia são heterogêneas. Bolo assando e vinagre com bicarbonato são transformações químicas: aparecem materiais diferentes dos que foram misturados. Essas foram as habilidades EF06CI01 e EF06CI02, das semanas 01, 02, 06 e 07.','Que evidência de transformação química você vê na sua cozinha?',
 hq:'Quando o bolo assa, ainda dá para separar os ovos da farinha?',hops:['Sim, com muita facilidade','Não, virou outro material','Só com peneira'],hc:1});}

/* ---------- FASE 2 ---------- */
function f2(){classif({tit:'Nível 2 · Como separar?',fita:'Escolha o método de separação',bg:['#fde68a','#bae6fd'],cor:['#ea580c','#16a34a','#2563eb'],lab:['evaporação','filtração','decantação'],cd:['evaporação','filtração','decantação'],bt:['Evaporação','Filtração','Decantação'],dica:'pense em como o material está misturado',des:(c,k,x,y,t)=>icoV(c,k,x,y,1.3),
 IT:[['Salina','salina',0,'O sol evapora a água e o sal fica: evaporação.'],['Café','cafe',1,'O coador segura o pó: filtração.'],['Água e óleo','oleo',2,'O óleo fica por cima e pode ser separado: decantação.'],['Barro','balde',2,'O barro desce para o fundo com o tempo.'],['Suco','suco',1,'A peneira segura o bagaço.'],['Panela','panela',0,'A água vai embora e o sal fica na panela.']],
 P:['Segunda parada: separação de misturas, das semanas 03 a 05.','Evaporação separa um sólido dissolvido num líquido. Filtração separa um sólido não dissolvido usando um filtro. Decantação espera o material mais denso descer, ou separa líquidos que não se misturam.','São seis casos. Escolha o método mais adequado. Resposta errada perde pontos.'],
 erro:'Pense: o sólido está dissolvido? Um filtro seguraria? Algo desce sozinho ou fica em camadas?',ini:'Primeiro caso: a salina.',fim:'Seis separações escolhidas.',
 sint:'Na salina e na panela de água salgada, a evaporação deixa o sal. No café e no suco, a filtração segura o sólido. Na água com óleo e no barro do balde, a decantação aproveita a diferença de densidade. Essa foi a habilidade EF06CI03, das semanas 03 a 05, que também aparece no tratamento da água.','Que métodos de separação acontecem numa estação de tratamento de água?',
 hq:'Para tirar o sal da água do mar, o melhor é...',hops:['Filtrar','Evaporar a água','Decantar'],hc:1});}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · A vida por dentro',fita:'Revise Vida e evolução',cor:'#db2777',bg:['#fbcfe8','#e9d5ff'],des:(c,k,x,y,t)=>k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):k==='osso'?fos(c,'osso',x,y,2.2):icoR(c,k,x,y,2),
 Q:[{d:'foto',q:'Qual é a menor unidade viva de um organismo?',ops:['O órgão','A célula','O tecido'],c:1,ok:'Todo ser vivo é formado por células.',cad:'Unidade da vida',val:'célula'},
  {d:'cer',q:'Quem coordena os movimentos do corpo?',ops:['O sistema nervoso','O sistema digestório','A pele do braço'],c:0,ok:'O sistema nervoso comanda músculos e ossos.',cad:'Coordenação',val:'sist. nervoso'},
  {d:'osso',q:'Para dobrar o braço, trabalham juntos...',ops:['Só os ossos do braço','Só os músculos do braço','Os três sistemas'],c:2,ok:'Os três sistemas interagem.',cad:'Movimento',val:'3 sistemas'},
  {d:'sol',q:'Quem enxerga mal de longe usa lente...',ops:['Divergente','Convergente','Nenhuma lente'],c:0,ok:'A miopia se corrige com lente divergente.',cad:'Miopia',val:'divergente'}],
 P:['Terceira parada: a unidade Vida e evolução, das semanas 11 a 25.','Lembre das células, dos níveis de organização, do sistema nervoso, da visão e dos sistemas do movimento.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A célula é a menor unidade viva. O sistema nervoso coordena os movimentos. Para dobrar o braço, ossos, músculos e nervos trabalham juntos. E a miopia se corrige com lente divergente. Essas foram as habilidades EF06CI05 a EF06CI10.','Qual sistema do corpo você achou mais interessante de estudar?',
 hq:'Os seres vivos são formados por...',hops:['Rochas','Células','Ar'],hc:1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Os movimentos da Terra',fita:'Que movimento explica?',bg:['#fed7aa','#bae6fd'],cor:['#ea580c','#2563eb','#dc2626'],lab:['rotação','translação','eixo inclinado'],cd:['rotação','translação','eixo'],bt:['Rotação','Translação','Eixo inclinado'],dica:'um dia, um ano ou as estações?',des:(c,k,x,y,t)=>icoV(c,k,x,y,1.3),
 IT:[['Dia e noite','diaNoite',0,'A rotação leva cerca de um dia.'],['Um ano','ano',1,'Uma volta em torno do Sol dura cerca de um ano.'],['Estações','estacao',2,'A inclinação do eixo, durante a translação, causa as estações.'],['Sombra do dia','sombra',0,'A rotação muda a sombra de manhã à tarde.'],['Opostos','hemi',2,'Com o eixo inclinado, um hemisfério se inclina para o Sol e o outro não.'],['Calendário','cal',1,'O calendário acompanha a volta em torno do Sol.']],
 P:['Quarta parada: a unidade Terra e Universo, das semanas 26 a 37.','Rotação é a volta da Terra em torno de si, em cerca de um dia. Translação é a volta em torno do Sol, em cerca de um ano. A inclinação do eixo durante a translação explica as estações.','São seis fenômenos. Classifique o que melhor explica cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: isso dura um dia, um ano ou tem a ver com as estações?',ini:'Primeiro fenômeno: dia e noite.',fim:'Seis fenômenos explicados.',
 sint:'Dia e noite e a sombra ao longo do dia vêm da rotação. O ano e o calendário vêm da translação. As estações e os hemisférios com estações opostas vêm da inclinação do eixo durante a translação. Essas foram as habilidades EF06CI13 e EF06CI14, junto com as camadas da Terra e as rochas das semanas 26 a 32.','Qual desses fenômenos você consegue observar da janela da sua casa?',
 hq:'O dia e a noite acontecem por causa da...',hops:['Translação','Rotação','Inclinação'],hc:1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · O ano inteiro',fita:'Ligue as três unidades',cor:'#ea580c',bg:['#fed7aa','#bbf7d0'],des:(c,k,x,y,t)=>['concha'].includes(k)?fos(c,k,x,y,2):['sal','bicarb'].includes(k)?icoV(c,k,x,y,1.8):icoR(c,k,x,y,2),
 Q:[{d:'sal',q:'Remédios e plásticos são exemplos de materiais...',ops:['Naturais','Sintéticos','Que não existem'],c:1,ok:'São produzidos pela ciência e pela tecnologia.',cad:'Sintéticos',val:'remédio, plástico'},
  {d:'concha',q:'Fósseis aparecem principalmente em rochas...',ops:['Magmáticas','Metamórficas','Sedimentares'],c:2,ok:'Os restos são cobertos por sedimentos.',cad:'Fósseis',val:'sedimentares'},
  {d:'navio',q:'O navio que some pelo casco no horizonte é evidência de que...',ops:['A Terra é redonda','O mar fica mais raso lá','O navio afundou'],c:0,ok:'A curva do mar esconde o casco.',cad:'Navio',val:'Terra redonda'},
  {d:'bicarb',q:'Vinagre com bicarbonato faz bolhas. Isso indica...',ops:['Mistura homogênea','Separação de mistura','Transformação química'],c:2,ok:'Formou-se gás, um material novo.',cad:'Bolhas',val:'química'}],
 P:['Última parada: questões que passam por todo o ano.','Algumas questões voltam ao primeiro bimestre; outras, ao quarto.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'Remédios e plásticos são materiais sintéticos. Fósseis aparecem principalmente em rochas sedimentares. O navio que some pelo casco mostra que a Terra é redonda. E as bolhas do vinagre com bicarbonato indicam transformação química. Foram as três unidades do ano: Matéria e energia, Vida e evolução e Terra e Universo. Na próxima semana vem o desafio final.','Qual foi a semana mais marcante do ano para você?',
 hq:'Plástico é um material natural ou sintético?',hops:['Natural','Sintético','Nenhum dos dois'],hc:1});}
