"""Seamed vest, raised cobra embroidery, jewelry, cuffs and boot construction."""

import numpy as np

from anatomy import arm_point, chest_point
from mesh import TAU, ball, frame, guide, material, net, paint, section, shell, spline, surface, tube


def grain(rgb,grid,scale=.16):
    x,d,y=np.moveaxis(grid,-1,0)
    broad=np.sin(.14*x+.082*y+.088*d)*np.cos(.12*d-.067*y)
    small=.48*np.sin(x*1.92+d*.81-y*1.44)*np.cos(d*1.75+y*1.22)
    return np.asarray(rgb)*(1+scale*(broad+small)[...,None])


def studs(label,path,gold,part,width=1.43):
    for point in path:
        ball(label,point,(width,width*.68,width),gold,part,11)


def chain(label,path,size,gold,part,step):
    path=np.asarray(path)
    length=np.r_[0,np.linalg.norm(np.diff(path,axis=0),axis=1).cumsum()]
    intervals=np.linspace(0,length[-1],max(3,int(length[-1]/step)))
    path=np.stack([np.interp(intervals,length,path[:,i]) for i in range(3)],-1)
    axial,normal=frame(path)
    tangent=np.gradient(path,axis=0)
    tangent/=np.linalg.norm(tangent,axis=1)[:,None]
    theta=np.linspace(0,TAU,14)
    for k,point in enumerate(path):
        norm=axial[k] if k%2 else normal[k]
        segment=point+np.sin(theta)[:,None]*size*tangent[k]+np.cos(theta)[:,None]*size*.66*norm
        tube(label,segment,size*.235,gold,part,7)


