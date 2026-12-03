# uso: python3 pratica.py NN  -> insere no guia.js da semana as seções "Para jogar online" e "Para fazer em sala ou em campo"
import sys,json,re,os
n=sys.argv[1];f=f'/home/claude/s6/s{n}/guia.js';pf=f'/home/claude/s6/bio/pratica/s{n}.json'
if not os.path.exists(pf):sys.exit(0)
P=json.load(open(pf));g=open(f).read()
for x in json.dumps(P,ensure_ascii=False):pass
assert '`' not in json.dumps(P) and '${' not in json.dumps(P,ensure_ascii=False)
li=lambda L:''.join(f'<li>{x}</li>' for x in L)
on=P['online'];ca=P['campo']
h=f'''<h3>Para jogar online com os alunos</h3>
 <ul><li><b>Organização:</b> {on.get('org','em duplas, um celular ou computador por dupla; quem quiser pode jogar sozinho em casa depois.')}</li>
 <li><b>Divisão das aulas:</b> {on.get('aulas','níveis 1 a 3 na primeira aula e níveis 4 e 5 na segunda. Na primeira vez que usar a trilha, anote quanto tempo a turma leva em cada nível para planejar as próximas semanas.')}</li>
 <li><b>Hipótese:</b> antes de cada nível o jogo mostra uma pergunta de hipótese em destaque. Peça que as duplas digam a resposta em voz alta antes de tocar no botão. A hipótese não vale ponto.</li></ul>
 <p><b>Pare a turma para discutir:</b></p>
 <ul>{''.join(f'<li><b>{a}:</b> {b}</li>' for a,b in on['pausas'])}</ul>
 <p><b>Depois do jogo:</b></p>
 <ul><li><b>Fechamento:</b> no fim do nível 5, cada aluno salva ou imprime o relatório de campo da semana.</li>
 <li><b>Sem internet:</b> com internet, abra o jogo uma vez e salve a página no computador (Ctrl+S). O arquivo salvo funciona sem internet; só o ranking fica desligado.</li></ul>
 <h3>Para fazer em sala ou em campo</h3>
 <p><b>Atividade:</b> {ca['titulo']}. <b>Onde:</b> {ca['onde']}. <b>Tempo:</b> {ca['tempo']}.</p>
 <p><b>Objetivo:</b> {ca['obj']}</p>
 <p><b>Material:</b></p><ul>{li(ca['mat'])}</ul>
 <p><b>Passo a passo:</b></p><ol>{li(ca['passos'])}</ol>
 <p><b>O que registrar no caderno:</b> {ca['reg']}</p>
 <p><b>Cuidados:</b> {ca['seg']}</p>
 <p><b>Ligação com o jogo:</b> {ca['liga']}</p>
'''
if '<h3>Para jogar online com os alunos</h3>' in g:
    i=g.index('<h3>Para jogar online com os alunos</h3>')
else:
    i=g.index('<h3>Faça de verdade: material</h3>')
j=g.index('<h3>Avaliação</h3>',i)
open(f,'w').write(g[:i]+h+' '+g[j:]);print('pratica',n)
