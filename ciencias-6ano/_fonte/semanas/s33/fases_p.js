/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Prova ou não prova?",ic:'01',obj:"Separar evidências de argumentos que não provam a forma da Terra.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pergunte: dá para repetir e conferir?"], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · O navio no horizonte",ic:'02',obj:"Afastar um navio na Terra redonda e na plana e comparar o que se vê.",passos:[["1", "Afaste o navio."], ["2", "Compare os modelos."], ["3", "Explique."]],ini:()=>f2()},
 {nome:"Nível 3 · A sombra na Lua",ic:'03',obj:"Testar a sombra de um disco e de uma bola em três posições.",passos:[["1", "Escolha forma e posição."], ["2", "Observe a sombra."], ["3", "Conclua."]],ini:()=>f3()},
 {nome:"Nível 4 · Dia e noite ao mesmo tempo",ic:'04',obj:"Encontrar lugares de dia e de noite num globo iluminado.",passos:[["1", "Leia o pedido."], ["2", "Veja de que lado está o Sol."], ["3", "Toque no lugar."]],ini:()=>f4()},
 {nome:"Nível 5 · Argumente como cientista",ic:'05',obj:"Selecionar evidências em quatro questões.",passos:[["1", "Leia a questão."], ["2", "Escolha a evidência."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
