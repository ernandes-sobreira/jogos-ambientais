/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Ajuste o microscópio",ic:'01',obj:"Acertar aumento e foco do microscópio para registrar as células de três amostras.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Mude o aumento e gire o foco."], ["3", "Registre a imagem quando estiver nítida."]],ini:()=>f1()},
 {nome:"Nível 2 · Feito de células?",ic:'02',obj:"Decidir se seis itens do dia a dia são feitos de células.",passos:[["1", "Observe o item em destaque."], ["2", "Pergunte se ele é ou já foi parte de um ser vivo."], ["3", "Responda nos botões."]],ini:()=>f2()},
 {nome:"Nível 3 · Quantas células cabem?",ic:'03',obj:"Contar as células que atravessam o campo do microscópio e calcular o tamanho de cada uma.",passos:[["1", "Toque nas células da linha vermelha."], ["2", "Divida o campo pelo número de células."], ["3", "Escolha o tamanho."]],ini:()=>f3()},
 {nome:"Nível 4 · A célula com defeito",ic:'04',obj:"Diagnosticar quatro células com defeito e descobrir a função da membrana, do citoplasma e do núcleo.",passos:[["1", "Leia o sintoma."], ["2", "Observe a célula."], ["3", "Toque na parte que falhou."]],ini:()=>f4()},
 {nome:"Nível 5 · Cada célula, um trabalho",ic:'05',obj:"Relacionar a forma de quatro células ao trabalho que cada uma faz.",passos:[["1", "Observe a forma da célula."], ["2", "Pense no trabalho que combina com ela."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
