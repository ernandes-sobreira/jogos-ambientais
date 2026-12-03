import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);h.cl('[data-e="1"]')
    for j in range(5):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1);h.cl('[data-o="1"]')
    for j in [0,1,2,0]:
        h.cl(f'[data-o="{j}"]');h.pg.wait_for_timeout(1700)
        if j==2:h.sh('2')
    h.fim(2);h.nx()
    h.aula();h.hip(1);h.cl('[data-r="2"]')
    for r in [0,1,2,3,0,2]:h.cl(f'[data-r="{r}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1);h.cl('[data-t="1"]')
    for v in [0,1,0]:h.cl(f'[data-t="{v}"]')
    h.sh('4');h.cl('[data-t="1"]');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('28',play)
