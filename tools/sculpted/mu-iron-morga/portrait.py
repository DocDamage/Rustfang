"""Sculpt Morga's facial planes and individually lay her silver waves."""

from math import pi

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, section, spline, tube


# Height, half-width, sagittal center and half-depth, read independently from the four views.
SKULL = [(28, 4, -18, 8), (37, 22, -18, 32), (49, 31, -14, 39),
         (61, 31.8, -10, 39), (72, 30.9, -6, 36), (83, 31.5, -5, 36),
         (95, 29.1, -1, 32.5), (105, 25.6, 4, 28.1), (113, 20.2, 9, 25),
         (119.6, 13.3, 13, 20), (122.7, 3.5, 17, 11.5)]


def build(skin, bronze, garnet):
    rng = np.random.default_rng(8734)
    velvet_eye = material('Kohl | iris rim and lashes', '2a1a1a', .62)
    lid = material('Lid margin | rose tan', '8e6052', .58)
    lip = material('Lip line | mulberry stain', '360e18', .55)
    pupil = material('Pupil | obsidian', '151115', .28)
    iris = material('Iris | warm slate green', '534d3f', .45)
    iris_inner = material('Iris | radial flecks of amber', '6c5e49', .48)
    sclera = material('Sclera | pearl grey', 'a99687', .44)
    glint = material('Corneal catchlight', 'efe4d4', .28)
    brow = material('Brow | taupe ash', '59473e', .72)
    brow_fiber = material('Brow | feathered hairs', '6f5e53', .71)

    count, sides = 232, 288
    rows = np.linspace(28, 122.7, count)[:, None]
    a = np.arange(sides)[None, :]*TAU/sides
    w, center, r = np.moveaxis(spline(SKULL, rows), -1, 0)
    x = w*np.sin(a) + .41*np.exp(-((rows-52)/31)**2)
    y = rows + 0*a
    neutral = center+r*np.cos(a)
    forward = np.maximum(0, np.cos(a))**.75
    u = abs(x)

    def lobe(px, py, sx, sy):
        return forward*np.exp(-((u-px)/sx)**2-((y-py)/sy)**2)

    supraorbital = lobe(15.7, 63.6, 9.5, 4.75)
    orbital = lobe(15.8, 72.4, 8.7, 4.8)
    malar = lobe(22.6, 81.6, 7.3, 7.8)
    cheek_hollow = lobe(23.9, 95.6, 5.4, 7.8)
    d = neutral + 2.8*supraorbital - 3.4*orbital + 5.4*malar - 2.2*cheek_hollow
    d += 5.0*lobe(0, 77.7, 4.02, 12.3) + 4.25*lobe(0, 85, 4.49, 8.53)
    d += 5.98*lobe(.21, 88.65, 5.63, 4.57) + 3.97*lobe(4.91, 91.13, 3.39, 2.91)
    d += 3.7*lobe(0, 113.18, 11.7, 5.27) + 1.51*lobe(0, 101.5, 11.5, 7.6)
    d += .39*lobe(2.12, 95.25, 1.23, 3.5) - .11*lobe(0, 95.0, 1.4, 3.15)
    seam = 100.45+.70*np.exp(-((u-4.06)/2.54)**2)-.072*u
    aperture = 1.74*np.exp(-((u-3.8)/7.1)**2)+.38
    upper = np.exp(-((y-seam+aperture)/1.46)**2-(u/11.65)**6)*forward
    lower = np.exp(-((y-seam-1.82)/1.79)**2-(u/10.9)**6)*forward
    d += 2.61*upper+2.73*lower-1.01*lobe(0,107.55,9.65,2.75)
    d -= .45*np.exp(-((y-seam)/.28)**2-(u/12)**6)*forward
    d += .053*np.sin(x*6.7+y*7.2)*np.sin(y*8.1)*forward
    face = net('Morga portrait', np.stack((x,d,y), -1), skin, 'head')
    base = np.asarray(skin.diffuse_color[:3])
    color = (1+.064*supraorbital+.044*malar-.13*orbital-.155*cheek_hollow+
             rng.normal(0,.018,x.shape))[..., None]*base
    color += malar[...,None]*[.058,-.008,-.014]
    color += lobe(0, 89, 6.4, 5.4)[...,None]*[.037,-.008,-.005]
    crease = lobe(15.9, 69.6, 10.2, 2.4) + .64*lobe(19.5, 74.3, 8.2, 2.25)
    color -= crease[...,None]*[.133,.103,.078]
    stain_width = np.interp(u,[0,4,9.7,13.4],[3.05,3.83,2.55,.61])
    stain = .96*np.exp(-((y-seam)/stain_width)**6-(u/12.15)**8)*forward
    color = (1-stain[...,None])*color+stain[...,None]*([.068,.013,.02]+lower[...,None]*[.095,.025,.031])
    color += rng.normal(0,.005,color.shape[:2])[...,None]*[1,.54,.4]
    paint(face,color,10,170)

    quarter = sides//4
    xx = np.c_[x[:,-quarter:],x[:,:quarter+1]]
    dd = np.c_[d[:,-quarter:],d[:,:quarter+1]]

    def point(px, py, lift=0):
        v = np.clip((py-rows[0,0])*(count-1)/np.ptp(rows),0,count-1.001)
        j = int(v)
        z = np.interp(px,xx[j],dd[j])*(1-v+j)+np.interp(px,xx[j+1],dd[j+1])*(v-j)
        return px,z+lift,py

    neck = [(101,0,-13,18,24), (121,0,-13.5,18.5,26.5), (142,0,-14,20.5,29),
            (158,0,-12,26.5,33), (182,0,-6,48,44), (213,0,-4,61,50), (234,0,-4,58,52)]
    h = np.linspace(101,234,130)[:,None]
    angle = np.arange(160)[None,:]*TAU/160
    chest = section(neck,h,angle)
    cx, cd, cy = np.moveaxis(chest,-1,0)
    tendon = np.exp(-((abs(cx)-np.interp(h,[101,145,168,219],[17,13,8,3]))/3.6)**2-
                    ((h-150)/33)**2)*np.maximum(0,np.cos(angle))
    clavicle = np.exp(-((cy-177-.26*abs(cx))/3.7)**2-((abs(cx)-26)/28)**2)*np.maximum(0,np.cos(angle))
    cd += 2.15*tendon+1.5*clavicle
    chest_obj = net('Neck and clavicles',chest,skin,'neck')
    paint(chest_obj,(1+.032*tendon+.052*clavicle+rng.normal(0,.014,cd.shape))[...,None]*base,318,170)

    eye_u = np.linspace(-1,1,71)
    for side in (-1,1):
        ball('Ear pinna',(side*30.9,-8.1,96.1),(5.3,8.1,12.6),skin,'head')
        ball('Ear concha',(side*34.3,-4.8,95.2),(3.05,2.7,7.53),lid,'head')
        tube('Ear helix',guide([(side*31,-6,84.8),(side*34.8,-8.1,85),
             (side*36.6,-7.1,92.7),(side*36,-3.9,100.2),(side*33.5,-3.4,105.4)]),1.05,skin,'head')
        tube('Ear antihelix',guide([(side*34.2,-3.4,90.3),(side*34.3,-1.2,95.5),
             (side*33.9,-1.5,101.9)]),.64,skin,'head')
        loop = np.linspace(0,TAU,33)
        tube('Earring openwork hook',np.c_[side*(34.9+1.75*np.cos(loop)),1+np.cos(loop),
             106.9+3.8*np.sin(loop)],.5,bronze,'head')
        tube('Earring lancet',guide([(side*35,1,108),(side*37.8,1,114),(side*35,2.6,120),
             (side*32.3,1,114),(side*35,1,108)],36),.56,bronze,'head')
        ball('Earring garnet',(side*35,1.9,114),(1.1,.78,2.05),garnet,'head')

        def eye(t,v):
            return point(side*(15.7+8.52*t),72.49-.86*t-(1-t*t)*(2.12*v+.35),
                         .33+1.85*(1-v*v)*(1-t*t))

        net('Sclera',np.array([[eye(t,v) for t in eye_u] for v in np.linspace(-1,1,18)]),
            sclera,'head',wrap=False)
        px,_,py = eye(-.065,.04)

        def eye_surface(xx,yy,lift):
            t = np.clip((side*xx-15.7)/8.52,-.999,.999)
            v = np.clip(((72.49-.86*t-yy)/(1-t*t)-.35)/2.12,-1,1)
            return point(xx,yy,.33+1.85*(1-v*v)*(1-t*t)+lift)

        theta = np.arange(44)*TAU/44
        for name,radius,flatten,lift,mat in (
            ('Iris limbus',3.40,.63,.26,velvet_eye),('Iris',3.10,.65,.305,iris),
            ('Iris inner',2.12,.74,.340,iris_inner),('Pupil',1.75,.91,.38,pupil),
        ):
            grid = [[eye_surface(px+r*np.cos(t),py+r*flatten*np.sin(t),lift) for t in theta]
                    for r in np.linspace(.02,radius,9)]
            net(name,np.asarray(grid),mat,'head',caps=False)
        ball('Corneal catchlight',eye_surface(px-.81,py-.72,.40),(.22,.103,.20),glint,'head',12)
        for v in (-1,1):
            rim = np.asarray([eye(t,v) for t in eye_u])
            tube('Sculpted eyelid margin',rim,np.maximum(.05,(1-eye_u**2)*(.44 if v==1 else .24)),lid,'head')
            if v == 1:
                outer = guide([rim[-6],point(side*25.7,70.29,.7),point(side*29.96,67.94,.2)],15)
                tube('Kohl wing',np.concatenate((rim[:-6],outer)),
                     np.r_[.19+.46*(1-eye_u[:-6]**2)**.61,np.linspace(.44,.025,15)],velvet_eye,'head',8)
                for t in np.linspace(-.06,.96,17):
                    ax,ad,ay = eye(t,1)
                    length = .71+1.5*((t+1)/2)
                    tube('Upper lash',guide([(ax,ad+.21,ay),(ax+side*.45,ad+.64,ay-.53*length),
                         (ax+side*length*.48,ad+.63,ay-length)],8),np.linspace(.095,.014,8),velvet_eye,'head',5)
        brow_shape = lambda t: 62.5+4.1*t*t-1.65*t
        browline = [point(side*(15.6+11.8*t),brow_shape(t),.29) for t in eye_u]
        width = np.interp(eye_u,[-1,-.85,-.26,.34,.62,1],[.12,.93,1.34,1.24,.68,.038])
        tube('Natural brow',browline,width,brow,'head',12)
        for t in np.linspace(-.96,.93,36):
            ax,ay = side*(15.6+11.8*t),brow_shape(t)
            tube('Brow fiber',guide([point(ax,ay+.84,.53),point(ax+side*.64,ay-.17,1.13),
                 point(ax+side*1.68,ay-1.15,.5)],9),.083,brow_fiber,'head',6)
        ball('Nostril shadow',point(side*4.73,92.66,.15),(1.37,.53,.53),lid,'head')
        run = np.linspace(0,1,44)
        tube('Lip seam',[point(side*12.25*t,100.45+.70*np.exp(-((12.25*t-4.06)/2.54)**2)-.882*t,.19)
             for t in run],.27*(1-.96*run**2),lip,'head')

    hair(rng)


