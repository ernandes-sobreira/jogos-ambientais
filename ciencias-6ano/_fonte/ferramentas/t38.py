import sys,math;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(7):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1)
    for r in [0,1,0,1,0,1]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(0)
    for r in [0,1,2,2,2,2]:h.cl(f'[data-r="{r}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1)
    V=h.ev("[8,10,12,14,16].map(x=>{const s=sombra(x,1);return Math.round(Math.hypot(s.x,s.y)*10)/10;})")
    gx=lambda x:60+(x-7)*38;gy=lambda v:440-v*130
    h.tap(gx(8),gy(0.1))
    for x,v in zip([8,10,12,14,16],V):h.tap(gx(x),gy(v))
    h.sh('4');h.cl('[data-q="1"]');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([2,0,1,0]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('38',play)
