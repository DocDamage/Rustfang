"""Cherry's individual anatomy, facial planes and eye surfaces in centimetres."""
import numpy as np

from mesh import TAU, ellipsoid, lerp_profile, net, path, pipe, ring_set, rings, shell
from pigment import bell, portrait_uv
from rig import FINGERS


TORSO=[(105.2,0,-.94,15.92,9.05),(110,0,-.78,14.77,8.25),(115,0,-.95,13.55,7.67),
       (121,0,-1.24,13.48,7.31),(127,0,-1.45,14.34,7.71),(134,0,-1.57,15.47,8.01),
       (140,0,-1.57,16.3,7.37),(145,0,-1.58,17.64,6.43),(147.9,0,-1.59,15.22,5.81),
       (150,0,-1.5,8.16,4.97),(151.7,0,-1.5,4.94,4.43),(154.3,0,-1.47,4.38,4.36),
       (157.2,0,-1.47,4.52,4.51),(159.7,0,-1.46,5.16,4.51)]
ARM=[(94.4,29.87,4.79,1.77,1.7),(98.5,29.19,4.5,2.01,2),(103,28.32,3.92,2.31,2.23),
     (110,26.89,3.1,3.04,3.18),(117,25.34,2.48,3.45,3.43),(122.6,23.9,1.3,3.18,3.43),
     (130,22.5,.42,3.27,3.49),(137.3,21.1,-.38,3.58,3.73),(144.6,18.9,-1.21,4.14,4.1),
     (149,17.2,-1.37,3.53,2.91),(151.4,15.02,-1.46,1.11,1.07)]
HEAD=[(156.08,0,1.35,1.26,2.02),(156.52,0,1.30,2.85,3.15),(157.92,0,.73,4.45,4.45),
      (159.7,0,.00,5.41,5.82),(162.3,0,-.68,6.11,6.68),(165.1,0,-1.13,6.59,7.27),
      (168.2,0,-1.42,6.7,7.49),(171.5,0,-1.59,6.41,7.31),(174,0,-1.75,5.35,6.35),
      (175.46,0,-1.88,3.07,4.48),(176.15,0,-2.02,.13,.22)]


def trunk(z,a):
    surface=rings(TORSO,z,a,power=.93)
    x,d,h=np.moveaxis(surface,-1,0)
    side=np.abs(x)
    front=np.maximum(0,np.cos(a))
    breast=3.06*bell(side,h,6.9,136.8,4.8,4.6)
    fold=-.61*bell(side,h,7.14,132.35,4.6,1.48)
    collar=.94*bell(side,h-.093*side,7.09,145.94,6.4,.70)
    sternum=.45*bell(x,h,0,142.0,2.1,4.2)-.44*bell(x,h,0,148.7,1.25,1.44)
    tendon=.54*bell(side,h,2.36+.052*(h-151),154.2,.82,4.37)
    belly=.25*bell(x,h,0,113.3,4.15,4.21)-.59*bell(x,h,.09,115.82,.59,.42)
    surface[...,1]+=front**.79*(breast+fold+collar+sternum+tendon+belly)
    surface[...,1]-=np.maximum(-np.cos(a),0)**1.4*(1.02*bell(side,h,8.4,141.66,4,5.5)-.34*bell(x,h,0,138,1.1,8))
    return surface


def body(m):
    a=np.linspace(-np.pi,np.pi,110,endpoint=False)[None,:]
    z=np.linspace(105.2,159.7,126)[:,None]
    net('Continuous abdomen, scapulae, clavicles and neck',trunk(z,a),m['skin'],'torso',caps=True)
    z=np.linspace(94.4,151.4,91)[:,None]
    for side in (-1,1):
        q=rings(ARM,z,a,power=.94)
        x,d,h=np.moveaxis(q,-1,0)
        q[...,1]+=np.maximum(np.cos(a),0)*(.57*bell(x,h,21.2,135,4.2,5.5)+.38*bell(x,h,26.5,110,3.25,7.2))
        q[...,1]-=np.maximum(-np.cos(a),0)*.48*bell(x,h,23.9,122.6,3.7,2.4)
        q[...,0]*=side
        covered=net('Under-jacket arm anatomy | deltoid and elbow',q,m['skin'],'arm',caps=True,reverse=side<0)
        covered['underSleeve']=True
        covered.hide_render=True
        covered.hide_set(True)
        bare=rings(ARM,np.linspace(94.4,108.89,37)[:,None],a,power=.94)
        bare[...,0]*=side
        net('Exposed forearm',bare,m['skin'],'arm',caps=True,reverse=side<0)
        shell('Palm | thenar, central hollow and knuckle pad',
              [(87,30.15,6.02,1.22,.91),(88.22,30.2,6.03,2.61,1.44),(91.6,30.03,5.74,2.85,1.96),
               (94.29,29.82,5.15,2.37,2.0),(96.1,29.7,4.63,1.88,1.73),(97.56,29.41,4.52,1.84,1.71)],
              m['skin'],'hand',side=side,sides=51,steps=45,power=.88)
        for i,(name,points) in enumerate(FINGERS.items()):
            center=path([(side*x,d,h) for x,d,h in points],40)
            size=[.76,.78,.71,.62,.86][i]
            t=np.linspace(0,1,len(center))
            pads=np.interp(t,[0,.23,.34,.43,.63,.74,.88,.96,1],[1,.94,.98,.74,.79,.69,.65,.42,.045])
            pipe('Flexor pads and joints | '+name,center,size*pads,m['skin'],name,sides=15)
            nail=center[-7]+[.018*side,-.47,.16]
            ellipsoid('Red almond manicure | '+name,nail,(.56*size,.21,.80*size),m['nail'],name,18)


