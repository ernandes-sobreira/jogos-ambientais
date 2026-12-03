function guia(){parar();$('hud').style.display='none';$('rankBox').style.display='none';
 $('tela').innerHTML=`<div class="card guia">
 <div class="row top noprint"><button class="btn ghost sm" id="bVt">← Voltar</button><button class="btn sm" id="bPr">Imprimir guia</button></div>
 <h2 style="margin-top:10px">Plano de aula · Semana 34 · Medir o Planeta com uma Sombra</h2>
 <p class="small">Trilha de Ciências do 6º ano · semana 34 de 40 · 4º bimestre</p>
 <h3>Onde esta semana entra na BNCC</h3>
 <table class="tab"><tr><th>Item</th><th>Na BNCC</th></tr>
 <tr><td>Etapa e ano</td><td>Ensino Fundamental, Anos Finais, 6º ano</td></tr>
 <tr><td>Componente</td><td>Ciências</td></tr>
 <tr><td>Unidade temática</td><td>Terra e Universo</td></tr>
 <tr><td>Objeto de conhecimento</td><td>Forma, estrutura e movimentos da Terra</td></tr>
 <tr><td>Habilidade</td><td>EF06CI13</td></tr></table>
 <div class="hab"><b>EF06CI13.</b> Selecionar argumentos e evidências que demonstrem a esfericidade da Terra.</div>
 <p>Fecha a EF06CI13, depois das evidências da semana 33. A semana 35 começa a EF06CI14 com o gnômon.</p>
 <h3>Objetivos de aprendizagem da semana</h3>
 <ul><li>Descrever o experimento de Eratóstenes.</li><li>Explicar por que sombras diferentes indicam uma superfície curva.</li><li>Medir um ângulo com transferidor.</li><li>Calcular a volta da Terra a partir de ângulo e distância.</li><li>Reconhecer incertezas de uma medida histórica.</li></ul>
 <h3>Como o jogo conduz a aula</h3>
 <p>Uma pesquisadora apresenta cada atividade em 3 passos. O aluno escolhe uma hipótese, faz a atividade, anota no caderno de campo e compara o resultado com a própria hipótese antes da explicação. O aluno consegue seguir sozinho. O papel do professor é abrir a aula, mediar as discussões entre os níveis e fechar com a turma.</p>
 <h3>Os cinco níveis, do mais simples ao mais difícil</h3>
 <table class="tab"><tr><th>Nível</th><th>O aluno faz</th><th>O que sobe de dificuldade</th><th>Para discutir</th></tr>
 <tr><td>1. Raciocínio</td><td>Ordena 5 passos</td><td>Sequência lógica</td><td>Por que no mesmo dia?</td></tr><tr><td>2. Plana ou redonda?</td><td>Faz 4 medidas</td><td>Teste de modelos</td><td>E se o Sol fosse perto?</td></tr><tr><td>3. Medir o ângulo</td><td>Ajusta o transferidor</td><td>Medida</td><td>Erro no ângulo</td></tr><tr><td>4. A conta</td><td>Resolve 3 etapas</td><td>Proporção</td><td>Fontes de erro</td></tr><tr><td>5. Medir o mundo</td><td>Responde a 4 questões</td><td>Síntese</td><td>Escola parceira</td></tr></table>
 <h3>Pontuação</h3>
 <p>Cada nível vale até 200 pontos, 1000 na semana. O aluno ganha pontos a cada acerto e perde pontos a cada resposta errada. A hipótese não vale ponto: errar a hipótese não tira nada.</p>
 <h3>Aulas da semana</h3>
 <table class="tab"><tr><th>Aula</th><th>Tempo</th><th>O que fazer</th></tr>
 <tr><td>1</td><td>10 min</td><td>Abertura: vara no pátio ao meio-dia e medida da sombra com trena.</td></tr><tr><td>1</td><td>30 min</td><td>Duplas jogam os níveis 1, 2 e 3.</td></tr><tr><td>1</td><td>10 min</td><td>Fechamento: medir com transferidor o ângulo da vara do pátio.</td></tr><tr><td>2</td><td>10 min</td><td>Retomada: por que os raios do Sol chegam paralelos.</td></tr><tr><td>2</td><td>30 min</td><td>Duplas jogam os níveis 4 e 5.</td></tr><tr><td>2</td><td>10 min</td><td>Fechamento: impressão do relatório de campo.</td></tr></table>
 <h3>Faça de verdade: material</h3>
 <ul><li>Vara reta (cabo de vassoura) e prumo.</li><li>Trena e transferidor.</li><li>Calculadora.</li></ul>
 <h3>Avaliação</h3>
 <p>Use o relatório de campo impresso, o registro de hipóteses e a conta de Eratóstenes refeita no caderno com uma fonte de erro. Todos os instrumentos têm o mesmo peso. Errar a hipótese não tira ponto.</p>
 <h3>Competências gerais da BNCC mobilizadas</h3>
 <ul><li><b>2. Pensamento científico, crítico e criativo:</b> medir, calcular e avaliar incertezas.</li><li><b>1. Conhecimento:</b> valorizar a ciência antiga como construção humana.</li></ul>
 <h3>Como as áreas se encontram</h3>
 <table class="tab"><tr><th>Área</th><th>Onde aparece</th></tr>
 <tr><td>Ciências</td><td>Forma e tamanho da Terra.</td></tr><tr><td>Matemática</td><td>Ângulos, frações e proporção.</td></tr><tr><td>História</td><td>Ciência na Antiguidade e a Biblioteca de Alexandria.</td></tr></table>
 <h3>Cuidados na mediação</h3>
 <p>Os valores históricos são os relatados nas fontes: ângulo de cerca de 7,2° e distância de cerca de 5000 estádios. O tamanho do estádio usado por Eratóstenes é incerto, com estimativas entre cerca de 150 e 200 metros; por isso o jogo dá um intervalo e não um único valor. As cidades não ficam exatamente no mesmo meridiano, o que é uma das fontes de erro. Os desenhos exageram o ângulo para ficar visível.</p>
 <h3>Referências</h3>
 <ul class="ref">
 <li>Brasil. Ministério da Educação. Base Nacional Comum Curricular. Brasília: MEC, 2018.</li></ul>
 </div>`;
 $('bVt').onclick=inicio;$('bPr').onclick=()=>window.print();
}
