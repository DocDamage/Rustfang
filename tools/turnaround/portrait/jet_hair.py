"""Rooted waves, light wisps and a translucent-looking crest built as fine vanes."""
from pathlib import Path

import numpy as np

from actor import chain
from kit import Grid, curve, torus, tube, unit
from .jet_face import CROWN, outline
from .muck_surface import film, noise
from .pigment import source
from .sal import fade, g

AQUA = np.array([.496,.610,.589])
LILAC = np.array([.493,.407,.570])
SILVER = np.array([.611,.684,.700])
GHOST = np.array([.248,.738,.655])


def pixels(f,p):
    x,y,z = np.array(p)/(1000*f.k)
    return x,f.ground-y,f.side-z


def flow(f,names,points,side,rate,parent='face',kind='hair'):
    return chain(f,names,parent,[pixels(f,p) for p in points],kind,side,rate)


def surface(a,h):
    w,front,back = outline(h)
    return np.array([w*np.sin(a),CROWN-h,.5*(front+back+(front-back)*np.cos(a))])


def vane(f,name,points,radii,normal,weights,paint,count=24,n=15,roll=0.):
    t = np.linspace(0,1,count)[:,None]
    a = np.linspace(-np.pi,np.pi,n)[None]
    p = curve(points,count)
    tangent = unit(np.gradient(p,axis=0))
    across = np.empty_like(tangent)
    across[0] = unit(np.cross(np.asarray(normal),tangent[0]))
    for i in range(1,len(tangent)):
        u = across[i-1]
        across[i] = unit(u-tangent[i]*np.dot(u,tangent[i]))
    layer = unit(np.cross(tangent,across))
    u,v = np.sin(a),np.cos(a)
    w = np.interp(t,np.linspace(0,1,len(radii)),radii)
    tilt = roll*np.sin(np.pi*t)
    side = across[:,None]*np.cos(tilt)[...,None]+layer[:,None]*np.sin(tilt)[...,None]
    up = layer[:,None]*np.cos(tilt)[...,None]-across[:,None]*np.sin(tilt)[...,None]
    bend = 1.35*(1-u*u)*fade(w,0,9)*(1-.76*t)
    ripple = .39*np.sin(u*11+14*t)*fade(t,0,.35)*fade(w,0,11)
    thickness = .13+.032*w
    p = p[:,None]+side*(u*w)[...,None]+up*(bend+ripple+v*thickness)[...,None]
    p[:,-1] = p[:,0]
    s,v = np.broadcast_arrays(u,t)

    def rooted(points,grid):
        # A lock's own root arc stays on the head even when it is far from a shared chain's first pivot.
        movable = .89*fade(v,.27,.87)
        result = {bone: value*movable for bone,value in weights(points,grid).items()}
        result['face'] += 1-movable
        return result

    return f.add(Grid(name,p*.001,wrap=True,bones=rooted,section='face',paint=paint,crease=121,
                      attrs=dict(u=s,v=v),density=1.07))


def color(ref,alt,shade,seed):
    base = (LILAC if alt else AQUA)*shade
    x0,y0 = 906+8*seed,90+18*np.sin(seed*.71)+639*alt

    def paint(t):
        u,v = t.get('u'),t.get('v')
        _,photo = film(ref,x0+97*v+15*u,y0+62*v+12*u,3.3)
        serration = .074*np.cos(123*u+4*np.sin(v*10+seed))+.035*np.sin(207*u-31*v)
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        glints = .095*noise(x,y,z,.27)+.072*g(u+.38,.25)*fade(v,.18,.77)
        dye = base*(.48+.49*fade(v,.022,.57)+serration+glints)[...,None]
        dye += .60*photo+.048*fade(v,.52,.93)[...,None]*SILVER
        return np.maximum(.018,dye)

    return paint


