"""Tailored race leathers, replaced protective panels and grounded gear attachment."""
from pathlib import Path

import numpy as np

from kit import Grid, torus, tube
from .cut import mix, path, ring, lined
from .jet_boots import boot
from .jet_coat import jacket, long_coat, vapor_scarf
from .jet_hair import hairstyle
from .jet_hands import hands
from .jet_trim import AQUA, CALICO, GLASS, INK, LEATHER, PLUM, STEEL, VIOLET
from .jet_trim import buckle, cloth, dye, patch, rivet, skin, tape, twill
from .pigment import source
from .sal import fade, g


def fit(f,x,y):
    row = f.ground-y/(f.k*1000)
    l,r,a,b,p = f.body.at(row)
    w = (r-l)*f.k*500
    zf,zb = f.Z(a)*1000,f.Z(b)*1000
    u = np.clip(abs(x)/np.maximum(w,1),0,.99)
    return .5*(zf+zb+(zf-zb)*(1-u**p)**(1/p))


def race_suit(f,alt,ref,weights):
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        near = fade(t.N[...,2],.06,.61)
        base = twill(ref,t,alt,'torso',INK*1.18 if alt else INK)
        rib = g(abs(x)-78-.093*(y-1460),2.35)*fade(y,1130,1300)*fade(y,1640,1537)
        mid = g(x,3.4)*fade(y,1315,1430)
        return mix(base,cloth(t,PLUM*1.07),(.6*rib+.68*mid)*near)

    shirt = f.torso(name='Jet race vest',paint=paint,seg=42,step=7.)
    x,y,z = np.moveaxis(shirt.P*1000,-1,0)
    fold = 2.9*np.sin(.085*y+.085*x)*g(y-1367,118)+2.4*np.sin(.091*y-.026*z)*g(y-1515,83)
    shirt.P[...,2] += .001*np.sign(z)*fold
    shirt.P[...,0] *= 1+.116*fade(y,1320,1133)
    shirt.P[...,1] -= (.022 if alt else .020)*g(x,53)*fade(z,7,48)*fade(y,1579,1755)
    if alt:
        throat_yoke = fade(y,1594,1747)*fade(z,4,38)
        shirt.P[...,2] += .001*throat_yoke*(12.1+21.8*g(x,48))
        binding = shirt.P[1]*1000
        facing = np.flatnonzero(binding[:,2]>37)
        front = binding[facing]
        path(f,'Jet fitted shirt neck binding',front+[0,.9,1.5],1.38,dye(LEATHER*1.14),
             weights,n=len(front),seg=6)

    def zip_depth(x,y):
        return float(fit(f,x,y))+5.+(32.9*fade(y,1582,1737) if alt else 0.)

    top = 1695 if alt else 1717
    zipline = [(0,y,zip_depth(0,y)) for y in np.linspace(top,1286,29)]
    path(f,'Jet undertunic zip leather',zipline,4.4,dye(LEATHER*.84),weights,n=31,seg=8)
    rivet(f,'Jet zipper top stop',(0,top-2,zip_depth(0,top-2)+2.6),2.78,weights)
    for i,y in enumerate(np.linspace(1328,top-11,23)):
        x = 1.6*(-1)**i
        rivet(f,'Jet zip metal',(x,y,zip_depth(x,y)+2.3),1.94,weights)
    if alt:
        for j,y in enumerate((1594,1518,1449)):
            for s in (-1,1):
                a = np.linspace(9,109,17)
                h = y+a*.11+3.2*np.sin(a*.058)
                z = fit(f,a*s,h)+9.2
                p = np.stack([a*s,h,z],-1)
                path(f,'Jet chest tie leather',p,7.8,dye(LEATHER*1.1),weights,n=18,seg=11,up=(0,0,1),flat=.45)
                path(f,'Jet ghost harness inlay',p+[0,1.3,4.8],3.2,dye(AQUA*.88),
                     weights,n=17,seg=8,up=(0,0,1),flat=.48)
            buckle(f,'Jet chest lock',(0,y+3,float(fit(f,0,y))+18.5),11.8,8.4,weights,STEEL,2.31)
    else:
        path(f,'Jet garment zip pull',[(0,1649,float(fit(f,0,1649))+10),
             (-7,1628,float(fit(f,-7,1628))+13)],2.65,dye(STEEL,True),weights,n=9,seg=7)


