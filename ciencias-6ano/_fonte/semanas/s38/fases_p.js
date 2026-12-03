/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · As etapas da pesquisa",ic:'01',obj:"Ordenar as sete etapas de uma investigação.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima etapa."], ["3", "Complete o caminho."]],ini:()=>f1()},
 {nome:"Nível 2 · Dá para investigar?",ic:'02',obj:"Classificar seis perguntas como investigáveis ou não.",passos:[["1", "Leia a pergunta."], ["2", "Pense numa medida que responda."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · As variáveis",ic:'03',obj:"Classificar seis variáveis de um experimento com sal e água.",passos:[["1", "Leia a variável."], ["2", "Muda, é medida ou fica igual?"], ["3", "Classifique."]],ini:()=>f3()},
 {nome:"Nível 4 · Do caderno ao gráfico",ic:'04',obj:"Marcar cinco medidas da sombra num gráfico e analisar.",passos:[["1", "Leia a tabela."], ["2", "Toque na altura certa."], ["3", "Conclua."]],ini:()=>f4()},
 {nome:"Nível 5 · Pesquisa honesta",ic:'05',obj:"Responder a quatro questões sobre conclusão e comunicação.",passos:[["1", "Leia a questão."], ["2", "Pense na honestidade."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
