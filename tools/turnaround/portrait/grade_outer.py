"""Rolled quarry canvas or the Excavator's riveted layered yoke."""
import numpy as np

from kit import Grid
from .cut import lined, mix, path, ring
from .grade_kit import BRASS, CLAY, DARK, DENIM, LEATHER, OCHRE, STEEL
from .grade_kit import alloy, bolt, cloth, fiber, hide, stitching
from .grade_stone import skin
from .sal import fade, g


def coat(f,ref,alt):
    u,v = np.meshgrid(np.linspace(0,1,61),np.linspace(0,1,33))
    gap = .71-.24*fade(v,.21,.77)+.18*alt*fade(v,.25,.67)
    theta = gap*(1-2*u)+np.pi*2*u
    s,c = np.sin(theta),np.cos(theta)
    y = 1541-v*(551 if alt else 621)+28*np.sin(theta-.44)*v**4
    y += 15*fade(-c,.07,.83)*fade(v,.56,.96)
    row = f.ground-y/(f.k*1000)
    left,right,near,far,power = f.body.at(row)
    girth = (right-left)*f.k*500+16+18*g(v-.26,.19)
    fold = 4.2*np.sin(9*theta+14*v)+6.2*np.sin(v*25-3.1*theta)*g(v-.81,.29)
    fold += 7.1*g(np.minimum(u,1-u)-.027,.019)*fade(v,.04,.43)
    base = .5*(f.Z(near)+f.Z(far))*1000
    span = .5*(f.Z(near)-f.Z(far))*1000+23+5.1*g(v-.35,.27)
    bottom = 4.6*np.sin(21*theta)*fade(v,.28,.93)
    centre = ((left+right)*.5-f.body.mid(row))*f.k*1000
    x = centre+(girth+fold)*np.sign(s)*abs(s)**(2/power)
    z = base+(span+fold)*np.sign(c)*abs(c)**(2/power)
    p = np.stack([x,y+bottom,z],-1)
    weights = f.trunk_weights()

    def paint(t):
        a,v = t.get('a'),t.get('v')
        u = t.get('u')
        value = fiber(ref,t,DENIM*.95 if alt else OCHRE*.91,alt,'body')
        seam = g(abs(np.sin(a))-.82,.016)*fade(v,.95,.24)+g(v-.951,.017)
        piping = g(np.minimum(u,1-u)-.021,.012)
        return mix(value,cloth(t,DARK),.21*seam+.25*piping)

    mesh = Grid('Grade quarry jacket' if not alt else 'Grade coverall jacket',p*.001,bones=weights,
                paint=paint,attrs=dict(a=theta,v=v,u=u),crease=103,density=1.33,tags=('lining',))
    f.add(mesh)
    lined(f,mesh,0x503c29 if not alt else 0x38312a,5.4)
    for side,i in ((1,0),(-1,-1)):
        e = p[:,i].copy()
        e[:,2] += 2.5
        path(f,'Grade front jacket fell seam',e,2.18,hide(LEATHER),weights,n=len(e),seg=6)
        for index in (9,16,23,29):
            bolt(f,'Grade work coat button',e[index]+[0,0,3.3],5.02,weights,hue=BRASS)
        facing(f,p if side>0 else p[:,::-1],weights,side,alt)
        pocket(f,p if side>0 else p[:,::-1],weights,side,alt)
    mantle(f,alt)


def facing(f,surface,weights,side,alt):
    t = np.linspace(0,1,19)[:,None]
    u = np.linspace(0,1,15)[None]
    row = np.interp(t[:,0],[0,.39,1],[1,6,16 if alt else 21])
    max_cols = np.interp(t[:,0],[0,.21,.28,.47,.74,1],[3.,11.,4.2,11.0,6.8,1.])
    row_i = np.round(row).astype(int)
    x = u*max_cols[:,None]
    col_i = x.astype(int)
    p = surface[row_i[:,None],col_i]+(x-col_i)[...,None]*(
        surface[row_i[:,None],col_i+1]-surface[row_i[:,None],col_i])
    p[...,1] += (3.2+6.2*np.sin(u*np.pi))*fade(t,1,.18)
    p[...,2] += 5.6+7.9*np.sin(u*np.pi*.81)*fade(t,.91,.40)
    p[...,0] += side*7.7*np.sin(u*np.pi*.92)*fade(t,.94,.36)
    u,v = np.broadcast_arrays(u,t)

    def paint(tags):
        a,r = tags.get('u'),tags.get('v')
        stitch = .52*g(a-.943,.055)*fade(np.cos(135*r),.16,.71)
        face = cloth(tags,OCHRE*.89 if alt else CLAY*1.29)
        return mix(face,cloth(tags,LEATHER*.65),stitch+.19*g(a-.086,.07))

    grid = Grid('Grade facing leather' if alt else 'Grade canvas lapel',p*.001,bones=weights,paint=paint,
                attrs=dict(u=u,v=v),flip=side<0,crease=104,density=1.08,tags=('lining',))
    f.add(grid)
    lined(f,grid,0x483426,3.2)
    for e in (p[:,0],p[:,-1]):
        stitching(f,'Grade lapel topstitch',e,weights,CLAY*.98)
    bolt(f,'Grade lapel stay',p[5,9]+[0,0,2.2],4.3,weights)


