/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · O caminho da luz no olho",ic:'01',obj:"Ordenar as seis estações da luz e da mensagem, da córnea ao cérebro.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha a próxima estação."], ["3", "Complete o caminho."]],ini:()=>f1()},
 {nome:"Nível 2 · A câmara escura",ic:'02',obj:"Observar a imagem, ajustar furo, lente e tela para uma imagem clara e nítida, e comparar com o olho.",passos:[["1", "Observe a imagem na tela."], ["2", "Ajuste furo, lente e distância."], ["3", "Compare com o olho."]],ini:()=>f2()},
 {nome:"Nível 3 · A pupila e a luz",ic:'03',obj:"Medir o diâmetro da pupila em três luzes e explicar o resultado.",passos:[["1", "Escolha a luz."], ["2", "Espere a pupila se ajustar."], ["3", "Leia a régua e registre."]],ini:()=>f3()},
 {nome:"Nível 4 · O ponto cego",ic:'04',obj:"Encontrar o ponto cego no próprio olho, localizá-lo no desenho e explicar por que ele existe.",passos:[["1", "Faça o teste na tela."], ["2", "Toque no ponto cego do desenho."], ["3", "Explique."]],ini:()=>f4()},
 {nome:"Nível 5 · A visão e o mundo",ic:'05',obj:"Explicar quatro situações sobre captação e interpretação das imagens.",passos:[["1", "Leia a questão."], ["2", "Use o caminho da luz."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
