/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Células",ic:'01',obj:"Classificar seis células como animal, vegetal ou bactéria.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Procure núcleo, parede e cloroplastos."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Do coração ao corpo",ic:'02',obj:"Ordenar os níveis de organização do coração até o organismo.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense no que forma cada degrau."], ["3", "Escolha o próximo degrau."]],ini:()=>f2()},
 {nome:"Nível 3 · Sistema nervoso",ic:'03',obj:"Responder a quatro questões sobre estruturas e funções do sistema nervoso.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Leia a questão."], ["3", "Toque na resposta."]],ini:()=>f3()},
 {nome:"Nível 4 · A lente certa",ic:'04',obj:"Escolher a lente que corrige seis casos de defeito da visão.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Descubra o defeito."], ["3", "Escolha a lente."]],ini:()=>f4()},
 {nome:"Nível 5 · Tudo junto",ic:'05',obj:"Ligar os assuntos do bimestre em quatro questões.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense em mais de um assunto."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
