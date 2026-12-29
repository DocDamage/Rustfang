"""Gus's quarry overalls and the fitted Excavator work suit."""
from pathlib import Path

import numpy as np

from kit import Grid
from .cut import mix, path, ring
from .grade_boots import coveralls
from .grade_groom import groom
from .grade_hands import hands
from .grade_helmet import helmet
from .grade_kit import BRASS, CLAY, DENIM, LEATHER
from .grade_kit import alloy, bolt, buckle, cloth, fiber, hide, stitching, wardrobe, webbing
from .grade_outer import coat, sleeve
from .grade_stone import skin
from .pigment import source
from .sal import fade, g


def profile(f,x,y,back=False):
    v = f.ground-y/(1000*f.k)
    lo,hi,a,b,power = f.body.at(v)
    near,far = f.Z(a)*1000,f.Z(b)*1000
    width = (hi-lo)*f.k*500
    centre = ((lo+hi)*.5-f.body.mid(v))*f.k*1000
    u = np.clip(abs(x-centre)/np.maximum(width,3.),0.,.995)
    d = (1-u**power)**(1/power)
    return .5*(near+far+(far-near if back else near-far)*d)


def body_layer(f,ref,stone,alt):
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        overalls = fiber(ref,t,DENIM*.87 if alt else DENIM,alt,'body')
        cutoff = 1392+.20*abs(x) if alt else 1284+.09*abs(x)
        opening = fade(y,cutoff-3.2,cutoff+9.2)
        open_front = fade(t.N[...,2],-.23,.67)*fade(abs(x),95,55)
        rock = skin(stone,t,alt)
        cloth_edge = .21*g(y-cutoff+4.2,2.7)*open_front
        return mix(overalls*(1-cloth_edge[...,None]),rock,opening*open_front)

    t = f.closed('Grade workwear base',f.body,f.trunk_weights(),paint,seg=45,step=7.5,caps=(False,False),density=1.23)
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    front = fade(z,11,126)
    crease = 5.9*np.sin(y*.106+6.2*z*.01)+5.1*np.sin(y*.074+.027*x)
    t.P[...,2] += (.001*crease*front*g(y-1044,191))*fade(abs(x),37,112)
    t.P[...,2] -= .001*41.*g(x,94)*fade(y,1263,1522)*front
    t.P[...,1] -= .001*22.*g(x,75)*fade(y,1365,1557)*front
    top = np.mean(y,axis=1)>983.
    t.P = t.P[top].copy()
    t.attrs = {name:array[top] for name,array in t.attrs.items()}


def front_apron(f,ref,alt,weights):
    u,v = np.meshgrid(np.linspace(-1,1,25),np.linspace(0,1,24))
    x = u*(113+19*fade(v,.45,.98))
    top = 1276 if not alt else 1372
    y = top-v*(333 if not alt else 367)+13.7*u*u
    z = profile(f,x,y)+7.2+7.7*fade(y,1210,991)+2.3*np.sin(8*v+2.7*u)*fade(v,.15,.94)
    p = np.stack([x,y,z],-1)

    def paint(t):
        u,v = t.get('u'),t.get('v')
        shell = fiber(ref,t,DENIM*1.025 if not alt else LEATHER*.96,alt,'body')
        seam = g(abs(u)-.87,.024)+.68*g(v-.047,.022)
        return mix(shell,cloth(t,CLAY*.96),.47*seam)

    f.add(Grid('Grade bib overalls' if not alt else 'Grade buttoned shirt front',p*.001,bones=weights,paint=paint,
               attrs=dict(u=u,v=v),crease=110,density=1.24))
    for edge in (p[0],p[-1],p[:,0],p[:,-1]):
        path(f,'Grade reinforced bib welt',edge+[0,0,1.1],1.76,hide(LEATHER*1.27),weights,n=len(edge),seg=6)
    if alt:
        zipper = p[2:-1,12].copy()+[0,0,4.8]
        path(f,'Grade center zip track',zipper,2.0,alloy(BRASS*.83),weights,n=len(zipper),seg=6)
        at = zipper[0]
        path(f,'Grade zipper pull',[at,at+[1.9,-14.1,4]],2.58,alloy(BRASS),weights,n=9,seg=6)
    else:
        bib_pocket(f,weights)


