rng=np.random.default_rng(902)
ball('Nape',(0,-24,101),(37,28,25),inks[0])
ball('Hairline',(0,-4,65),(39,44,22),inks[3])
for j in range(216):
    a=rng.uniform(-pi,pi)
    t=np.linspace(0,1,19)
    z=68-22*cos(a)+rng.uniform(0,21)
    if abs(a)<1.19:z=min(z-10,47+8*abs(a))
    u=a+.095*np.cos(9*t+j)
    r=40+2.9*np.sin(9*t+j)+rng.uniform(-3,4)
    x=r*np.sin(u);d=(r+12)*np.cos(u)-10
    h=z+16*t+3.4*np.sin(j+7*t)
    tube('Ringlet',np.c_[x,d,h],.15+1.67*np.sin(pi*t)**.7,inks[rng.choice([0,0,1,2,2,3,4])])
for j in range(18):
    t=np.linspace(0,1,18)
    x=rng.uniform(-28,26)+5*np.sin(6*t+j)
    d=47-.019*x*x+2.5*np.sin(t*pi)
    tube('Fringe',np.c_[x,d,47+(10+8*rng.random())*t],.11+1.11*np.sin(t*pi),inks[j%4])
a=np.linspace(0,2*pi,81)[None,:]
u=np.linspace(.02,1.58,34)[:,None]
def dome(x,v,h):
    return np.stack([x,v*.936+h*.35,-v*.35+h*.936+65],-1)
x=43*np.sin(a)*np.sin(u);v=53*np.cos(a)*np.sin(u)
h=-54*np.cos(u)+0*x
grid('Helmet shell',dome(x,v,h),hard)
t=np.linspace(-1.52,1.53,44)[:,None];x=np.linspace(-12,12,17)[None,:]
k=np.sqrt(1-(x/43)**2)+.079
p=dome(x+0*t,53*k*np.sin(t),-54*k*np.cos(t))
o=grid('Helmet spine',p,lip,False)
o.modifiers.new('Crown thickness','SOLIDIFY').thickness=.009
for v in (p[:,0],p[:,-1]):tube('Spine bead',v,1.4,hard)
r=np.linspace(.97,1.09,8)[:,None]
v=53*np.cos(a)*r+12*np.maximum(0,np.cos(a))**4*(r-.97)/.12
p=dome(43*np.sin(a)*r,v,1+2*np.cos(a)+9*(r-1))
grid('Helmet visor',np.concatenate([p,p[::-1]+[0,0,2.6]]),hard)
tube('Edge bead',p[-1],1.17,lip)
for s in [-1,1]:
    for a0 in [.89,1.54,2.28]:
        box('Side slot',(s*42*sin(a0),52*cos(a0)-1,62-18*cos(a0)),(3.5,7,3.4),lip,1,s*(pi/2-a0))


for j in range(80):
    t=np.linspace(0,1,14)
    a=rng.uniform(1.75,4.53)+.14*np.sin(8*t+j)
    h=rng.uniform(88,100)+21*t
    tube('Ringlet',np.c_[39*np.sin(a),-20+33*np.cos(a)+4*np.cos(8*t+j),h],2.6*np.sin(pi*t)+.12,inks[j%4])
