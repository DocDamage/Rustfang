"""Fitted pattern sections, trimmed leopard panels, and metallic purple leather."""
import numpy as np

from anatomy import TORSO, arm_surface, torso_surface
from mesh import TAU, ellipsoid, net, path, pipe, ring_set, rings, lerp_profile

def rz(low,high,steps=61):
    return np.linspace(low,high,steps)[:,None]

def az(steps=105):
    return np.linspace(-np.pi,np.pi,steps,endpoint=False)[None,:]

def uv_for(u,v):
    return np.stack(np.broadcast_arrays(u,v),axis=-1)

def line(name,q,r,m,part):
    return pipe(name,q,r,m,part,sides=8)

def close(name,q,r,m,part):
    return line(name,np.r_[q,q[:1]],r,m,part)

def chest_depth(x,z):
    width=lerp_profile(TORSO,z)[...,2]
    angle=np.arcsin(np.sign(x)*np.minimum(1,abs(x)/width)**(1/.91))
    return torso_surface(z,angle)[...,1]

def halter(fit,m):
    z=rz(115.5,129.4)
    a=az()
    q=rings(fit['halter'],z,a,power=.9,drape=.11)
    q[...,1]+=.58*np.maximum(0,np.cos(a))*np.exp(-((z-128.4)/3)**2)
    q[...,0]*=1.03
    q[...,1]+=.33*np.cos(a)
    net('Waist panel with stretch recovery folds',q,m['leopard'],'vest',uv=uv_for((a+np.pi)/TAU,.12+(129.4-z)/61))
    z=rz(128.7,147.5,65)
    a=np.linspace(np.pi*.36,np.pi*1.64,99)[None,:]
    u=(a-np.pi*.36)/(1.28*np.pi)
    q=torso_surface(z-(z-128.7)*.326*np.sin(np.pi*u)**2,a)
    q[...,0]*=1.032
    q[...,1]+=.525*np.cos(a)
    net('Open back and side panels',q,m['leopard'],'vest',False,uv=uv_for(u,.13+(147.5-z)/62))['GarmentCode panel']='Halter back'
    line('Back neckline binding',q[-1],.17,m['black'],'vest')
    for side in (-1,1):
        z=rz(128.6,157.23,101)
        u=np.linspace(0,1,77)[None,:]
        inner=np.interp(z,[128.6,134,143,150,153,157.23],[.027,.168,.374,.378,.423,.54])
        outer=np.interp(z,[128.6,133,141,145,151,155,157.23],[1.35,1.374,1.278,1.096,.851,.901,1.12])
        a=side*(inner+(outer-inner)*u)
        q=torso_surface(np.minimum(z,157.09),a)
        late=((z-151.5)/5.73).clip(0,1)
        neck=rings(fit['halter'],z,a,power=.92)
        q=q*(1-late[...,None])+neck*late[...,None]
        q[...,0]+=.31*np.sin(a)
        q[...,1]+=(.161*np.cos(24*u+z)+.56)*np.cos(a)
        net('Fitted leopard décolleté cup',q,m['leopard'],'vest',False,
            uv=uv_for(.138+.46*u, .14+(157.23-z)/60),reverse=side<0)['GarmentCode panel']=('Left' if side>0 else 'Right')+' halter cup'
        for j in (0,-1):
            line('Black edge binding and rolled seam',q[:,j],.152,m['black'],'vest')

