import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);h.cl('[data-r="1"]')
    for r in [0,1,2,0,1,0]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1)
    for k,v in [(0,1),(1,3),(2,5)]:
        h.cl(f'[data-k="{k}"]');h.cl('#bLg');h.pg.wait_for_timeout(2300);h.sh(f'2{k}') if k!=1 else None;h.cl(f'[data-v="{v}"]')
    h.cl('[data-q="1"]');h.fim(2);h.nx()
    h.aula();h.hip(0);h.tap(330,300);print('f3e',h.ac())
    for x,y in [(130,170),(300,120),(300,200),(200,428)]:h.tap(x,y)
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):h.sh(f'4{i}') if i in(1,) else None;h.tap(240,270+j*78)
    h.fim(4);h.nx()
    h.aula();h.hip(2)
    for i,j in enumerate([1,0,1,2]):h.tap(240,270+j*78)
    h.fim(5)
run('25',play)
