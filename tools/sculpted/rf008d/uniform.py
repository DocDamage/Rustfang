include('measure')
part='body'
def polo(z,a,extra=0):
    x,d,w,r=interp(block('Polo'),z).transpose(0,2,1)
    tension=g(z-343,17)+.66*g(z-302,19)+.4*g(z-193,16)
    folds=tension*(1.5*np.cos(10*a+.12*z)+1.8*np.sin(.24*z+2*np.cos(5*a)))
    X=(w+folds+extra)*np.sin(a)
    depth=d+(r+folds+extra)*np.cos(a)
    depth+=g(z-243,35)*np.maximum(0,np.cos(a))*(6*g(abs(X)-24,23)-2*g(X,12))
    depth-=np.clip((197-z)/21,0,1)*np.maximum(np.cos(a),0)*g(X,29)*22
    return np.stack([X,depth,z+0*a],-1)
a=np.arange(84)[None,:]*pi/42
grid('Polo',polo(np.linspace(153,355,119)[:,None],a),lining)
for y in [259,302]:
    for i,j,fab,e in [(0,25,tape,1.1),(5,20,reflect,1.9)]:
        panel('Safety tape',polo(np.linspace(y+i,y+j,14)[:,None],np.linspace(0,2*pi,86)[None,:],e),fab)
for s in [-1,1]:
    for v in [0,pi]:
        for u,e,fab in [(12,1.2,tape),(7,2,reflect)]:
            z=np.linspace(172,260,32)[:,None]
            w=interp(block('Polo'),z[:,0])[2][:,None]
            theta=np.arcsin(np.minimum(.974,(47+np.linspace(-u,u,12)[None,:])/w))
            panel('Shoulder tape',polo(z,v+s*theta,e),fab)
    flap('Collar point',[(s*24,27,151),(s*39,39,163),(s*48,57,190),(s*24,54,182)],black)
    tube('Placket',[(s*24,32,159),(s*23,51,176),(s*4,63,198),(s*3,69,220)],2.1,black)
flap('Throat',[(-24,28,154),(24,28,154),(23,51,176),(0,64,198),(-23,51,176)],skin)
loft('Collar back',[(146,0,-10,25,24),(153,0,-11,30,29),(166,0,-15,34,33)],black)
for y in [199,213]:ball('Horn button',(3,60+(y-199)*.5,y),(2,2,2),steel)
loft('Seat',[(345,0,5,56,46),(363,0,4,68,53),(385,0,2,79,57),(410,0,-3,88,62),(435,0,-6,94,63),(451,0,-5,79,58),(465,0,0,21,42)],trouser,fold=1)
loft('Belt',[(351,0,4,65,53),(359,0,4,69,56),(371,0,4,72,57),(376,0,4,73,55)],black,e=.9)
tube('Buckle',[(x,63,y) for x,y in [(-13,356),(13,356),(13,374),(-13,374),(-13,356)]],1.7,silver)
tube('Pin',[(-12,63,365),(0,63,365)],1.3,silver)
tube('Fly',[(0,59,374),(0,61,414),(0,59,430),(8,59,438)],.83,stitch)
for s in [-1,1]:
    box('Belt loop',(s*42,49,364),(4,6,13),trouser,2,s*.44)
    box('Patch pocket',(s*46,-65,412),(26,6,30),trouser,5,-s*.16)
    box('Patch flap',(s*47,-71,391),(27,4,9),pad,3,-s*.16)
    ball('Stud',(s*47,-76,392),(2,1,2),steel)
    part='arms'
    def sleeve(z,a,e=0):
        x,d,w,r=interp(block('SleeveL' if s==1 else 'SleeveR'),z).transpose(0,2,1)
        p=np.sin(a);h=np.cos(a)
        fold=g(z-221,23)*np.cos(8*a+.08*z)
        return np.stack([s*(x+(w+e+fold)*p),d+(r+e+fold)*h,z-10*p*g(z-267,52)],-1)
    grid('Sleeve',sleeve(np.linspace(185,271,35)[:,None],a),lining)
    for i,j,e,fab in [(260,272,1,black),(232,256,1,tape),(237,251,1.7,reflect)]:
        panel('Sleeve tape',sleeve(np.linspace(i,j,8)[:,None],np.linspace(0,2*pi,50)[None,:],e),fab)
    loft('Forearm',[(246,90,-6,17,20),(266,95,-8,21,25),(287,102,-9,19,22),(306,109,-8,18,21),(329,118,-3,21,24),(354,126,6,19,21),(382,137,16,15,17),(418,146,27,11,14)],skin,s)
    loft('Gauntlet',[(401,145,24,15,18),(407,146,25,17,20),(418,147,27,17,19),(425,148,29,14,17)],black,s)
    box('Wrist tab',(s*153,43,412),(8,3,2),gold,1,s*.36)
    part='hands'
    loft('Hand',[(416,147,27,12,15),(430,148,30,15,18),(446,149,33,18,22),(460,150,36,16,23),(466,151,36,14,21)],work,s)
    tube('Hand',[(s*156,46,426),(s*162,47,443),(s*162,49,453)],1.9,gold)
    tube('thumb',[(s*139,43,439),(s*134,49,450),(s*130,53,466),(s*129,52,476),(s*129,51,479)],[8,7,6,5.5,2],work)
    for k,n in enumerate(['index','middle','ring','little']):
        def finger(t):
            return np.c_[s*(148+3*k+17*t-(24+6*k)*t*t),52-11*k-3*t,453+[49,54,51,43][k]*t]
        t=np.linspace(0,1,18)
        tube(n,finger(t),(5.9-1.2*t)*np.clip(10*(1-t)+.25,0,1),work)
        for u in [.06,.39]:
            tube(n,finger(np.linspace(u,u+.24,6))+[s*5,0,0],1.5,gold)
    part='legs'
    loft('Cargo',[(h,x,d,w-6*g(h-367,21),r-7*g(h-367,20)) for h,x,d,w,r in block('PantsL' if s==1 else 'PantsR')],trouser,s,.89,7)
    box('Cargo pocket',(s*91,14,503),(17,37,54),trouser,7,s*.22)
    box('Cargo flap',(s*95,14,465),(19,39,15),pad,4,s*.22)
    for j in [-1,1]:ball('Snap',(s*112,14+j*28,471),(2,2,2),steel)
    box('Kneepad',(s*70,52,618),(29,11,45),black,10)
    box('Pad insert',(s*70,59,618),(25,8,40),pad,8)
    t=np.linspace(0,2*pi,49)
    tube('Piping',np.c_[s*(70+23*np.sign(np.sin(t))*abs(np.sin(t))**.55),66+0*t,618+37*np.sign(np.cos(t))*abs(np.cos(t))**.55],.8,stitch)
    for j in range(3):
        z=682+23*j+8*np.cos(t*2+.7*j)
        x,d,w,r=interp(block('PantsL'),z)
        tube('Stacked hem',np.c_[s*(x+w*np.sin(t)),d+r*np.cos(t),z],5,trouser)
    part='body'

