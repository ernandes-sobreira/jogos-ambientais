/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Que sentido percebe?",ic:'01',obj:"Ligar seis estímulos aos cinco sentidos.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense no tipo de estímulo."], ["3", "Escolha o sentido."]],ini:()=>f1()},
 {nome:"Nível 2 · O teste dos dois pontos",ic:'02',obj:"Medir a menor distância em que duas pontas são sentidas em quatro regiões da pele.",passos:[["1", "Escolha a distância."], ["2", "Encoste as pontas."], ["3", "Registre a menor distância que dá duas pontas."]],ini:()=>f2()},
 {nome:"Nível 3 · O mapa da língua",ic:'03',obj:"Pingar sabores em regiões da língua e testar se o mapa da língua é verdadeiro.",passos:[["1", "Escolha o sabor."], ["2", "Toque numa região da língua."], ["3", "Depois de quatro testes, conclua."]],ini:()=>f3()},
 {nome:"Nível 4 · O nariz tapado",ic:'04',obj:"Provar três alimentos com e sem o nariz e explicar o resultado.",passos:[["1", "Escolha alimento e condição."], ["2", "Prove."], ["3", "Explique."]],ini:()=>f4()},
 {nome:"Nível 5 · Quem sente é o cérebro",ic:'05',obj:"Explicar quatro situações com órgãos dos sentidos, nervos e cérebro.",passos:[["1", "Leia a questão."], ["2", "Pense no caminho: receptor, nervo, cérebro."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
