# uso: python3 nova.py NN  (le /home/claude/s6/bio/sNN.json) cria /home/claude/s6/sNN pronto para mk.sh
import sys,json,os,shutil,re
def fixperg(s):
    out='';i=0
    while True:
        j=s.find("sint:'",i)
        if j<0:return out+s[i:]
        k=s.find("','",j);k1=s.find("',perg:'",j)
        if k<0:return out+s[i:]
        if k1>=0 and k1<k:out+=s[i:k1+3];i=k1+3;continue
        out+=s[i:k]+"',perg:'";i=k+3
n=sys.argv[1];d=f'/home/claude/s6/s{n}/';sp=json.load(open(f'/home/claude/s6/bio/s{n}.json'))
os.makedirs(d+'jogo',exist_ok=True)
for f in ['base.js','comum.js','util.js','head.js','pre.js','helpers.js','rb.py','mk.sh','build.py','guia.js']:shutil.copy('/home/claude/s6/s09/'+f,d+f)
for f in ['rb.py','mk.sh','build.py']:
    s=open(d+f).read().replace('/s6/s09/',f'/s6/s{n}/');open(d+f,'w').write(s)
b=open(d+'build.py').read()
for a,c in [("Semana 09 · Remédios e Plásticos",f"Semana {n} · {sp['titulo']}"),('"ciencias-6ano-semana-09"',f'"ciencias-6ano-semana-{n}"'),("Semana 09 de 40 · BNCC EF06CI04",f"Semana {n} de 40 · BNCC {sp['bncc']}"),("explique, usando um registro do jogo, por que o antibiótico parou de funcionar na segunda aplicação.",sp['caderno'])]:
    assert a in b,a;b=b.replace(a,c)
