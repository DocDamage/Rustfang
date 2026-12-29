"""Layered contour feathers and their flexible rachises."""
from pathlib import Path

import numpy as np

from actor import chain
from kit import Grid, curve, tube, unit
from .kite_head import surface
from .muck_surface import film, noise
from .pigment import source
from .sal import fade, g

SLATE = np.array([.191,.197,.246])
CREAM = np.array([.638,.564,.464])
RUST = np.array([.432,.276,.164])
BLUE = np.array([.164,.356,.522])
GOLD = np.array([.671,.450,.208])


def feather(f,name,anchors,widths,normal,bones,hue,tip,seed,section='face',length=24,photo=None):
    t = np.linspace(0,1,length)[:,None]
    s = np.linspace(-np.pi,np.pi,13 if section=='body' else 17)[None]
    center = curve(anchors,length)
    w = np.interp(t,np.linspace(0,1,len(widths)),widths)
    forward = unit(np.gradient(center,axis=0))
    width = unit(np.cross(np.asarray(normal),forward))
    loft = unit(np.cross(forward,width))
    u,v = np.sin(s),np.cos(s)
    shape = u*(1+.11*u)*w*(1-.11*np.sin(t*6.6+2)*u)
    vane = (1-u*u)**.83
    scale = np.minimum(1,w*.067)
    rachis = 1.12*g(u-.13,.115)*(1-.96*t)
    camber = (.89+1.32*np.sin(t*np.pi))*vane-.33*u*u
    texture = .34*np.sin(t*91+29*abs(u))*(1-vane)*fade(t,.15,.35)
    z = (camber+rachis+texture)*scale+v*np.maximum(.091,.073*np.sqrt(w))*fade(t,1,.935)
    p = center[:,None]+width[:,None]*shape[...,None]+loft[:,None]*z[...,None]
    p[:, -1] = p[:,0]
    a,b = np.broadcast_arrays(u,t)

    def paint(tex):
        u,v = tex.get('u'),tex.get('v')
        xyz = tex.P*1000
        x,y,z = np.moveaxis(xyz,-1,0)
        vein = np.sin(112*v+25*abs(u-.13)+(4.8+seed%4)*u+.8*noise(x,y,z,.12))
        small = .036*np.sin(231*v+48*abs(u-.13))+noise(x,y,z,.38)*.068
        wear = fade(v,.91,.998)*fade(abs(u),.62,.93)
        tint = fade(v,.58+.05*np.sin(seed*2)+.033*u,.99)
        base = hue+(tip-hue)*tint[...,None]
        base *= (.97+.066*vein+small+.080*g(u-.13,.078)+.06*wear)[...,None]
        if photo is not None:
            sample,x0,y0 = photo
            tone,texture = film(sample,x0+81*v+7*u,y0+22*u-16*v,3.2)
            base = .86*base+.14*tone+.72*texture
        return np.maximum(.019,base)

    return f.add(Grid(name,p*.001,wrap=True,bones=bones,section=section,paint=paint,
                      attrs=dict(u=a,v=b),crease=136,density=1.08))


def sheet_point(f,point):
    x,y,z = np.asarray(point)/(f.k*1000)
    return x,f.ground-y,f.side-z


def swing(f,names,parent,pts,kind,side,rate):
    return chain(f,names,parent,[sheet_point(f,p) for p in pts],kind,side,rate)


