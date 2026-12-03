/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · A viagem do lanche",ic:'01',obj:"Ordenar as seis paradas do alimento, da boca até a célula do músculo.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima parada."], ["3", "Complete a viagem."]],ini:()=>f1()},
 {nome:"Nível 2 · A viagem do oxigênio",ic:'02',obj:"Tocar, em ordem, no caminho do oxigênio do nariz até o músculo da perna.",passos:[["1", "Observe o corpo."], ["2", "Toque na próxima parada."], ["3", "Acompanhe a bolha de oxigênio."]],ini:()=>f2()},
 {nome:"Nível 3 · Corrida no laboratório",ic:'03',obj:"Medir batimentos e respirações em três ritmos e explicar o que mudou.",passos:[["1", "Escolha o ritmo."], ["2", "Meça."], ["3", "Responda às duas perguntas."]],ini:()=>f3()},
 {nome:"Nível 4 · Quem faz o quê?",ic:'04',obj:"Ligar seis trabalhos do corpo aos sistemas digestório, respiratório e cardiovascular.",passos:[["1", "Leia o trabalho."], ["2", "Pense no órgão que faz."], ["3", "Classifique."]],ini:()=>f4()},
 {nome:"Nível 5 · Sistemas em equipe",ic:'05',obj:"Explicar quatro situações usando a dependência entre os sistemas.",passos:[["1", "Leia a situação."], ["2", "Pense em quais sistemas estão envolvidos."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
