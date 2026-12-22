'use strict';

// A descoberta muda o registro da partida. As relações ecológicas ficam
// disponíveis também no menu, antes de qualquer observação.
function fieldNotes(type, known = new Set()) {
  const seen = id => known.has(id);
  const photos = [
    ['Preguiça', 'Folhas', 'A preguiça se pendura sob o galho. Entre folhas e sombras, a pelagem ajuda a esconder o corpo.'],
    ['Macaco-prego', 'Frutos e insetos', 'O macaco-prego procura frutos e insetos nos galhos. Se percebe uma ameaça, pode alertar o grupo.'],
    ['Quati', 'Frutos e insetos', 'O quati revira as folhas do chão com o focinho à procura de alimento. Também sabe subir em árvores.'],
    ['Ouriço-cacheiro', 'Folhas e frutos', 'O ouriço usa a cauda para se agarrar aos galhos. Os espinhos dificultam a captura, mas a harpia consegue caçá-lo.']
  ];
  const links = [
    ['Árvore emergente', 'Uma árvore que se destaca acima das copas pode sustentar o ninho da harpia.'],
    ['Frutos e folhas', 'A mesma árvore pode alimentar uma preguiça com folhas e um macaco com frutos.'],
    ['Corredor florestal', 'Uma faixa de floresta liga áreas de mata e permite que animais se desloquem entre elas.'],
    ['Ninho', 'Os adultos levam alimento ao ninho. O filhote depende deles até aprender a caçar.']
  ];
  const mark = (id, label) => seen(id)
    ? '<span style="color:#176544;font-size:13px;font-weight:700">✓ '+label+'</span>'
    : '';
  const references = [
    ['https://www.nature.com/articles/s41598-021-92372-z', 'Perda da floresta e alimento no ninho'],
    ['https://www.biotaneotropica.org.br/BN/article/view/314', 'Defesa coletiva de aves diante de outra ave de rapina'],
    ['https://pubmed.ncbi.nlm.nih.gov/26691092/', 'Dieta no rio Xingu'],
    ['https://pmc.ncbi.nlm.nih.gov/articles/PMC10600338/', 'Presas na Mata Atlântica'],
    ['https://animaldiversity.org/accounts/Harpia_harpyja/', 'Distribuição e habitat'],
    ['https://lazoo.org/explore-your-zoo/our-animals/birds/harpy-eagle/', 'Captura com as garras'],
    ['https://www.historianatural.unal.edu.co/expo1/aguila_eng.html', 'Alimentação e bico'],
    ['https://avibirds.com/wp-content/uploads/pdf/harpij3.pdf', 'Caça e comportamento das presas'],
    ['https://academic.oup.com/mspecies/article-pdf/doi/10.2307/3504444/8071476/580-1.pdf', 'Hábitos do quati'],
    ['https://animaldiversity.org/accounts/Coendou_prehensilis/', 'Hábitos do ouriço']
  ];
  const sources = '<details><summary>Fontes e simulação</summary><p>As cenas são ilustrações. O jogo simplifica a visão da ave e acelera o voo e a alimentação. A perseguição pelo bando foi inspirada em defesas coletivas observadas em aves diante de outros predadores. O confronto com a cobra é um desafio fictício. As vidas, os aros, os prazos e a energia são regras de jogo. A vista de cima é uma interpretação artística.</p><ul style="padding-left:18px;margin:8px 0 0">' +
    references.map(([url,title]) => '<li><a style="display:inline-block;padding:6px 0" href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'</a></li>').join('') +
    '</ul></details>';
  const place = (title, caption, asset, alt) =>
    '<figure style="margin:0"><img class="fieldPhoto" alt="'+alt+'" src="'+asset+'.webp"><figcaption style="margin-top:6px"><strong>'+title+'</strong><p style="font-size:15px">'+caption+'</p></figcaption></figure>';
  if (type === 'map') {
    return '<p>No Brasil, a harpia vive na Amazônia e em alguns trechos de Mata Atlântica.</p>' +
      place('Entre as copas', 'Olhe por baixo dos galhos para achar preguiças. Procure macacos entre as folhas e ouriços nas forquilhas.', 'visao-harpia', 'Galhos iluminados no alto da floresta') +
      place('No chão da mata', 'Entre raízes e folhas secas, procure o focinho comprido e a cauda anelada do quati.', 'visao-solo', 'Vegetação baixa e solo coberto de folhas') +
      '<details><summary>Onde fica o ninho?</summary><img class="fieldPhoto" style="margin-top:10px;object-fit:contain" src="ninho.webp" alt="Filhote em ninho de gravetos"><p>A harpia constrói um grande ninho de galhos em uma árvore alta e robusta, geralmente numa bifurcação do tronco.</p></details>' + sources;
  }
  const total = Array.from({length:8},(_,i)=>seen(i)).filter(Boolean).length;
  const animal = ([name,diet,text], id) =>
    '<details style="min-width:0;padding:5px;align-self:start;background:'+(seen(id)?'#dfecd4':'#f1f3e8')+'">' +
    '<summary style="cursor:pointer;line-height:1.3;font-size:14px;padding-bottom:3px"><img src="olho-'+id+'.webp" alt="" style="width:100%;height:clamp(72px,20vw,104px);display:block;object-fit:cover;border-radius:9px;margin:0 0 6px">' +
    name + '<small style="font-size:13px">Come '+diet.toLowerCase()+'</small>'+mark(id,'Avistado')+'</summary><p style="margin:5px 3px;font-size:14px">'+text+'</p></details>';
  return '<p class="subtle">'+total+' de 8 descobertas</p>' +
    '<div style="display:grid;gap:7px;text-align:center">' +
    '<div style="display:flex;align-items:center;justify-content:center;gap:12px;background:#183c2c;color:#fffbea;border-radius:12px;padding:8px">' +
    '<img src="capa.webp" style="width:50px;height:50px;object-fit:cover;object-position:98% 22%;border-radius:50%" alt=""><strong>Harpia<br><em style="font-size:14px;font-weight:500">Harpia harpyja</em></strong></div>' +
    '<div style="font-size:14px;font-weight:650">Pode caçar <span aria-hidden="true">↓</span></div>' +
    '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">'+photos.map(animal).join('')+'</div>' +
    '</div><p class="subtle">Toque em cada animal para descobrir como ele vive. Nas caçadas, priorize preguiças e macacos.</p>' +
    '<details><summary>Quando as árvores somem</summary><img class="fieldPhoto" src="corte.webp" alt="Clareira aberta na floresta"><p>Com menos floresta, pode chegar menos alimento aos filhotes. Repare na distância entre árvores e na falta de poleiros nas clareiras.</p></details>' +
    '<details><summary>Defesa em grupo e a cobra</summary><p>Aves podem se juntar para afastar predadores. O bando do jogo representa essa defesa coletiva. A cobra que se enrola nas patas é um desafio de ficção. As presas mais comuns da harpia são mamíferos que vivem nas árvores.</p></details>' +
    '<details><summary>A floresta que sustenta a rede</summary>' +
    links.map(([name,description],i)=>'<p><strong>'+name+'</strong> '+mark(i+4,'Descoberto')+'<br>'+description+'</p>').join('') +
    '<p>As garras seguram a presa enquanto o bico curvo arranca pedaços de alimento.</p></details>' + sources;
}
