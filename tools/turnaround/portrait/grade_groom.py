"""Swept quarry-gray hair, rooted brow tufts and full sideburns."""
from pathlib import Path

import numpy as np

from kit import Grid
from .grade_face import depth, profile
from .grade_stone import CROWN, SILVER, space
from .jet_hair import flow, vane
from .muck_surface import film, noise
from .pigment import source
from .sal import fade, g


def roots(a,h,bump=0.):
    w,near,far = profile(h)
    x = (w+bump)*np.sin(a)
    z = .5*(near+far+(near-far+2*bump)*np.cos(a))
    return np.array([x,CROWN-h,z])


def strand_color(ref,seed,value,beard=False):
    def paint(t):
        u,v = t.get('u'),t.get('v')
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        if beard:
            sample,detail = film(ref,980+24*u+30*v,271+91*v+12*u,4.1)
        else:
            sample,detail = film(ref,1085+69*u+85*v,79+43*v+11*u,4.3)
        silver = .54+.36*fade(v,.02,.69)+.085*np.cos(137*u+23*v+seed)
        silver += .031*np.sin(191*u-11*v)+.064*noise(x,y,z,.27)
        return np.clip(SILVER*(value*silver)[...,None]+.092*sample+.75*detail,.07,.9)

    return paint


def cap(f,ref):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,60),np.linspace(0,1,34))
    c,s = np.cos(a),np.sin(a)
    h = v*(52+152*fade(c,.61,-.63)+3.6*np.sin(4*a))
    w,zf,zb = profile(h)
    swell = (12+4.6*np.cos(3*a))*fade(v,1,.52)*fade(v,.016,.18)+2.3*np.sin(a*16+v*7)
    swell += 19.6*fade(c,.43,-.76)*g(v-.74,.22)
    swell -= 10.3*fade(v,.75,1.)
    x = (w+swell)*s
    z = .5*(zf+zb+(zf-zb+2*swell)*c)
    under = fade(h,91,42)
    x *= 1-.120*under
    z = -22+(z+22)*(1-.109*under)
    y = CROWN-h+17.2*(1-v)**1.31
    p = np.stack([x,y,z],-1)*.001
    p[:,-1] = p[:,0]

    def paint(t):
        a,v = t.get('a'),t.get('v')
        x,_,z = np.moveaxis(t.P*1000,-1,0)
        sample,detail = film(ref,1092-.57*z,71+57*v+18*np.sin(a),4.7)
        dark = .53+.29*fade(v,1,.13)+.059*np.sin(131*a+v*17)+.029*np.sin(a*247+v*22)
        return np.clip(dark[...,None]*SILVER+.16*sample+.52*detail,.025,.93)

    f.add(Grid('Grade scalp hair foundation',p,wrap=True,section='face',bones='face',paint=paint,
               attrs=dict(a=a,v=v),crease=143,density=1.08))


def face_weight(points,_):
    return {'face':np.ones(points.shape[:2],dtype=np.float32)}


def eyebrows(f,ref):
    rng = np.random.default_rng(8244)
    for side in (-1,1):
        for k,u in enumerate(np.linspace(0,1,21)):
            x = side*(14+81*u)
            h = 110-17*np.sin(.78*np.pi*u)-.062*(abs(x)-42)+rng.uniform(-1.9,1.9)
            root = np.array([x,CROWN-h,depth(x,h)-.8])
            side_x = side*(3.9+11.1*u)
            lift = 9.1+5.8*np.sin(u*3.5)+rng.uniform(-2.3,2.1)
            thick = 1.3+1.5*np.sin(np.pi*u)+rng.uniform(0,.91)
            peak = root+[.38*side_x,.42*lift,2.75]
            bend = root+[.81*side_x,.83*lift,4.0]
            tip = root+[1.14*side_x,lift,1.5]
            vane(f,'Grade silver brow hair',[root,peak,bend,tip],[.36,thick,thick*.57,.038],(0,.09,1),
                 face_weight,strand_color(ref,k,.94+.26*rng.random(),True),count=9,n=7,roll=.35*np.sin(41*u))