def arms(f,alt,ref):
    for j,side in enumerate((-1,1)):
        w = f.arm_weights(j)
        x,y,z = f.joints[f'wrist{j}'][0]*1000
        elbow = f.joints[f'hand{j}'][0][1]*1000
        shoulder = f.joints[f'arm{j}'][0][1]*1000
        rows = [(shoulder+77,x-side*51,1,z+5,z-5,0),(shoulder+60,x-side*29,34,z+38,z-46,.065),
                (shoulder+36,x-side*15,52,z+52,z-61,.13),
                (shoulder-39,x,61,z+53,z-65,.24),(shoulder-103,x+side*2,52,z+47,z-54,.33),
                (elbow+69,x,50,z+47,z-49,.47),(elbow+23,x,44,z+41,z-43,.56),
                (elbow-21,x,49,z+47,z-47,.64),(elbow-73,x,47,z+44,z-43,.71),
                (elbow-85,x,43,z+41,z-40,.82),(elbow-89,x,38,z+39,z-37,1)]
        def contour(x,y,z,a,v):
            ridge = (5.7*np.sin(.127*(y-elbow)+3.1*a)+2.74*np.cos(.09*y-6*a))*g(y-elbow-14,96)
            ridge += 3.8*g(y-elbow+74-6*np.sin(a),9.7)*np.cos(3*a)
            x += ridge*np.sin(a)
            z += ridge*np.cos(a)
            y += 8.7*np.sin(a-.31)*fade(v,.64,1)

        def sleeve(t):
            a,v = t.get('a'),t.get('v')
            x,y,z = np.moveaxis(t.P*1000,-1,0)
            stripe = np.floor((a+np.pi)*3.0)+np.floor((y+3.8*np.sin(a))*.081)
            low,high = ((.42,.61) if alt else (.15,.33))
            checked = (stripe%2)*fade(v,low,low+.015)*fade(v,high,high-.014)
            fadeout = .83+.09*np.sin(a-.67)*np.sin(y*.091)
            base = twill(ref,t,alt,'arm',PLUM*.77 if not alt else VIOLET*.90)
            welt = .44*g(v-low,.014)+.37*g(v-high,.014)
            return mix(base,cloth(t,CALICO),fadeout*checked+.16*welt)

        shell = ring(f,'Jet padded racing sleeve',rows,w,sleeve,
                     27,13.4,power=2.40,shape=contour,density=1.21)
        arm = [(elbow-67,x,38,z+38,z-36,0),(elbow-105,x,37,z+40,z-35,.17),
               (y+100,x,36,z+38,z-32,.37),(y+45,x,30,z+29,z-26,.74),
               (y+5,x,24,z+24,z-24,.94),(y-8,x,24,z+24,z-24,1)]
        ring(f,'Jet forearm skin',arm,w,lambda t: skin(t,alt),33,9,power=2.21,density=1.11)
        for edge in (-3,-1):
            path(f,'Jet sleeve rolled binding',shell.P[edge]*1000,1.72,
                 dye(PLUM*1.39 if not alt else VIOLET*.75),w,n=32,seg=6)
        cuff = [(y+25,x,25,z+28,z-28,0),(y+19,x,33,z+33,z-32,.20),
                (y-1,x,31,z+31,z-29,.88),(y-7,x,25,z+27,z-25,1)]
        def fitted_cuff(x,y,z,a,v):
            y += 5.3*np.sin(a+.48)

        def cuff_paint(t):
            a,v = t.get('a'),t.get('v')
            stitch = (.40*g(v-.26,.045)+.31*g(v-.80,.049))*fade(np.cos(a*25),.27,.96)
            return mix(cloth(t,LEATHER*.83),cloth(t,CALICO*.86),stitch)

        c = ring(f,'Jet glove cuff leather',cuff,w,cuff_paint,28,6,power=2.51,shape=fitted_cuff)
        for a in (c.P[1],c.P[-2]):
            path(f,'Jet doubled glove binding',a*1000,1.10,dye(PLUM*1.23),w,n=len(a),seg=6)
        for i in (8,11,17,20):
            point = c.P[4,i]*1000
            radial = point-np.array([x,point[1],z])
            axis = radial/np.linalg.norm(radial)
            rivet(f,'Jet glove closure stud',point+1.8*axis,2.46,w,axis=axis,hue=STEEL*1.16)
        buckle(f,'Jet wrist cinch',(x+side*3,y+10,z+35),8.7,6.8,w,STEEL,1.86)
        if alt:
            spark_sleeve(f,x,y,z,elbow,w)
        shoulders(f,side,x,shoulder,z,w,alt)


