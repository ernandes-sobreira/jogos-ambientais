/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Mais rápido, mais lento ou distorcido?",ic:'01',obj:"Classificar seis substâncias pelo efeito no sistema nervoso.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense no efeito."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Dentro da sinapse",ic:'02',obj:"Observar três amostras no modelo de sinapse e classificar o efeito de cada uma.",passos:[["1", "Observe o ritmo normal."], ["2", "Adicione a amostra."], ["3", "Classifique o efeito."]],ini:()=>f2()},
 {nome:"Nível 3 · Frear a tempo",ic:'03',obj:"Calcular a distância que dois carros andam durante o tempo de reação.",passos:[["1", "Leia o tempo de reação."], ["2", "Multiplique pela velocidade."], ["3", "Compare."]],ini:()=>f3()},
 {nome:"Nível 4 · Cada vez menos efeito",ic:'04',obj:"Ler um gráfico de tolerância e explicar o risco.",passos:[["1", "Revele os usos."], ["2", "Compare as barras."], ["3", "Responda."]],ini:()=>f4()},
 {nome:"Nível 5 · Cérebro em formação",ic:'05',obj:"Explicar quatro situações sobre substâncias psicoativas e o sistema nervoso.",passos:[["1", "Leia a questão."], ["2", "Use o que aprendeu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
