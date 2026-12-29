part='head'
a=np.linspace(.95,2*pi-.95,136)[None,:];t=np.linspace(0,1,38)[:,None]
h=63+t*(25+42*smooth(-np.cos(a),-.33,.46)+3*np.cos(11*a))
w,c,r=interp(profile,h.ravel()).reshape(3,*h.shape)
n=(4+1.5*np.cos(24*a+.05*h))*smooth(h,82,96)-2.5
grid('Hair behind ears',np.stack([(w+n)*np.sin(a),c+(r+n)*np.cos(a),h],-1),hair,False)
for s in [-1,1]:
    for i in range(22):
        p=path([(18*s,21,49),(28*s,27,57),(33*s,21,71),(40*s,14,80),(50*s,8,80-i*.22)],19)
        p+=rng.normal(0,1.7,(1,3))+[0,-.89*i,.64*i]
        tube('Windblown fringe',p,np.linspace(3.2,.11,19),hair if i%5 else chestnut)
    for j in range(24):
        a=j/24
        p=path([(s*28,-24,70),(s*37,-24,88),(s*40,-19,101),(s*45,-19,112),(s*49,-19,107)],24)
        p+=rng.normal(0,1.8,(1,3))+[0,-a*18,a*10]
        p[:,0]*=1-.32*a
        tube('Outer flick',p,np.linspace(3,.12,24),hair if j%4 else chestnut)
for i in range(54):
    t=np.linspace(0,1,21);aa=1.89+2.52*i/53+.15*t
    n=40+6*np.sin(3*t)+3*np.sin(5*t+i)
    tube('Nape locks',np.stack([.89*n*np.sin(aa),-9+n*np.cos(aa)+12*t*t,84+t*rng.uniform(35,54)],-1),np.interp(t,[0,.38,.72,1],[.7,3.6,2.2,.09]),hair if i%5 else chestnut)
# Fitted stitched baseball crown with open adjustable back.
def baseball(a,v):
    r=np.sin(v)
    return np.stack([44*r*np.sin(a),-7+51*r*np.cos(a),81-55*np.cos(v)-10*r*np.cos(a)],-1)
for i in range(6):
    a=np.linspace(i*pi/3,(i+1)*pi/3,28)[None,:]
    v=np.linspace(0,1,32)[:,None]
    dome=baseball(a,.023+v*(1.536-.34*g(a-pi,.37)))
    o=grid('Cap panel',dome,cap,False)
    o.modifiers.new('Cloth thickness','SOLIDIFY').thickness=.0023
    tube('Crown seam',dome[:,0],.86,olive)
    tube('Cap rim',dome[-1],1.16,cap)
ball('Top button',(0,-7,25.7),(4,4,2.6),cap)
box('Back strap',(0,-57,83),(20,1.6,4),olive)
box('Adjuster',(12,-59,83),(3.5,1,4.6),brass)
a=np.linspace(-1.24,1.24,83)[None,:];u=np.linspace(0,1,23)[:,None]
p=np.stack([(44+u*1.7)*np.sin(a),-7+51*np.cos(a)+18*u*np.cos(a)**2,
            65+0*u+14*np.sin(a)**2-21*u*np.cos(a)**2],-1)
o=grid('Curved peak',p,cap,False)
o.modifiers.new('Peak thickness','SOLIDIFY').thickness=.005
tube('Visor binding',p[-1],1.4,olive)
for i in [-3,-5,-7]:tube('Visor topstitch',p[i],.26,olive)
