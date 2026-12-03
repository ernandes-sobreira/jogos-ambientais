/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Subindo pelo ar",ic:'01',obj:"Ordenar as cinco camadas da atmosfera do chão para cima.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima camada."], ["3", "Chegue ao espaço."]],ini:()=>f1()},
 {nome:"Nível 2 · O balão meteorológico",ic:'02',obj:"Prever a temperatura medida por um balão a 2, 4, 6 e 8 km de altura.",passos:[["1", "Leia a altitude."], ["2", "Faça a conta."], ["3", "Confira com o balão."]],ini:()=>f2()},
 {nome:"Nível 3 · O que acontece em cada camada",ic:'03',obj:"Classificar seis fenômenos pela camada da atmosfera.",passos:[["1", "Leia o cartão."], ["2", "Lembre a ordem das camadas."], ["3", "Classifique."]],ini:()=>f3()},
 {nome:"Nível 4 · Esquenta ou esfria?",ic:'04',obj:"Desenhar o perfil de temperatura dizendo se cada camada aquece ou esfria com a altura.",passos:[["1", "Observe a camada em destaque."], ["2", "Decida: aumenta ou diminui?"], ["3", "Veja o gráfico crescer."]],ini:()=>f4()},
 {nome:"Nível 5 · O ar que nos protege",ic:'05',obj:"Responder a quatro questões sobre a atmosfera.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
