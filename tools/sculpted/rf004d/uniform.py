import json
pattern=json.loads((out.parent/'pattern/uniform.json').read_text())
def block(piece):
    """Reconstruct the garment cross sections from the assembled pattern edges."""
    spec=pattern['sections'][piece]
    panels=pattern['pattern']['panels']
    sections=[]
    for i,(x,d,ratio,k) in enumerate(spec['meta']):
        cut=np.array([panels[n]['vertices'][-2-i] for n in spec['names']])
        radius=cut[:,0].sum()/pattern['scale']/k
        sections.append([spec['hem']-cut[0,1]/pattern['scale'],x,d,radius,radius*ratio])
    return sections
def panel(name,p,m,thick=.0018):
    o=grid(name,p,m,False)
    o.modifiers.new('Fabric thickness','SOLIDIFY').thickness=thick
    return o
part='torso'
loft('Uniform shirt',[(166,0,-4,40,39),(185,0,-3,67,53),(202,0,-2,94,60),(239,0,0,92,73),(289,0,6,90,81),(369,0,13,99,87)],cloth,e=.97,fold=1)
# A fitted rectangular border follows the centre placket beneath the V opening.
for s in (-1,1):
    flap('Spread collar',[(s*x,d,h) for x,d,h in [(0,64,211),(37,16,159),(46,23,170),(58,58,204),(31,61,193)]],fold)
    route('Collar topstitch',[(s*38,21,164),(s*49,47,185),(s*57,58,203)],.8,cloth)
    route('Button band',[(s*7,62,209),(s*7,68,220),(s*7,76,240),(s*7,83,260)],.71,fold)
for h,d in [(220,70),(254,84)]:
    ball('Pearl button',(0,d,h),(3,1.3,3),cap)
    ball('Recess',(0,d+1.1,h),(1.3,.43,1.3),metal)
vtab=block('Vest')
def vest_surface(h,t,s,extra):
    h,t=np.broadcast_arrays(h,t)
    _,d,w,r=interp(vtab,h.ravel()).reshape(4,*h.shape)
    wrinkle=(.93*np.cos(16*t+1.7*np.sin(.038*h))+1.21*np.sin(12*t+h*.039+s)
        +g(h-313,21)*2.35*np.sin(.19*h+np.cos(t*7))
        +g(h-393,26)*2.27*np.sin(.18*h+2.1*np.sin(3*t)))
    wrinkle*=.6+.4*np.sin(t)**2
    x=s*(w+wrinkle+extra)*np.sin(t)
    depth=d+(r+wrinkle+extra)*np.cos(t)
    hem=h+1.8*np.sin(3*t)*np.cos(.039*h)-g(h-454,12)*(13*g(t,.114)+4*np.sin(t))
    return np.stack([x,depth,hem],-1)
for s in (-1,1):
    h=np.linspace(177,453,143)[:,None]
    opening=np.clip((265-h)*.571,3,47)+6*g(h-453,9)
    w=interp(vtab,h[:,0])[2,:,None]
    angle=np.arcsin(opening/w)
    t=angle+(pi-angle)*np.linspace(0,1,124)
    p=vest_surface(h,t,s,0)
    panel('High visibility vest',p,orange)
    tube('Black edging',p[:,0],3,black)
    tube('Vest hem',p[-1],2.7,black)
    tube('Armhole binding',vest_surface(np.linspace(214,328,60),pi/2,s,1.4),2.33,black)
    for rear in [False,True]:
        h=np.linspace(184,334,97)[:,None]
        w=interp(vtab,h[:,0])[2,:,None]
        center=58-.085*(h-187)
        for a,b,m in [(-17,-6,yellow),(-6,6,tape),(6,17,yellow)]:
            q=np.arcsin(np.clip((center+np.linspace(a,b,10))/w,0,.98))
            band=vest_surface(h,pi-q if rear else q,s,3.3)
            band[:,:,2]+=(np.linspace(a,b,10)+12)*.18*smooth(h,212,180)
            panel('Shoulder reflector',band,m,.001)
    for a,b,m in [(333,345,yellow),(345,362,tape),(362,373,yellow)]:
        strip=vest_surface(np.linspace(a,b,11)[:,None],np.linspace(.075,pi,109)[None,:],s,2.4)
        panel('Waist reflector',strip,m,.001)
    # Pocket, gussets, triangular folded corners and snap.
    def pocket(x,h,off=0):
        w=interp(vtab,np.ravel(h))[2].reshape(np.shape(h))
        return vest_surface(h,np.arcsin(x/w),s,off)
    for low,high,thick,m in [(373,439,8,amber),(375,437,11,orange),(373,405,15,black),(373,402,17,orange)]:
        a=np.linspace(-pi,pi,51)[None,:];v=np.linspace(.001,1,11)[:,None]
        def power(a):return np.sign(a)*abs(a)**.32
        x=68+v*32*power(np.sin(a))
        h=(low+high)/2+v*(high-low)/2*power(np.cos(a))
        points=pocket(x,h,thick-(v**5)*2)
        panel('Bellows pocket',points,m,.007)
        tube('Pocket stitching',points[-1],.67,amber)
    ball('Press stud',pocket(np.array(68.),np.array(393.),19),(3,2.5,3),metal)
