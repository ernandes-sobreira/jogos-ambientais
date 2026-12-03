import sys,math;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,0,1,0,1]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1)
    for i in range(4):h.cl('#bAf')
    h.sh('2a');h.cl('#bPl')
    for i in range(4):h.cl('#bAf')
    h.sh('2b');h.cl('#bQ');h.cl('[data-q="0"]');h.cl('[data-q="1"]');h.fim(2);h.nx()
    h.aula();h.hip(1)
    for f in [0,1]:
        h.cl(f'[data-f="{f}"]')
        for a in [0,1,2]:
            h.cl(f'[data-a="{a}"]');h.cl('#bOb')
            if f==0 and a==1:h.sh('3a')
    h.sh('3b');h.cl('[data-q="1"]');h.fim(3);h.nx()
    h.aula();h.hip(1)
    def p(a):
        r=(a+90)*math.pi/180;h.tap(230+math.cos(r)*130,270+math.sin(r)*130)
    p(330)
    for a in [30,210,90,270,150,330]:p(a)
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,1,2,0]):
        if i==1:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('33',play)
