"""Fitted flight-weight jacket, utility webbing and armored overalls."""
from pathlib import Path

import numpy as np

from kit import Grid, tube
from .cut import lined, mix, path, ring
from .kite_boots import ankle_shell
from .kite_feathers import crown, flight_panel, goggle_hardware
from .kite_hands import hands
from .kite_outer import cape, collar, scarf, storm_tails
from .kite_trim import BRASS, COTTON, DARK, LEATHER, NAVY, SKY, STEEL
from .kite_trim import buckle, costume_color, inset_patch, logo, material, stud, textile
from .pigment import source
from .sal import fade, g


def fit(f,x,y):
    row = f.ground-y/(f.k*1000)
    left,right,front,back,power = f.body.at(row)
    w = (right-left)*f.k*500
    zf,zb = [f.Z(col)*1000 for col in (front,back)]
    n = np.clip(abs(x)/np.maximum(w,1),0,.99)
    return (zf+zb+(zf-zb)*(1-n**power)**(1/power))*.5


def stiff(f,alt):
    f.hip_belt = f.trunk_weights()
    sample = source(Path(__file__).resolve().parents[3]/'art/drivers/skyreaver-costume.png',(1312,1199))
    hue = NAVY if alt else DARK

    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        col = costume_color(sample,t,alt,'body',hue)
        u = abs(x)
        strip = g(u-94-.088*(y-1396),25)*fade(u,44,92)*fade(y,1230,1336)*fade(y,1662,1558)
        stitch = g(u-110-.12*(y-1382),2.4)*fade(y,1325,1376)*fade(y,1639,1534)
        lit = fade(t.N[...,2],.06,.43)
        if not alt:
            col = mix(col,textile(t,SKY),strip*.87*lit)
        wing = logo((x-87)/36,(y-1537)/52) if alt else 0.
        return mix(col,textile(t,BRASS if alt else COTTON),lit*(wing*.94+.43*stitch))

    torso = f.torso(paint=paint,name='Kite flight suit',seg=53,step=5)
    p = torso.P
    x,y,z = np.moveaxis(p*1000,-1,0)
    fold = 2.7*np.sin(.102*y+.065*x)*g(y-1325,106)+2.6*np.sin(y*.112+.014*z)*g(y-1552,71)
    p[...,2] += fold*np.sign(z)*.001
    seam = [(0,y,float(fit(f,0.,y))+3.5) for y in np.linspace(1694,1268,20)]
    path(f,'Kite zipper leather welt',seam,4.5,material(LEATHER*.63),f.hip_belt,n=38,seg=7)
    for i,y in enumerate(np.linspace(1327,1656,31)):
        x = 1.5*(2*(i%2)-1)
        stud(f,'Kite zipper steel teeth',(x,y,float(fit(f,x,y))+6.1),2.15,f.hip_belt,STEEL)
    if alt:
        for y in (1427,1516,1602):
            z = float(fit(f,0.,y))+9
            strap(f, 'Kite jacket toggle', (0,y,z), 32,9,f.hip_belt)
            buckle(f,'Kite jacket toggle',(13,y,z+3),8.3,7.5,f.hip_belt,BRASS,2.0)
    else:
        pull = [(0,1614,float(fit(f,0.,1614))+9),(-8,1599,float(fit(f,-8.,1599))+11)]
        path(f,'Kite zip pull',pull,3.2,material(STEEL,True),f.hip_belt,n=8,seg=7)
        insignia(f)
    sleeves(f,alt,sample,hue)
    legs(f,alt,sample,hue)


def strap(f,name,center,w,h,bones):
    x,y,z = center
    u,v = np.meshgrid(np.linspace(-1,1,13),np.linspace(-1,1,7))
    p = np.stack([x+w*u,y+h*v,z+3*(1-u*u)-1.5*v*v],-1)*.001
    f.add(Grid(name+' leather',p,bones=bones,paint=material(LEATHER),crease=78,density=.70))
    for i in (1,-2):
        path(f,name+' saddle stitch',p[i]*1000,1.25,material(LEATHER*1.35),bones,n=13,seg=6)