h=np.linspace(264,440,81)
d=interp(vtab,h);depth=d[1]+d[3]
tube('Zipper',np.stack([0*h,depth+2,h],-1),2.8,black)
for k in range(0,len(h),2):
    box('Zip tooth',(0,depth[k]+4,h[k]),(1.4,.85,.59),metal,.25)
box('Zip pull',(0,depth[4]+6,275),(2.9,2,8),metal,1.3)
part='waist'
loft('Seat',[(377,0,6,96,81),(424,0,11,95,77),(461,0,6,105,81),(488,0,3,95,77),(508,0,8,58,49)],pants,e=.91)
for s,label in [(1,'L'),(-1,'R')]:
    part='arms'
    tab=block('Sleeve'+label)
    h=np.linspace(200,327,75)[:,None]
    x,c,w,r=interp(tab,h[:,0])[:,:,None]
    a=np.arange(72)[None,:]*pi/36
    compression=1.55*np.sin(9*a+.015*h)+1.2*np.sin(17*a+.05*h)+1.5*np.sin(h*.13+3*a)
    f=compression*smooth(h,201,229)
    p=np.stack([s*(x+(w+f)*np.sin(a)),c+(r+f)*np.cos(a),h-16*np.sin(a)*smooth(h,227,304)],-1)
    grid('Shirt sleeve',p,cloth)
    for i in [-1,-8]:
        tube('Sleeve seam',np.vstack([p[i],p[i,0]]),.83,fold)
    # Sleeve patch curves over the deltoid.
    for k,m in enumerate([navy,gold,navy]):
        outline=[]
        for dz,dy in [(-23,-18),(-24,0),(-23,18),(-4,19),(12,14),(23,0),(12,-14),(-4,-19)]:
            z=248+dz*(1-k*.13);y=10+dy*(1-k*.13)
            outline.append([s*(148+.514*(z-248)-.004*(z-248)**2-.003*(y+8)**2+1.7*k),y,z])
        flap('Service shield',outline,m)
    ball('Shoulder crest',(s*150,11,248),(3,8,9),gold)
    loft('Forearm',[(290,137,-7,23,34),(315,141,-8,31,40),(351,153,-4,29,32),(376,158,2,30,34),
         (411,170,14,24,28),(437,176,25,15,17),(447,178,30,12,15)],skin,s)
    part='legs'
    tab=block('Pants'+label)
    h=np.linspace(403,832,168)[:,None]
    x,d,w,r=interp(tab,h[:,0])[:,:,None]
    ease=smooth(h,470,406)
    d+=ease*7
    w-=ease*9
    r-=ease*15
    a=np.arange(86)[None,:]*2*pi/86
    b=h+17*np.sin(a)*np.cos(h*.011)+7*np.sin(3*a+s)
    f=(2*np.sin(9*a+.018*h)+1.4*np.sin(14*a-.009*h)+3.3*g(h-494,29)*np.sin(.222*b)
       +4*g(h-653,67)*np.cos(.12*b+3.2*np.sin(2*a))+5.2*g(h-783,35)*np.sin(.208*b+.7*np.cos(8*a))
       +1.3*g(h-807,39)*np.cos(.38*b))
    p=np.stack([s*(x+(w+f)*np.sin(a)),d+(r+f)*np.cos(a),h-10*np.cos(a)*g(h-832,28)],-1)
    # Inside the coat pull the trouser seat inward along the actual
    # elliptical section of the vest, leaving room for its back seam.
    under=smooth(h,471,450)
    back=17-92*np.sqrt(np.clip(1-(p[:,:,0]/109)**2,0,1))
    p[:,:,1]+=under*np.maximum(0,back-p[:,:,1])
    grid('Cargo trouser',p,pants)
    tube('Outseam',p[:,22],.89,seam)
    tube('Turned hem',np.vstack([p[-2],p[-2,0]]),1.4,seam)
    box('Cargo gusset',(s*106,13,558),(17,45,56),pants,7,s*.23)
    box('Pocket flap',(s*113,15,516),(12,48,15),pants,4,s*.23)
    tube('Flap welt',[(s*128,-31,529),(s*125,10,530),(s*114,60,530)],1.3,seam)
    ball('Snap',(s*125,14,520),(1.5,3,3),black)
