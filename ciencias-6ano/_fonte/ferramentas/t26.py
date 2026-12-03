import sys,math;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(4):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0);h.cl('#bTr');h.pg.wait_for_timeout(2000);h.sh('2a')
    for a in [40,90,125,170]:
        r=(a-90)*math.pi/180;h.tap(160+math.cos(r)*132,275+math.sin(r)*132)
    h.sh('2b');h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(2);h.nx()
    h.aula();h.hip(2);h.cl('[data-r="1"]')
    for r in [0,1,2,1,2,0]:h.cl(f'[data-r="{r}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1);h.cl('[data-l="2"]')
    for f in range(3):
        h.sh(f'4{f}') if f!=1 else None
        for l in range(3):h.cl(f'[data-l="{l}"]')
    h.fim(4);h.nx()
    h.aula();h.hip(2)
    for i,j in enumerate([0,1,1,0]):h.sh(f'5{i}') if i==2 else None;h.tap(240,270+j*78)
    h.fim(5)
run('26',play)
