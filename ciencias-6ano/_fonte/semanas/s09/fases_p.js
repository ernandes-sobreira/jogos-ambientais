/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Do laboratório à farmácia',ic:'01',obj:'Colocar em ordem as cinco etapas que um medicamento percorre até chegar à farmácia.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Escolha a próxima etapa.'],['3','Veja o caminho se completar.']],ini:()=>f1()},
 {nome:'Nível 2 · Leia a embalagem',ic:'02',obj:'Encontrar quatro informações importantes na caixa e na bula de um medicamento.',passos:[['1','Leia a pergunta.'],['2','Procure a informação na caixa ou na bula.'],['3','Toque na parte certa.']],ini:()=>f2()},
 {nome:'Nível 3 · A bactéria que resiste',ic:'03',obj:'Aplicar antibiótico em uma placa de bactérias, acompanhar o que acontece e explicar o resultado.',passos:[['1','Aplique o antibiótico e observe.'],['2','Deixe as bactérias crescerem e aplique de novo.'],['3','Explique por que ele parou de funcionar.']],ini:()=>f3()},
 {nome:'Nível 4 · O código dos plásticos',ic:'04',obj:'Ler o número de reciclagem de cinco embalagens e identificar o tipo de plástico na tabela.',passos:[['1','Leia o número no triângulo da embalagem.'],['2','Procure o número na tabela.'],['3','Escolha o tipo de plástico.']],ini:()=>f4()},
 {nome:'Nível 5 · Caça aos microplásticos',ic:'05',obj:'Medir fragmentos de plástico em uma amostra de areia, separar os microplásticos e explicar a origem.',passos:[['1','Compare cada fragmento com a régua.'],['2','Toque nos que têm menos de 5 mm.'],['3','Explique de onde eles vêm.']],ini:()=>f5()}
];
