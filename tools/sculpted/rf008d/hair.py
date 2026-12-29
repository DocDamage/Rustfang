rng=np.random.default_rng(561)
ball('Crown',(0,-15,68),(42,51,43),plum[0])
ball('Chignon',(-5,-42,70),(47,37,39),plum[4])
def strand(n,path,a,b,m):
    p=np.array(path)
    t=np.linspace(0,1,18)
    v=t[:,None]
    mid=(1-v)**3*p[0]+3*(1-v)**2*v*p[1]+3*(1-v)*v**2*p[2]+v**3*p[3]
    tube(n,mid,a*np.sin(t*pi)**.74*(1-.58*t)+b*(1-t)+.04,m)
for s in [-1,1]:
    for j in range(80):
        u=rng.uniform(-1.41,1.64);h=rng.uniform(-6,15);x0=rng.uniform(-15,13)
        def track(r,d,y):return [s*r*np.cos(u)-4,d-r*.68*np.sin(u),y+h]
        strand('Feather',[[s*x0,-15,31+h],track(rng.uniform(36,61),-30,9),track(rng.uniform(46,81),-50,rng.uniform(42,98)),track(rng.uniform(42,71),-58,rng.uniform(57,114))],rng.uniform(.65,4.4),.8,plum[rng.integers(6)])
    for j in range(22):
        h=rng.uniform(58,96)
        strand('Temple',[(s*12,16,40),(s*35,24,44),(s*rng.uniform(39,51),8,68),(s*rng.uniform(31,46),0,h)],rng.uniform(.7,2.6),.65,plum[rng.integers(6)])
    for j in range(8):
        x=rng.uniform(34,41)
        strand('Side lock',[(s*39,0,70),(s*31,11,88),(s*33,9,104),(s*x,1,118)],.7,.48,plum[rng.integers(5)])
for j in range(22):
    x=rng.uniform(-4,21)
    strand('Fringe',[(x,31,40),(x+5,31,50),(x-10,42,64),(x-rng.uniform(9,23),47,rng.uniform(66,77))],1.1,.5,plum[rng.integers(5)])
# A bias-cut band follows the hairline and wraps beneath the back layers.
a=np.linspace(0,2*pi,107)[None,:]
t=np.linspace(-1,1,17)[:,None]
c=np.cos(a)
r=39+1.2*np.cos(8*t+3*a)+1.6*(1-t*t)
p=np.stack([r*np.sin(a),-5+49*c+t*9,80-36*c+7*t+1.1*np.sin(4*a)],-1)
o=grid('Headband',p,signal,False)
o.modifiers.new('Cloth','SOLIDIFY').thickness=.003
for v in (p[0],p[-1]):tube('Headband hem',v,.73,lining)
for s in (-1,1):
    ball('Knot',(s*4,44,43),(5,6,8),signal)
    tube('Knot fold',[(s*3,49,37),(s*5,50,44),(s*3,49,48)],.85,lining)


for i in range(92):
    a=rng.uniform(-1.5,1.5)
    x=47*sin(a);d=-48-42*cos(a)
    strand('Feather',[(x*.2,5,33),(x-20,-30,6),(x+15,d-36,60),(x+rng.uniform(-17,12),d+3,rng.uniform(84,132))],rng.uniform(2,5),1,plum[rng.integers(6)])
for s in [-1,1]:
    for i in range(20):
        strand('Temple',[(s*3,19,37),(s*16,19,17),(s*45,-22,28),(s*rng.uniform(32,53),-34,rng.uniform(60,95))],rng.uniform(1,4),.8,plum[rng.integers(6)])
