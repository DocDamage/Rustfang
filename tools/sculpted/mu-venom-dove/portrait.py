"""Sculpt Dove's face and style the layered bleached-blonde groom."""
import numpy as np

from anatomy import bump
from mesh import TAU, axes, ellipsoid, lerp_profile, net, path, pipe, ring_set, tube_points
from pigment import portrait_uv

HEAD=[(159.28,.05,.25,1.7,3.4),(160.11,.04,.30,3.74,4.95),(161.8,.025,-.24,5.50,5.88),
      (164.4,.026,-.62,6.63,6.81),(167.7,.012,-.67,7.15,7.37),(171.6,.02,-.74,7.29,7.47),
      (174.7,.009,-.91,7.17,7.43),(177.4,-.03,-1.11,6.79,7.23),(179.9,-.07,-1.39,5.82,6.62),
      (182.15,-.05,-1.74,3.87,4.45),(183.22,0,-1.98,.05,.1)]

def planes(x,z):
    a=abs(x-.04)
    chin=1.72*bump(x,z,.08,160.77,2.25,1.53)
    jaw=.60*bump(a,z,4.32,162.32,2.38,1.66)
    muzzle=1.08*bump(x,z,.067,164.5,2.87,1.91)
    groove=-.40*bump(x,z,.08,163.10,1.98,.48)
    cheek=1.43*bump(a,z,4.90,168.9,1.98,2.0)
    hollow=-.52*bump(a,z,5.27,164.65,1.7,1.7)
    orbit=-1.32*bump(a,z,3.39,171.67,1.66,1.06)
    supra=.88*bump(a,z,3.39,173.65,2.1,.81)
    dorsum=1.56*bump(x,z,.08,171.12,.84,2.43)
    tip=2.58*bump(x,z,.11,168.32,1.33,1.31)
    wing=1.53*bump(a,z,1.14,167.49,.79,.67)
    nostril=-.70*bump(a,z,1.05,167.40,.41,.272)
    column=.63*bump(x,z,.102,167.1,.52,.61)
    philtrum=-.42*bump(x,z,.06,166.0,.37,.68)
    return chin+jaw+muzzle+groove+cheek+hollow+orbit+supra+dorsum+tip+wing+nostril+column+philtrum

def front(x,z):
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.sqrt(np.maximum(0,1-((x-x0)/w)**2))
    return d+r*c**.83+planes(x,z)*c**1.44

def skull(m):
    az=np.linspace(-np.pi,np.pi,169,endpoint=False)[None,:]
    z=np.linspace(HEAD[0][0],HEAD[-1][0],176)[:,None]
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.cos(az)
    x=x0+w*np.sin(az)
    depth=d+r*np.sign(c)*abs(c)**.83+planes(x,z)*np.maximum(0,c)**1.44
    lateral=np.clip((c-.15)/.38,0,1)
    uv=portrait_uv(x,z)*lateral[...,None]+np.array([.01,.47])*(1-lateral[...,None])
    net('Facial planes, jaw and cranium',np.stack(np.broadcast_arrays(x,depth,z),axis=-1),
        m['face'],'head',caps=True,uv=uv)
    for side in (-1,1):
        q=path([(side*x+.08,0,z) for x,z in [(.59,167.46),(.78,167.35),(1.03,167.36),(1.31,167.43),(1.47,167.61)]],26)
        q[:,1]=front(q[:,0],q[:,2])+.015
        pipe('Nostril aperture',q,.012+.089*np.sin(np.linspace(0,np.pi,len(q)))**.87,m['crease'],'head',sides=9)
        ear(side,m)
        eye(side,m)
    mouth(m)

def eye_margin(u,side):
    arch=np.maximum(0,np.sin(np.pi*u))**.83
    line=171.30+.29*u+.103*np.sin(np.pi*u)+side*.012
    return line,arch

