include('measure')
include('arms')
part='body'
a=np.linspace(-pi,pi,89)[None,:]
z=np.linspace(138,332,76)[:,None]
_,d,w,r=interp(block('Tank'),z[:,0])[:,:,None]
p=np.stack([w*np.sin(a),d+(r+.54*np.cos(70*a))*np.cos(a),z+34*np.maximum(0,np.cos(a))**3*g(z-138,74)],-1)
panel('Tank',p,tank,.005)
tube('Binding',p[0],2.7,tank)
def jacket_depth(x,y):
    _,d,w,r=interp(block('Shop'),np.asarray(y).ravel()).reshape(4,*np.shape(y))
    a=np.arcsin(np.clip(abs(x)/w,0,.99))
    fold=1+3*g(y-304,22)+2*g(y-273,51)
    f=fold*(.71*np.cos(7*a+.035*y)+.51*np.sin(.19*y+2*np.cos(a*3)))
    return d+(r+f)*np.cos(a)

def breast_pocket(s):
    u=np.linspace(-1,1,23)[None,:]
    v=np.linspace(0,1,29)[:,None]
    x=s*(64+23*u*(1-.12*v)+4*v)
    y=210+51*v+2*u+4*v**9*(1-u*u)
    depth=jacket_depth(x,y)+3+6*(1-u*u)*np.sin(pi*v)**.6
    body=np.stack([x,depth,y],-1)
    panel('Breast pocket',body,suit,.0035)
    for edge in (body[:,0],body[-1],body[::-1,-1]):
        tube('Pocket stitching',edge+[0,.6,0],.68,thread)
    y=205+15*v+3.5*v**4*(1-u*u)+2*u
    x=s*(64+25*u+0*v)
    depth=jacket_depth(x,y)+6+3*(1-u*u)
    cover=np.stack([x,depth,y],-1)
    panel('Breast pocket flap',cover,suit,.004)
    tube('Flap stitching',cover[-2]+[0,1,0],.72,thread)
    ball('Snap',cover[18,11]+[0,2,0],(2.6,2.1,2.6),stud)

for s in [-1,1]:
    z=np.linspace(108,339,96)[:,None]
    t=np.linspace(0,1,51)[None,:]
    _,d,w,r=interp(block('Shop'),z[:,0])[:,:,None]
    v=np.clip((329-z)/190,0,1)
    a=.04+v*.49+(pi-.04-v*.49)*t
    fold=1+3*g(z-304,22)+2*g(z-273,51)
    f=fold*(.71*np.cos(7*a+.035*z)+.51*np.sin(.19*z+2*np.cos(a*3)))
    p=np.stack([s*(w+f)*np.sin(a),d+(r+f)*np.cos(a),z+0*a],-1)
    panel('Mechanic panel',p,suit,.008)
    for v in [p[:,0],p[:,20],p[0]]:tube('Stitch',v,1.5,cuff)
    for i in range(23,95,12):
        ball('Snap',p[i,1]+[0,2,0],(2.5,2,2.5),stud)
    flap('Point collar',[(s*41,46,113),(s*62,45,124),(s*74,62,160),(s*44,66,150)],suit)
    breast_pocket(s)
    if s==1:
        def patch_front(uv):
            x=66+.62*uv[:,0];y=186+.6*uv[:,1]
            _,d,w,r=interp(block('Shop'),y)
            return np.c_[x,d+r*np.sqrt(1-(x/w)**2)+4,y]
        piston(patch_front,metal,thread,'Team patch')
# Embroidered paired pistons cut to the actual back surface.
def patch(uv):
    x=2.21*uv[:,0];y=197+2.17*uv[:,1]
    _,d,w,r=interp(block('Shop'),y)
    return np.c_[x,d-r*np.sqrt(1-(x/w)**2)-5,y]
piston(patch,metal,tank,'Piston insignia')
loft('Seat',[(325,0,1,86,60),(363,0,0,95,69),(403,0,-1,110,74),(426,0,-3,116,75),(449,0,0,86,66),(464,0,0,39,47)],suit,fold=2)
loft('Tied shirt',[(325,0,1,89,71),(336,0,1,94,76),(356,0,1,99,80),(372,0,0,105,81),(381,0,0,106,79)],cuff,fold=3)
for s in [-1,1]:
    for i in range(3):
        t=np.linspace(0,1.9,40)
        tube('Wrapped fold',np.c_[s*102*np.sin(t),81*np.cos(t),350+(i-1)*7+np.sin(t)*(i-1)*10+8*t],8,suit)
ball('Knot',(12,84,352),(23,21,20),suit)
part='legs'
for s in [-1,1]:
    z=np.linspace(337,685,112)[:,None]
    trouser=block('PantsL' if s==1 else 'PantsR')
    a=np.arange(64)[None,:]*pi/32
    def trousers(z,a,extra=0):
        z,a=np.broadcast_arrays(z,a)
        x,d,w,r=interp(trouser,z.ravel()).reshape(4,*z.shape)
        phase=.163*z+3*np.sin(2*a+.044*z)
        f=(1.9+2.3*g(z-532,67)+5*g(z-642,28))*(.49*np.sin(6*a+.04*z)+.68*np.sin(phase)+.29*np.sin(2*phase))
        return np.stack([s*(x+(w+f+extra)*np.sin(a)),d+(r+f+extra)*np.cos(a),z],-1)
    grid('Shop pants',trousers(z,a),suit)
    for j in [0,1]:
        q=trousers(z,np.linspace(.87+j*.31,1.18+j*.31,7)[None,:],1.5)
        for i in range(17):
            panel('Checker stripe',q[6+i*6:13+i*6],tank if (i+j)%2 else wrap,.002)
    for label,azimuth,spread,top,bottom in [('Cargo',1.32,.75,491,590),('Rear pocket',2.94,.43,368,440)]:
        u=np.linspace(-1,1,25)[None,:]
        v=np.linspace(0,1,35)[:,None]
        angle=azimuth+spread*u*(1-.1*v)
        y=top+(bottom-top)*v+3*v**9*(1-u*u)
        body=trousers(y,angle,5+10*(1-u*u)*np.sin(pi*v)**.6)
        panel(label,body,suit,.006)
        for edge in (body[:,0],body[-1],body[::-1,-1]):
            tube('Pocket piping',edge+[s*.4,0,0],.75,thread)
        angle=azimuth+(spread+.04)*u
        y=top-6+22*v+4*v**3*(1-u*u)
        cover=trousers(y,angle,10+6*(1-u*u))
        panel(label+' flap',cover,cuff,.005)
        tube('Flap stitching',cover[-2]+[s*.7,0,0],.74,thread)
        for j in (5,19):
            a=angle[0,j]
            ball('Pocket snap',cover[22,j]+2.8*np.array([s*np.sin(a),np.cos(a),0]),(2.7,2.7,2.7),stud)
    # Ends of the tied sleeves follow the lifted thighs in the drummer pose.
    offset=22 if s==1 else 0
    loft('Loose sleeve',[(347,12,85,11,12),(376,20,96,17,16),(414,26,95,20,18),(446+offset,32,90,23,19),(457+offset,33,91,23,18)],suit,s,fold=3)
    loft('Cuff',[(431+offset,32,92,23,19),(438+offset,33,92,24,19),(458+offset,34,91,24,19)],cuff,s)

