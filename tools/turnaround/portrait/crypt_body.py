"""Bubba's wrestling build, wrapping tape and exposed skin anatomy."""
import numpy as np

from .crypt_material import CALICO, RUBBER, VIOLET, cloth, fire, flesh
from .cut import mix, ring
from .muck_surface import noise
from .sal import fade, g

TORSO = [
    (1657, 195, 116, -202), (1645, 242, 131, -204), (1627, 294, 156, -208),
    (1589, 354, 195, -215), (1537, 363, 233, -217), (1484, 344, 257, -212),
    (1421, 320, 257, -203), (1374, 310, 265, -201), (1315, 309, 276, -204),
    (1257, 313, 278, -211), (1191, 323, 274, -216), (1112, 326, 269, -210),
    (1036, 319, 245, -200), (969, 298, 212, -181), (907, 265, 175, -149)
]


def harness_weights(p,_):
    x,y,_ = np.moveaxis(p*1000,-1,0)
    h = 2087-y
    spine = fade(h,622,760)
    hips = fade(h,913,1050)
    clav = fade(abs(x),252,359)*g(h-494,98)*.53
    return {'chest':(1-spine)*(1-clav),'clavicle0':(1-spine)*clav*(x<0),
            'clavicle1':(1-spine)*clav*(x>=0),'spine':spine*(1-hips),'hips':spine*hips}


def chest_relief(x,y,z,c):
    u = abs(x)
    front = fade(c,.10,.76)
    pectoral = 40*g(u-126,117)*g(y-1519-.13*u,83)
    pectoral -= 9*g(u-114,104)*g(y-1452-.14*u,23)
    groove = 11*g(x,26)*g(y-1564,101)+9*g(x,13)*g(y-1307,16)
    oblique = 14*g(u-204,71)*g(y-1330,100)
    belly = 23*g(x+6,153)*g(y-1264,104)-6*g(u-71,90)*g(y-1181+.11*u,25)
    collar = 8*g(y-1619+.12*u,26)*g(u-95,144)
    back = fade(c,-.07,-.78)
    scapula = 20*g(u-137,83)*g(y-1549-.11*u,105)+12*g(u-186,55)*g(y-1448,125)
    return front*(pectoral-groove+oblique+belly+collar)-back*(scapula-8*g(x,23)*g(y-1500,151))


def torso_fit(f):
    """Fit cloth before baking the continuous head and torso skin."""
    rows = [(y,0,w,front,rear,i/(len(TORSO)-1)) for i,(y,w,front,rear) in enumerate(TORSO)]

    def shape(x,y,z,a,v):
        z += chest_relief(x,y,z,np.cos(a))*fade(y,1658,1610)

    fit = ring(f,'fitting shell',rows,'chest',f.cloth(0x222222),54,11,shape=shape)
    assert f.grids.pop() is fit
    return fit


def arms(f, alt):
    skin = flesh(alt)
    for side in (-1,1):
        j = int(side>0)
        weights = f.arm_weights(j)
        x,wrist,z = f.joints[f'wrist{j}'][0]*1000
        elbow = f.joints[f'hand{j}'][0][1]*1000
        shoulder = f.joints[f'arm{j}'][0][1]*1000
        rows = [
            (shoulder+97,x-side*44,20,z+35,z-41,0),
            (shoulder+61,x-side*25,68,z+74,z-70,.04),
            (shoulder+20,x-side*9,110,z+107,z-118,.095),
            (shoulder-43,x,116,z+120,z-115,.17),
            (shoulder-104,x+side*2,109,z+109,z-103,.25),
            (elbow+134,x+side*1,109,z+109,z-96,.34),
            (elbow+77,x,92,z+103,z-86,.42),
            (elbow+24,x,85,z+86,z-78,.48),
            (elbow-29,x,80,z+76,z-76,.57),
            (elbow-78,x,91,z+82,z-81,.65),
            (wrist+200,x,87,z+79,z-77,.73),
            (wrist+139,x,69,z+68,z-62,.82),
            (wrist+83,x,56,z+60,z-57,.90),
            (wrist+36,x,47,z+48,z-45,.95),
            (wrist-11,x,38,z+40,z-38,1)
        ]
        rows.sort(reverse=True)

        def anatomy(xx,y,zz,a,v):
            s,c = np.sin(a),np.cos(a)
            biceps = 17*g(y-elbow-114,72)*fade(c,.23,.85)
            triceps = 15*g(y-elbow-90,101)*fade(c,-.17,-.85)
            ditch = 11*g(y-elbow+.08*(xx-x)*side,17)*fade(c,.30,.86)
            flexor = 10*g(y-elbow+100,68)*fade(c,.01,.79)
            extensor = 9*g(y-elbow+91,72)*fade(s*side,.25,.80)
            xx += s*(extensor+.31*biceps)
            zz += c*(biceps+triceps-ditch+flexor)
            yy = y+9*np.sin(2*a)*g(y-elbow,58)
            y[:] = yy

        def paint(t):
            x,y,z = np.moveaxis(t.P*1000,-1,0)
            base = skin(t)
            fresh = g(y-elbow-105,135)*fade(np.cos(t.get('a')),-.25,.53)
            soot = .25*noise(x,y,z,.029)+.17*noise(x,y,z,.091)
            if alt:
                fade_tattoo = np.minimum(.38,(.31+soot)*fresh)
                return mix(base,np.array([.409,.297,.245]),fade_tattoo)
            u = (t.get('a')-.49*side)*.62
            v = (y-elbow-15)/258
            flame = fire(u,v,side)*fade(v,.04,.27)*fresh
            return mix(base,VIOLET*.72,.66*flame+np.maximum(0,.18*soot))

        surface = ring(f,'Bubba arm skin',rows,weights,paint,36,15,shape=anatomy,density=1.22)
        wrap_arm(f,surface,alt,wrist,weights)


