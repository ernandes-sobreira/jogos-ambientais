/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Onde a imagem cai?",ic:'01',obj:"Classificar seis olhos como visão normal, miopia ou hipermetropia pelo ponto de foco.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Olhe o ponto de foco."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Monte os óculos",ic:'02',obj:"Escolher o tipo e a força da lente para levar o foco até a retina em três pacientes.",passos:[["1", "Escolha o tipo de lente."], ["2", "Ajuste a força."], ["3", "Entregue os óculos."]],ini:()=>f2()},
 {nome:"Nível 3 · O teste de vista",ic:'03',obj:"Ver como três pacientes enxergam de longe e de perto e dar o diagnóstico.",passos:[["1", "Veja de longe."], ["2", "Veja de perto."], ["3", "Dê o diagnóstico."]],ini:()=>f3()},
 {nome:"Nível 4 · Que lente corrige?",ic:'04',obj:"Escolher a lente divergente, convergente ou cilíndrica para seis casos.",passos:[["1", "Descubra o defeito."], ["2", "Pense no que a lente faz com os raios."], ["3", "Escolha."]],ini:()=>f4()},
 {nome:"Nível 5 · Lentes e saúde dos olhos",ic:'05',obj:"Responder a quatro questões sobre lentes e cuidados com a visão.",passos:[["1", "Leia a questão."], ["2", "Use o que aprendeu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
