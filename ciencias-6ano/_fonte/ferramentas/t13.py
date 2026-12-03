import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="3"]')
    for j in range(5):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0)
    for a,ks in enumerate([[0,1,2,3,4],[0,1,2,3,4],[0,2,3,4]]):
        for i,k in enumerate(ks):
            if a==0 and i==1:h.cl('[data-n="2"]');print('f2e',h.ac())
            h.sh(f'2{a}{i}') if (a==0 or i==0) else None
            h.cl(f'[data-n="{k}"]');h.W('__a.G.u===0')
    h.fim(2);h.nx()
    h.aula();h.hip(2);h.cl('[data-r="0"]')
    for r in [1,0,2,1,2,0]:h.cl(f'[data-r="{r}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(2);h.cl('[data-o="rin"]');print('f4e',h.ac())
    for i,ks in enumerate([['boc','eso','est','fig','int','ing'],['nar','tra','pul'],['cor','art','vei']]):
        for k in ks:h.cl(f'[data-o="{k}"]')
        h.sh(f'4{i}');h.cl('#bCont')
    h.sh('4f');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([2,1,0,0]):h.sh(f'5{i}');h.tap(240,270+j*78)
    h.fim(5)
run('13',play)
