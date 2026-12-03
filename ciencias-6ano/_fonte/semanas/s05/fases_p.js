/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Monte a estação',ic:'01',obj:'Colocar as seis etapas de uma estação de tratamento de água na ordem em que a água passa por elas.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Escolha a próxima etapa da estação.'],['3','Veja a água clarear de tanque em tanque.']],ini:()=>f1()},
 {nome:'Nível 2 · O teste de jarros',ic:'02',obj:'Testar doses de coagulante e achar a menor dose que deixa a água dentro do padrão de turbidez.',passos:[['1','Escolha uma dose e rode o teste.'],['2','Compare a turbidez de várias doses.'],['3','Registre a menor dose que resolve.']],ini:()=>f2()},
 {nome:'Nível 3 · O filtro que entope',ic:'03',obj:'Operar um filtro de areia e lavar na hora certa, no sentido certo, por três vezes.',passos:[['1','Acompanhe a sujeira presa no filtro.'],['2','Escolha o sentido da lavagem.'],['3','Lave antes que a sujeira atravesse.']],ini:()=>f3()},
 {nome:'Nível 4 · Cloro e pH na medida',ic:'04',obj:'Dosar cloro e cal em três lotes de água, medindo até chegar à meta da estação.',passos:[['1','Adicione cloro e meça o que sobrou.'],['2','Adicione cal e meça o pH.'],['3','Libere o lote quando as duas medidas estiverem na meta.']],ini:()=>f4()},
 {nome:'Nível 5 · O laudo da água',ic:'05',obj:'Analisar quatro amostras da rede, comparar com o padrão de potabilidade e apontar o que está fora.',passos:[['1','Leia as três medidas da amostra.'],['2','Compare cada uma com o padrão.'],['3','Toque na medida reprovada ou aprove a amostra.']],ini:()=>f5()}
];
