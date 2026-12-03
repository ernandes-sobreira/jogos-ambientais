/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Natural ou sintético?',ic:'01',obj:'Separar seis materiais em dois grupos: os que vêm quase prontos da natureza e os que são fabricados.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Observe o material em destaque.'],['3','Decida se ele é natural ou sintético.']],ini:()=>f1()},
 {nome:'Nível 2 · De onde vem?',ic:'02',obj:'Ligar quatro materiais do dia a dia à matéria-prima de cada um.',passos:[['1','Veja o material pedido.'],['2','Pense no que é preciso tirar da natureza para fazê-lo.'],['3','Escolha a matéria-prima.']],ini:()=>f2()},
 {nome:'Nível 3 · O material certo para o uso',ic:'03',obj:'Testar três materiais em cada desafio e escolher o mais adequado para o uso.',passos:[['1','Leia o que o objeto precisa fazer.'],['2','Teste os três materiais.'],['3','Escolha o mais adequado.']],ini:()=>f3()},
 {nome:'Nível 4 · Enterrados por um ano',ic:'04',obj:'Enterrar quatro objetos, acompanhar por um ano e decidir o que fazer com o que não some.',passos:[['1','Avance o tempo e desenterre.'],['2','Anote o que sumiu e o que ficou.'],['3','Decida o destino do que não some.']],ini:()=>f4()},
 {nome:'Nível 5 · Benefício ou impacto?',ic:'05',obj:'Avaliar quatro usos de materiais sintéticos e escolher a decisão que pesa benefício e impacto.',passos:[['1','Leia a situação.'],['2','Pese o benefício e o impacto.'],['3','Escolha a melhor decisão.']],ini:()=>f5()}
];
