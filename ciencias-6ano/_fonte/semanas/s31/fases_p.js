/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · De ser vivo a fóssil",ic:'01',obj:"Ordenar as cinco etapas da fossilização.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima etapa."], ["3", "Chegue à superfície."]],ini:()=>f1()},
 {nome:"Nível 2 · Vai virar fóssil?",ic:'02',obj:"Classificar seis situações pela chance de formar fóssil.",passos:[["1", "Leia a situação."], ["2", "Pergunte: soterrado rápido? partes duras?"], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · Tipos de fóssil",ic:'03',obj:"Classificar seis fósseis como corpo, molde ou vestígio.",passos:[["1", "Observe o fóssil."], ["2", "É o ser, a forma ou um sinal?"], ["3", "Classifique."]],ini:()=>f3()},
 {nome:"Nível 4 · A escavação",ic:'04',obj:"Escavar uma camada, achar três fósseis e dizer o tipo de cada um.",passos:[["1", "Toque para escavar."], ["2", "Ache o fóssil inteiro."], ["3", "Diga o tipo."]],ini:()=>f4()},
 {nome:"Nível 5 · O que os fósseis contam",ic:'05',obj:"Responder a quatro questões sobre fósseis.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