def rooted_cap(f,alt,ref):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,61),np.linspace(0,1,34))
    c,s = np.cos(a),np.sin(a)
    extent = 47+139*fade(c,.67,-.83)+6.7*g(a+.29,.43)
    extent += 1.43*np.cos(26*a+1.9)+2.5*np.sin(14*a)
    h = extent*v
    width,front,back = outline(h)
    swell = (15.3+7.9*np.sin(2.5*a+.78))*fade(v,1,.44)*fade(v,.0,.19)
    swell += 1.61*np.cos(21*a+.043*h)*fade(v,.98,.25)
    swell -= 7.3*fade(v,.75,1.)
    x = (width+swell)*s-10.4*fade(v,1,0.)
    z = (front+back+(front-back+2*swell)*c)*.50
    y = CROWN-h+21*(1-v)**1.23+6*g(a+.24,.86)*fade(v,1,.26)
    p = np.stack([x,y,z],-1)*.001
    p[:,-1] = p[:,0]

    def shade(t):
        a,v = t.get('a'),t.get('v')
        x,_,z = np.moveaxis(t.P*1000,-1,0)
        front = fade(np.cos(a),-.09,.88)
        u = (310+1.58*x)*front+(962-.68*z)*(1-front)
        h = 91+46*v+13*np.sin(a-.69)+638*alt
        sample,detail = film(ref,u,h,3.8)
        base = (LILAC if alt else AQUA)*(.46+.35*fade(v,.97,.29))[...,None]
        fibers = (1+.028*np.sin(a*89+v*39+3*np.sin(v*7)))[...,None]
        return np.maximum(.024,(base*.82+.18*sample+.58*detail)*fibers)

    f.add(Grid('Jet rooted hair foundation',p,wrap=True,section='face',bones='face',
               attrs=dict(a=a,v=v),paint=shade,crease=134,density=1.08))