def pocket(f,surface,weights,side,alt):
    row = slice(14,22) if alt else slice(23,31)
    p = surface[row,1:8].copy()
    outward = 10.7+4.1*np.sin(np.linspace(0,np.pi,p.shape[1]))
    p[...,2] += outward
    p[...,0] += side*.77*outward
    f.add(Grid('Grade coat welt pocket',p*.001,bones=weights,paint=hide(DENIM*1.16 if alt else OCHRE*.79),
               flip=side<0,crease=93,density=.89))
    for e in (p[0],p[-1],p[:,0],p[:,-1]):
        stitching(f,'Grade pocket welt stitch',e,weights,CLAY*1.13)
    bolt(f,'Grade coat pocket snap',p[1,p.shape[1]//2]+[0,0,3.01],3.7,weights,hue=BRASS)


def mantle(f,alt):
    u,v = np.meshgrid(np.linspace(0,1,55),np.linspace(0,1,18))
    a = 1.15+u*(2*np.pi-2.3)
    s,c = np.sin(a),np.cos(a)
    x = (119+169*fade(v,0,.98))*s
    z = -47+(113+60*fade(v,0,.94))*c
    y = 1543-(103 if alt else 133)*v+31*abs(s)*v+10*np.cos(2.41*a)*v
    if alt:
        y -= 34.8*fade(abs(s),.59,.93)*fade(v,.18,.95)
    p = np.stack([x,y,z],-1)
    w = f.cape_weights(.73 if alt else .58)
    shell = Grid('Grade steel shoulder yoke' if alt else 'Grade back canvas saddle',p*.001,bones=w,
                 paint=alloy(OCHRE*.92,True) if alt else hide(CLAY*1.19),
                 crease=109,density=1.18,tags=('lining',))
    f.add(shell)
    lined(f,shell,0x55422d if alt else 0x6b563c,4.7)
    for e in (p[0],p[-1],p[:,0],p[:,-1]):
        path(f,'Grade collar binding',e,2.04,hide(LEATHER*1.22),w,n=len(e),seg=6)
    for i in (5,16,27,38,49):
        normal = np.array([s[-2,i],.32,c[-2,i]])
        bolt(f,'Grade shoulder yoke button',p[-2,i]+2.6*normal,4.3,w,axis=normal)


def sleeve(f,ref,stone,alt,j):
    side = -1 if j==0 else 1
    weights = f.arm_weights(j)
    x,wr,z = f.joints[f'wrist{j}'][0]*1000
    _,el,_ = f.joints[f'hand{j}'][0]*1000
    _,sh,_ = f.joints[f'arm{j}'][0]*1000
    rows = [(sh+86,x-side*174,2,z+5,z-4,0),(sh+66,x-side*133,75,z+68,z-81,.093),
            (sh+37,x-side*100,104,z+107,z-113,.19),(sh+7,x-side*67,108,z+117,z-122,.28),
            (sh-49,x-side*36,105,z+112,z-121,.38),(sh-127,x-side*12,98,z+104,z-108,.51),
            (el+87,x,98,z+105,z-98,.61),(el+30,x,97,z+104,z-99,.79),
            (el-21,x,90,z+96,z-93,.91),(el-35,x,78,z+83,z-75,1.)]

    def folds(x,y,z,a,v):
        wave = 6.2*np.sin(.089*y-5.2*a)+4.1*np.cos(.119*y-4.17*a)
        wave *= .38+.63*g(v-.78,.26)
        wave -= 8.1*g(v-.72+.039*np.sin(3*a),.061)*g(np.cos(a)-.44,.063)
        x += np.sin(a)*wave*fade(v,.008,.13)
        z += np.cos(a)*wave*fade(v,.008,.13)
        y += 10.3*np.sin(a+.27)*fade(v,.36,.94)

    def paint(t):
        a,v = t.get('a'),t.get('v')
        base = fiber(ref,t,DENIM if alt else OCHRE*.93,alt,'arms')
        outside = fade(np.sin(a)*side,.12,.93)
        hatch = np.sin(a*19+v*22)
        bars = .87*outside*fade(v,.29,.33)*fade(v,.50,.46)*fade(hatch,.36,.54)
        return mix(base,cloth(t,DARK),bars*int(not alt))

    shoulder = ring(f,'Grade quilted work sleeve',rows,weights,paint,30,15,power=2.5,shape=folds,density=1.23)
    gusset(f,ref,alt,side,sh,z,weights)
    cuff(f,alt,j,x,el,z,weights)
    arm = [(el-17,x,70,z+78,z-77,0),(el-47,x,75,z+84,z-79,.21),
           (wr+88,x,65,z+73,z-63,.49),(wr+37,x,50,z+54,z-46,.78),
           (wr+5,x,37,z+39,z-37,.96),(wr-8,x,36,z+37,z-36,1.)]
    ring(f,'Grade bare forearm stone',arm,weights,lambda t: skin(stone,t,alt),33,10,power=2.19,density=1.1)
    if alt and j==1:
        hazard(f,x,wr,z,weights)
        scoop(f,side,shoulder,weights)


def gusset(f,ref,alt,side,y0,z0,arm_weights):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,37),np.linspace(0,1,22))
    s,c = np.sin(a),np.cos(a)
    x = side*(158+244*v)
    b = np.interp(v[:,0],[0,.17,.44,.73,1.],[61,83,112,97,29])[:,None]
    h = y0-29+9*np.sin(.91*np.pi*v)+(b+11*fade(v,0,.71))*s
    z = z0+(22+93*np.sin(np.pi*v*.89))*c+22*(1-v)
    h += 6.3*g(v-.64,.18)*np.sin(4*a+11*v)
    z += 4.2*g(v-.67,.20)*np.cos(5*a+14*v)
    p = np.stack([x,h,z],-1)*.001
    p[:,-1] = p[:,0]

    def weigh(points,grid):
        t = fade(v,.11,.86)
        weights = {key:value*t for key,value in arm_weights(points,grid).items()}
        weights['chest'] = 1-t
        return weights

    def paint(t):
        tone = DENIM*.99 if alt else OCHRE*.81
        return fiber(ref,t,tone,alt,'arms')

    f.add(Grid('Grade padded shoulder gusset',p,wrap=True,bones=weigh,paint=paint,crease=103,
               attrs=dict(a=a,v=v),density=1.14))


