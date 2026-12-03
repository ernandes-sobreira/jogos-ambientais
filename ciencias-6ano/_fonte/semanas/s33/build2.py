P=open('/home/claude/s6/s33/jogo/index.html').read()
for a,c in [('#0f766e', '#ea580c'), ('#134e4a', '#7c2d12'), ('#0d9488', '#f97316'), ('rgba(13,148,136', 'rgba(234,88,12'), ('#99f6e4', '#fed7aa'), ('#f0fdfa', '#fff7ed'), ('#ccfbf1', '#ffedd5'), ('#14b8a6', '#fb923c')]:P=P.replace(a,c)
open('/home/claude/s6/s33/jogo/index.html','w').write(P)