def vest(fit,m):
    plum,lapel,backing,piping,gold,braid=(m[k] for k in ('plum','lapel','backing','piping','gold','braid'))
    neck=spline(fit['armhole'],np.linspace(0,np.pi,115))[:,0]
    theta=np.linspace(0,np.pi,115)[None,:]
    r=np.linspace(0,1,131)[:,None]
    y=neck[None,:]+r*(321-neck[None,:])
    edge=spline(fit['opening'],np.clip(y,154,321))[...,0]
    a=edge+(np.pi-edge)*theta/np.pi

    def vest_point(y,a,lift=0):
        ripple=.42*np.sin(y*.083+a*7.2)+.45*np.cos(y*.137-a*13.7)
        return chest_point(y,a,3.75+ripple+lift)

    for side in (-1,1):
        grid=vest_point(y,a*side)
        jacket=net('Tailored plum leather vest',grid,plum,'torso',wrap=False)
        jacket['surfaceProfile']='leather'
        paint(jacket,grain(plum.diffuse_color[:3],grid,.23),475 if side<0 else 602,359,False)
        pipe=grid.copy()
        pipe[...,1]+=.28*np.cos(a)
        for name,path in [('Front opening',pipe[:,0]),('Bound armhole',pipe[0,:]),('Hem piping',pipe[-1,:])]:
            tube(name,path,.85,piping,'torso',8)
        studs('Gold vest rivet',pipe[3::12,0]+[0,1.11,0],gold,'torso',1.58)
        studs('Gold hem rivet',pipe[-4,4:-2:10]+[0,.20,0],gold,'torso',1.55)
        shoulder=np.linspace(0,1,41)
        collar_a=np.interp(shoulder,[0,.30,.53,1],[.59,.81,.91,.42])
        collar_y=np.interp(shoulder,[0,.29,.49,1],[151,171,201,248])
        collar_width=np.interp(shoulder,[0,.28,.39,.49,1],[.09,.32,.59,.34,.01])
        u=np.linspace(0,1,28)[None,:]
        la=side*(collar_a[:,None]+collar_width[:,None]*u)
        ly=collar_y[:,None]-5*np.sin(np.pi*u)*np.sin(np.pi*shoulder[:,None])
        lgrid=vest_point(ly,la,1.45+3.3*np.sin(np.pi*u)*np.sin(np.pi*shoulder[:,None])**.57)
        net('Felled lapel leather',lgrid,lapel,'torso',wrap=False)
        tube('Raised folded lapel edge',lgrid[:,-1],.76,piping,'torso',9)
        tube('Sewn lapel facing',lgrid[:,-4]+[0,.31,0],.35,gold,'torso',7)
        studs('Gold lapel rivet',lgrid[4:34:5,-8]+[0,.72,0],gold,'torso',1.38)
        seam_y=np.linspace(192,319,63)
        seam_a=side*(.96-.13*np.exp(-((seam_y-255)/36)**2))
        tube('Contoured fitted side panel seam',vest_point(seam_y,seam_a,.28),.49,piping,'torso',7)
        cords=np.arange(228,310,14.)
        for c in cords[:-1]:
            a0=float(spline(fit['opening'],c)[0])
            a1=float(spline(fit['opening'],c+14)[0])
            p,q=vest_point(c,a0*side,1.3),vest_point(c+14,a1*-side,1.3)
            t=np.linspace(0,1,33)
            xy=p+(q-p)*t[:,None]
            arch=np.sin(np.pi*t)
            xy[:,1]=np.maximum(xy[:,1]+(1.1+side*.35)*arch,
                                chest_point(xy[:,2],0)[:,1]+2.15)
            tube('Crossed black leather lacing',xy,1.28,braid,'torso',9)
        y0=np.arange(228,310,14.)
        studs('Gold lacing eyelet',vest_point(y0,side*spline(fit['opening'],y0)[:,0],2.05),gold,'torso',1.62)
        back_a=side*np.linspace(2.39,2.96,48)
        back_y=170.+4.9*np.sin(back_a)
        studs('Gold shoulder studs',vest_point(back_y[::7],back_a[::7],1.2),gold,'torso',1.48)

    # Follow the body surface with the sewn badge and raised scales.
    def on_back(x,y,lift):
        body=chest_point(y,np.pi/2,4.0)
        angle=np.pi-np.arcsin(np.clip(np.sign(x)*(abs(x)/body[...,0])**(1/.93),-.99,.99))
        return vest_point(y,angle,lift)

    body=guide([(1,222),(-1,238),(-17,248),(-29,260),(-26,276),(-7,280),(14,270),
                (24,272),(19,285),(1,294),(-20,297),(-36,305)],127)
    size=np.interp(np.linspace(0,1,len(body)),[0,.15,.51,.68,.84,1],[5.9,6.75,6.6,5.7,4.7,.35])
    path=on_back(body[:,0],body[:,1],2.06)
    tube('Raised gold sinuous cobra body',path,size,m['agedgold'],'torso',13,twist=2.03)
    tube('Cobra dorsal gold braid',on_back(body[:,0]-size*.15,body[:,1],2.3+size),size*.26,gold,'torso',9)
    for j in range(4,len(body)-8,3):
        loc=body[j]
        rad=size[j]
        for k in (-1,0,1):
            a=on_back(loc[0]+rad*k*.46,loc[1]+1.17*k,2.05+rad*.84)
            ball('Cobra stitched scale',a,(rad*.28,.41,.83),gold,'torso',8)
    border=guide([(-8,240),(-22,232),(-30,219),(-31,207),(-23,197),(-14,192),
                  (0,190),(15,193),(27,201),(29,211),(23,227),(12,239),(4,245),(-8,240)],104)
    verts=on_back(border[:,0],border[:,1],2.6)
    surface('Dark fan-shaped cobra hood',verts,[tuple(range(len(verts)))],backing,'torso')
    tube('Gold thread binding on cobra hood',verts,1.79,gold,'torso',11)
    for side in (-1,1):
        for n in range(6):
            p=guide([(side*(24-.9*n),204+4.0*n),(side*(20-1.12*n),211+4.12*n),
                     (side*(13-.58*n),224+1.8*n)],25)
            tube('Fan ribs in raised metallic thread',on_back(p[:,0],p[:,1],3.12),.37,m['agedgold'],'torso',7)
        head=on_back(np.array([side*4.79]),np.array([200.]),5.16)[0]
        ball('Cobra cheek emboss',head,(5.64,3.11,9.2),gold,'torso',19)
        ball('Cobra eye inset',on_back(np.array([side*5.18]),np.array([196.6]),8.66)[0],
             (1.3,.59,1.12),braid,'torso',11)
        fang=guide([(side*4.2,202),(side*3.0,207),(side*2.6,213)],21)
        tube('Off-white embroidered cobra fang',on_back(fang[:,0],fang[:,1],8.08),
             np.linspace(.81,.16,len(fang)),m['goldlight'],'torso',8)
    muzzle=guide([(0,201),(.85,214),(.63,223),(-.52,229)],33)
    tube('Red opening on cobra mouth',on_back(muzzle[:,0],muzzle[:,1],8.1),
         np.sin(np.linspace(0,np.pi,len(muzzle)))**.62*2.16+.16,m['mouth'],'torso',9)


def jewelry(m):
    gold=m['gold']
    for i,n in enumerate((180,192,206)):
        u=np.linspace(-1,1,112)
        x=(25+i*1.35)*u
        y=n-(n-152)*np.abs(u)**1.95
        radius=chest_point(y,np.pi/2)[...,0]
        a=np.arcsin(np.clip(np.sign(x)*(np.abs(x)/radius)**(1/.93),-.96,.96))
        point=chest_point(y,a,3.4+.41*i)
        chain('Linked gold neck chain',point,1.85-.19*i,gold,'neck',2.77-.31*i)
    ball('Oval necklace charm',(0,chest_point(214,0,2.1)[1],213),(4.29,1.05,6.20),gold,'torso',18)
    ball('Inset warm stone pendant',(0,chest_point(214,0,2.8)[1]+1.22,212),
         (2.54,.75,4.05),m['agedgold'],'torso',16)
    a=np.arange(44)[None,:]*TAU/44
    y=np.linspace(381,424,49)[:,None]
    for side in (-1,1):
        grid=arm_point(y,a,side,1.28+.45*np.sin(np.pi*(y-381)/43))
        cuff=net('Wide wrist cuff leather',grid,m['backing'],'arm')
        cuff['surfaceProfile']='leather'
        for end in [grid[1],grid[-2]]:
            tube('Rolled cuff binding',np.r_[end,end[:1]],1.25,m['piping'],'arm',8)
        for height in (387,397,409,418):
            a=np.arange(10)*TAU/10+.17
            studs('Domed brass cuff studs',arm_point(height,a,side,2.3),gold,'arm',2.11)