def cuff(f,alt,j,x,y,z,weights):
    rows = [(y+36,x,77,z+85,z-76,0),(y+29,x,91,z+100,z-92,.16),
            (y-5,x,91,z+97,z-93,.55),(y-36,x,87,z+95,z-91,.83),
            (y-48,x,73,z+83,z-77,1.)]

    def folds(x,y,z,a,v):
        l = 5.1*np.sin(5.1*a+v*11)+3*np.cos(8*a-19*v)
        x += np.sin(a)*l
        z += np.cos(a)*l
        y += 14.1*np.sin(a+.29*j)+4.7*np.cos(v*13+3*a)

    def paint(t):
        v,a = t.get('v'),t.get('a')
        pale = cloth(t,CLAY*.97 if alt else CLAY*1.26)
        cuff_line = g(v-.84-.066*np.sin(3*a),.027)+.64*g(v-.32,.049)
        return mix(pale,cloth(t,LEATHER*.68),.35*cuff_line)

    sleeve = ring(f,'Grade rolled cuff fabric',rows,weights,paint,29,11,power=2.30,shape=folds,density=1.20)
    for row in (1,-2):
        stitching(f,'Grade sleeve cuff topstitch',sleeve.P[row]*1000,weights,CLAY*.91)


def hazard(f,x,y,z,weights):
    rows = [(y+88,x,62,z+67,z-66,0),(y+83,x,71,z+78,z-73,.18),
            (y+18,x,55,z+64,z-57,.83),(y+12,x,48,z+52,z-44,1)]

    def paint(t):
        a,v = t.get('a'),t.get('v')
        stripe = fade(np.cos(7*a+6.2*v),.22,.54)*fade(v,.05,.22)*fade(v,.95,.81)
        return mix(alloy(OCHRE,True)(t),alloy(DARK)(t),stripe)

    band = ring(f,'Grade plated warning guard',rows,weights,paint,30,9,power=2.51,density=1.17)
    for row in (1,-2):
        path(f,'Grade cuff steel edging',band.P[row]*1000,2.7,alloy(OCHRE*.68),weights,n=30,seg=6)
    for i in (10,15,20):
        bolt(f,'Grade hazard cuff fastener',band.P[4,i]*1000+[0,0,1.31],4.31,weights,hue=STEEL)


def scoop(f,side,sleeve,weights):
    p = sleeve.P[3:16,16:30].copy()*1000
    v,u = np.meshgrid(np.linspace(0,1,p.shape[0]),np.linspace(0,1,p.shape[1]),indexing='ij')
    c = np.cos(np.linspace(.22,2.92,p.shape[1]))[None]
    p[...,0] += side*(10.8+14.1*np.sin(u*np.pi)*fade(v,1,.11))
    p[...,2] += c*(10.4+8.1*g(v-.34,.37))
    p[...,1] += 11.8*(1-v)+8.0*g(v-.77,.15)
    m = Grid('Grade excavator shoulder steel',p*.001,bones=weights,paint=alloy(STEEL*1.20),
             crease=112,density=1.21,tags=('lining',))
    f.add(m)
    lined(f,m,0x52463b,7.2)
    for line in (p[:,0],p[:,-1],p[-1]):
        path(f,'Grade scoop folded frame',line+[0,2.,0],2.97,alloy(STEEL*1.35),weights,n=len(line),seg=6)
    for row,col in ((3,2),(3,-3),(9,3),(9,-4),(11,6)):
        normal = (side*.97,.15,.33*np.sign(7-col))
        bolt(f,'Grade shoulder scoop bolt',p[row,col]+3.2*np.array(normal),5.4,weights,axis=normal)