def hair(rng):
    shades = ['514641','675a54','84766d','a89a90','c9bcb2','d9ccc1']
    pigment = [material('Hair | silver tone '+str(i),h,.45+.035*(i<2)) for i,h in enumerate(shades)]
    for mat in pigment:
        shader = mat.node_tree.nodes.get('Principled BSDF').inputs
        if shader.get('Anisotropic'):
            shader['Anisotropic'].default_value = .36

    a = np.arange(168)[None,:]*TAU/168
    t = np.linspace(0,1,90)[:,None]
    bearing = abs(np.arctan2(np.sin(a),np.cos(a)))
    edge = np.interp(bearing,[0,.34,.66,.9,1.65,2.12,pi],[43,43,51,63,99,116,125])
    y = 24+t*(edge-24)
    w,c,r = np.moveaxis(spline(SKULL,np.maximum(28,y)), -1, 0)
    swell = (1.2+2.6*t+np.sin(a*19-t*3)*.8)*np.sin(np.pi*np.minimum(1,.1+t*.43))
    net('Hairline underlay',np.stack(((w+swell)*np.sin(a),c+(r+swell)*np.cos(a),y),-1),pigment[0],'head',caps=False)

    def lock(points, radius, tone, part, seed, fibers=6):
        t = np.linspace(0,1,80 if points[-1][2]>175 else 46)
        path = guide(points,len(t))
        width = radius*np.interp(t,[0,.07,.21,.39,.67,.88,1],[.021,.60,.91,1,.89,.59,.025])
        width *= 1+.085*np.sin(t*24+seed)
        axis,basis = frame(path)
        theta = np.arange(12)[None,:]*TAU/12
        profile = 1+.088*np.cos(4*theta+t[:,None]*4+seed)
        grid = path[:,None]+(width[:,None]*profile)[...,None]*(np.cos(theta)[...,None]*axis[:,None]+
               .59*np.sin(theta)[...,None]*basis[:,None])
        net('Wave lock',grid,pigment[tone],part)
        for strand in range(fibers):
            angle = strand*TAU/fibers + .44*np.sin(6*t+seed) + rng.uniform(-.32,.32)
            ribbon = path + (width*1.013)[:,None]*(np.cos(angle)[:,None]*axis+
                     .59*np.sin(angle)[:,None]*basis)
            detail = rng.uniform(.15,.36)*(np.sin(pi*t)**.40+.065)
            color = np.clip(tone+rng.choice([-1,0,0,1,1,2]),0,len(pigment)-1)
            tube('Silver hair filament',ribbon,detail,pigment[color],part,6)

    # Fitted root sweep from an off-center part and temple waves ahead of the armor.
    for side in (-1,1):
        for index in range(12):
            j = index/11
            x0 = 8+side*(.5+j*3.4)+1.4*np.sin(j*5.3)
            height = 25 + 20*j
            path = [(x0,14+j*18+1.5*np.cos(j*7),height), (side*(13+13*j),24+j*8,23+13*j),
                    (side*(28+14*j),22-j*5,29+32*j), (side*(39+13*j),11-j*5,52+49*j),
                    (side*(36+19*j),2-j*10,82+70*j), (side*(43+20*j),-8-j*10,106+79*j)]
            lock(path,3.5+2.4*j,2+index%3,'head',index+side,5)

        for index in range(10 if side == -1 else 6):
            j = index/(9 if side == -1 else 5)
            end = ((335 if side==-1 else 227) + rng.uniform(-43,26) + 20*j)
            y = np.linspace(0,1,13)
            x = side*(37+13*j+(4.5+3.2*j)*np.sin(17*y+j*2)+19*y)
            d = 13+33*np.sin(pi*y*.8)+(4.4+4.2*j)*np.cos(19*y-1.6*j)+10*j
            path = np.c_[x,d,55+35*j+y*(end-55-35*j)]
            lock(path,2.4+3.4*j,2+index%3,'front hair',index+23,9)

    for i, j in enumerate(np.linspace(-1,1,23)):
        path = [(7+8*j,9+5*(1-abs(j)),25.5+2.3*abs(j)), (21*j,-7,25.1+8*abs(j)),
                (31*j,-31,30.2+13*abs(j)), (39*j,-47,45+22*abs(j)),
                (45*j,-56-5*(1-abs(j)),70+20*abs(j)), (51*j,-58,116+26*abs(j)),
                (55*j,-64,159+40*abs(j))]
        lock(path,3.65+1.2*(1-abs(j)),2+i%3,'head',i+77,8)

    for side in (-1,1):
        for i,j in enumerate(np.linspace(0,1,22)):
            u = np.linspace(0,1,21)
            heading = (.82+2.21*j)+.47*u*(1-j)-.1*np.sin(u*pi)
            y = 32+10*j+(104+57*j)*u
            w,c,r = np.moveaxis(spline(SKULL,np.minimum(y,119.5)),-1,0)
            end = np.clip((y-78)/74,0,1)
            fullness = 1.6+8*np.sin(u*pi/1.42)
            x = side*((w+fullness)*np.sin(heading)*(1-end)+(34+16*j)*end+
                      3.7*np.sin(12*u+5*j)*u)
            d = (c+(r+fullness)*np.cos(heading))*(1-end)+(-14-53*j)*end
            d += 3.1*np.sin(8*u+5*j)*u
            lock(np.c_[x,d,y],2.1+1.35*np.sin(pi*j),1+(i+int(side>0))%4,'head',i+120,6)

    for i in range(7):
        y=21.7+i*1.7
        d=19+i*2.15
        lock([(13,d-4,y+1.2),(8,d,y),(3,d+2.8,y+.1),(-1,d+3.5,y+1.1),
              (-9,d+5.3,y+4.6)],1.2+i*.055,2+i%3,'head',i+172,4)

    # The back is built in overlapping rows. The outer filaments separate at the hem.
    for layer in range(3):
        for number, j in enumerate(np.linspace(-1,1,15)):
            t = np.linspace(0,1,16)
            end = 492-101*abs(j)-37*(2-layer)+rng.uniform(-24,25)
            width = np.interp(t,[0,.13,.30,.65,1],[23,42,60,64,53])
            phase = number*.78+layer*.81
            x = j*width+(3+4.5*t)*np.sin(t*(21+number*.16)+phase) + rng.uniform(-2,2)
            baseline = np.interp(t,[0,.065,.18,.3,.5,.7,1],[-29,-48,-59,-62,-69,-68,-62])
            d = baseline-(layer*5)+13*abs(j)+4.6*np.sin(t*22+phase+.75)
            start = 27+layer*5+42*abs(j)**1.38
            lock(np.c_[x,d,start+t*(end-start)],3.5+.85*layer+rng.uniform(0,1.6),
                 1+layer//2+(number%3), 'rear hair', phase,9)

    for k in range(22):
        side = (-1)**k
        y0 = rng.uniform(63,132)
        t = np.linspace(0,1,63)
        dx = side*(rng.uniform(43,60)+9*t+9*np.sin(t*12+k*.61))
        depth = -21+rng.uniform(-23,16)+16*np.sin(t*3.1)+4*np.cos(t*14+k)
        tube('Stray silver hair',np.c_[dx,depth,y0+t*rng.uniform(67,230)],
             (.06+.15*np.sin(pi*t)**.4),pigment[4 if k%4 else 5], 'front hair',5)