def spark_sleeve(f,x,y,z,elbow,weights):
    for i in range(10):
        a,v = np.meshgrid(np.linspace(i*.628+.101,(i+1)*.628-.102,6),np.linspace(0,1,13))
        radius = 45+16*v+3.7*np.sin(7*a+5*v)
        p = np.stack([x+radius*np.sin(a),elbow-75+(y+13-(elbow-75))*v+9.5*np.cos(16*a)*v*v,
                      z+radius*np.cos(a)],-1)*.001

        def weave(t):
            a,v = t.get('a'),t.get('v')
            filament = g(v-.87,.04)*.28+.19*np.sin(69*a+18*v)**2
            return (GLASS*.68+CALICO*.32)*(.38+filament)[...,None]

        f.add(Grid('Jet ghost gauze',p,bones=weights,paint=weave,tags=('lining',),
                   attrs=dict(a=a,v=v),crease=101,density=.78))


def shoulders(f,side,x,y,z,weights,alt):
    u,v = np.meshgrid(np.linspace(-1,1,17 if alt else 21),np.linspace(0,1,19 if alt else 23))
    xx = x+side*(-41+98*v)
    yy = y+65-25*v-34*abs(u)**2.25+9.1*np.sin(v*np.pi)
    zz = z+u*(58-10*v)
    p = np.stack([xx,yy,zz],-1)*.001

    def paint(t):
        u,v = t.get('u'),t.get('v')
        val = (np.floor((u+1)*4)+np.floor(5*v))%2
        edge = fade(abs(u),.59,.99)
        hide = cloth(t,VIOLET if alt else PLUM*.89)
        stitch = g(abs(u)-.84,.028)*fade(np.cos(75*v),.22,.82)
        return mix(hide,cloth(t,CALICO*.9),.87*val*(1-edge)*(0.71 if alt else 1)+.34*stitch)

    shell = Grid('Jet shoulder leather applique',p,bones=weights,paint=paint,flip=side<0,
                 attrs=dict(u=u,v=v),crease=97,density=1.23)
    f.add(shell)
    lined(f,shell,0x302936,2.6)
    for edge in (p[:,-1],p[:,0]):
        path(f,'Jet shoulder saddle seam',edge*1000,1.6,dye(PLUM*1.35),weights,n=24,seg=6)
    for row,col in ((4,2),(4,-3),(-4,2),(-4,-3)):
        rivet(f,'Jet padded shoulder snap',p[row,col]*1000+[0,2.0,0],2.8,weights,axis=(0,1,0))
    if alt:
        for k in range(3):
            bend = [(x+side*24,y+43-19*k,z-27+6*k),(x+side*62,y+45-20*k,z-39+4*k),
                    (x+side*(115-11*k),y+70-26*k,z-61+7*k)]
            p = np.array(bend)*.001
            f.add(tube('Jet ghost shoulder splint',p,np.array([[.017,.004],[.013,.006],[.001,.001]]),
                       15,n=19,up=(0,1,.7),bones=weights,paint=dye(GLASS*.83),crease=97,density=1.19))
            rivet(f,'Jet shoulder lock',p[0]*1000+[0,2.5,2.0],3.8,weights,axis=(0,.7,.71))