open(d+'build.py','w').write(b)
m=open(d+'mk.sh').read().replace('python3 /home/claude/s6/abre.py /home/claude/s6/s%s/ &&'%n,'python3 /home/claude/s6/abre.py /home/claude/s6/s%s/ && python3 /home/claude/s6/s%s/build2.py &&'%(n,n));open(d+'mk.sh','w').write(m)
PAL={'roxo':[('#0f766e','#7c3aed'),('#134e4a','#4c1d95'),('#0d9488','#8b5cf6'),('rgba(13,148,136','rgba(124,58,237'),('#99f6e4','#ddd6fe'),('#f0fdfa','#f5f3ff'),('#ccfbf1','#ede9fe'),('#14b8a6','#a78bfa')],'laranja':[('#0f766e','#ea580c'),('#134e4a','#7c2d12'),('#0d9488','#f97316'),('rgba(13,148,136','rgba(234,88,12'),('#99f6e4','#fed7aa'),('#f0fdfa','#fff7ed'),('#ccfbf1','#ffedd5'),('#14b8a6','#fb923c')],'rosa':[('#0f766e','#db2777'),('#134e4a','#831843'),('#0d9488','#ec4899'),('rgba(13,148,136','rgba(219,39,119'),('#99f6e4','#fbcfe8'),('#f0fdfa','#fdf2f8'),('#ccfbf1','#fce7f3'),('#14b8a6','#f472b6')]}[sp.get('pal','roxo')]
open(d+'build2.py','w').write("P=open('/home/claude/s6/s%s/jogo/index.html').read()\nfor a,c in %s:P=P.replace(a,c)\nopen('/home/claude/s6/s%s/jogo/index.html','w').write(P)\n"%(n,repr(PAL),n))
a=open('/home/claude/s6/s01/corpo.js').read();open(d+'corpo.js','w').write(a[:a.index('/* ---------- FASE 1')]+open('/home/claude/s6/bio/bio.js').read()+''.join(open(f'/home/claude/s6/bio/{x}').read() for x in sp.get('extra',[]))+fixperg(open(f'/home/claude/s6/bio/s{n}.js').read()))
json.dump({k:sp[k] for k in ['semana','titulo','bncc','unidade','objeto','pergunta','fala']},open(d+'abre.json','w'),ensure_ascii=False)
F=sp['fases'];t='/* ================= FASES ================= */\nconst FASES=[\n'+',\n'.join(" {nome:%s,ic:'0%d',obj:%s,passos:%s,ini:()=>f%d()}"%(json.dumps(f[0],ensure_ascii=False),i+1,json.dumps(f[1],ensure_ascii=False),json.dumps([[str(k+1),p] for k,p in enumerate(f[2])],ensure_ascii=False),i+1) for i,f in enumerate(F))+'\n];\n'
open(d+'fases_p.js','w').write(t)
g=open(d+'guia.js').read();i=g.index('<h2');j=g.index('</div>`;')
G=sp['guia'];row=lambda r:'<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>'
h=f'''<h2 style="margin-top:10px">Plano de aula · Semana {n} · {sp['titulo']}</h2>
 <p class="small">Trilha de Ciências do 6º ano · semana {n} de 40 · {G.get('bim','2º bimestre')}</p>
 <h3>Onde esta semana entra na BNCC</h3>
 <table class="tab"><tr><th>Item</th><th>Na BNCC</th></tr>
 <tr><td>Etapa e ano</td><td>Ensino Fundamental, Anos Finais, 6º ano</td></tr>
 <tr><td>Componente</td><td>Ciências</td></tr>
 <tr><td>Unidade temática</td><td>{sp['unidade']}</td></tr>
 <tr><td>Objeto de conhecimento</td><td>{sp['objeto']}</td></tr>
 <tr><td>Habilidade</td><td>{sp['bncc']}</td></tr></table>
 {''.join(f'<div class="hab"><b>{c}.</b> {t}</div>' for c,t in G['hab'])}
 <p>{G['onde']}</p>
 <h3>Objetivos de aprendizagem da semana</h3>
 <ul>{''.join(f'<li>{x}</li>' for x in G['obj'])}</ul>
 <h3>Como o jogo conduz a aula</h3>
 <p>{G.get('como','Uma pesquisadora apresenta cada atividade em 3 passos. O aluno escolhe uma hipótese, faz a atividade, anota no caderno de campo e compara o resultado com a própria hipótese antes da explicação. O aluno consegue seguir sozinho. O papel do professor é abrir a aula, mediar as discussões entre os níveis e fechar com a turma.')}</p>
 <h3>Os cinco níveis, do mais simples ao mais difícil</h3>
 <table class="tab"><tr>{''.join(f'<th>{x}</th>' for x in G.get('nivcab',['Nível','O aluno faz','O que sobe de dificuldade','Para discutir']))}</tr>
 {''.join(row(r) for r in G['niv'])}</table>
 <h3>Pontuação</h3>
 <p>{G.get('pont','Cada nível vale até 200 pontos, 1000 na semana. O aluno ganha pontos a cada acerto e perde pontos a cada resposta errada. A hipótese não vale ponto: errar a hipótese não tira nada.')}</p>
 <h3>Aulas da semana</h3>
 <table class="tab"><tr><th>Aula</th><th>Tempo</th><th>O que fazer</th></tr>
 {''.join(row(r) for r in G['aulas'])}</table>
 <h3>Faça de verdade: material</h3>
 <ul>{''.join(f'<li>{x}</li>' for x in G['mat'])}</ul>
 <h3>Avaliação</h3>
 <p>{G['aval']} Todos os instrumentos têm o mesmo peso. Errar a hipótese não tira ponto.</p>
 <h3>Competências gerais da BNCC mobilizadas</h3>
 <ul>{''.join(f'<li>{x}</li>' for x in G['comp'])}</ul>
 <h3>Como as áreas se encontram</h3>
 <table class="tab"><tr><th>Área</th><th>Onde aparece</th></tr>
 {''.join(row(r) for r in G['areas'])}</table>
 <h3>Cuidados na mediação</h3>
 <p>{G['cuid']}</p>
 <h3>Referências</h3>
 <ul class="ref">
 <li>Brasil. Ministério da Educação. Base Nacional Comum Curricular. Brasília: MEC, 2018.</li></ul>
 '''
open(d+'guia.js','w').write(g[:i]+h+g[j:])
print('NOVA_OK',n)
if n in ('20','30','40'):
    open(d+'build2.py','a').write("P=open('/home/claude/s6/s%s/jogo/index.html').read()\nfor a,c in [('Sua hipótese:','Sua previsão:'),('Escolha antes de fazer o experimento.','Escolha antes de começar.'),('`Hipótese: ${G.hipT}`','`Previsão de erros: ${G.hipT}`')]:P=P.replace(a,c)\nopen('/home/claude/s6/s%s/jogo/index.html','w').write(P)\n"%(n,n))
import subprocess;subprocess.run(['python3','/home/claude/s6/pratica.py',n])