def wrap_arm(f, surface, alt, wrist, weights):
    a = surface.attrs['a'][0]
    stations = surface.P[...,1].mean(1)*1000-wrist
    measure = surface.P*1000
    strip = np.linspace(0,1,6)
    y,a = np.meshgrid(strip,a,indexing='ij')
    count = 7 if alt else 8
    for i in range(count):
        base = 12+i*27.9
        cyl = base+45*y+11*np.sin(a+.54*i)+3.8*np.sin(a*2+i*1.42)
        p = np.empty(a.shape+(3,))
        for k in range(p.shape[1]):
            for j in range(3):
                p[:,k,j] = np.interp(cyl[:,k],stations[::-1],measure[::-1,k,j])
        outside = (3.0+4.0*np.sin(y*np.pi)+2.5*g(y-.89,.17))*(1+.17*np.sin(a*12+i))
        p[...,0] += np.sin(a)*outside
        p[...,2] += np.cos(a)*outside
        col = CALICO*(.94+.04*np.sin(i*11.8))

        def paint(t,col=col):
            wear = .74+.26*fade(t.v,.01,.23)*fade(t.v,1,.81)
            return cloth(t,col,.94,1.11)*wear[...,None]

        from kit import Grid
        f.add(Grid('wrist wrap canvas',p*.001,wrap=True,bones=weights, paint=paint,crease=84,density=.65))


def legs(f,alt):
    skin = flesh(alt)
    for j,sign in enumerate((-1,1)):
        weights = f.leg_weights(j)
        x = f.joints[f'foot{j}'][0][0]*1000
        z = f.joints[f'foot{j}'][0][2]*1000
        ankle = f.joints[f'foot{j}'][0][1]*1000
        knee = f.joints[f'shin{j}'][0][1]*1000
        rows = [
            (1061,x*.91,120,z+246,z-165,0),
            (1014,x*.94,139,z+240,z-174,.09),
            (947,x*.98,156,z+232,z-173,.18),
            (876,x*1.025,149,z+221,z-168,.29),
            (806,x,141,z+208,z-153,.38),
            (731,x,121,z+195,z-138,.46),
            (knee+13,x,98,z+172,z-127,.56),
            (knee-52,x,89,z+146,z-113,.63),
            (knee-125,x,101,z+132,z-120,.71),
            (knee-181,x,106,z+129,z-126,.78),
            (ankle+158,x,94,z+110,z-111,.89),
            (ankle+73,x,73,z+90,z-90,.97),
            (ankle+22,x,67,z+87,z-82,1)
        ]

        def anatomy(xx,y,zz,a,v):
            c,s = np.cos(a),np.sin(a)
            front = fade(c,.18,.78)
            lateral = abs(xx-x)
            quad = g(lateral-63,.9*47)*g(y-827,95)
            xline = 37-12*fade(y,811,711)
            groin = g(lateral-xline,13)*g(y-798,116)
            calf = g(y-493,90)*(g(lateral-26,35)+.49*g(lateral-53,28))
            yy = 12*g(y-knee,26)*np.cos(2*a)
            zz += front*(24*quad-10*groin+12*g(y-knee,43))
            zz -= fade(c,-.08,-.80)*18*calf
            xx += s*5*calf
            y += yy

        def paint(t):
            x,y,z = np.moveaxis(t.P*1000,-1,0)
            bruise = .16*fade(noise(x,y,z,.019),-.11,.63)*g(y-718,86)
            skin_c = skin(t)
            dark = np.array([.311,.222,.239]) if not alt else np.array([.370,.277,.229])
            base = mix(skin_c,dark,bruise)
            undershort = fade(y,867,958)
            return mix(base,cloth(t,RUBBER*.87),undershort)

        ring(f,'Bubba leg skin',rows,weights,paint,36,19,shape=anatomy,density=1.22)