def insignia(f):
    depth = lambda x,y: fit(f,x,y)+1.8
    for side in (-1,1):
        for j in range(3):
            x,y = 88-side*2.8,1551-j*4.7
            outline = [(x,y),(x+side*(22-5*j),y+8),(x+side*(14-3*j),y+1),(x+side*6,y-4)]
            inset_patch(f,'Kite stitched pilot wing',outline,depth,f.hip_belt,COTTON*.80,2.0)
    stud(f,'Kite pilot wing catch',(88,1545,float(depth(88,1545))+4),3.1,f.hip_belt,STEEL)


def sleeves(f,alt,sample,hue):
    # A thin gusset keeps the shoulder joint covered beneath both flight rigs.
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        col = costume_color(sample,t,alt,'arm',hue*.89)
        piping = g(abs(x)-228-7*np.sin(y*.013),3.4)*fade(y,1410,1570)
        return mix(col,textile(t,BRASS*.63 if alt else SKY*.59),piping*.63)

    f.arms(paint=paint,seg=31,deep=[(0,1.12),(.5,1.10),(1,1.13)],joint=False)
    for j,side in enumerate((-1,1)):
        shoulder = f.joints[f'arm{j}'][0]*1000
        x,wrist,z = f.joints[f'wrist{j}'][0]*1000
        rows = [(wrist+143,x,43,z+49,z-48,0),(wrist+123,x,51,z+56,z-51,.14),
                (wrist+87,x,53,z+59,z-53,.33),(wrist+45,x,49,z+54,z-51,.63),
                (wrist+16,x,43,z+50,z-45,.9),(wrist+9,x,39,z+45,z-42,1)]
        w = f.arm_weights(j)
        cuff = ring(f,'Kite gauntlet leather',rows,w,material(LEATHER*.83),35,8,power=2.36,density=1.07)
        for i in (1,-2):
            path(f,'Kite bracer raised edge',cuff.P[i]*1000,2.1,
                 material(BRASS if alt else LEATHER*1.14,alt),w,n=34,seg=7)
        buckle(f,'Kite wrist cinch',(x+side*4,wrist+50,z+57),10.5,10.0,w,BRASS if alt else STEEL)
        if alt:
            plate = [(x-22,wrist+97),(x-19,wrist+45),(x+19,wrist+45),(x+30,wrist+105),(x+14,wrist+119)]
            inset_patch(f,'Kite forearm plate',plate,lambda xx,yy: np.full_like(xx,z+55),w,NAVY*.97,3,True)
            for dx in (-17,17):
                stud(f,'Kite forearm brass rivet',(x+dx,wrist+84,z+62),3.3,w,BRASS)
        else:
            shoulder_panel(f,side,shoulder)
        flight_panel(f,alt,side,shoulder)


def shoulder_panel(f,side,pos):
    x,y,z = pos
    u,v = np.meshgrid(np.linspace(-1,1,19),np.linspace(0,1,24))
    xx = x+side*(-56+156*v-7*u*u)
    yy = y+73-42*v-61*abs(u)**2.76+13*np.sin(v*np.pi)
    zz = z+u*(77-54*v)
    p = np.stack([xx,yy,zz],-1)*.001
    j = int(side>0)

    def hold(p,_):
        a = fade(side*p[...,0]*1000-side*x,-48,100)
        return {f'clavicle{j}':.76-.28*a,f'arm{j}':.24+.28*a}

    def paint(t):
        u,v = t.get('u'),t.get('v')
        wear = g(abs(u)-.86,.16)*fade(v,.11,.35)
        return mix(textile(t,SKY),textile(t,STEEL*.82),.30*wear)
    grid = Grid('Kite aluminum shoulder',p,bones=hold,paint=paint,tags=('lining',),
                flip=side<0,attrs=dict(u=u,v=v),crease=86,density=1.18)
    f.add(grid)
    lined(f,grid,0x315269,4.1)
    front = p[:,-1]*1000
    path(f,'Kite aluminum shoulder hem',front+[0,.5,1.3],2.4,material(STEEL*.87,True),hold,n=23,seg=7)
    path(f,'Kite shoulder apron bobbin',p[:,1]*1000+[0,1.7,2.1],2.4,
         material(STEEL*.72,True),hold,n=23,seg=7)
    lap = p[1:12,3:16].copy()
    lap[...,1] += .0031
    f.add(Grid('Kite aluminum shoulder saddle',lap,bones=hold,paint=material(SKY*.76),crease=86,density=.86))
    for i in (2,9,17):
        stud(f,'Kite shoulder rivet',p[i,-3]*1000+[0,2.3,1.8],3.3,hold,STEEL,axis=(0,.72,.69))


