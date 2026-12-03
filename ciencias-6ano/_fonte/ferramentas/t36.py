import sys,math;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1)
    for j in range(6):
        h.cl(f'[data-m="{j}"]')
        if j==3:h.sh('1a')
    h.cl('[data-q="0"]');h.cl('[data-q="1"]');h.sh('1b');h.cl('[data-q="0"]');h.fim(1);h.nx()
    h.aula();h.hip(0)
    for r in [0,2,1,1,0,2]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(2)
    P=lambda a:h.tap(240+math.cos(a*math.pi/180)*170,290-math.sin(a*math.pi/180)*110)
    P(0)
    for a in [180,0,90,270]:P(a)
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(4):h.cl(f'[data-e="{j}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,1,2,0]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('36',play)
