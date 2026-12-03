P=open('/home/claude/s6/s17/jogo/index.html').read()
for a,c in [('#0f766e', '#7c3aed'), ('#134e4a', '#4c1d95'), ('#0d9488', '#8b5cf6'), ('rgba(13,148,136', 'rgba(124,58,237'), ('#99f6e4', '#ddd6fe'), ('#f0fdfa', '#f5f3ff'), ('#ccfbf1', '#ede9fe'), ('#14b8a6', '#a78bfa')]:P=P.replace(a,c)
open('/home/claude/s6/s17/jogo/index.html','w').write(P)