def planes(x,z):
    a=np.abs(x)
    return (1.19*bell(x,z,.0,157.53,2.13,1.31)+.51*bell(a,z,4.25,159.05,1.7,1.46)
            +1.19*bell(x,z,.05,160.78,2.55,1.73)-.43*bell(x,z,.02,159.2,1.8,.52)
            +1.19*bell(a,z,4.67,164.42,1.73,1.85)-.56*bell(a,z,4.95,161.46,1.54,1.39)
            -1.25*bell(a,z,3.24,166.46,1.43,1.03)+.69*bell(a,z,3.52,168.05,2.4,.78)
            +1.67*bell(x,z,.014,165.53,.77,2.22)+2.82*bell(x,z,.07,163.24,1.13,1.05)
            +1.50*bell(a,z,1.05,162.69,.59,.59)-.75*bell(a,z,.80,162.53,.30,.205)
            +.63*bell(x,z,.02,162.44,.4,.38)-.34*bell(x,z,.04,161.48,.35,.56))


def front(x,z):
    center,depth,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.sqrt(np.maximum(0,1-((x-center)/w)**2))
    return depth+r*c**.8+planes(x,z)*c**1.30


def head_surface(a,z,padding=0):
    center,depth,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.cos(a)
    x=center+(w+padding)*np.sin(a)
    d=depth+(r+padding)*np.sign(c)*abs(c)**.8+planes(x,z)*np.maximum(0,c)**1.30
    return np.stack(np.broadcast_arrays(x,d,z),axis=-1)


def face(m):
    a=np.linspace(-np.pi,np.pi,168,endpoint=False)[None,:]
    z=np.linspace(156.08,176.15,183)[:,None]
    q=head_surface(a,z)
    u=portrait_uv(q[...,0],q[...,2])
    blend=np.clip((np.cos(a)-.14)/.36,0,1)[...,None]
    u=u*blend+np.array([.006,.56])*(1-blend)
    net('Skull, cheekbone, nose and mandibular surface',q,m['face'],'head',caps=True,uv=u)
    for side in (-1,1):
        n=path([(side*x,0,h) for x,h in [(.46,162.6),(.67,162.51),(.87,162.49),(1.06,162.57),(1.24,162.68)]],24)
        n[:,1]=front(n[:,0],n[:,2])+.024
        pipe('Shadowed nostril opening',n,.014+.096*np.sin(np.linspace(0,np.pi,len(n))),m['crease'],'head',sides=10)
        ear(side,m)
        eye(side,m)
    mouth(m)


def cleft(u,side):
    ridge=np.clip(np.sin(np.pi*u),0,1)**.77
    return 166.19+.28*u+.095*np.sin(np.pi*u)+side*.008,ridge


