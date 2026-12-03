/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Onde o dano aparece?",ic:'01',obj:"Ligar seis efeitos ao sistema nervoso, aos pulmões ou ao fígado.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Leia o efeito."], ["3", "Escolha onde ele aparece."]],ini:()=>f1()},
 {nome:"Nível 2 · A máquina de fumar",ic:'02',obj:"Rodar a máquina de fumar com 1, 5 e 10 cigarros e comparar a cor do algodão.",passos:[["1", "Escolha o número de cigarros."], ["2", "Ligue a máquina."], ["3", "Registre a cor e responda."]],ini:()=>f2()},
 {nome:"Nível 3 · Desvende a propaganda",ic:'03',obj:"Encontrar os quatro truques de um anúncio de energético inventado.",passos:[["1", "Observe o anúncio."], ["2", "Toque nos truques."], ["3", "Leia o que cada um faz."]],ini:()=>f3()},
 {nome:"Nível 4 · Do seu jeito, com firmeza",ic:'04',obj:"Escolher a resposta assertiva em quatro situações de pressão.",passos:[["1", "Leia a situação."], ["2", "Compare as respostas."], ["3", "Toque na assertiva."]],ini:()=>f4()},
 {nome:"Nível 5 · Proteção e cuidado",ic:'05',obj:"Responder a quatro questões sobre lei, dependência e ajuda.",passos:[["1", "Leia a questão."], ["2", "Pense em proteção e cuidado."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
