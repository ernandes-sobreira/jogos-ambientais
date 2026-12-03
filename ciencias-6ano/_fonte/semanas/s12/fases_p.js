/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Monte a célula",ic:'01',obj:"Montar uma célula animal, uma vegetal e uma bacteriana escolhendo só as peças que cada uma tem.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha uma peça."], ["3", "Complete a célula sem colocar peça errada."]],ini:()=>f1()},
 {nome:"Nível 2 · Que célula é esta?",ic:'02',obj:"Classificar seis células como animal, vegetal ou bactéria.",passos:[["1", "Observe a célula."], ["2", "Procure núcleo, parede e cloroplastos."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · A tabela das diferenças",ic:'03',obj:"Preencher uma tabela que compara seis estruturas nos três tipos de célula.",passos:[["1", "Leia a linha da estrutura."], ["2", "Marque as células que têm essa estrutura."], ["3", "Confira e corrija."]],ini:()=>f3()},
 {nome:"Nível 4 · Mistério na lâmina",ic:'04',obj:"Fazer três testes em quatro lâminas e classificar as células.",passos:[["1", "Faça os três testes."], ["2", "Leia os cartões de resultado."], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · Células e a vida",ic:'05',obj:"Usar as peças da célula para explicar quatro situações do dia a dia.",passos:[["1", "Leia a questão."], ["2", "Pense em qual peça explica a situação."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