def trousers(fit,m):
    waist=[(93,0,-1.2,21.70,11.88),(101.2,0,-1.47,21.84,12.25),(106,0,-1.62,22.19,12.28),(111,0,-1.69,21.47,11.13),
          (115.4,0,-1.36,19.33,10.32),(119,0,-1.34,16.56,9.05),(122.1,0,-1.32,15.02,8.37)]
    for side in (-1,1):
        z=rz(fit['leg'][0][0]+.39,122.1,153)
        a=np.linspace(-np.pi/2,np.pi*1.5,113)[None,:]
        q=rings(fit['leg'],z.clip(None,fit['leg'][-1][0]),a,power=.9,drape=.12)
        q[...,2]=z
        half=(a+np.pi*.5)*.5
        offset,depth,w,r=np.moveaxis(lerp_profile(waist,z.clip(waist[0][0],waist[-1][0])),-1,0)
        x=w*np.sin(half)**.88
        c=np.cos(half)
        d=depth+r*np.sign(c)*abs(c)**.91
        d-=.6*np.maximum(-c,0)*np.exp(-((z-106)/4.8)**2)*(1-np.exp(-(x/4.3)**2))
        upper=np.stack(np.broadcast_arrays(x,d,z),axis=-1)
        blend=((z-95.4)/10.47).clip(0,1)
        blend=(blend*blend*(3-2*blend))[...,None]
        q=q*(1-blend)+upper*blend
        # Keep corresponding front and back rise points touching at center.
        rise=((z-95.4)/10.47).clip(0,1)
        q[...,0]*=side
        for cut in (0,-1):
            q[:,cut,0]*=1-rise[:,0]
        a_side='Left' if side>0 else 'Right'
        net('Fitted thigh, knee and continuous rise | '+a_side,q,m['leopard'],'trouser',closed=False,
            uv=uv_for(.08+(a+np.pi*.5)/TAU*.81,.129+(122-z)/72),reverse=side<0)['GarmentCode panels']=a_side+' front trouser, '+a_side+' rear trouser'
        pts=q[:,55].copy()
        pts[:,0]+=.13*side
        line('Outer mock-felled knee seam',pts,.128,m['black'],'trouser')
        # Flare runs around the rear of the calf. The asymmetrical hanging hem leaves the purple boot in view.
        t=np.linspace(0,1,94)[:,None]
        across=np.linspace(0,1,105)[None,:]
        a=1.15+4.12*across
        z=70.4-(46.2+4.83*np.sin(4.35*across)+4.12*np.cos(10.0*across))*t
        q=rings(fit['flare'],z,a,power=.91,drape=0)
        ripple=(.10+1.55*t**2)*np.sin(5*a+3*t+.44*side)+.57*t*np.cos(13.4*a-2*t)
        q[...,0]=side*(q[...,0]+ripple*np.sin(a))
        q[...,1]+=ripple*np.cos(a)
        q[...,2]+=(.74*np.cos(a*7.1)+.92*np.sin(a*3.2))*t**2
        panel=net('Split flared leopard fall | '+a_side,q,m['leopard'],'flare',closed=False,
                  uv=uv_for(.07+.88*across,.244+.64*t),reverse=side>0)
        panel['GarmentCode panel']=a_side+' split flare'
        solidify=panel.modifiers.new('Bound stretch-twill thickness','SOLIDIFY')
        solidify.thickness=.00135
        for cut in (0,-1):
            line('Black piping on slit edge',q[:,cut],.205,m['black'],'flare')
        line('Black rolled low hem',q[-1],.218,m['black'],'flare')
        dt=np.linspace(.055,.83,15)
        for i,value in enumerate(dt):
            p0=q[min(len(q)-1,int(value*len(q))),2,:].copy()
            p0[0]+=.10*side
            p0[1]+=.099
            ellipsoid('Antique gold slit rivet',p0,(.163,.183,.172),m['gold'],'flare',sides=14)
    for i,(level,w,d,slant) in enumerate([(124.05,15.38,9.18,-.010),(116.02,19.08,10.63,-.085)]):
        a=az(118)
        t=np.linspace(-2.13,2.13,21)[:,None]
        s,c=np.sin(a),np.cos(a)
        x=(w-.06*t)*s
        z=level+t+slant*x+.38*np.sin(a*2)
        depth=-1.42+(d-.108*t)*c
        if i:
            _,center,width,thick=np.moveaxis(lerp_profile(waist,z),-1,0)
            x=(width+.58)*np.sign(s)*abs(s)**.88
            depth=center+(thick+.54)*np.sign(c)*abs(c)**.91
        q=np.stack(np.broadcast_arrays(x,depth,z),-1)
        net('Black leather buckle belt',q,m['black'],'belt')
        for edge in (1,-2):
            close('Burnished black belt edge',q[edge],.128,m['sole'],'belt')
        a=np.linspace(0,TAU,141)
        bx=3.51*np.sign(np.cos(a))*abs(np.cos(a))**.40+.4+i*.71
        bz=level+2.55*np.sign(np.sin(a))*abs(np.sin(a))**.40+slant*bx+.12
        bd=np.full_like(a,d-1.42+.47)
        line('Raised rectangular gold belt frame',np.c_[bx,bd,bz],.35,m['gold'],'belt')
        line('Gold buckle prong',np.array([[.74,d-.57,level],[2.7,d-.47,level+.15],[3.58,d-.88,level+.05]]),.139,m['gold'],'belt')
        a=np.linspace(-2.63,2.63,22)
        a=a[abs(a)>.26]
        s,c=np.sin(a),np.cos(a)
        heights=level+slant*w*s+.38*np.sin(a*2)
        if i:
            _,center,width,thick=np.moveaxis(lerp_profile(waist,heights),-1,0)
            centers=np.c_[(width+.64)*np.sign(s)*abs(s)**.88,
                          center+(thick+.625)*np.sign(c)*abs(c)**.91,heights]
        else:
            centers=np.c_[w*s,-1.42+(d+.103)*c,heights]
        ring_set('Coated brass belt eyelets',centers,np.tile([0,0,1],(len(a),1)),
                 np.c_[np.cos(a),-np.sin(a),np.zeros(len(a))],.233,.221,.075,m['gold'],'belt',sides=12,tube=6)

