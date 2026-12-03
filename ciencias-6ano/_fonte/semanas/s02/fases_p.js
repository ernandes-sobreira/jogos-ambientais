/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Quem some em quem?',ic:'01',obj:'Preparar quatro soluções, olhar o modelo de partículas e apontar o soluto de cada uma.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Mexa até o material sumir e olhe as partículas.'],['3','Toque no cartão do soluto.']],ini:()=>f1()},
 {nome:'Nível 2 · O teste justo',ic:'02',obj:'Descobrir o que faz o açúcar dissolver mais depressa, mudando uma coisa de cada vez.',passos:[['1','Escolha a água, o jeito de mexer e o tipo de açúcar.'],['2','Cronometre duas vezes, mudando uma coisa só.'],['3','Compare as duas últimas medidas.']],ini:()=>f2()},
 {nome:'Nível 3 · Forte ou fraco?',ic:'03',obj:'Preparar sucos com a concentração pedida, em gramas por litro, combinando pó e água.',passos:[['1','Leia a meta em gramas por litro.'],['2','Escolha as colheres de pó e o volume de água.'],['3','Confira a meta.']],ini:()=>f3()},
 {nome:'Nível 4 · Diluir na medida',ic:'04',obj:'Acrescentar água a uma solução concentrada até chegar exatamente à concentração pedida.',passos:[['1','Veja a concentração e o volume de partida.'],['2','Calcule quanta água falta.'],['3','Acrescente a água e confira.']],ini:()=>f4()},
 {nome:'Nível 5 · O sal de quatro águas',ic:'05',obj:'Evaporar quatro amostras, pesar o resíduo, calcular a concentração e classificar a água.',passos:[['1','Evapore meio litro da amostra.'],['2','Calcule os gramas por litro e registre.'],['3','Classifique: doce, salobra ou salgada.']],ini:()=>f5()}
];