def eye(side,m):
    u=np.linspace(0,1,65)[None,:]
    v=np.linspace(0,1,25)[:,None]
    x=.02+side*(1.64+3.62*u)
    line,arch=eye_margin(u,side)
    z=line+arch*(.944*v-.355)
    depth=front(x,z)+.049+arch*(.128+.425*np.sin(np.pi*v)**.93)
    q=np.stack(np.broadcast_arrays(x,depth,z),axis=-1)
    net('Globe in palpebral opening',q,m['white'],'head',closed=False,reverse=side<0)
    for name,diameter,offset in [('iris',.619,.018),('pupil',.234,.036)]:
        mid=3.60+(side>0)*.012
        across=np.linspace(-1,1,45)[None,:]
        local=mid+diameter*across
        xx=.02+side*local
        line,arc=eye_margin((local-1.64)/3.62,side)
        center=171.61
        span=diameter*np.sqrt(np.maximum(1e-5,1-across**2))
        z0=np.maximum(center-span,line-.355*arc)
        z1=np.minimum(center+span,line+.589*arc)
        z=z0+(z1-z0)*v
        lift=np.clip((z-line+.355*arc)/(.944*arc),0,1)
        d=front(xx,z)+.049+arc*(.128+.425*np.sin(np.pi*lift)**.93)+offset
        uv=np.stack(np.broadcast_arrays(.5+.485*across,.5-.485*(z-center)/diameter),axis=-1)
        net(name.capitalize()+' radial surface',np.stack(np.broadcast_arrays(xx,d,z),axis=-1),
            m[name],'head',closed=False,uv=uv,reverse=side<0)
    arc=arch[0]
    for row,direction,height in ((0,-1,.47),(-1,1,.47)):
        contour=q[row]
        x=contour[:,0]
        z=contour[:,2]+direction*v*arc*height
        d=front(x,z)+(contour[:,1]-front(x,contour[:,2]))*(1-v)**1.59+.040*arc*np.sin(np.pi*v)
        net('Upper lid' if direction>0 else 'Lower lid',np.stack(np.broadcast_arrays(x,d+.022,z),-1),m['lid'],'head',
            closed=False,uv=portrait_uv(x,z),reverse=(side<0)==(direction>0))
        r=contour.copy()
        r[:,1]+=.040
        r[:,2]+=direction*.032
        pipe('Dark upper lash margin' if direction>0 else 'Tear film along lower rim',
             r,.012+arc*(.073 if direction>0 else .028),m['liner' if direction>0 else 'ear'],'head',sides=7)
    line=q[-1].copy()
    line[:,2]+=.48*arc
    line[:,1]=front(line[:,0],line[:,2])+.019+.024*arc
    pipe('Upper tarsal fold',line,.005+.032*arc,m['ear'],'head',sides=6)
    wing=path([tuple(q[-1,-11]),tuple(q[-1,-4]),(side*5.26,front(side*5.26,171.72)+.041,171.72),
               (side*5.58,front(side*5.58,171.94)+.033,171.94)],24)
    pipe('Cat-eye liner taper',wing,np.interp(np.linspace(0,1,24),[0,.54,1],[.043,.081,.003]),m['liner'],'head',sides=7)
    for i in range(27):
        idx=6+2*i
        x,d,z=q[-1,idx]
        length=.085+.245*(i/26)**.65
        t=np.linspace(0,1,10)
        lash=np.c_[x+side*.13*(i/26)**1.5*t,d+.177*t-.065*t*t,z+length*t**1.42]
        pipe('Individual upper lash',lash,.018*(1-t)+.003,m['liner'],'head',sides=4)

def mouth(m):
    u=np.linspace(-1,1,85)[None,:]
    t=np.linspace(0,1,27)[:,None]
    x=.10+2.76*u
    span=np.maximum(0,1-u*u)**.87
    border=164.264+.057*u+.071*u*u+.080*np.exp(-(u/.257)**2)
    cupid=.22*(np.exp(-((u-.296)/.21)**2)+np.exp(-((u+.296)/.21)**2))
    for sign,height in [(1,.49),(-1,.79)]:
        z=border+sign*t*span*(height+(cupid if sign>0 else 0))
        d=front(x,z)+.018+span*(.22*(1-t)+.35*np.sin(np.pi*t)**1.03)
        uv=np.stack(np.broadcast_arrays(.5+.491*u, t),axis=-1)
        net('Cupid bow and upper vermilion' if sign>0 else 'Lower vermilion and medial tubercle',
            np.stack(np.broadcast_arrays(x,d,z),-1),m['lip'],'head',closed=False,uv=uv,reverse=sign>0)
    line=np.c_[x[0],front(x[0],border[0])+.23*span[0]+.027,border[0]]
    pipe('Closed lip seam',line,.007+.047*span[0],m['crease'],'head',sides=8)