def sideburns(f,ref,side):
    rng = np.random.default_rng(3941+side)
    a,t = np.meshgrid(np.linspace(.59,1.42,23),np.linspace(0,1,23))
    angle_a = a+.11*np.cos(11*t)-.06*np.sin(9*t*a)
    h = 119+t*(119-19*fade(a,1.1,.62))+8*np.cos(5.2*a)*t
    w,zf,zb = profile(h)
    fat = -2.2+15.3*fade(t,0,.37)*fade(t,1,.70)*fade(a,.59,.79)*fade(a,1.42,1.22)
    x = (w+fat)*np.sin(angle_a)*side
    z = .5*(zf+zb+(zf-zb+2*fat)*np.cos(angle_a))
    z += .40*np.sin(86*a+15*t)
    p = space(x,h,z)
    u = 2*(a-.59)/(.83)-1
    f.add(Grid('Grade sideburn hair foundation',p,section='face',bones='face',flip=side<0,crease=144,
               attrs=dict(u=u,v=t),paint=strand_color(ref,29,.86,True),density=1.05))
    for i in range(22):
        a = side*(.75+rng.uniform(.0,.62))
        h = rng.uniform(126,200)
        start = roots(a,h,1.7)
        middle = roots(a-.031*side,h+19,13.0)+[3.1*side,-2.,1.9]
        tip = roots(a-.104*side,h+25+rng.uniform(2,21),7.3)+[2.5*side,0.,2.7]
        hook = .46*middle+.54*tip+[1.1*side,-3.5,4.3]
        w = 2.4+2.2*rng.random()
        vane(f,'Grade tangled sideburn hair',[start,middle,hook,tip],[.49,w,w*.71,.08],(side*.64,.06,.79),
             face_weight,strand_color(ref,i,.86+.31*rng.random(),True),count=12,n=8,roll=.55*np.sin(i*.65))


def groom(f):
    ref = source(Path(__file__).resolve().parents[3]/'art/drivers/earthmover-reference.png',(1312,1199))
    cap(f,ref)
    eyebrows(f,ref)
    for side in (-1,1):
        sideburns(f,ref,side)
        ends = flow(f,[f'mane root {side}',f'mane tip {side}'],
                    [(side*90,1673,-71),(side*143,1582,-126),(side*171,1519,-163)],side,.66)
        rng = np.random.default_rng(2209+side)
        for i in range(22):
            a = (.76+.0758*i)*side
            h = 45+38*np.sin(i*.31)**2+5.21*i
            start = roots(a,h,-4.3)
            peak = start+[side*(6.5+8.5*np.sin(i*.55)),6.-.82*i,-21.4]
            arc = [side*(110+15*np.sin(i*.38)+13*np.sin(i*.14)),1640-3.5*i,-113-22*np.cos(i*.37)]
            tip = [side*(147+15*np.sin(i*.61)),1605-2.7*i+19*np.sin(i*.45),-148-18*np.sin(i*.64)]
            hook = .45*np.array(arc)+.55*np.array(tip)+[5.9*side,-11.9,-8.1]
            w = 6.7+5.35*rng.random()
            vane(f,'Grade swept silver hair',[start,peak,arc,hook,tip],[1.8,w,w*.93,w*.7,.064],(side*.68,.42,.65),
                 ends,strand_color(ref,i,.85+.31*rng.random()),count=18,n=9,roll=.41*np.sin(i*.81))
            if i%3==0:
                thread = np.array([start,peak,arc,hook,tip])+np.linspace(.03,1.6,5)[:,None]*[4.8*side,4.,-7.2]
                vane(f,'Grade silver flyaway hair',thread,[.11,.43,.50,.33,.041],(side*.56,.38,.62),
                     ends,strand_color(ref,i,1.15),count=15,n=7,roll=.22)
