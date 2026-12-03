import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-o="1"]')
    for j in [0,0,2,1,1]:h.cl(f'[data-o="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0)
    for r in [0,2,1,0,2,1]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(1);h.cl('[data-q="1"]')
    for j in [0,1,2]:h.cl(f'[data-q="{j}"]')
    h.sh('3');h.cl('[data-q="0"]');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for k in range(4):
        h.cl(f'[data-l="{k}"]')
        if k==1:h.sh('4')
        if k<3:h.cl('#bGi');h.pg.wait_for_timeout(1500)
    h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('35',play)
