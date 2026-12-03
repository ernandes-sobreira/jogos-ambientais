import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);h.cl('[data-r="0"]')
    for r in [1,0,2,2,1,0]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1);h.sh('2a');h.cl('#bEn');print('f2e',h.ac())
    for i,(l,f) in enumerate([('div',0),('conv',1),('div',2)]):
        h.cl(f'[data-l="{l}"]');h.cl(f'[data-f="{f}"]');h.sh(f'2{i}');h.cl('#bEn');h.cl('#bCont')
    h.fim(2);h.nx()
    h.aula();h.hip(0)
    for i,d in enumerate([0,2,1]):
        h.cl('[data-v="1"]');h.sh(f'3{i}') if i<2 else None;h.cl('[data-v="0"]')
        if i==1:h.cl('[data-d="1"]');print('f3e',h.ac())
        h.cl(f'[data-d="{d}"]')
    h.fim(3);h.nx()
    h.aula();h.hip(2);h.cl('[data-r="1"]')
    for r in [0,1,1,0,2,0]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,1,0,1]):h.sh(f'5{i}') if i in(0,1) else None;h.tap(240,270+j*78)
    h.fim(5)
run('19',play)
