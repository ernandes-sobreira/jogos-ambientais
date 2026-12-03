import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,2,0,1,2]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1)
    for x in [75,180,285,390]:
        h.tap(x,372)
        if x==285:h.pg.wait_for_timeout(1300);h.sh('2a')
        h.pg.wait_for_timeout(2800)
    h.sh('2b');h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(2);h.nx()
    h.aula();h.hip(2);h.tap(200,160)
    for x,y in [(300,465),(130,390),(380,235),(200,160)]:h.tap(x,y)
    h.sh('3');h.cl('[data-q="0"]');h.fim(3);h.nx()
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(5):h.cl(f'[data-e="{j}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(2)
    for i,j in enumerate([0,2,0,1]):
        if i==1:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('29',play)
