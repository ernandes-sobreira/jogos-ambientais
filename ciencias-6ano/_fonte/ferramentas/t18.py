import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(6):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0);h.sh('2a');h.cl('[data-q="1"]');h.cl('[data-q="0"]')
    h.cl('[data-h2="2"]');h.sh('2b');h.cl('#bRg');print('f2e',h.ac());h.cl('#bLe')
    d=h.ev('__a.G.d')
    while d<150:h.cl('#bDp');d+=20
    while d>150:h.cl('#bDm');d-=20
    h.sh('2c');h.cl('#bRg');print('f2r',h.ac());h.cl('[data-q="1"]');h.fim(2);h.nx()
    h.aula();h.hip(2)
    for l,v in [(0,7),(1,4),(2,2)]:
        h.cl(f'[data-l="{l}"]');h.pg.wait_for_timeout(1400);h.sh(f'3{l}') if l!=1 else None;h.cl(f'[data-v="{v}"]')
    h.cl('[data-q="1"]');h.fim(3);h.nx()
    h.aula();h.hip(0);h.sh('4a');h.pg.wait_for_timeout(4300);h.cl('#bSm')
    h.tap(240,260);print('f4e',h.ac());R=110*1.25;h.tap(240+R-6*1.25,260+23*1.25);h.sh('4b');h.cl('[data-q="0"]');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,2,0,1]):h.sh(f'5{i}') if i in(0,1) else None;h.tap(240,270+j*78)
    h.fim(5)
run('18',play)
