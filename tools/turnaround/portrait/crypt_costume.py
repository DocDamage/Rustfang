"""Distressed ring wear, braces and weight-bearing fittings."""
import numpy as np

from actor import chain
from kit import Grid, plate, torus
from .crypt_body import arms, harness_weights, legs, torso_fit
from .crypt_boots import buckle, footwear
from .crypt_hair import hair, horns, pixels
from .crypt_hands import hands
from .crypt_material import CALICO, LEATHER, RUBBER, STEEL, VIOLET, WINE, bone, cloth, fire, iron
from .crypt_shoulders import armor
from .cut import fabric, lined, mix, path, ring
from .muck_surface import noise
from .sal import fade, g


def contact(p,x,y,back=False):
    n = p.shape[1]//2
    heights = p[:,n,1]
    row = np.interp(y,heights[::-1],np.arange(len(heights))[::-1])
    i = min(int(row),len(heights)-2)
    level = p[i]*(i+1-row)+p[i+1]*(row-i)
    if back:
        quarter = level.shape[0]//4
        visible = np.concatenate([level[:quarter+1],level[-quarter:]])
    else:
        visible = level[n-n//2:n+n//2+1]
    order = np.argsort(visible[:,0])
    return np.interp(x,visible[order,0],visible[order,2])


def singlet(f,sample,skin):
    shell = skin.P*1000
    a,v = np.meshgrid(np.linspace(-1,1,44),np.linspace(0,1,28))
    u = abs(a)
    x = a*(194+109*fade(v,.16,.77)-21*fade(v,.88,1))
    y = (1441+205*u**3.2)*(1-v)+(1139+46*u+23*np.sin(a*25)+8*np.cos(a*51))*v
    y += 10*np.sin(a*9+v*9)*fade(v,.02,.94)
    depth = np.array([contact(shell,cx,cy) for cx,cy in zip(x.flat,y.flat)]).reshape(x.shape)
    z = depth+9.1+9*np.sin(v*np.pi)+7*g(v-.67-.24*u,.065)
    z += (6*np.cos(a*20+v*9)+3*np.sin(a*34-v*14))*fade(v,.17,.95)

    def paint(t):
        u,v = t.get('a'),t.get('v')
        color = cloth(t,CALICO,.97,1.15)
        mark = sample(300+74*u,129+70*v-35*abs(u)**2)
        pigment = fade(mark[...,2]-mark[...,1],.034,.125)*fade(abs(u),.80,.48)
        pigment *= fade(v,.12,.32)*fade(v,.94,.75)
        return mix(color,cloth(t,VIOLET*.71,.92,.89),.89*pigment)

    weights = harness_weights
    garb = Grid('Bubba torn singlet',np.stack([x,y,z],-1)*.001,paint=paint,bones=weights,
                crease=119,attrs=dict(a=a,v=v),tags=('lining',),density=1.22)
    f.add(garb)
    lined(f,garb,0x887561,2.7)
    path(f,'singlet folded neck binding',garb.P[0]*1000,4.9,lambda t:cloth(t,CALICO*.91,.84,1.21),
         weights,n=62,seg=6,up=(0,0,1))
    a,v = np.meshgrid(np.linspace(-1,1,27),np.linspace(0,1,13))
    x = a*(207+75*v)
    y = (1462+165*abs(a)**1.7)*(1-v)+(1145+22*np.sin(a*23)+11*np.cos(a*51))*v
    z = np.array([contact(shell,cx,cy,back=True) for cx,cy in zip(x.flat,y.flat)]).reshape(x.shape)
    z -= 8.5+5*np.sin(a*19+v*8)*np.sin(v*np.pi)
    rear = Grid('Bubba torn singlet back',np.stack([x,y,z],-1)*.001,bones=weights,flip=True,
                paint=lambda t:cloth(t,CALICO*.89,.86,1.11),tags=('lining',),crease=91,density=1.02)
    f.add(rear)


def harness(f,shell,alt):
    p = shell.P*1000
    weight = harness_weights
    for side in (-1,1):
        front = [(side*x,y,contact(p,side*x,y)+lift)
                 for x,y,lift in [(225,1640,10),(224,1613,9),(220,1532,11),(230,1456,14),(239,1386,12)]]
        back = [(side*x,y,contact(p,side*x,y,back=True)-9)
                for x,y in [(223,1636),(160,1557),(94,1468),(12,1426),(-94,1340),(-178,1252)]]
        if alt:
            front = [(side*x,y,contact(p,side*x,y)+lift)
                     for x,y,lift in [(215,1645,9),(224,1601,9),(166,1557,10),
                                      (106,1524,9),(31,1490,13),(-118,1447,9),(-234,1360,10)]]
        front[:0] = [(side*327,1646,92),(side*274,1638,contact(p,side*274,1638)+12)]
        back[:0] = [(side*325,1648,-237),(side*264,1633,contact(p,side*264,1633,back=True)-15)]
        for points in (front,back):
            path(f,'ring harness leather',points,28 if not alt else 24,
                 lambda t:cloth(t,LEATHER*.92,.38,.82),weight,n=36,seg=9,up=(0,0,1),flat=.28)
            for off in (-17,17):
                edge = [(x+off,y,z+5 if points is front else z-8) for x,y,z in points]
                path(f,'harness stitch cord',edge,1.6,lambda t:cloth(t,CALICO*.49,.68,.51),
                     weight,n=28,seg=4,up=(0,0,1))
        if not alt or side<0:
            for lift in (0,44) if not alt else (0,):
                x,y,z = front[4]
                buckle(f,'harness brace',(x,y-lift,z+10),23,17,weight)
    ring_center = (0,1423,contact(p,0,1423,back=True)-26)
    f.add(torus('back tie ring',np.array(ring_center)*.001,(0,.09,-1),.040,.0061,30,10,
                bones='chest',paint=iron,density=.91))
    if alt:
        for j in range(4):
            y = 1518-j*43
            x = 6*np.sin(j*7.1)
            z = contact(p,x,y,back=True)-35
            for side in (-1,1):
                points = [(x+27*side,y+18,z+7),(x+18*side,y+12,z+2),
                          (x+4*side,y-8,z-2),(x,y-19,z)]
                path(f,'spine bone link',points,[9.3,10.4,12,6],bone,'chest',n=12,seg=9)


def belt(f,alt):
    weights = 'hips'
    rows = [(1142,0,318,272,-217,0),(1136,0,330,285,-228,.11),
            (1119,0,337,297,-241,.31),(1076,0,334,293,-236,.76),
            (1049,0,322,282,-225,1)]
    belt = ring(f,'wrestler belt leather',rows,weights,
                lambda t:cloth(t,LEATHER*(.97 if alt else .80),.38,1.1),53,13,power=2.28)
    for r in (1,-2):
        path(f,'wrestler belt leather edge',belt.P[r]*1000,2.9,
             lambda t:cloth(t,LEATHER*1.16,.56,.61),weights,n=49,seg=5,up=(0,1,0))
    for a in np.linspace(-np.pi,np.pi,16,endpoint=False):
        c,s = np.cos(a),np.sin(a)
        p = np.array([338*s,1104,29+266*c])
        n = np.array([s,0,c])
        path(f,'belt binding rivet',[p,p+13*n],6.3,iron,weights,n=5,seg=9)
    for side in (-1,1):
        u = np.array([side*255,1054,237])
        v = np.array([side*263,998,245])
        path(f,'belt ring leather keeper',[u,u+[5*side,-23,14],v],16.5,
             lambda t:cloth(t,LEATHER*.85,.24,.66),weights,n=16,seg=10,flat=.33)
        f.add(torus('belt tie ring',v*.001,(.44*side,.17,1),.027,.0056,29,9,bones='hips',
                    paint=iron,density=.98,squash=1.04))
    if alt:
        skull(f,'belt skull bone',(0,1091,300),1.13,weights)
    else:
        plate_buckle(f,(0,1100,297),weights)


def skull(f,name,center,size,weights):
    x,y,z = center
    outline = [(-44,28),(-27,45),(-9,38),(8,39),(31,43),(43,23),(40,4),
               (24,-9),(18,-32),(9,-43),(2,-36),(-5,-47),(-18,-32),(-22,-11),(-38,0)]

    def place(u,v,w):
        socket = g(abs(u)-19,10)*g(v-11,10)+.79*g(u,5)*g(v+5,8)
        face = z+size*(w+11*g(u,28)*g(v-13,27)-11*socket)
        return np.stack([x+size*u,y+size*v,face],-1)*.001

    def pigment(t):
        u,v = np.moveaxis(t.get('px'),-1,0)
        orbital = g(abs(u)-19,10)*g(v-11+u*.19,8)
        nasal = g(u,4.9)*g(v+6,7)
        cavities = fade(orbital+.81*nasal,.19,.62)
        return mix(bone(t),np.array([.112,.075,.062]),cavities*.95)

    f.add(plate(name,outline,12,place,rise=19,n=64,rings=7,bones=weights,paint=pigment,
                crease=104,density=1.28))


def plate_buckle(f,center,weights):
    x,y,z = center
    o = [(-64,19),(-43,42),(47,40),(66,19),(66,-22),(44,-39),(-45,-42),(-66,-23)]
    def place(u,v,w):
        return np.stack([u+x,v+y,w+z+.0013*u*u],-1)*.001
    def pigment(t):
        u,v = np.moveaxis(t.get('px'),-1,0)
        blaze = fire(u/48,(v+32)/65)*fade(abs(u),49,35)*fade(v,-32,-25)
        actual = mix(cloth(t,RUBBER,.13,1.14),cloth(t,VIOLET*.83,.17,.79),blaze)
        return mix(actual,iron(t),fade(t.get('ring'),.62,.79))
    f.add(plate('championship buckle',o,13,place,bevel=.87,rise=12,n=50,rings=6,
                bones=weights,paint=pigment,crease=93,density=1.28))
    for a,b in [(-50,-24),(-50,24),(50,-24),(50,24)]:
        p = np.array([x+a,y+b,z+26])
        path(f,'buckle cap bolt',[p,p+[0,0,6]],4.9,iron,weights,n=4,seg=9)


def panels(f,alt):
    for i,(a0,a1,hem) in enumerate([(-1.61,-.21,825),(-.49,.49,600),(.21,1.61,825),
                                   (1.42,2.85,820),(2.56,3.72,647),(3.51,4.89,817)]):
        a,v = np.meshgrid(np.linspace(a0,a1,21),np.linspace(0,1,15))
        direction=(a0+a1)/2
        u = (a-direction)/((a1-a0)*.5)
        s,c = np.sin(a),np.cos(a)
        x = (310+51*np.sin(v*np.pi*.83)+11*np.sin(a*14+v*2))*s
        z = 29+(261+70*v+16*np.sin(a*15-v*4)*np.sin(v*np.pi))*c
        y = (1068+8*np.cos(a*5))*(1-v)+(hem+45*u*u+29*np.sin(a*29)+9*np.cos(a*69))*v
        dynamic = i in (1,4) or (alt and i in (0,2))
        x += .9*alt*v*v*np.sin(a)*41
        col = WINE if alt else VIOLET*.38

        def paint(t,col=col,i=i):
            u,v = t.get('u'),t.get('v')
            base = cloth(t,col,.87,1.21)
            if alt:
                edge = g(abs(u)-.23-.35*v,.10)*fade(v,.09,.38)*fade(v,.88,.58)
                eye = g(abs(u)-.24,.13)*g(v-.41,.07)
                haunt = (.63*edge+g(u,.125)*g(v-.65,.18))*(1-.85*eye)
                return mix(base,cloth(t,CALICO*.81,.68,.99),.89*haunt*(i==1))
            lick = fire(u,1-v)*fade(abs(u),1,.82)
            return mix(base,cloth(t,VIOLET*.89,.66,.89),.87*lick)

        if dynamic:
            route = [(313*np.sin(direction),1070,29+274*np.cos(direction)),
                     (336*np.sin(direction),(1068+hem)/2,29+310*np.cos(direction)),
                     (352*np.sin(direction),hem,29+334*np.cos(direction))]
            label = f'kilt {i}'
            weights = chain(f,[label+' root',label+' hem'],'hips',[pixels(f,p) for p in route],
                            'cloth',-1 if np.sin(direction)<0 else 1,.71 if alt else .80)
        else:
            weights = f.skirt_weights(532,685,.47)
        mesh = Grid('Bubba torn ring panel',np.stack([x,y,z],-1)*.001,bones=weights,paint=paint,
                    attrs=dict(u=u,v=v),tags=('lining',),crease=88,density=1.05)
        f.add(mesh)
        lined(f,mesh,0x391e29 if alt else 0x291b2f,3.5)


def dress(f,alt):
    sample = fabric('tombhaul-costume.png')
    skin = torso_fit(f)
    arms(f,alt)
    hands(f,alt)
    legs(f,alt)
    footwear(f,alt)
    armor(f,alt)
    if not alt:
        singlet(f,sample,skin)
    harness(f,skin,alt)
    belt(f,alt)
    panels(f,alt)
    if alt:
        skull(f,'chest skull bone',(0,1491,contact(skin.P*1000,0,1491)+17),1.07,'chest')
    hair(f,alt)
    horns(f,alt)
