/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · O gnômon no pátio",ic:'01',obj:"Prever a direção da sombra em cinco horários.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense de que lado está o Sol."], ["3", "Preveja a sombra."]],ini:()=>f1()},
 {nome:"Nível 2 · Que horas são?",ic:'02',obj:"Classificar seis sombras como de manhã, meio-dia ou tarde.",passos:[["1", "Observe a sombra."], ["2", "Veja direção e comprimento."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · O relógio de sol",ic:'03',obj:"Ler quatro horas num relógio de sol sem números.",passos:[["1", "Observe a sombra."], ["2", "Conte as linhas."], ["3", "Escolha a hora."]],ini:()=>f3()},
 {nome:"Nível 4 · Quem se move?",ic:'04',obj:"Acompanhar uma pessoa numa Terra que gira e dizer o momento do dia.",passos:[["1", "Observe a posição."], ["2", "Diga o momento."], ["3", "Gire a Terra."]],ini:()=>f4()},
 {nome:"Nível 5 · A sombra e a rotação",ic:'05',obj:"Responder a quatro questões sobre sombra e rotação.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
