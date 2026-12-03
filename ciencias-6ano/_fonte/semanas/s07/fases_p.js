/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · As cinco pistas',ic:'01',obj:'Fazer cinco experimentos e reconhecer a pista que cada um deixa.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Faça o experimento e observe.'],['3','Escolha a pista que apareceu.']],ini:()=>f1()},
 {nome:'Nível 2 · Esquentou ou esfriou?',ic:'02',obj:'Medir a temperatura antes e depois de três misturas e dizer o que mudou.',passos:[['1','Meça a temperatura antes.'],['2','Misture e meça de novo.'],['3','Compare as duas medidas e responda.']],ini:()=>f2()},
 {nome:'Nível 3 · O sopro que turva a água',ic:'03',obj:'Soprar em água pura e em água de cal, filtrar e explicar de onde veio o pó branco.',passos:[['1','Sopre na água pura, que é o controle.'],['2','Troque para a água de cal e sopre de novo.'],['3','Filtre e explique o que apareceu.']],ini:()=>f3()},
 {nome:'Nível 4 · Quantas pistas?',ic:'04',obj:'Ler as observações de três transformações e marcar todas as pistas presentes em cada uma.',passos:[['1','Leia o que foi observado.'],['2','Marque todas as pistas que aparecem.'],['3','Confira antes de passar para a próxima.']],ini:()=>f4()},
 {nome:'Nível 5 · Pista não é prova',ic:'05',obj:'Usar três instrumentos em quatro casos e concluir se houve transformação química, sem cair em pista falsa.',passos:[['1','Use os três instrumentos.'],['2','Junte as leituras.'],['3','Conclua: mudança física ou transformação química.']],ini:()=>f5()}
];
