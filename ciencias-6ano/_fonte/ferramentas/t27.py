import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,2,3,1,3]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(2);h.tap(110,320)
    for x,y in [(110,105),(415,440),(110,320),(290,110),(315,455),(230,480),(380,175),(105,215)]:h.tap(x,y)
    h.sh('2');h.tap(255,320);h.fim(2);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,2,0,1]):
        if i==1:h.sh('3')
        h.tap(240,270+j*78)
    h.fim(3);h.nx()
    h.aula();h.hip(2);h.cl('[data-e="2"]')
    for j in range(4):h.cl(f'[data-e="{j}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,1]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('27',play)