def eye(side,m):
    u=np.linspace(0,1,57)[None,:]
    v=np.linspace(0,1,29)[:,None]
    x=side*(1.42+3.64*u)
    line,span=cleft(u,side)
    z=line+span*(.841*v-.306)
    d=front(x,z)+.044+span*(.10+.395*np.sin(np.pi*v)**.91)
    q=np.stack(np.broadcast_arrays(x,d,z),axis=-1)
    net('Exposed moist sclera',q,m['white'],'head',closed=False,reverse=side<0)
    for name,radius,lift in [('iris',.705,.027),('pupil',.316,.052)]:
        a=np.linspace(-1,1,45)[None,:]
        local=3.56+radius*a
        line,span=cleft((local-1.42)/3.64,side)
        center=166.43
        height=radius*np.sqrt(np.maximum(1e-7,1-a*a))
        lower=np.maximum(center-height,line-.306*span)
        upper=np.minimum(center+height,line+.535*span)
        z=lower+(upper-lower)*v
        t=np.clip((z-line+.306*span)/(.841*span),0,1)
        d=front(local*side,z)+.044+span*(.10+.395*np.sin(np.pi*t)**.91)+lift
        uv=np.stack(np.broadcast_arrays(.5+.485*a,.5-.485*(z-center)/radius),axis=-1)
        net(name.title()+' in fitted corneal profile',np.stack(np.broadcast_arrays(side*local,d,z),axis=-1),
            m[name],'head',closed=False,uv=uv,reverse=side<0)
    for index in (0,-1):
        rim=q[index].copy()
        rim[:,1]+=.018
        length=np.linspace(0,1,len(rim))
        radius=.01+(.081 if index==-1 else .057)*np.sin(np.pi*length)**.7
        pipe('Upper lid with wet margin' if index==-1 else 'Lower wet margin',rim,radius,
             m['liner' if index==-1 else 'ear'],'head',sides=10)
    wing=path([(side*x,0,h) for x,h in [(3.52,166.92),(4.38,166.88),(5.02,166.56),(5.52,166.76),(5.83,167.05)]],34)
    wing[:,1]=front(wing[:,0],wing[:,2])+.038
    pipe('Sharpened black outer wing',wing,.016+.11*np.sin(np.linspace(0,np.pi,len(wing)))**.9,m['liner'],'head',sides=10)
    for i in range(12):
        point=q[-1,9+i*3].copy()
        t=i/11
        lash=path([point,point+[side*(.05+.1*t),.14,.07],point+[side*(.13+.22*t),.205,.11+.12*t]],13)
        pipe('Upper eyelash',lash,np.linspace(.030,.005,len(lash)),m['liner'],'head',sides=5)


def ear(side,m):
    a=np.linspace(-np.pi,np.pi,54,endpoint=False)[None,:]
    r=np.linspace(.016,1,27)[:,None]
    z=164.32+2.48*r*np.sin(a)
    d=-.74+1.14*r*np.cos(a)-.55*r*np.sin(a)
    x=side*(6.55+.23*r+.81*np.exp(-((r-.74)/.23)**2)-.24*np.exp(-((r-.26)/.27)**2)+.12*np.sin(a))
    net('Auricle cartilage with recessed concha',np.stack(np.broadcast_arrays(x,d,z),axis=-1),m['ear'],'head',
        caps=True,reverse=side>0)
    t=np.linspace(-.47,5.21,38)
    outer=np.c_[side*(7.27+.21*np.sin(t)),-.74+1.04*np.cos(t)-.51*np.sin(t),164.3+2.18*np.sin(t)]
    pipe('Rounded helix',outer,.151+.052*np.sin(t+.5),m['ear'],'head',sides=9)
    ellipsoid('Tragus', (side*6.93,.07,164.29),(.26,.34,.43),m['ear'],'head',18)
    ellipsoid('Rounded lobule', (side*7.03,-.19,162.12),(.52,.47,.6),m['ear'],'head',19)
    frame=(side*.85,.53,0)
    center=(side*7.87,.12,159.39)
    ring_set('Large sculpted yellow-gold hoop',[center],[(0,0,1)],[frame],2.91,1.86,.235,m['gold'],'head',sides=46,tube=13)
    pipe('Gold hinge through earlobe',path([(side*7.06,-.27,162.18),(side*7.37,.04,162.32),(side*7.92,.13,162.31)],23),
         .151,m['gold'],'head',sides=9)
    for angle in np.arange(0,TAU,TAU/11):
        x,d,h=np.array(center)+np.array(frame)*1.86*np.sin(angle)+[0,0,2.91*np.cos(angle)]
        ellipsoid('Hammered hoop facet',(x,d,h),(.285,.269,.28),m['sun'],'head',10)


def mouth(m):
    u=np.linspace(-1,1,89)[None,:]
    v=np.linspace(0,1,39)[:,None]
    x=.09+2.31*u
    extent=np.maximum(0,1-u*u)**.76
    seam=160.18+.109*np.exp(-((u+.055)/.30)**2)-.084*abs(u)**1.7
    cupid=.72+.18*np.exp(-((abs(u)-.31)/.17)**2)-.15*np.exp(-(u/.13)**2)
    for sign,label in [(1,'Cupid’s bow upper lip'),(-1,'Full lower lip')]:
        z=seam+sign*extent*v*(cupid if sign==1 else .83)
        depth=front(x,z)+extent*(.024+.19*(1-v)+(.44 if sign==1 else .43)*np.sin(np.pi*v)**1.16)
        uv=np.stack(np.broadcast_arrays((u+1)/2,v),axis=-1)
        net(label,np.stack(np.broadcast_arrays(x,depth,z),axis=-1),m['lip'],'head',closed=False,uv=uv,reverse=sign>0)
    ridge=np.c_[x[0],front(x[0],seam[0])+.25*extent[0]+.026,seam[0]]
    pipe('Natural lip commissure and mouth seam',ridge,.008+.046*extent[0],m['mouth'],'head',sides=10)
