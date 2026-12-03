d='/home/claude/s6/s01/'
x=open(d+'pre.js').read()+open(d+'corpo.js').read()
tail=open('/home/claude/compo/fases_f.js').read();tail=tail[tail.index('const _fimFase=fimFase;'):]
f=open(d+'comum.js').read()+open(d+'util.js').read()+x+tail
t=open(d+'fases_p.js').read()+open(d+'base.js').read()+open(d+'helpers.js').read()+open(d+'head.js').read()+f
t=t.replace("const f1x=v=>(Math.round(v*10)/10).toString().replace('.',',');\n","",1);open(d+'fases.js','w').write(t)
