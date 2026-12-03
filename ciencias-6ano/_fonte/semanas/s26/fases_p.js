/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Rumo ao centro",ic:'01',obj:"Ordenar as quatro camadas da Terra, da superfície ao centro.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima camada."], ["3", "Chegue ao centro."]],ini:()=>f1()},
 {nome:"Nível 2 · Ondas de terremoto",ic:'02',obj:"Provocar um terremoto, ler quatro estações sísmicas e explicar o resultado.",passos:[["1", "Provoque o terremoto."], ["2", "Leia as estações."], ["3", "Explique."]],ini:()=>f2()},
 {nome:"Nível 3 · Que camada é esta?",ic:'03',obj:"Classificar seis características como da crosta, do manto ou do núcleo.",passos:[["1", "Leia a característica."], ["2", "Pense em posição, material e espessura."], ["3", "Classifique."]],ini:()=>f3()},
 {nome:"Nível 4 · A Terra numa fruta",ic:'04',obj:"Ligar as partes de três modelos às camadas da Terra.",passos:[["1", "Observe a parte em destaque."], ["2", "Compare com a Terra."], ["3", "Escolha a camada."]],ini:()=>f4()},
 {nome:"Nível 5 · O planeta por dentro",ic:'05',obj:"Responder a quatro questões sobre o interior da Terra.",passos:[["1", "Leia a questão."], ["2", "Use as evidências."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
