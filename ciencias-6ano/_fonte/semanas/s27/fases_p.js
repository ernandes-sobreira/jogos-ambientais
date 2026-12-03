/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Quatro esferas",ic:'01',obj:"Classificar seis cartões em litosfera, hidrosfera, atmosfera e biosfera.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pergunte: rocha, água, ar ou vida?"], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · As esferas na paisagem",ic:'02',obj:"Encontrar na paisagem nove exemplos das esferas pedidas.",passos:[["1", "Leia o pedido."], ["2", "Procure na paisagem."], ["3", "Toque no elemento."]],ini:()=>f2()},
 {nome:"Nível 3 · Esferas que conversam",ic:'03',obj:"Identificar as esferas que interagem em quatro situações.",passos:[["1", "Leia a situação."], ["2", "Procure as duas esferas."], ["3", "Toque na resposta."]],ini:()=>f3()},
 {nome:"Nível 4 · A viagem da gota",ic:'04',obj:"Ordenar a viagem de uma gota de água pelas quatro esferas.",passos:[["1", "Comece no oceano."], ["2", "Siga o caminho da água."], ["3", "Chegue à planta."]],ini:()=>f4()},
 {nome:"Nível 5 · O planeta por fora",ic:'05',obj:"Responder a quatro questões sobre as esferas.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
