/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Do pensamento ao movimento",ic:'01',obj:"Ordenar os seis passos de um chute, da decisão ao movimento.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha o próximo passo."], ["3", "Complete o chute."]],ini:()=>f1()},
 {nome:"Nível 2 · O que falhou?",ic:'02',obj:"Classificar seis problemas de movimento pelo sistema que falhou.",passos:[["1", "Leia o caso."], ["2", "Pense: ordem, força ou estrutura?"], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · O robô que não se mexe",ic:'03',obj:"Testar quatro robôs com uma peça faltando e descobrir qual.",passos:[["1", "Teste o movimento."], ["2", "Leia o resultado."], ["3", "Dê o diagnóstico."]],ini:()=>f3()},
 {nome:"Nível 4 · Outros esqueletos",ic:'04',obj:"Classificar seis animais pelo tipo de sustentação.",passos:[["1", "Observe o animal."], ["2", "Ache a parte dura."], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · Três sistemas, um movimento",ic:'05',obj:"Deduzir quatro respostas com a interação dos três sistemas.",passos:[["1", "Leia a questão."], ["2", "Use os três sistemas."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