BOOT=[
    (683,87,-6,29,26),(704,90,-6,27,25),(735,95,-7,23,24),
    (765,97,-8,21,21),(794,98,-8,20,23),(814,99,1,23,31),
    (830,100,8,24,40),(841,101,20,23,42),(849,101,27,22,36),
]


def boots(m):
    def point(y,a,side,lift=0):
        base=section(BOOT,y,a,.88,.49)
        return base+np.stack(np.broadcast_arrays(lift*np.sin(a),lift*np.cos(a),0*a+0*y),-1)

    for side in (-1,1):
        a=np.arange(115)[None,:]*TAU/115
        t=np.linspace(0,1,116)[:,None]
        cut=680+27*np.maximum(0,np.cos(a))**2.9+13*np.maximum(0,-np.cos(a))**2.6
        y=cut+t*(849-cut)
        grid=point(y,a,side)
        grid[...,0]*=side
        boot=net('Western leather boot upper',grid,m['boot'],'boots')
        boot['surfaceProfile']='leather'
        paint(boot,grain(m['boot'].diffuse_color[:3],grid,.25),765 if side<0 else 894,510)
        for j,pad in ((0,.66),(2,.29)):
            line=grid[j].copy()
            line[:,1]+=pad*np.cos(a[0])
            line[:,0]+=side*pad*np.sin(a[0])
            tube('Gold scalloped western boot piping',np.r_[line,line[:1]],1.18 if not j else .66,m['gold'],'boots',8)
        sole=[(846,101,18,24,45),(850,101,20,24,44),(854,101,24,23.6,41),(857,101,34,21.0,29)]
        shell('Beveled western outsole',[(y,side*x,d,w,r) for y,x,d,w,r in sole],m['sole'],'boots',.80,.06,45,27)
        heel=[(824,97,-21,17.6,20),(835,97,-22,17.6,19),(853,97,-22,15.8,17),(857,97,-23,15.3,16.7)]
        shell('Stacked block heel',[(y,side*x,d,w,r) for y,x,d,w,r in heel],m['sole'],'boots',.74,.19,35,31)
        for height in (835,840,845,850):
            b=np.linspace(-np.pi*.56,np.pi*.56,42)+np.pi
            z=section(heel,height,b,.76)
            z[:,0]*=side
            tube('Western heel stack joint',z,.29,m['piping'],'boots',6)
        for flank in (-1,1):
            designs=[
                [(0.93,699),(1.38,707),(1.56,724),(1.39,742),(1.14,755),(1.18,769),(1.45,770),(1.65,755)],
                [(.22,712),(.56,730),(.55,750),(.37,764),(.50,777),(.77,779),(1.02,763)],
                [(1.94,707),(2.18,728),(2.01,750),(1.72,763),(1.78,780),(2.17,788),(2.40,775)],
                [(2.54,715),(2.84,739),(2.66,755),(2.46,767),(2.48,783),(2.73,804)],
                [(1.58,774),(1.39,794),(1.13,806),(.72,815),(.56,830),(.28,838)],
                [(.23,782),(.57,794),(.48,803),(.23,801),(.17,791)],
                [(1.67,803),(1.53,819),(1.12,833),(.7,842),(.24,842)],
                [(.12,740),(.24,758),(.45,770),(.86,778),(1.07,789),(.94,797),(.70,793)],
                [(.11,813),(.41,816),(.53,825),(.35,833),(.16,833),(.09,827)],
                [(.16,793),(.34,800),(.24,809),(.08,814),(.05,825)],
            ]
            for i,curve in enumerate(designs):
                p=guide(curve,55)
                path=point(p[:,1],flank*p[:,0],side,1.04)
                path[:,0]*=side
                tap=.31+(.91+.18*(i%2))*np.sin(np.linspace(0,np.pi,len(path)))**.62
                tube('Gold scroll stitching on boot',path,tap,m['gold'],'boots',8)
                inner=point(p[:,1]+2.57,flank*(p[:,0]+.061),side,.7)
                inner[:,0]*=side
                tube('Dark gold boot filigree couching',inner,tap*.45,m['agedgold'],'boots',7)
            for i in range(8):
                h=726+i*5.9
                outline=guide([(.35,h),(.53,h+2),(.65,h+6),(.54,h+8),(.37,h+5)],25)
                leaf=point(outline[:,1],flank*outline[:,0],side,.94)
                leaf[:,0]*=side
                tube('Fine gold leaf stitching on boot',leaf,.34,m['goldlight'],'boots',6)
        toe_a=np.linspace(-.85,.85,58)
        toe_y=837+8.*np.sin(toe_a)**2
        path=point(toe_y,toe_a,side,1.8)
        path[:,0]*=side
        tube('Brass welt around pointed toe',path,1.52,m['gold'],'boots',9)