def crown_covert(f,alt,ref):
    angles = np.linspace(-np.pi,np.pi,59)
    rows = np.array([(2059,.3,-108,-108),(2051,30,-68,-143),(2037,50,-34,-156),
                     (2023,67,-6,-152),(2004,78,24,-137),(1988,83,38,-123),
                     (1972,85,48,-111),(1961,84,51,-103)])
    t = np.linspace(0,len(rows)-1,30)
    y,w,front,rear = [np.interp(t,np.arange(len(rows)),v)[:,None] for v in rows.T]
    a,h = np.broadcast_arrays(angles[None],y)
    c,s = np.cos(a),np.sin(a)
    grain = (.64*np.sin(a*49+.038*h)+.37*np.cos(a*71-.037*h))*fade(h,1962,1991)*fade(h,2059,2047)
    x = (w+grain)*s
    z = .5*(front+rear+(front-rear+2*grain)*c)
    p = np.stack([x,h,z],-1)*.001

    def pigment(tex):
        a,h = tex.get('a'),tex.get('h')
        x,_,z = np.moveaxis(tex.P*1000,-1,0)
        front = fade(np.cos(a),.04,.79)
        v = np.clip(87+.76*(2021-h)-.16*z,15,153)+512*alt
        u = front*(423+x*1.98)+(1-front)*(1104-.55*z+32*np.sin(a))
        tint,detail = film(ref,u,v,3.7)
        shade = 1.12+.12*np.cos(a*9) if alt else .75+.10*np.cos(a*11)
        base = (SLATE if alt else CREAM)*shade[...,None]
        f = 1+.045*np.sin(a*103+h*.058)
        return np.maximum(.027,base*f[...,None]*.72+tint*.28+detail*.38)

    f.add(Grid('crest covert feather bed',p,wrap=True,bones='face',section='face',
               paint=pigment,attrs=dict(a=a,h=h),crease=121,density=1.12))