def pants(f,alt,ref):
    def paint(t):
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        val = twill(ref,t,alt,'leg',INK*1.06 if alt else PLUM*.64)
        val = mix(val,cloth(t,INK),.87*fade(y,965,1131))
        u = abs(x)-120
        chevron = (g(u-20+.095*(y-908),8.1)*fade(y,681,754)*fade(y,1121,1042)
                   +g(u-19-.056*(y-517),7.3)*fade(y,348,432)*fade(y,619,565))
        stripe = chevron*fade(t.N[...,2],-.28,.56)
        bands = (g(y-745+1.7*u,16)+.75*g(y-536-1.2*u,13))*fade(abs(u),46,28)
        return mix(val,cloth(t,CALICO*(.77 if alt else .90)),.91*(bands if alt else stripe))
    start = len(f.grids)
    f.legs(paint=paint,seg=25,side_find=False,power=2.22)
    for j,leg in enumerate(f.grids[start:]):
        x,_,z = f.joints[f'foot{j}'][0]
        _,knee,_ = f.joints[f'knee{j}'][0]
        front,calf = leg.P[...,2]-z,leg.P[...,1]-(knee-.138)
        y = leg.P[...,1]
        width = 1-.21*g(y-knee,.078)+.11*g(calf,.076)
        fold = .0057*g(y-knee-.027,.067)*np.sin(183*y+18*leg.P[...,0])
        fold += .0049*g(y-.930,.101)*np.sin(141*y-38*leg.P[...,0])
        leg.P[...,0] = x+(leg.P[...,0]-x)*width
        leg.P[...,2] += front*(.12*g(y-.907,.091)+.085*g(calf,.069))
        leg.P[...,2] += fold*fade(front,.012,.046)
        narrow = fade(leg.P[...,1],.429,.311)*.52
        hip = fade(leg.P[...,1],1.041,1.128)
        leg.P[...,0] += ((leg.P[...,0]-x)*.14- .012*np.sign(x))*hip
        leg.P[...,1] += .022*hip
        leg.P[...,2] += (leg.P[...,2]-z)*hip*.066
        leg.P[...,0] += (x-leg.P[...,0])*narrow
        leg.P[...,2] += (z-leg.P[...,2])*narrow
        leg.P[...,1] = np.maximum(leg.P[...,1],.053)
        boot(f,j,alt)
        pockets(f,leg,j,alt)


def pockets(f,leg,j,alt):
    side = 1 if j else -1
    weights = f.leg_weights(j)
    section = leg.P
    rows = section[np.rint(np.linspace(8,25,13)).astype(int)]*1000
    center = np.argmax(rows[0,:,2])
    indices = (center+np.arange(-2,4)+side*2)%(rows.shape[1]-1)
    choices = rows[:,indices].copy()
    choices[...,2] += 3.4
    choices[...,1] += np.linspace(0,6,choices.shape[1])[None]
    f.add(Grid('Jet stitched thigh pocket',choices*.001,bones=weights,paint=dye(PLUM*1.12 if alt else LEATHER*.96),
               crease=97,density=.72))
    path(f,'Jet thigh pocket welt',choices[0]+[0,0,1.35],1.72,dye(CALICO*.71),
         weights,n=8,seg=6)
    for point in (choices[1,0],choices[1,-1]):
        rivet(f,'Jet thigh pocket stay',point+[0,0,1.5],2.7,weights)


def belt(f,alt,weights):
    rows = [(1332,0,132,143,-116,0),(1327,0,140,148,-123,.17),
            (1281,0,139,154,-120,.83),(1276,0,131,150,-118,1)]
    b = ring(f,'Jet leather waist belt',rows,weights,dye(LEATHER*.84),44,8,power=2.57,density=1.11)
    for i in (1,-2):
        path(f,'Jet belt binding',b.P[i]*1000,1.65,dye(PLUM*1.22),weights,n=43,seg=6)
    if alt:
        p = [(-17,1321,154),(18,1320,154),(1,1291,161),(-17,1321,154)]
        path(f,'Jet triangle lock',p,3.4,dye(STEEL,True),weights,n=14,seg=8)
        rivet(f,'Jet buckle pin',(0,1308,159),3.7,weights)
    else:
        buckle(f,'Jet racing buckle',(0,1307,158),19.2,14.0,weights,STEEL,2.93)
    for side in (-1,1):
        x = side*(103 if alt else 111)
        tape(f,'Jet drop strap',(x,1259,129),12,34,'hips')
        buckle(f,'Jet drop strap',(x,1252,135),8.8,7.3,'hips')
        f.add(torus('Jet belt ring',np.array([x,1217,134])*.001,(0,.16,.98),
                    .016,.0028,29,9,bones='hips',paint=dye(STEEL,True),density=.81))


def wear(f,alt):
    ref = source(Path(__file__).resolve().parents[3]/'art/drivers/machwraith-costume.png',(1312,1199))
    weights = f.trunk_weights()
    race_suit(f,alt,ref,weights)
    arms(f,alt,ref)
    hands(f,alt)
    pants(f,alt,ref)
    jacket(f,alt)
    belt(f,alt,weights)
    hairstyle(f,alt)
    if alt:
        long_coat(f)
    else:
        vapor_scarf(f)
