/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · A salina',ic:'01',obj:'Evaporar água do mar em dois tanques diferentes, colher o sal e prever a colheita de um tanque maior.',passos:[['1','Leia o que a pesquisadora diz e escolha sua hipótese.'],['2','Passe os dias até a água secar e colha o sal.'],['3','Compare os dois tanques e faça a previsão.']],ini:()=>f1()},
 {nome:'Nível 2 · A ordem dos passos',ic:'02',obj:'Recuperar o sal de três misturas, escolhendo os passos na ordem certa.',passos:[['1','Veja o que há na mistura.'],['2','Escolha um passo de cada vez.'],['3','Chegue ao sal separado e seco.']],ini:()=>f2()},
 {nome:'Nível 3 · O destilador',ic:'03',obj:'Montar e operar uma destilação simples para recuperar a água de uma solução de sal.',passos:[['1','Abra a água do condensador.'],['2','Aqueça até ferver e recolha o destilado.'],['3','Apague a chama antes de o balão secar e meça o sal.']],ini:()=>f3()},
 {nome:'Nível 4 · Dois líquidos, duas temperaturas',ic:'04',obj:'Separar álcool e água controlando a temperatura e trocando o frasco coletor na hora certa.',passos:[['1','Leia as temperaturas de ebulição.'],['2','Ajuste a temperatura e recolha o primeiro líquido.'],['3','Troque o frasco e recolha o segundo.']],ini:()=>f4()},
 {nome:'Nível 5 · A torre do petróleo',ic:'05',obj:'Colocar cinco frações do petróleo na saída certa da torre de destilação.',passos:[['1','Veja a facilidade de cada fração virar vapor.'],['2','Toque em uma fração.'],['3','Toque na saída da torre onde ela deve sair.']],ini:()=>f5()}
];
