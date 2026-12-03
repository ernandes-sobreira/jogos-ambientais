/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Mito ou fato?",ic:'01',obj:"Classificar seis afirmações sobre as estações.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Lembre das duas pistas."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · A lanterna e o chão",ic:'02',obj:"Medir a área iluminada por uma lanterna em três inclinações.",passos:[["1", "Escolha a inclinação."], ["2", "Meça a área."], ["3", "Conclua."]],ini:()=>f2()},
 {nome:"Nível 3 · Sul e norte",ic:'03',obj:"Dizer a estação em cada hemisfério em três meses.",passos:[["1", "Observe o eixo."], ["2", "Veja qual hemisfério se inclina para o Sol."], ["3", "Escolha a estação."]],ini:()=>f3()},
 {nome:"Nível 4 · Perto ou longe do equador",ic:'04',obj:"Classificar seis lugares pela intensidade das estações.",passos:[["1", "Veja a distância do equador."], ["2", "Pense na altura do Sol."], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · Explique as estações",ic:'05',obj:"Responder a quatro questões sobre as estações.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
