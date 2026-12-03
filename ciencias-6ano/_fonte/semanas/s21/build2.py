P=open('/home/claude/s6/s21/jogo/index.html').read()
for a,c in [('#0f766e', '#db2777'), ('#134e4a', '#831843'), ('#0d9488', '#ec4899'), ('rgba(13,148,136', 'rgba(219,39,119'), ('#99f6e4', '#fbcfe8'), ('#f0fdfa', '#fdf2f8'), ('#ccfbf1', '#fce7f3'), ('#14b8a6', '#f472b6')]:P=P.replace(a,c)
open('/home/claude/s6/s21/jogo/index.html','w').write(P)
