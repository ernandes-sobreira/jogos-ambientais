/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Monte o esqueleto",ic:'01',obj:"Colocar seis ossos principais no lugar certo do esqueleto.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Olhe o lugar dourado."], ["3", "Escolha o osso."]],ini:()=>f1()},
 {nome:"Nível 2 · Quem protege quem?",ic:'02',obj:"Ligar seis órgãos ao osso que os protege.",passos:[["1", "Pense onde o órgão fica."], ["2", "Escolha o osso protetor."], ["3", "Confira a explicação."]],ini:()=>f2()},
 {nome:"Nível 3 · Forte e leve",ic:'03',obj:"Testar o peso que três formas de mesmo material aguentam e explicar por que os ossos são ocos.",passos:[["1", "Escolha a forma."], ["2", "Coloque pesos até dobrar."], ["3", "Explique."]],ini:()=>f3()},
 {nome:"Nível 4 · O osso no vinagre",ic:'04',obj:"Dobrar três ossos tratados de formas diferentes e descobrir o que dá firmeza e flexibilidade.",passos:[["1", "Escolha o osso."], ["2", "Dobre."], ["3", "Responda às duas perguntas."]],ini:()=>f4()},
 {nome:"Nível 5 · Ossos vivos",ic:'05',obj:"Responder a quatro questões sobre ossos e esqueletos.",passos:[["1", "Leia a questão."], ["2", "Use o que descobriu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
