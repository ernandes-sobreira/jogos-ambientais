/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Que tipo de articulação?",ic:'01',obj:"Classificar seis articulações como móvel, semimóvel ou imóvel.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Mexa a parte do corpo e compare."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Músculos em par",ic:'02',obj:"Contrair e relaxar bíceps e tríceps para cumprir três tarefas e explicar o resultado.",passos:[["1", "Leia a tarefa."], ["2", "Contraia o músculo certo."], ["3", "Confira e responda."]],ini:()=>f2()},
 {nome:"Nível 3 · A alavanca do braço",ic:'03',obj:"Calcular a força que o bíceps faz para segurar três pesos.",passos:[["1", "Leia as distâncias."], ["2", "Multiplique o peso pela razão."], ["3", "Escolha a força."]],ini:()=>f3()},
 {nome:"Nível 4 · Três tipos de músculo",ic:'04',obj:"Classificar seis músculos como esquelético, liso ou cardíaco.",passos:[["1", "Observe o músculo."], ["2", "Pense se você o controla."], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · Ossos, músculos e articulações",ic:'05',obj:"Responder a quatro questões sobre tendões, ligamentos e comando do movimento.",passos:[["1", "Leia a questão."], ["2", "Junte as peças do movimento."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
