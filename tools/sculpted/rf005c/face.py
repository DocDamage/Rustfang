part='neck'
loft('Neck and clavicle',[(102,0,-6,23,23),(121,0,-7,28,27),(142,0,-6,28,31),(159,0,-3,29,33),(183,0,1,33,41),(199,0,12,15,35)],skin)
part='head'
# Compact chin, rounded cheekbones and an asymmetrical open smile.
profile=[[41,4,-7,7],[50,29,-5,32],[65,36,-4,42],[80,36,-4,44],[91,37,-2,44],
         [100,37,0,43],[111,34,5,41],[122,32,9,39],[130,28,13,36],[137,20,18,32],[142,12,25,21],[144,4,25,11],[145,1,23,7]]
def sculpt(x,h):
    u=abs(x)
    return (3.3*g(u-17,12)*g(h-74,5)-5.1*g(u-16,9)*g(h-84,5.3)+5*g(u-19,12)*g(h-95,6.5)
          +7.8*g(x,5)*g(h-91,13)+7.7*g(x,7.1)*g(h-99,5.1)+3.5*g(u-7,4)*g(h-101,3.3)
          -1.5*g(x,1.9)*g(h-106,4)+2.6*g(x,14)*g(h-112,2.8)+2.2*g(x,11)*g(h-121,2.6)
          -2.3*g(x,18)*g(h-116+.013*x*x,2.8)-2.7*g(u-18,3)*g(h-112,3)
          -.95*g(u-13-.51*(h-102),1.3)*g(h-107,7)+2.5*g(x,10)*g(h-133,6)-1.9*g(x,10)*g(h-126,2))
def depth(x,y):
    w,c,r=interp(profile,np.asarray(y).ravel()).reshape(3,*np.shape(y))
    return c+r*np.sqrt(np.maximum(0,1-(x/w)**2))+sculpt(x,y)
width,height=332,252
a=np.linspace(-pi,pi,width,endpoint=False)[None,:]
y=np.linspace(41,145,height)[:,None]
w,c,r=interp(profile,y[:,0])[:,:,None]
x=w*np.sin(a)
d=c+r*np.cos(a)+sculpt(x,y)*smooth(np.cos(a),.02,.41)
head=grid('Smile and jaw',np.stack([x,d,y+0*x],-1),face)
include('pigment')
inner=mat('Ear crease','864A30')
for s in [-1,1]:
    ball('Pinna',(37*s,-6,101),(7,9,13),skin)
    ball('Concha',(38*s,1,101),(3.7,2.4,8),inner)
    v=np.linspace(-2.5,2.8,28)
    tube('Helix',np.stack([s*(38+4.3*np.cos(v)),2+0*v,101+10*np.sin(v)],-1),1.47,skin)
    u=np.linspace(-1,1,57)
    x=s*(16+8.2*u)
    upper=84.5-3.5*(1-u*u)-.56*u
    lower=84.5+1.91*(1-u*u)-.56*u
    h=upper+(lower-upper)*np.linspace(0,1,15)[:,None]
    z=depth(x,h)+2.4*(1-u*u)*np.sin(np.linspace(0,pi,15)[:,None])+.05
    cornea=grid('Corneal dome',np.stack([x+0*h,z,h],-1),face,False)
    paint(cornea,project(x,h))
    tube('Lashes',np.stack([x,depth(x,upper)+.25,upper],-1),.21+.2*(1-u*u),hair)
    for i in range(6):
        x=s*(16+10*u);h=73+.39*i+1.5*u*u+.35*np.sin(4*u)+rng.uniform(-.39,.39)
        tube('Brow strand',np.stack([x,depth(x,h)+.1,h],-1),.14+.16*(1-u*u),hair)
