rng=np.random.default_rng(126)
ball('Nape',(0,-22,89),(39,29,35),hair[0])
for s in [-1,1]:
    ball('Sideburn',(s*33,-7,72),(11,20,17),hair[0])
    for k in range(70):
        t=np.linspace(0,1,17)
        u=rng.uniform(-.28,1.52);h=rng.uniform(73,97);r=rng.uniform(3,6);a=rng.uniform(0,6)+7*t
        x=(38+5*t+r*np.sin(a))*np.cos(u)
        d=-13-43*np.sin(u)+5*np.cos(a)
        y=h+22*t+4*np.sin(a+.9)
        tube('Copper curl',np.c_[s*x,d,y],(1-t)**.62*1.96+.09,hair[rng.choice([0,0,1,1,2,3,4])])
    for i in range(58):
        t=np.linspace(0,1,10);u=rng.uniform(.04,1.53);z=rng.uniform(112,124)
        y=z+(137-z-15*u*u)*t
        xx=(30-8*t**3)*np.sin(u)+.9*np.cos(t*6+z)
        d=10+(39+13*np.sin((y-103)/39*pi))*np.cos(u)+np.sin(t*7+z)
        tube('Beard lock',np.c_[s*xx,d,y],np.sin(t*pi)*.57+.04,hair[rng.choice([0,0,1,1,2,3])])
for i in range(86):
    t=np.linspace(0,1,15)
    q=rng.uniform(-1.46,1.46)
    u=q+.089*np.sin(t*7+i)
    h=rng.uniform(75,102)
    x=40*np.sin(u)
    d=-24-(28+4*np.cos(t*7+i))*np.cos(u)
    y=h+23*t+2*np.sin(i+7*t)
    tube('Copper curl',np.c_[x,d,y],2*np.sin(pi*t)+.12,hair[i%4])
a=np.arange(84)[None,:]*2*pi/84
u=np.linspace(.01,1.52,25)[:,None]
x=44*np.sin(a)*np.sin(u)
d=54*np.cos(a)*np.sin(u)
ridge=(2*g(x,7)+1.2*g(abs(x)-17,2))*np.sin(u*1.78)
grid('Hard hat shell',np.stack([x,d,64-50*np.cos(u)-.225*d-ridge],-1),helmet)
for i in [-16,-7,7,16]:
    t=np.linspace(-1.45,1.49,37);v=np.sqrt(1-(i/44)**2)
    tube('Raised rib',np.c_[t*0+i,54*v*np.sin(t),64-50*v*np.cos(t)-12*v*np.sin(t)],1.28,helmet)
r=np.array([.97,1,1.04,1.07,1.08])[:,None]
x=44*np.sin(a)*r
d=54*np.cos(a)*r+13*np.maximum(0,np.cos(a))**4*(r-.97)*9
p=np.stack([x,d,62-.225*d+np.array([0,-1,-1,-.5,.4])[:,None]],-1)
o=grid('Hard hat brim',np.concatenate([p,p[::-1]+[0,0,2]]),helmet)
for s in [-1,1]:
    for j in [-22,12,30]:
        box('Helmet slot',(s*44*math.sqrt(1-(j/54)**2),j,57-.22*j),(2.3,6,3),helmet,1,s*j/56)


