/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Central ou periférico?",ic:'01',obj:"Classificar seis estruturas como parte do sistema nervoso central ou periférico.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense onde a estrutura fica."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Mapa do encéfalo",ic:'02',obj:"Tocar na parte do encéfalo que mais trabalha em seis situações.",passos:[["1", "Leia a situação."], ["2", "Pense: pensamento, equilíbrio ou função automática?"], ["3", "Toque na parte do encéfalo."]],ini:()=>f2()},
 {nome:"Nível 3 · A ordem que vira chute",ic:'03',obj:"Ordenar o caminho da mensagem do olho até o músculo da perna.",passos:[["1", "Pense no caminho de ida."], ["2", "Pense no caminho de volta."], ["3", "Escolha a próxima parada."]],ini:()=>f3()},
 {nome:"Nível 4 · Onde a mensagem para",ic:'04',obj:"Prever que partes do corpo perdem a comunicação em três casos de dano no sistema nervoso.",passos:[["1", "Veja onde está o dano."], ["2", "Marque as partes afetadas."], ["3", "Confira."]],ini:()=>f4()},
 {nome:"Nível 5 · A central de comando",ic:'05',obj:"Justificar o papel do sistema nervoso em quatro questões.",passos:[["1", "Leia a questão."], ["2", "Use as estruturas e as funções."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