def crown(f,alt):
    rng = np.random.default_rng(391)
    ref = source(Path(__file__).resolve().parents[3]/'art/drivers/skyreaver-reference.png')
    crown_covert(f,alt,ref)
    for i in range(-3,4):
        root = surface(i*.118,1953+abs(i)*7)+[0,.3,1.2]
        mid = [12*i,2036-abs(i)*4,0]
        tip = [20*i-12,2079-abs(i)*6,-166+9*abs(i)]
        pale = SLATE*1.31 if alt else CREAM*.92
        feather(f,'crest median feather',[root,mid,tip],[6.1,18.3,14.2,.17],(.11,.75,.75),
                'face',pale,SLATE*.89,i,photo=(ref,1086+16*i,89+8*abs(i)+512*alt))
    for side in (-1,1):
        motion = swing(f,[f'crest{side} basal',f'crest{side} outer'],'face',
                       [(side*24,1968,-66),(side*65,2011,-140),(side*122,2023,-233)],'hair',side,.70)
        for j in range(15):
            phi = side*(.24+.104*j)
            h = 1980-1.65*j-.18*j*j
            root = surface(phi,h)+np.array([np.sin(phi)*1.2,1.0,np.cos(phi)*1.4])
            reach = .91+.14*np.sin(j*.69)+rng.uniform(-.050,.06)
            width = (19.6+rng.uniform(-3.5,4.0))*(.89+.15*np.sin(j*.45))
            tip = np.array([side*(24+8.35*j+7*np.sin(j*.68)+10*(side<0)),
                            2076+7*np.sin(j*.44)-.44*j*j,-34-(162-1.0*j)*reach])
            mid = np.array([side*(19+5.25*j),2008+30*np.sin(j*.16+.37),-19-3.3*j])
            top = root*.32+mid*.38+tip*.30+[0,17,0]
            if alt:
                hue = SLATE*(.82+.29*rng.random())
                shade = GOLD*(.81+rng.random()*.26) if j in (1,4,8,11) else hue*.63
            else:
                hue = (CREAM if j in (0,1,4,7,11) else BLUE if j in (6,10) else RUST)*(.68+.24*rng.random())
                shade = hue*.57 if j in (0,1,4,7,11) else SLATE*.62
            feather(f,'crest feather',[root,root*.62+mid*.38,top,tip],[7,width,width*.82,.18],
                    (side*.70,.71,.54),motion if j<12 else 'face',hue,shade,j,
                    photo=(ref,1095+10*j,116+6.1*j+512*alt))

        for i in (3,4,5,6,10,11,12,13,16,17,18):
            y = 1885-(i//7)*16-5.2*np.sin(i*2.1)
            a = side*(.25+(i%7)*.204+i//7*.038)
            start = surface(a,y)+np.array([-side*5.2,-.9,-3.6])
            tip = start + [side*(12+2.64*(i%7)),-12-2.3*(i%7),-26-2.6*(i%7)]
            middle = start*.37+tip*.63+[side*1.7,.3,.9]
            hue = CREAM*(.67+.21*rng.random()) if i%7<5 else (SLATE if alt else RUST)*.96
            feather(f,'cheek feather',[start,middle,tip],[5.3,8.,5.,.13],
                    (side*.66,.19,.74),'face',hue,hue*.91,i,length=15,
                    photo=(ref,963+10*(i%7),282+12*(i//7)+512*alt))

        for i in range(7):
            y = 1828-(i//3)*27-3*np.sin(i*1.2)
            a = side*(.46+.225*(i%3))
            start = surface(a,y)+[-side*3.9,.1,-4.8]
            tip = start + [side*(11+2.0*(i%3)),-38-6*np.sin(i*1.66),-8.4]
            mid = start*.41+tip*.59+[side*1.85,.7,1.5]
            hue = CREAM*(.84+.13*rng.random())
            feather(f,'throat feather',[start,mid,tip],[4.8,9.4,6.5,.12],(side*.41,.37,.82),
                    'neck' if y<1792 else 'face',hue,hue*.94,i,length=13,
                    photo=(ref,969+18*(i%4),332+14*(i//4)+512*alt))


def flight_panel(f,alt,side,shoulder):
    j = int(side>0)
    x,y,z = shoulder
    weight = f.arm_weights(j)
    if alt:
        motion = swing(f,[f'flight{j} basal',f'flight{j} fine'],f'arm{j}',
                       [(x,y-110,z-68),(x+side*36,y-310,z-103),(x+side*51,y-530,z-113)],
                       'cloth',side,.83)
        for row,count in enumerate((7,6,4)):
            for i in range(count):
                h = y-440+33*row-10*i
                root = [x+side*(-45+8.0*i),y-107-35*i+34*row,z-77+8*i]
                mid = [x+side*(39+8*i),.65*h+.35*root[1],z-98+5*i+3*row]
                tip = [x+side*(51+15*i),h,z-115-8*row+7*i]
                shade = GOLD if row==0 and i in (1,4,6) else CREAM if row<2 else SLATE*.78
                feather(f,'flight feather',[root,mid,tip],[9,24-4*row,21-3*row,.25],
                        (side*.42,-.05,-.88),motion,SLATE*(.84+.07*row),shade,i+7*row,'body',15)
    else:
        for i in range(8):
            root = [x+side*(-51+7*i),y+36,z-50+8*i]
            mid = [x+side*(36+5*i),y-12-4*i,z-49+8*i]
            tip = [x+side*(77+9*i),y-73-8*i,z-63+13*i]
            feather(f,'shoulder feather',[root,mid,tip],[8,19,15,.22],
                    (side*.37,.56,.78),weight,CREAM*.83,RUST*.63,i,'body',19)


def goggle_hardware(f):
    # Band is draped over the crown plumage and passes behind both hinge pins.
    a,u = np.meshgrid(np.linspace(-np.pi,np.pi,79),np.linspace(-7.5,7.5,9))
    y = 1981+4*np.cos(a)+u
    p = surface(a,y)
    p[...,0] += (18+1.1*np.cos(2*a))*np.sin(a)
    p[...,2] += 20*np.cos(a)

    def strap(t):
        a,y = t.get('a'),t.get('y')
        x,z = t.P[...,0]*1000,t.P[...,2]*1000
        return np.array([.234,.186,.157])*(.87+.17*noise(x,y,z,.29)+.10*np.sin(a*84.)**2)[...,None]

    f.add(Grid('goggle strap',p*.001,wrap=True,bones='face',section='face',paint=strap,
               attrs=dict(a=a,y=y),crease=98,density=.87))
    from .kite_trim import goggle_eyes
    goggle_eyes(f)
