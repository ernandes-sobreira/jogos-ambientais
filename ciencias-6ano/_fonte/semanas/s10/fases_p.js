/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Misturas',ic:'01',obj:'Classificar seis misturas em homogêneas ou heterogêneas.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Observe a mistura em destaque.'],['3','Classifique.']],ini:()=>f1()},
 {nome:'Nível 2 · O método certo',ic:'02',obj:'Escolher o método de separação adequado para quatro misturas.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Veja o que precisa ser separado.'],['3','Escolha o método.']],ini:()=>f2()},
 {nome:'Nível 3 · Três materiais, um só pote',ic:'03',obj:'Separar ferro, areia e sal misturados, escolhendo as etapas na ordem certa.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Pense em uma propriedade de cada material.'],['3','Escolha a próxima etapa.']],ini:()=>f3()},
 {nome:'Nível 4 · Física ou química?',ic:'04',obj:'Decidir, em seis cenas, se houve mudança física ou transformação química.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Pergunte se surgiu uma substância nova.'],['3','Classifique.']],ini:()=>f4()},
 {nome:'Nível 5 · Materiais e decisões',ic:'05',obj:'Responder a quatro questões sobre materiais sintéticos, medicamentos e plásticos.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Leia a questão com calma.'],['3','Toque na melhor resposta.']],ini:()=>f5()}
];