def bib_pocket(f,weights):
    u,v = np.meshgrid(np.linspace(-1,1,20),np.linspace(0,1,15))
    x = u*(77-7*v)
    y = 1193-106*v+7*u*u
    z = profile(f,x,y)+17.7+5.6*(1-u*u)
    p = np.stack([x,y,z],-1)
    for name,points,hue in (('Grade upper bib pocket',p,LEATHER*.85),
                            ('Grade bib flap',p[:5]+[0,3.8,5.1],LEATHER*1.15)):
        f.add(Grid(name,points*.001,bones=weights,paint=hide(hue),crease=93,density=.96))
        for edge in (points[:,0],points[:,-1],points[-1]):
            stitching(f,'Grade bib pocket topstitch',edge,weights,CLAY*1.18)
    bolt(f,'Grade bib pocket stud',p[3,10]+[0,3.8,7.4],4.1,weights,hue=BRASS)


def suspenders(f,alt,weights):
    t = np.linspace(0,1,33)
    for side in (-1,1):
        x = side*(63+57*t**1.23)
        y = 1183+309*t
        a = profile(f,x,y)+23.3+9.1*g(t-.37,.32)-11.2*fade(y,1284,1492)
        points = np.stack([x,y,a],-1)
        brace = webbing(f,'Grade bib leather braces',points,16.9 if alt else 16.5,weights,LEATHER*1.12)
        brace.flip = True
        for k in ((7,13,21) if alt else (7,17)):
            buckle(f,'Grade shoulder brace',points[k]+[0,0,4.4],12.7,10.1,weights)
        front = points[-1]
        back_x = side*(153-115*t**1.2)
        back_y = 1493-(390 if alt else 256)*t
        back_z = profile(f,back_x,back_y,True)-18.4-25*g(t-.21,.30)
        back = np.stack([back_x,back_y,back_z],-1)
        bridge = np.array([front,[side*135,1507,-21],back[0]])
        m = webbing(f,'Grade rear leather shoulder braces',np.vstack([bridge,back[1:]]),13.8,weights,LEATHER*1.04)
        m.flip = True


def utility_belt(f,weights):
    y = 975
    rows = [(y+24,0,253,357,-274,0),(y+21,0,260,363,-279,.11),
            (y-23,0,263,369,-283,.86),(y-27,0,255,362,-274,1.)]
    row = f.ground-y/(1000*f.k)
    l,r,a,b,_ = f.body.at(row)
    half = .5*(r-l)*f.k*1000
    centre = ((l+r)*.5-f.body.mid(row))*f.k*1000
    front = f.Z(a)*1000
    rear = f.Z(b)*1000
    rows = [(h,centre,half+w-231,front+zf-329,rear+zb+249,v) for h,_,w,zf,zb,v in rows]
    b = ring(f,'Grade utility belt leather',rows,weights,hide(LEATHER),43,8,power=2.58,density=1.09)
    for row in (1,-2):
        stitching(f,'Grade stitched belt edge',b.P[row]*1000,weights,CLAY*1.13)
    buckle(f,'Grade quarry belt',(centre,y,front+47),21.9,16.4,weights)
    for side in (-1,1):
        belt_pouch(f,side,y,weights)


def belt_pouch(f,side,y,weights):
    u,v = np.meshgrid(np.linspace(-1,1,16),np.linspace(0,1,15))
    x = side*172+u*42
    y = y+32-107*v-4*np.sin(2*u)
    z = profile(f,x,y)+31.6+10.8*(1-u*u)
    p = np.stack([x,y,z],-1)
    base = Grid('Grade hanging belt pouch',p*.001,bones=weights,paint=hide(LEATHER*1.05),crease=96,density=.95)
    f.add(base)
    flap = p[:6].copy()+[0,0,7.3]
    f.add(Grid('Grade belt pouch flap',flap*.001,bones=weights,paint=hide(LEATHER*1.16),crease=98,density=.91))
    for e in (p[:,0],p[:,-1],p[-1],flap[-1]):
        stitching(f,'Grade pouch corner thread',e,weights,CLAY*1.23)
    buckle(f,'Grade belt pouch strap',flap[-2,7]+[0,0,5.1],8.4,10.3,weights)


def wear(f,alt):
    ref = wardrobe()
    stone = source(Path(__file__).resolve().parents[3]/'art/drivers/earthmover-reference.png',(1312,1199))
    body_layer(f,ref,stone,alt)
    w = f.trunk_weights()
    front_apron(f,ref,alt,w)
    coat(f,ref,alt)
    suspenders(f,alt,w)
    for j in (0,1):
        sleeve(f,ref,stone,alt,j)
    hands(f,stone,alt)
    coveralls(f,ref,alt)
    if alt:
        utility_belt(f,'hips')
    groom(f)
    helmet(f,alt)