def ear(side,m):
    a=np.linspace(0,TAU,65,endpoint=False)[None,:]
    r=np.linspace(.012,1,26)[:,None]
    z=168.6+2.7*r*np.sin(a)
    d=-.75+1.09*r*np.cos(a)-.43*r*np.sin(a)
    x=side*(6.89+.25*r+.87*np.exp(-((r-.81)/.22)**2)-.35*np.exp(-((r-.32)/.3)**2)+.23*np.sin(a))
    net('Ear auricle and concha',np.stack(np.broadcast_arrays(x,d,z),-1),m['ear'],'head',caps=True,reverse=side>0)
    t=np.linspace(-.5,5.26,56)
    q=np.c_[side*(7.78+.27*np.sin(t)),-.75+1.03*np.cos(t)-.43*np.sin(t),168.6+2.31*np.sin(t)]
    pipe('Auricular helix',q,.15+.055*np.sin(t+.51),m['ear'],'head',sides=9)
    ellipsoid('Soft earlobe',(side*7.31,-.34,166.38),(.52,.53,.67),m['ear'],'head',sides=21)
    ring_set('Hammered gold hoop',[(side*7.87,.70,163.73)],[(0,0,1)],[(side*.815,.58,0)],
             2.82,1.49,.216,m['gold'],'head',sides=59,tube=12)

def band(m):
    a=np.linspace(-np.pi,np.pi,135,endpoint=False)[None,:]
    t=np.linspace(0,1,38)[:,None]
    z=172.02+3.35*np.maximum(0,np.cos(a))**.65+4.79*t+.32*np.sin(a)
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,z),-1,0)
    c=np.cos(a)
    fold=.11*np.sin(t*TAU*2.8+a*.79)+.068*np.cos(t*TAU*5.16-a*2.55)
    x=x0+(w+.37+fold)*np.sin(a)
    depth=d+(r+.48+fold)*np.sign(c)*abs(c)**.83+planes(x,z)*np.maximum(0,c)**1.44
    q=np.stack((x,depth,z),-1)
    u=np.broadcast_to((a/(2*np.pi)+.5)*.66+.171,z.shape)
    v=.032+np.broadcast_to(t*.141,z.shape)
    net('Leopard print wrap headband',q,m['leopard'],'head',uv=np.stack((u,v),axis=-1))['GarmentCode panel']='Bias wrap headband'
    for row in (1,-2):
        pipe('Wrapped headband bound edge',np.r_[q[row],q[row,:1]],.051,m['black'],'head',sides=7)

