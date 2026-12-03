import sys,re
n=int(sys.argv[1]);p='/home/claude/jogos-ambientais/ciencias-6ano/index.html';s=open(p).read()
m=re.search(r'<div class="card" (style="--c:#[0-9a-f]+")><div class="num">Semana %02d</div>(.*?)<span class="st">Em breve</span></div></div>'%n,s)
assert m,'card'
novo='<a class="card on" %s href="semana-%02d/"><div class="num">Semana %02d</div>%s<span class="st">Jogar</span></div></a>'%(m.group(1),n,n,m.group(2))
s=s[:m.start()]+novo+s[m.end():];open(p,'w').write(s);print('liberada',n)
