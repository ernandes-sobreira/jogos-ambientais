/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Três famílias de rochas",ic:'01',obj:"Classificar seis rochas como magmáticas, sedimentares ou metamórficas.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense na origem da rocha."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · O teste do vinagre",ic:'02',obj:"Pingar vinagre em quatro rochas e explicar quais fizeram bolhas.",passos:[["1", "Toque numa rocha."], ["2", "Observe as bolhas."], ["3", "Explique."]],ini:()=>f2()},
 {nome:"Nível 3 · Camadas que contam histórias",ic:'03',obj:"Ordenar quatro fósseis do mais antigo ao mais recente pelas camadas.",passos:[["1", "Observe as camadas."], ["2", "Toque do mais fundo para cima."], ["3", "Explique a regra."]],ini:()=>f3()},
 {nome:"Nível 4 · O ciclo das rochas",ic:'04',obj:"Ordenar as etapas da transformação de uma rocha pelas três famílias.",passos:[["1", "Comece no magma."], ["2", "Siga a transformação."], ["3", "Feche o ciclo."]],ini:()=>f4()},
 {nome:"Nível 5 · O que as rochas guardam",ic:'05',obj:"Responder a quatro questões sobre rochas e fósseis.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