def curls(m):
    rng=np.random.default_rng(51017)
    a=np.arange(112)[None,:]*TAU/112-np.pi
    t=np.linspace(0,1,66)[:,None]
    hairline=164.0+15.2*np.maximum(0,np.cos(a))**.31
    z=hairline+(184.02-hairline)*t
    x0,d,w,r=np.moveaxis(lerp_profile(HEAD,np.minimum(z-.72,183.17)),-1,0)
    scalp=np.stack(np.broadcast_arrays((w+.96-.44*t)*np.sin(a),d+(r+.72-.44*t)*np.cos(a),z),-1)
    scalp[...,1]-=1.22*np.maximum(np.cos(a),0)*(1-t)
    net('Dark blonde root cap behind hairline',scalp,m['root'],'hair',caps=True)
    for layer,(count,rad) in enumerate(((31,12.04),(39,15.37),(43,18.9),(52,21.2))):
        for i in range(count):
            h=np.linspace(-1,1,count)[i]
            # All strata leave the frontal face open. Their long ends follow the back and trapezius.
            angle=h*np.pi*.74
            sx=np.sin(angle)
            cy=np.cos(angle)
            top=182.8+rng.uniform(-2.6,1.7)-2.2*abs(h)+layer*.36
            front=abs(h)>.73
            final=rng.uniform(127.5,151.3) if not front else rng.uniform(139,151.6)
            if layer==0:
                final+=2
            points=[(sx*(3.1+layer*.44)+rng.normal(0,.54),-1.1-4.5*cy,top),
                    (sx*(8.29+rad*.13),(-2.1-rad*.47*cy)+5.1*abs(h)**3,top-3.4+rng.uniform(-1,1.8)),
                    (sx*(10.86+rad*.29),min(-.65,(-4.7-rad*.70*cy)+4.6*abs(h)**3),169+rng.uniform(-2.6,3)),
                    (sx*(14.05+rad*.303),min(-1.09,(-5.4-rad*.76*cy)+3.0*abs(h)**2),157+rng.uniform(-2.9,3)),
                    (sx*(13.2+rad*.291),min(-1.15,-5.5-rad*.85*cy), (151+final)*.5),
                    (sx*(12.6+rad*.26),min(-1.42,-5.8-rad*.69*cy+rng.uniform(-1.7,1.3)),final)]
            curl(points,rng.uniform(.55,.96)*(1+.051*layer),rng,m,layer)
    for side in (-1,1):
        for j in range(21):
            t=rng.uniform(0,1)
            x0=side*(1.8+4.7*t)
            pts=[(x0,2.21-3.8*t,183.10+rng.uniform(-.33,.9)),
                 (side*(4.06+4.6*t),4.56,181.9+rng.uniform(-.94,1.49)),
                 (side*(9.4+2.8*t),.92,175.27+rng.uniform(-.89,1.27)),
                 (side*(11.4+5.3*t),-1.64,167.45+rng.uniform(-1.24,1.24)),
                 (side*(15.3+4.1*t),-2.74+rng.uniform(-2.35,1.25),rng.uniform(143.4,157.5))]
            curl(pts,rng.uniform(.49,.83),rng,m,3)
    # Shorter waves comb over the raised crown and merge into the side ringlets.
    for j in range(29):
        side=1 if j<17 else -1
        t=j/28
        points=[(-side*(1.3+.92*t),.5-3*t,181.9+rng.uniform(-.36,.65)),
                (side*(.9+.91*t),2.6+rng.uniform(-1.5,1.8),184.32+rng.uniform(-.3,.58)),
                (side*(3.74+2.5*t),3.12+rng.uniform(-1.7,1.7),184.04+rng.uniform(-.5,.63)),
                (side*(7.81+2.9*t),2.03+rng.uniform(-2,2),180.45+rng.uniform(-1.4,1.41)),
                (side*(10.3+3*t),1.18+rng.uniform(-2,2),rng.uniform(169.9,174.4))]
        curl(points,rng.uniform(.34,.60),rng,m,2+j%2)
    for j in range(27):
        side=1 if j%2 else -1
        t=j/26
        start=rng.uniform(.07,.64)
        points=[(side*start,5.51,180.09+1.66*t),
                (side*(1.24+.65*t),6.78+rng.uniform(-.33,.35),180.91+1.85*t),
                (side*(3.54+.85*t),6.07+rng.uniform(-.49,.64),181.31+2.19*t),
                (side*(5.46+1.62*t),5.20,180.86+2.15*t),
                (side*(8.64+2.28*t),4.18,175.21+2.64*t)]
        curl(points,rng.uniform(.23,.45),rng,m,1+j%3,'Crown comb wave')
    for k in range(46):
        a=rng.uniform(-2.3,2.3)
        t=np.linspace(0,1,47)
        phase=TAU*rng.uniform(1.35,3.88)*t+rng.uniform(0,TAU)
        width=.14+1.08*np.sin(np.pi*t)**.78
        sx=np.sin(a)
        center=np.c_[sx*(rng.uniform(16.3,21)+2.14*t)+width*np.cos(phase),
                     min(-.78,-5-rng.uniform(14,17)*np.cos(a))+width*np.sin(phase),
                     rng.uniform(143,175)-rng.uniform(5,11.5)*t+.62*width*np.sin(phase)]
        pipe('Loose fine tip',center,.007+.043*np.sin(np.pi*t)**.78,m['golden' if k%3 else 'honey'],
             'hair',sides=5)

def curl(points,spread,rng,m,layer,label='Variegated curl lock'):
    center=path(points,126)
    t=np.linspace(0,1,len(center))
    a,b=axes(np.gradient(center,axis=0))
    phase=TAU*(rng.uniform(4.8,9.6)*t+.351*np.sin(t*5.3))+rng.uniform(0,TAU)
    envelope=(.36+.64*np.sin(np.pi*t)**.49)*(1+.132*np.sin(phase*.43))
    radius=spread*(.78+1.48*t)*envelope
    line=center+radius[:,None]*(a*np.cos(phase[:,None])+b*np.sin(phase[:,None]))
    bulk=spread*(.61+.28*np.cos(phase*.58)**2)*envelope*(1-t**5)*np.sin(np.pi*t)**.46+.014
    shades=['root','brown','honey','wheat','golden']
    color=shades[min(4,layer+int(rng.choice([0,0,1])))]
    net(label,tube_points(line,bulk,10,.142),m[color],'hair',caps=True,reverse=True)
    a,b=axes(np.gradient(line,axis=0))
    for j in range(4):
        spin=j*(TAU/4)+.225*np.sin(phase*.71+j)+1.31*t
        hair=(.91+.10*np.sin(phase+j))*bulk
        fiber=line+hair[:,None]*(a*np.cos(spin[:,None])+b*np.sin(spin[:,None]))
        pipe('Fine blonde curl fiber',fiber[::2],(.013+.070*np.sin(np.pi*t)**.55)[::2],
             m['cream' if j==0 and layer>1 else shades[min(4,layer+1)]],'hair',sides=5)

