/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Natural ou sintético?",ic:'01',obj:"Classificar seis materiais como naturais ou sintéticos.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense na origem."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Do bíceps ao corpo",ic:'02',obj:"Ordenar os níveis de organização do músculo até o organismo.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense no que forma cada degrau."], ["3", "Escolha o próximo."]],ini:()=>f2()},
 {nome:"Nível 3 · Sentidos e escolhas",ic:'03',obj:"Responder a quatro questões sobre sistema nervoso, visão e escolhas.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Leia a questão."], ["3", "Toque na resposta."]],ini:()=>f3()},
 {nome:"Nível 4 · Do centro ao céu",ic:'04',obj:"Classificar seis cartões em interior, atmosfera ou rochas.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Lá dentro, lá em cima ou nas rochas?"], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · A Terra se move",ic:'05',obj:"Responder a quatro questões sobre forma e movimentos da Terra.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Lembre os experimentos."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