def boot(fit,m):
    for side in (-1,1):
        label='Left' if side>0 else 'Right'
        z=rz(8,69.62,126)
        a=az(112)
        q=rings(fit['shaft'],z,a,power=.92)
        fold=np.sin(z*.87+2.1*np.sin(3*a-.45)+.92*np.sin(7*a)+.26*side)
        fine=np.sin(z*1.26+a*4+.71*np.cos(a*3))
        amount=.13+.44*np.exp(-((z-30)/19)**2)+.36*np.exp(-((z-62)/7.9)**2)
        adjust=amount*(.91*fold+.24*fine)
        q[...,0]=side*(q[...,0]+adjust*np.sin(a))
        q[...,1]+=adjust*np.cos(a)
        top=np.clip((z-62)/7.6,0,1)
        q[...,0]+=top*.32*side*np.sin(a)
        q[...,1]+=top*.34*np.cos(a)
        q[...,2]+=np.clip((z-58)/11,0,1)*.40*np.cos(a)
        net('Ruched plum leather tall shaft | '+label,q,m['boot'],'boot',caps=True,reverse=side<0)['GarmentCode panel']=label+' soft boot shaft'
        close('Curved purple shaft opening',q[-1],.182,m['purple_edge'],'boot')
        line('Inside zip on violet leather',q[13:-6,92],.064,m['purple_edge'],'boot')
        profile=[(-10.21,22.05,8.01,.93,.99),(-8.6,22.12,7.23,3.51,2.58),
                 (-5.42,22.35,7.21,4.28,3.67),(-1.73,22.43,6.61,4.71,3.02),
                 (2.33,22.47,4.84,4.54,2.57),(7.0,22.62,3.18,5.08,2.37),
                 (11.85,22.73,2.53,5.52,1.77),(15.69,22.59,2.05,3.43,1.35),(16.75,22.59,2.05,.28,.89)]
        d=rz(-10.21,16.75,84)
        x,h,w,h2=np.moveaxis(lerp_profile(profile,d),-1,0)
        a=az(78)
        xx=side*(x+w*np.sin(a))
        zz=h+h2*np.sign(np.cos(a))*abs(np.cos(a))**.81
        q=np.stack(np.broadcast_arrays(xx,d,zz),-1)
        net('Squared plum leather toe and vamp | '+label,q,m['boot'],'boot',caps=True,reverse=side>0)['GarmentCode panel']=label+' sculpted vamp'
        d_line=d[:,0]
        bottom=np.c_[x[:,0],d_line,h[:,0]-h2[:,0]]
        for sign in (-1,1):
            pts=bottom.copy()
            pts[:,0]=side*(pts[:,0]+sign*w[:,0]*.84)
            pts[:,2]+=.38*h2[:,0]
            line('Dark rubber sole welt',pts,.175,m['sole'],'sole')
        ellipsoid('Toe outsole', (side*22.63,10,1.0),(5.43,6.78,.97),m['sole'],'sole',sides=37)
        h=rz(.08,8.0,35)
        a=az(56)
        x=side*(22.26+(1.61+.102*h)*np.sign(np.sin(a))*abs(np.sin(a))**.45)
        d=-7.18+.12*h+(1.64+.12*h)*np.sign(np.cos(a))*abs(np.cos(a))**.52
        net('Stacked plum block heel',np.stack(np.broadcast_arrays(x,d,h),-1),m['boot'],'sole',
            caps=True,reverse=side<0)
        ellipsoid('Rubber heel lift',(side*22.26,-7.17,.28),(1.68,1.75,.278),m['sole'],'sole',sides=23)

