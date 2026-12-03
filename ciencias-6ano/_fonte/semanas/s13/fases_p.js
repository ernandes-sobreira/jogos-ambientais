/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · A escada da organização",ic:'01',obj:"Ordenar os cinco níveis de organização, do menor para o maior.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Escolha o próximo degrau."], ["3", "Complete a escada."]],ini:()=>f1()},
 {nome:"Nível 2 · Zoom no ser vivo",ic:'02',obj:"Nomear o nível de organização de cada imagem enquanto a câmera aproxima, em três caminhos.",passos:[["1", "Observe a imagem."], ["2", "Diga o nível de organização."], ["3", "Acompanhe o zoom."]],ini:()=>f2()},
 {nome:"Nível 3 · Tecido, órgão ou sistema?",ic:'03',obj:"Classificar seis estruturas pelo nível de organização.",passos:[["1", "Observe a estrutura."], ["2", "Pergunte do que ela é formada."], ["3", "Classifique."]],ini:()=>f3()},
 {nome:"Nível 4 · Monte o sistema",ic:'04',obj:"Montar os sistemas digestório, respiratório e cardiovascular escolhendo os órgãos de cada um.",passos:[["1", "Leia a função do sistema."], ["2", "Escolha os órgãos."], ["3", "Complete sem órgão errado."]],ini:()=>f4()},
 {nome:"Nível 5 · Um arranjo de sistemas",ic:'05',obj:"Tirar quatro conclusões sobre os níveis de organização dos seres vivos.",passos:[["1", "Leia a questão."], ["2", "Use a escada dos níveis."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
