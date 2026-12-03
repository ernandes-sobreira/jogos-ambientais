s=open('/home/claude/jogos-ambientais/desenhe-a-reserva/index.html').read()
fases=open('/home/claude/s6/s40/fases.js').read();guia=open('/home/claude/s6/s40/guia.js').read()
def cut(s,a,b,new):
    i=s.index(a);j=s.index(b,i);return s[:i]+new+s[j:]
s=cut(s,'/* ===== RESERVA: motor cartográfico ===== */','function drawCena','')
s=cut(s,'/* ================= FASES ================= */','/* ================= INICIO',fases+'\n')
s=cut(s,'function guia(){','/* ================= RANKING',guia+'\n')
for a,b in [('--main:#2f6b3a;--deep:#1d3b26;--soft:#eef3ef;--line:#d6ded8;--ink:#1c2621;--mut:#5b6b63;--ok:#2f6b3a','--main:#0f766e;--deep:#134e4a;--soft:#f0fdfa;--line:#99f6e4;--ink:#1f2421;--mut:#5f6b66;--ok:#15803d'),
 ('<title>Desenhe a Reserva</title>','<title>Semana 40 · Desafio Final do 6º Ano</title>'),('<h1>Desenhe a Reserva</h1>','<h1>Semana 40 · Desafio Final do 6º Ano</h1>'),
 ('const GAME_ID="desenhe-a-reserva"','const GAME_ID="ciencias-6ano-semana-40"'),
 ('Ciências · 9º ano · BNCC EF09CI12</p>','Ciências · 6º ano · Semana 40 de 40 · BNCC EF06CI01 a EF06CI14</p>'),
 ("c.fillStyle='#e8f5e9';c.fillRect(0,0,560,560);c.fillStyle='#c8e6c9'","c.fillStyle='#f0fdfa';c.fillRect(0,0,560,560);c.fillStyle='#99f6e4'"),
 ("c.fillStyle='#e8f5e9';c.fillRect(0,0,240,240)","c.fillStyle='#f0fdfa';c.fillRect(0,0,240,240)"),
 ("const CORES={main:'#388e3c',deep:'#1b5e20'};","const CORES={main:'#0f766e',deep:'#134e4a'};")]:
    assert s.count(a)>=1,a;s=s.replace(a,b)
i=s.index('<b>Para escrever no caderno:</b>');j=s.index('</div>',i)
s=s[:i]+'<b>Para escrever no caderno:</b> escreva o que você aprendeu de mais importante no ano e qual semana vai rever, usando suas previsões e seus erros.'+s[j:]
s=s.replace(':root{--main:#388e3c;--deep:#1b5e20;--soft:#e8f5e9;--line:#c8e6c9;',':root{--main:#0f766e;--deep:#134e4a;--soft:#f0fdfa;--line:#99f6e4;').replace('pele profissional: Desenhe a Reserva','pele profissional');assert 'const W=760,H=372;' in s;s=s.replace('const W=760,H=372;','const W=760,H=560;');assert s.count('</head>')==1;s=s.replace('</head>','<style>\n.card{border:2px solid var(--line);box-shadow:0 10px 30px rgba(13,148,136,.13);border-radius:18px}\n.obj{background:linear-gradient(135deg,rgba(251,191,36,.24),rgba(244,114,182,.16));border:2px solid rgba(13,148,136,.5);border-left:7px solid #f59e0b;border-radius:14px;box-shadow:0 4px 14px rgba(13,148,136,.16)}\n.obj b{color:#b45309}\n.acao{background:linear-gradient(135deg,rgba(56,189,248,.2),rgba(167,139,250,.2));border:2px solid rgba(99,102,241,.45);border-left:7px solid var(--main);border-radius:14px;box-shadow:0 4px 14px rgba(99,102,241,.16);font-weight:600}\n.pill{background:linear-gradient(135deg,rgba(52,211,153,.28),rgba(56,189,248,.28));border:1.5px solid rgba(16,185,129,.55);color:#065f46;border-radius:99px;font-weight:800}\n.tool{border:2px solid rgba(13,148,136,.45);background:rgba(13,148,136,.08);border-radius:12px;color:var(--deep);font-weight:700}\n.tool.on{background:var(--main);color:#fff;border-color:var(--main);box-shadow:0 4px 12px rgba(13,148,136,.35)}\n.btn{border-radius:12px;background:linear-gradient(135deg,#0d9488,#6366f1);box-shadow:0 5px 14px rgba(13,148,136,.35)}\n.btn:hover{background:linear-gradient(135deg,#0f766e,#4f46e5)}\n.btn.ghost{background:rgba(13,148,136,.08);border:2px solid rgba(13,148,136,.5);color:var(--deep);box-shadow:none}\n.titulo{color:var(--deep)}\n@media print{.card,.obj,.acao,.btn{box-shadow:none}}\n</style>\n'+'</head>');open('/home/claude/s6/s40/jogo/index.html','w').write(s)
import re;open('/tmp/a.js','w').write(max(re.findall(r'<script>(.*?)</script>',s,re.S),key=len))
print([k for k in ['Reserva','reserva','EF09CI12','2f6b3a','388e3c'] if k in s])