def hairstyle(f,alt):
    ref = source(Path(__file__).resolve().parents[3]/'art/drivers/machwraith-reference.png',(1199,1312))
    rng = np.random.default_rng(7329)
    rooted_cap(f,alt,ref)
    carry = flow(f,['sweep base','sweep turn','sweep tips'],
                 [(8,2017,-54),(56,2041,-122),(104,2018,-171),(128,1982,-218)],
                 1,.91 if alt else .72)
    strands = flow(f,['temple root','temple ends'],
                   [(-21,1992,53),(-53,1955,68),(-88,1894,45)],-1,.58)
    nape = flow(f,['nape crown','nape drape'],
                [(2,1949,-117),(8,1857,-129),(24,1768,-176)],1,.75)
    for i in range(42):
        trip = i%21
        side = -1 if i<21 else 1
        a = side*(.063*trip+.08)
        h = 40+37*fade(trip,5,20)+rng.uniform(-4,4)
        root = surface(a,h)+[1,1,-1]
        reform = .84+.24*rng.random()
        swell = 12.9+9*np.sin(.37*trip)**2
        peak = [(17+.68*trip)*side,2038-2.21*trip+6*np.sin(i*.63),33-3.27*trip]
        turn = [side*(58+1.51*trip+7*np.sin(i*.81)),2044-4.1*trip-swell*.51,-37-3.52*trip]
        fall = [side*(83+1.41*trip+7*np.sin(i*.49)),2024-4.81*trip,-83-4.38*trip]
        tip = [side*(87+2.63*trip+12*np.sin(.65*i)),2001-4.87*trip+13*np.sin(i*.55),
               -119-4.21*trip-16*np.sin(i*.78)]
        if alt:
            fall = np.array(fall)+[8*side,-18,-14]
            tip = np.array(tip)+[14*side,-26-19*np.sin(i*.41)**2,-43]
        hook = np.array(tip)*.62+np.array(fall)*.38+[6*side,-7,6*np.cos(i)]
        steps = [root,peak,turn,fall,hook,tip]
        w = 7.3+3.16*rng.random()
        vane(f,'Jet swept hair',steps,[2.6,w,w*.97,w*.56,.15],(.20,.86,.69),carry,
             color(ref,alt,reform,i%19),count=23,n=11,roll=.51*np.sin(i*.73))
        if i%2==0:
            shift = np.array([4.2*side,5.1*np.sin(i*.37),-3*np.cos(i)])
            thread = np.array(steps)+np.linspace(.1,1.6,len(steps))[:,None]*shift
            vane(f,'Jet flyaway hair',thread,[.26,.92,.68,.47,.054],(.20,.86,.69),carry,
                 color(ref,alt,reform*1.18,i%10),count=19,n=7,roll=.25)
    for i in range(17):
        a = -.81+.071*i
        h = 29+9*np.cos(i*.77)
        root = surface(a,h)+[0,1,1]
        y = 1909+4.4*i+14*np.sin(i*.66)-40*alt
        tip = [-98+4.1*i,y,53+15*np.sin(i*.42)]
        mid = [-52+3.2*i,2006+12*np.cos(i*.29),73+15*np.sin(i*.91)]
        if alt and i<6:
            tip = [-84+2.1*i,y-54,52+7*np.sin(i*.91)]
        arc = np.array(mid)*.45+np.array(tip)*.55+[-14,8,11]
        reflow = np.array(tip)+[8,-12,-12]
        vane(f,'Jet fringe hair',[root,root*.46+np.array(mid)*.54+[0,11,3],mid,arc,tip,reflow],
             [2.4,8.9,9.3,5.3,.14],(-.21,.12,.97),strands,color(ref,alt,.91+.23*rng.random(),i),
             count=26,n=12,roll=.54*np.sin(i*.53))
    for i in range(24):
        a = 1.39+.151*i
        h = 89+14*np.cos(i*.58)
        root = surface(a,h)-6.5*np.array([np.sin(a),0,np.cos(a)])
        spread = np.sin(a)
        mid = [root[0]+9*spread,root[1]-33,-126+19*np.cos(a)]
        tip = [root[0]*(1.05+.13*np.sin(i)),1842+21*np.sin(i*.37)-98*alt,
               -111-54*np.sin(i*.44)**2-32*alt]
        vane(f,'Jet nape hair',[root,mid,tip],[4.1,8.9,7.4,.17],(spread,.18,-.64),nape,
             color(ref,alt,.72+.22*rng.random(),i%13),count=15,n=11,roll=.35*np.sin(i*.48))
    for side in (-1,1):
        f.add(torus('Jet ear hoop',[side*.086,1.854,-.036],(side*.77,.04,.63),
                    .0135,.0027,31,9,bones='face',section='face',density=.81,
                    paint=lambda t: SILVER*(.70+.25*np.sin(t.get('angle'))**2)[...,None]))
    if alt:
        crest(f)


def crest(f):
    for side in (-1,1):
        pts = [(side*42,2014,-46),(side*61,2044,-54),(side*72,2071,-62),
               (side*51,2100,-78),(side*50,2133,-96),(side*70,2167,-125)]
        w = flow(f,[f'halo{side} root',f'halo{side} drift'],[pts[0],pts[2],pts[-1]],side,.62)
        for k in range(5):
            shift = np.array([side*(k-1.7)*1.85,1.9*k,2.8*(k-2)])
            points = np.array(pts)+np.linspace(.1,2.1,len(pts))[:,None]*shift
            widths = np.array([3.3,13.3,10.5,6.8,3.1,.09])*(1-.10*k)

            def paint(t,k=k):
                u,v = t.get('u'),t.get('v')
                fog = fade(v,.054,.18)*fade(v,.99,.66)*fade(abs(u),1,.31)
                grain = .69+.27*np.cos(51*u+19*v+1.7*np.sin(v*13)+k)
                return GHOST*(.14+.94*fog*grain)[...,None]

            vane(f,'Jet ghost crest',points,widths,(side*.61,.05,.77),w,paint,count=21,n=11,roll=.82+.19*k)
