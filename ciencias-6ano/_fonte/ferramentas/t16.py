import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);X,Y=96,250
    h.tap(X+262,Y);print('f1e',h.ac())
    for i,(x,y) in enumerate([(X-60,Y-40),(X,Y),(X+130,Y),(X+262,Y),(X+292,Y+10)]):h.tap(x,y);h.sh('1a') if i==2 else None
    h.pg.wait_for_timeout(600);h.sh('1b');h.fim(1);h.nx()
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,0,1,0,1]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(2);h.cl('#bPr');h.cl('#bPg');print('f3a',h.ac())
    for k in range(3):
        h.cl('#bPr');h.W('__a.G.st===2');h.pg.wait_for_timeout(150);h.pg.click('#bPg');h.sh(f'3{k}')
    h.cl('[data-q="1"]');h.cl('[data-q="0"]');print('f3',h.ac());h.fim(3);h.nx()
    h.aula();h.hip(0);N={'rec':(80,110),'olh':(80,200),'sen':(200,150),'med':(330,250),'cer':(330,100),'mot':(200,330),'mus':(80,330)}
    h.tap(*N['olh']);print('f4e',h.ac())
    for i,ps in enumerate([['rec','sen','med','mot','mus'],['olh','sen','cer','med','mot','mus'],['rec','sen','med','mot','mus']]):
        for p in ps:h.tap(*N[p])
        h.sh(f'4{i}');h.cl('#bCont')
    h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):h.sh(f'5{i}') if i in(0,2) else None;h.tap(240,270+j*78)
    h.fim(5)
run('16',play)
