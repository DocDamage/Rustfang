rng=np.random.default_rng(752)
# Textured short natural hair, pushed back by the helmet suspension.
a=np.arange(134)[None,:]*2*pi/134
u=np.linspace(-1.52,1.52,72)[:,None]
noise=1.35*np.cos(26*a+11*u)*np.sin(24*u)+rng.normal(0,.63,(72,134))
x=(46+noise)*np.cos(u)*np.sin(a)
d=-14+(34+noise)*np.cos(u)*np.cos(a)
z=101+35*np.sin(u)-3*np.cos(a)
grid('Hair cap',np.stack([x,d,z],-1),curl[0])
for j in range(225):
    q=rng.uniform(.85,5.45);v=rng.uniform(-.52,.95)
    x=46*cos(v)*sin(q);d=-14+34*cos(v)*cos(q)
    z=max(88-.49*d,101+35*sin(v)-3*cos(q))
    t=np.linspace(0,9,14)
    tube('Kink',np.c_[x+3*np.cos(t+j),d+3*np.sin(t),z+.95*t-4+2*np.sin(t+j)],1.65,curl[j%4])
for s in [-1,1]:
    for j in range(26):
        t=np.linspace(0,8,15)
        u=rng.uniform(.44,1.65)
        x=s*(41*np.sin(u)+3*np.sin(t));d=39*np.cos(u)-3+3*np.cos(t)
        y=49+20*u+rng.uniform(-3,10)+t
        tube('Kink',np.c_[x,d,y],2.1,curl[j%4])
# Yellow moulded safety helmet, flared sloping brim and raised central panel.
a=np.linspace(-pi,pi,98)[None,:];u=np.linspace(.018,1.54,32)[:,None]
def tilted(x,d,z):
    return np.stack([x-5,.905*d+.425*z-3,-.425*d+.905*z+78],-1)
x=51*np.sin(u)*np.sin(a)
d=59*np.sin(u)*np.cos(a)
h=-56*np.cos(u)+0*d
grid('Hard hat',tilted(x,d,h),hard)
x=np.linspace(-14,14,15)[None,:];t=np.linspace(-1.53,1.52,39)[:,None]
r=np.sqrt(1-(x/51)**2)+.079
p=tilted(x+t*0,59*r*np.sin(t),-56*r*np.cos(t))
o=grid('Central rib',p,hard,False);o.modifiers.new('Panel thickness','SOLIDIFY').thickness=.01
for v in [p[:,0],p[:,-1]]:tube('Rib seam',v,1,edge)
r=np.linspace(.971,1.105,11)[:,None]
p=tilted(51*r*np.sin(a),59*r*np.cos(a)+12*np.maximum(0,np.cos(a))**4*(r-.971)/.134,1+15*(r-1)+1.7*np.sin(2*a))
grid('Hat brim',np.concatenate([p,p[::-1]+[0,0,2.5]]),hard)
tube('Visor edge',p[-1],1.12,edge)
for s in [-1,1]:
    for j in [1.03,1.53,2.09,2.54]:
        box('Vents',(s*50*sin(j)-5,58*cos(j)-5,73-25*cos(j)),(3,6,3),edge,1,s*(pi/2-j))


