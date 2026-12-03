/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Um ano de meio-dias",ic:'01',obj:"Medir a sombra do meio-dia em seis meses e comparar.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Meça cada mês."], ["3", "Compare as pontas."]],ini:()=>f1()},
 {nome:"Nível 2 · Que época do ano?",ic:'02',obj:"Classificar seis medidas de sombra pela época do ano.",passos:[["1", "Observe a sombra."], ["2", "Veja comprimento e direção."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · A volta em torno do Sol",ic:'03',obj:"Localizar junho, dezembro e os equinócios na órbita.",passos:[["1", "Observe o eixo."], ["2", "Veja qual polo se inclina para o Sol."], ["3", "Toque na posição."]],ini:()=>f3()},
 {nome:"Nível 4 · A cadeia da explicação",ic:'04',obj:"Ordenar a cadeia de causa e consequência.",passos:[["1", "Comece pela causa."], ["2", "Siga os elos."], ["3", "Chegue à evidência."]],ini:()=>f4()},
 {nome:"Nível 5 · O gnômon e o ano",ic:'05',obj:"Responder a quatro questões sobre rotação e translação.",passos:[["1", "Leia a questão."], ["2", "Separe dia e ano."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
