/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · O caminho dentro do neurônio",ic:'01',obj:"Tocar nas partes do neurônio na ordem em que o impulso passa, até a sinapse.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Toque na parte por onde a mensagem entra."], ["3", "Siga até a próxima célula."]],ini:()=>f1()},
 {nome:"Nível 2 · Reflexo ou decisão?",ic:'02',obj:"Classificar seis situações como ato reflexo ou ação voluntária.",passos:[["1", "Leia a situação."], ["2", "Pense se você decide ou se acontece sozinho."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · O teste da régua",ic:'03',obj:"Medir três vezes o seu tempo de reação com uma régua que cai e explicar o resultado.",passos:[["1", "Toque em Preparar."], ["2", "Quando a régua cair, toque em Pegar!"], ["3", "Faça três medidas e explique."]],ini:()=>f3()},
 {nome:"Nível 4 · Desenhe o caminho",ic:'04',obj:"Montar o caminho da mensagem em dois reflexos e uma ação voluntária.",passos:[["1", "Leia o caso."], ["2", "Toque nas estações em ordem."], ["3", "Compare os caminhos."]],ini:()=>f4()},
 {nome:"Nível 5 · O caminho do impulso",ic:'05',obj:"Explicar quatro situações com neurônio, sinapse, medula e cérebro.",passos:[["1", "Leia a questão."], ["2", "Pense no caminho da mensagem."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
