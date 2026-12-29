part='neck'
loft('Neck',[(115,0,-10,32,33),(131,0,-5,38,39),(149,0,0,39,43),(169,0,2,38,45),(190,0,6,39,46),(216,0,15,21,32)],skin)
part='head'
# The peaked cap exposes the lower brow, a full jaw, a prominent chin
# and broad cheeks. Centre depth increases with the upward tilt.
table=[[67,7,-5,8],[72,25,-6,23],[79,39,-8,38],[90,44,-10,48],
       [103,44,-9,50],[115,44,-5,52],[126,43,-2,54],[138,41,1,55],
       [148,39,2,54],[158,32,6,42],[166,25,5,31],[171,9,6,22],[172,2,8,3]]
def relief(x,h):
    u=abs(x)
    return (3.8*g(u-19,13)*g(h-84,5)-4.8*g(u-18,12)*g(h-95,5)
            +4*g(u-26,15)*g(h-108,10)+7.3*g(x,6)*g(h-102,11)
            +7.2*g(x,7.8)*g(h-107,6)+3.8*g(u-7,4)*g(h-109.5,3.5)
            +2.7*g(x,14)*g(h-120,5)-1.4*g(x,9)*g(h-128,2.5)
            -1.17*g(u-13-.56*(h-113),2)*g(h-118,8)+2.6*g(x,15)*g(h-139,6)
            -1.7*g(x,16)*g(h-121.5-.012*x*x,1.08)-1.4*g(x,22)*g(h-153+.004*x*x,2.5))
def forward(x,h):
    w,c,r=interp(table,np.asarray(h).ravel()).reshape(3,*np.shape(h))
    return c+r*np.sqrt(np.maximum(0,1-(x/w)**2))+relief(x,h)
height,width=252,332
a=np.linspace(-pi,pi,width,endpoint=False)[None,:]
y=np.linspace(50,172,height)[:,None]
w,c,r=interp(table,y[:,0])[:,:,None]
x=w*np.sin(a);d=c+r*np.cos(a)+relief(x,y)*smooth(np.cos(a),.05,.45)
head=grid('Rounded jaw, cheek and brow',np.stack([x,d,y+0*x],-1),face)
include('pigment')
inner=mat('Pinna shadows','914B34')
for s in (-1,1):
    ball('Ear',(43*s,-11,121),(6.9,11,14),skin)
    ball('Concha',(44*s,-2,121),(3.7,3.3,8),inner)
    v=np.linspace(-2.4,2.8,24)
    tube('Helix',np.stack([s*(44+4.6*np.cos(v)),0*v,120+11*np.sin(v)],-1),1.38,skin)
    u=np.linspace(-1,1,57)
    x=s*(18.6+8.8*u)
    top=95-2.8*(1-u*u)+.18*u
    bottom=95+1.9*(1-u*u)+.18*u
    h=top+(bottom-top)*np.linspace(0,1,15)[:,None]
    cornea=(1-u*u)*np.sin(np.linspace(0,pi,15)[:,None])
    eye=grid('Corneal dome',np.stack([x+0*h,forward(x,h)+2.13*cornea+.16,h],-1),face,False)
    paint(eye,project(x,h))
    tube('Upper lid',np.stack([x,forward(x,top)+.12,top],-1),.21+.15*(1-u*u),hair)
    for j in range(10):
        x=s*(18+11*u);h=83.4+.19*j+1.5*u*u-.35*np.cos(pi*u)+rng.uniform(-.65,.65)
        tube('Brow strand',np.stack([x,forward(x,h)+.08,h],-1),.087+.086*(1-u*u),hair)
# Close-cut hair follows the occipital bone. Leave temple openings above the ear.
a=np.linspace(1.07,2*pi-1.07,115)[None,:]
t=np.linspace(0,1,53)[:,None]
h=76+t*(33+46*smooth(-np.cos(a),-.19,.62)+2*np.sin(36*a))
w,c,r=interp(table,h.ravel()).reshape(3,*h.shape)
f=2.5+1.4*np.sin(51*a+.015*h)
grid('Hair crop',np.stack([(w+f)*np.sin(a),c+(r+f)*np.cos(a),h],-1),hair,False)
for i in range(70):
    a1=1.10+4.08*i/69
    z=np.linspace(91,111+42*smooth(-cos(a1),-.19,.64)+rng.uniform(-4,4),12)
    w,c,r=interp(table,z)
    tube('Hairline',np.stack([(w+2.8)*sin(a1),c+(r+2.8)*cos(a1),z],-1),np.linspace(.99,.12,12),hair)