def jewelry(m):
    for side in (-1,1):
        for i,(height,thickness,mat) in enumerate([(140.52,1.24,'gold'),(107.49,.88,'gold'),
                                                   (104.95,1.11,'black'),(102.52,1.02,'black')]):
            a=az(71)
            z=rz(height-thickness,height+thickness,18)
            q=arm_surface(z,a)
            q[...,0]=(q[...,0]+.30*np.sin(a))*side
            q[...,1]+=.36*np.cos(a)
            part='armlet' if i==0 else 'cuff'
            net('Hammered upper arm bangle' if i==0 else 'Stacked stage cuff',q,m[mat],part,reverse=side<0)
            for edge in (1,-2):
                close('Beaded gold jewelry edge',q[edge],.121,m['gold'],part)
            for j,theta in enumerate(np.linspace(-np.pi,np.pi,15,endpoint=False)):
                p=arm_surface(height,theta)
                p[0]=(p[0]+.43*np.sin(theta))*side
                p[1]+=.43*np.cos(theta)
                ellipsoid('Raised gold cuff nail' if i>0 else 'Armlet chasing',p,
                          (.18,.16,.18 if i else .32),m['gold'],part,sides=12)
    for i in range(3):
        a=np.linspace(-np.pi*.5,np.pi*.5,72)
        x=(5.25+.57*i)*np.sin(a)
        z=155.30-.19*i-(2.06+i*2.75)*np.cos(a)**.89
        d=chest_depth(x,z)+.192
        center=np.c_[x,d,z]
        tangent=np.gradient(center,axis=0)
        tangent/=np.linalg.norm(tangent,axis=1)[:,None]
        sideways=np.cross(tangent,np.broadcast_to([0,-.6,1],tangent.shape))
        sideways/=np.linalg.norm(sideways,axis=1)[:,None]
        binormal=np.cross(tangent,sideways)
        tilt=np.where(np.arange(len(a))[:,None]%2,1,-1)
        ring_set('Layered gold curb chain',center,tangent,(sideways+tilt*.62*binormal)/np.sqrt(1+.62**2),
                 .237,.158,.053,m['gold'],'neck',sides=11,tube=6)
    q=np.array([[-1.13,0,147.25],[-.54,0,147.33],[0,0,147.03],[.53,0,147.33],
                [1.13,0,147.25],[.65,0,146.58],[0,0,146.01],[-.65,0,146.58],[-1.13,0,147.25]])
    q[:,1]=chest_depth(q[:,0],q[:,2])+.255
    line('Cast pendant setting',path(q,53),.17,m['gold'],'neck')
    ellipsoid('Pendant jewel',(0,chest_depth(0,146.68)+.27,146.68),(.37,.18,.40),m['boot'],'neck',sides=24)

def build(fit,m):
    halter(fit,m)
    trousers(fit,m)
    boot(fit,m)
    jewelry(m)

