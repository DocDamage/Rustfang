part='hair'
loft('Occipital hair',[(34,0,-7,10,12),(43,0,-9,31,29),(58,0,-16,43,45),(83,0,-21,47,44),
      (103,0,-32,39,28),(128,0,-33,29,20),(141,0,-31,10,8)],copper[1])
# Swept auburn rolls split over her left brow and drawn back towards a tie.
def lock(name,p,r,k):
    u=np.linspace(0,1,len(p));r=r*(.23+.77*np.sin(pi*u)**.55)*(1-u**8)
    tube(name,p,r+.035,copper[k])
    q=p.copy()
    q[:,1]+=r*.87
    q[:,0]+=r*.35*np.sin(6*u+1)
    tube('Filament',q,r*.105+.017,copper[min(5,k+2)])
for i in range(28):
    u=i/27
    s=1 if i<12 else -1
    start=[7+4*sin(8*u),37-46*u,52-16*sin(pi*u)]
    p=path([start,[20*s,38-47*u,44-10*sin(pi*u)],[34*s,27-37*u,48+8*u],
            [40*s,13-26*u,65+7*u],[43*s,-14,79+13*u],[33*s,-47,76+12*u],[6*s,-59,74]])
    p+=rng.normal(0,1.4,(1,3));lock('Sweep',p,rng.uniform(3.2,6.7),int(rng.choice([1,2,2,3])))
for s in [-1,1]:
    for k in range(20):
        u=k/20
        p=path([[s*34,23,61+13*u],[s*38,22,81],[s*(36+7*u),6,94+7*u],
               [s*(39+2*u),-14,103+22*u],[s*26,-37,114+22*u],[s*13,-51,106],[0,-59,76]])
        p+=rng.normal(0,1.6,(1,3));lock('Gather',p,3.3,int(rng.choice([1,1,2,3])))
    for k in range(12):
        u=k/12
        p=path([[s*14,27,50],[s*26,36,55+4*u],[s*32,31,78],[s*(32+8*u),28,92+9*u],
               [s*(40+16*u),18,104+5*u],[s*(43+22*u),12,114+7*u],[s*(37+21*u),16,130+6*u],[s*(42+13*u),6,144+9*u],[s*43,3,155+7*u]],65)
        p+=rng.normal(0,1.2,(1,3))+np.sin(np.linspace(0,1,65)[:,None]*rng.uniform(7,15)+k)*[3.2,3,3.5]
        lock('Ringlet',p,2.3 if k<4 else .67,int(rng.choice([1,2,3])))
ball('Elastic',(0,-60,76),(16,8,14),leather)
# Tied curls have separate wave phases, lengths, colours and thicknesses.
part='tail'
for i in range(54):
    a=i*2.4;u=np.linspace(0,1,53)
    x=rng.uniform(6,31)*sin(a);d=rng.uniform(5,25)*cos(a)
    twist=rng.uniform(11,24)*u+a
    length=100+rng.uniform(13,48)-abs(x)*.9
    flow=1-np.exp(-u*10)
    p=np.stack([x*(.42+.68*flow)-x*.5*u**3+flow*(6*np.sin(twist)+2*np.sin(2*twist)),
        -62+flow*(-27+d+5*np.cos(twist))-13*u,74-16*np.sin(pi*np.clip(u*3.4,0,1))+length*u**1.32],-1)
    lock('Spiral',p,rng.uniform(2,5.5),int(rng.choice([0,1,1,2,2,3,4])))
for i in range(32):
    j=i/31
    x=rng.uniform(-1.1,1.1)
    p=path([[9+x,24,57],[3+x,39-j*10,50-j*10],[-11+x,39-j*8,47-j*8],
            [-23,33-j*4,55-j*8],[-29-j*4,31,72-8*j],[-34-6*j,25,85-5*j],[-43-6*j,16,96+j*9],[-50,4,119]])
    lock('Fringe',p,rng.uniform(2.1,4.1),int(rng.choice([1,2,2,3,3,4])))
for s in [1]:
    for i in range(13):
        x=rng.uniform(-1.9,1.9)
        p=path([[6+x,30,57],[14,40+x,52+x],[25,33+x,55],[31,31+x,65],[34,28+x,79],[37,25,96],[38,8,120]])
        lock('Fringe',p,rng.uniform(1.8,3.3),int(rng.choice([1,2,2,3])))

part='hair'
for i in range(58):
    x=rng.uniform(-36,36)
    p=path([(x*.4,26,46),(x*.81,-4,31+.007*x*x),(x,-36,39+.012*x*x),(x*.95,-56,57+.014*x*x),(x*.6,-64,70),(x*.27,-63,76)],31)
    p+=rng.normal(0,1.3,(1,3))
    lock('Crown',p,rng.uniform(1.1,3),int(rng.choice([1,2,2,3])))
for s in [-1,1]:
    for i in range(18):
        h=rng.uniform(-5,18)
        p=path([(s*35,17,64+h),(s*42,-7,65+h),(s*47,-23,79+h),(s*39,-43,83+h),(s*23,-58,80+.7*h),(s*12,-61,77)],25)
        lock('Gather',p,rng.uniform(1.2,2.8),int(rng.choice([1,1,2,3])))
