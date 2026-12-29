part='head'
profile=[[53,13,-6,19],[66,30,-7,34],[80,35,-6,40],[94,34,-6,42],[104,34,-5,41],[115,36,-3,40],[127,34,0,37],[139,29,4,34],[150,22,12,26],[155,12,20,16],[157,3,23,6]]
def detail(x,y):
    u=abs(x)
    return (5*g(u-21,10)*g(y-116,8)-4.5*g(u-16,10)*g(y-104,5)
            +3*g(u-16,12)*g(y-97,3.5)+7*g(x,4)*g(y-107,13)
            +10*g(x,7)*g(y-116,4.4)+5*g(u-7,4)*g(y-118,4)
            +3*g(x,13)*g(y-132,6)-1.6*g(u-18-.33*(y-129),1.2)*g(y-131,8)
            -1.1*g(u-12-.72*(y-121),1.2)*g(y-125,6)-1.4*g(y-140,2)*g(x,11))
def surf(x,y):
    w,c,r=interp(profile,y.ravel()).reshape(3,*y.shape)
    return c+r*np.sqrt(np.clip(1-(x/w)**2,0,1))+detail(x,y)
a=np.arange(176)[None,:]*pi/88;y=np.linspace(53,157,168)[:,None]
w,c,r=interp(profile,y[:,0])[:,:,None];x=w*np.sin(a)
grid('Smile planes and jaw',np.stack([x,c+r*np.cos(a)+detail(x,y)*(np.cos(a)>0),y+0*x],-1),skin)
part='neck'
loft('Neck',[(124,0,-8,24,28),(148,0,-7,24,24),(169,0,-6,26,27),(190,0,0,32,40),(217,0,5,34,51)],skin)
part='head'
eye=mat('Eyes','E9CEB1');iris=mat('Hazel','58452F',.25);brow=mat('Dark brow','3D2A23')
def line(n,x,y,h,r,m):
    tube(n,np.stack([x,surf(x,y)+h,y],-1),r,m)
for s in [-1,1]:
    ball('Ear',(35*s,-2,125),(6,9,12),skin)
    ball('Ear hollow',(s*36,5,125),(3,2,7),crease)
    u=np.linspace(-1,1,32)
    x=s*(16.5+8.2*u)
    top=104.7-3.1*(1-u*u)-.6*u;low=104.7+1.35*(1-u*u)-.6*u
    y=top+(low-top)*np.linspace(0,1,9)[:,None]
    grid('Eye white',np.stack([x+0*y,surf(x,y)+1.85*(1-u*u),y],-1),eye,False)
    d=float(surf(16.5,np.array(104.)))+1.9
    ball('Iris',(s*16.5,d,104),(2.75,.9,2.34),iris)
    ball('Pupil',(s*16.5,d+.8,104),(1.6,.68,1.67),rubber)
    ball('Catchlight',(s*16.5-.7,d+1.5,103.4),(.44,.39,.43),white)
    line('Lashes',x,top,2*(1-u*u),.54,brow)
    line('Upper lid',x,top-1,1.1*(1-u*u),.86,skin)
    line('Socket crease',x,top-2.8,0,.34,crease)
    line('Smile crease',x,low+3.4,0,.23,crease)
    line('Brow',s*(17+11*u),94+1.9*u*u+.44*u,.51,1.44-.88*u*u-.28*u,brow)
    for h in [0,1,2]:
        line('Laugh line',s*(26+3*u),105+h*2+u*(h-.3),0,.17,crease)
    ball('Nostril',(s*7,44,119),(2.4,1.3,1.04),crease)
    line('Brow furrow',s*(4+u),94+4*u,0,.18,crease)
u=np.linspace(-1,1,57);x=u*18;y=132.4-2.5*u*u
line('Upper lip',x,y-1.25+.82*g(u,.16),.6,1.53-1.19*u*u,lip)
line('Lower lip',x,y+1.63,1.,2.05-1.79*u*u,lip)
line('Smile',x,y,1.95,.65-.33*u*u,brow)
line('Teeth',x*.62,132.54-.93*u*u,2.42,.88-.78*u*u,eye)
for i in range(88):
    x=rng.uniform(10,28)*rng.choice([-1,1]);y=rng.uniform(110,122)
    ball('Freckle',(x,float(surf(x,np.array(y))),y),(.21,.17,.17),crease)
part='hair'
loft('Gathered hair',[(74,0,-3,14,21),(86,0,-5,37,33),(109,0,-15,41,31),(139,0,-27,36,31),(160,0,-35,23,23)],ash)
for s in [-1,1]:
    for i in range(35):
        h=i/35
        p=path([(s*16,24,68),(s*31,27-h*23,91),(s*(35+8*h),16-h*32,111),(s*(47+6*h),4-h*47,124),(s*(40+12*h),7-h*46,145),(s*31,-22,164)])
        p+=rng.normal(0,2.3,(1,3))
        tube('Temple curls',p,np.linspace(2.45,.14,len(p)),rng.choice([ash,flax,silver,ash]))
part='braid'
t=np.linspace(0,1,112)
for i in range(3):
    a=t*4.2*pi+2*pi*i/3
    for j in range(7):
        w=(19-12*t)
        x=w*np.sin(a)+(j-3)*(1.9-t)
        d=-61-35*np.minimum(1,t*2.1)+w*.42*np.sin(2*a)
        tube('Interwoven plait',np.stack([x,d,140+139*t],-1),(7-4.5*t)*(1 if j in [1,3,5] else .72),[ash,flax,silver,ash,flax,ash,flax][j])
ball('Tie',(0,-96,277),(10,11,4),seam)
for i in range(20):
    tube('Braid ends',path([(0,-96,276),(rng.uniform(-8,8),rng.uniform(-103,-92),300),(rng.uniform(-7,7),rng.uniform(-102,-94),319),(rng.uniform(-4,6),-96,rng.uniform(325,338))],18),np.linspace(2,.12,18),rng.choice([ash,flax,silver]))