def legs(f,alt,sample,hue):
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        base = costume_color(sample,t,alt,'leg',hue)
        stripe = g(abs(x)-155-.027*(y-820),20)*fade(y,268,420)
        stripe *= fade(t.N[...,2],-.2,.6)
        cargo = g(y-730,70)*fade(abs(x),100,175)
        if alt:
            return mix(base,textile(t,DARK*1.09),.62*cargo)
        return mix(base,textile(t,SKY),.86*stripe)
    start = len(f.grids)
    f.legs(paint=paint,seg=33,side_find=False,power=2.13)
    for j,gait in enumerate(f.grids[start:]):
        x,_,z = f.joints[f'foot{j}'][0]
        skirt = fade(gait.P[...,1],.438,.326)*.53
        gait.P[...,0] += (x-gait.P[...,0])*skirt
        gait.P[...,2] += (z-gait.P[...,2])*skirt
        gait.P[...,1] = np.maximum(gait.P[...,1],.042)
    for j in (0,1):
        ankle_shell(f,alt,j)
    webbing(f,alt)


def webbing(f,alt):
    w = f.trunk_weights()
    rows = [(1328,0,142,123,-141,0),(1323,0,150,128,-148,.19),
            (1285,0,149,132,-147,.83),(1280,0,145,130,-144,1)]
    belt = ring(f,'Kite utility belt leather',rows,w,material(LEATHER*.88),45,8,power=2.40,density=1.10)
    for i in (1,-2):
        path(f,'Kite belt binding',belt.P[i]*1000,1.9,material(LEATHER*1.18),w,n=40,seg=7)
    buckle(f,'Kite waist',(0,1306,139),21,14,w,BRASS if alt else STEEL,3.2)
    for j,s in enumerate((-1,1)):
        x = s*112
        left = s*(70 if alt else 106)
        right = s*(132 if alt else 165)
        low = 1143 if alt else 1086-6*j
        face = lambda x,y: np.maximum(86,fit(f,x,np.maximum(y,1168)))+12
        outline = [(left,1244),(right,1262),(right,low),(left,low+2)]
        block = inset_patch(f,'Kite flight pouch',outline,face,'hips',LEATHER,13)
        top = [(left-2*s,1250),(right+3*s,1265),(right,1225),(left,1220)]
        inset_patch(f,'Kite flight pouch flap',top,lambda x,y: face(x,y)+13,'hips',LEATHER*1.12,3.7)
        stud(f,'Kite flight pouch catch',(x,1228,float(face(x,1228))+17),4.2,'hips',BRASS if alt else STEEL)
        if not alt:
            bands = [(1056.,s*119,74,102,-91,0),(1050.,s*120,79,107,-94,.2),
                     (1024.,s*120,77,104,-92,.85),(1019.,s*120,73,102,-90,1)]
            ring(f,'Kite thigh webbing',bands,f.leg_weights(j),material(LEATHER*.87),29,8,power=2.14)
            buckle(f,'Kite thigh strap',(x+8*s,1037,112),9.1,7.7,f.leg_weights(j),STEEL,2.0)


def dress(f,alt):
    stiff(f,alt)
    hands(f,alt)
    collar(f,alt)
    crown(f,alt)
    if alt:
        cape(f)
        storm_tails(f)
        goggle_hardware(f)
    else:
        scarf(f)
