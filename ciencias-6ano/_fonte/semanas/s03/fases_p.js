/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · A malha certa',ic:'01',obj:'Escolher a abertura da peneira para separar grãos de tamanhos diferentes.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Compare o tamanho dos grãos com a malha.'],['3','Ajuste a malha e peneire.']],ini:()=>f1()},
 {nome:'Nível 2 · A propriedade decide',ic:'02',obj:'Ler as propriedades de quatro misturas de sólidos e escolher o método que separa cada uma.',passos:[['1','Leia a tabela de propriedades.'],['2','Ache em que os dois materiais são diferentes.'],['3','Toque no método que aproveita essa diferença.']],ini:()=>f2()},
 {nome:'Nível 3 · Deixe descansar',ic:'03',obj:'Decantar água barrenta no tempo certo e separar água e óleo no funil de decantação.',passos:[['1','Espere o barro descer e acompanhe a turbidez.'],['2','Passe só a água limpa para outro béquer.'],['3','No funil, feche a torneira na hora certa.']],ini:()=>f3()},
 {nome:'Nível 4 · O que o filtro segura',ic:'04',obj:'Testar três filtros em quatro misturas e descobrir quando a filtração não resolve.',passos:[['1','Escolha um filtro e observe o medidor.'],['2','Compare o tamanho do poro com o da partícula.'],['3','Decida se a filtração resolve.']],ini:()=>f4()},
 {nome:'Nível 5 · A água da enchente',ic:'05',obj:'Planejar a sequência de métodos para tirar cinco materiais de uma amostra de água de enchente.',passos:[['1','Observe o que há na amostra.'],['2','Escolha um método de cada vez.'],['3','Cuide da ordem para não entupir o filtro.']],ini:()=>f5()}
];
