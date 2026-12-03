/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · O raciocínio de Eratóstenes",ic:'01',obj:"Ordenar os cinco passos do raciocínio.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha o próximo passo."], ["3", "Complete o raciocínio."]],ini:()=>f1()},
 {nome:"Nível 2 · Plana ou redonda?",ic:'02',obj:"Medir sombras em duas cidades nos modelos de Terra redonda e plana.",passos:[["1", "Meça nas duas cidades."], ["2", "Troque de modelo."], ["3", "Compare."]],ini:()=>f2()},
 {nome:"Nível 3 · Medir o ângulo",ic:'03',obj:"Girar um transferidor até alinhar com o raio de sol.",passos:[["1", "Observe o raio tracejado."], ["2", "Ajuste o ângulo."], ["3", "Confirme."]],ini:()=>f3()},
 {nome:"Nível 4 · A conta de Eratóstenes",ic:'04',obj:"Calcular a volta da Terra em três etapas.",passos:[["1", "Divida 360 pelo ângulo."], ["2", "Multiplique a distância."], ["3", "Converta para quilômetros."]],ini:()=>f4()},
 {nome:"Nível 5 · Medir o mundo",ic:'05',obj:"Responder a quatro questões sobre o experimento.",passos:[["1", "Leia a questão."], ["2", "Use o raciocínio."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
