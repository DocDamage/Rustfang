"""Rush's angular portrait, shoulder-length locs, and gold backwards cap."""

from math import pi, sin, cos

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, polygon, section, spline, tube


HEAD = [
    (24, 3, -9, 5), (34, 23, -9, 27), (46, 31, -9, 38),
    (56, 33.6, -8.5, 40), (66, 33, -5.5, 41), (75, 32.3, -3.9, 41),
    (86, 31.9, -.3, 40), (98, 29.2, 4.4, 36), (109, 23.7, 9, 33),
    (115, 20.5, 14, 26), (121, 14, 21, 17), (123, 1.6, 24, 6.2),
]
CAP = [
    (21, 0, -13, 2, 3), (24, -.2, -14, 18, 20), (31, -1, -15, 30, 32),
    (42, -1, -15, 36.5, 40), (55, -.5, -14, 41.4, 45.7),
    (71, 0, -13, 41.6, 47), (86, 0, -12, 41.8, 46),
]
BOLT = [(7, 0), (2.3, 10), (15, 6.5), (-5.3, 25), (-.2, 13.8), (-12, 17)]


def build(skin):
    rng = np.random.default_rng(71123)
    s_rgb = np.asarray(skin.diffuse_color[:3])
    sepia = material('Rush | sienna skin fold', '8c5437', .7)
    deep = material('Rush | eye and nostril crease', '322017', .6)
    warm = material('Rush | brown eyelids', '9d644b', .65)
    mouth = material('Rush | umber lower lip', '945c4d', .55)
    milk = material('Rush | warm sclera', 'a38f7c', .44)
    hazel = material('Rush | very dark iris', '352219', .35)
    pupil = material('Rush | pupils', '170e0a', .27)
    gleam = material('Rush | corneal glint', 'e5d8bc', .34)
    root = material('Rush | espresso locs', '261a15', .75)
    curl = material('Rush | roasted umber loc fiber', '3a2820', .77)
    glint = material('Rush | sunlit loc fiber', '4d3226', .76)
    chrome = material('Rush | sterling hoops', 'cfc7b9', .24, .85)
    gold = material('Rush | yellow cap twill', 'e59c0a', .77)
    seam = material('Rush | orange cap seams', 'be7e16', .78)
    thread = material('Rush | gold cap stitches', 'f9c343', .7)
    lining = material('Rush | black sweatband', '221c18', .76)

    rows, sides = 218, 288
    heights = np.linspace(24, 123, rows)[:, None]
    angle = (np.arange(sides)*TAU/sides)[None, :]
    w, center, radius = np.moveaxis(spline(HEAD, heights), -1, 0)
    x = w*np.sin(angle)
    y = heights+0*angle
    u = abs(x)
    forward = np.maximum(0, np.cos(angle))**.62

    def lobe(px, py, sx, sy):
        return forward*np.exp(-((u-px)/sx)**2-((y-py)/sy)**2)

    orbital = lobe(14.2, 62, 12, 5.1)
    eyes = lobe(15.1, 72, 8.2, 3.95)
    cheek = lobe(24, 82, 8.25, 7.9)
    under_cheek = lobe(24, 96, 7.1, 6.3)
    chin = lobe(0, 115.7, 12.8, 5.7)
    d = center+radius*np.cos(angle)+3.28*orbital-3.5*eyes+4.9*cheek-1.4*under_cheek+5.9*chin
    d += (6.4*lobe(0, 73, 4.8, 13.6)+4.3*lobe(0, 82.3, 4.7, 10.2)
          +9.05*lobe(0, 87.6, 5.5, 4.6)+6.5*lobe(5.4, 90.1, 4.25, 3.5))
    d += 1.8*lobe(0, 100.6, 12.3, 7.6)+1.1*lobe(2.4, 94.9, 1.4, 3.1)-1.2*lobe(0, 95, 1.1, 3.7)
    line = y-(101.1+.51*np.cos(u*.63)-.085*u)
    lip = lobe(0, 101.1, 10.5, 4.35)
    d += lip*(2.35*np.exp(-((line+1.36)/1.7)**2)+3.3*np.exp(-((line-1.74)/1.95)**2)
              -1.8*np.exp(-(line/.37)**2))
    d += .055*np.sin(x*6.2+y*5.9)*np.sin(y*8.2)*forward
    face = net('Portrait', np.stack([x,d,y], -1), skin, 'head')
    tone = 1+.095*cheek-.23*eyes-.13*under_cheek+.045*orbital+rng.normal(0,.022,x.shape)
    beard = lobe(0, 118, 17.5, 5.45)+.48*lobe(9, 115, 8, 4.2)
    moustache_line = 95.2 + .0165*(u-2)**2 + .082*u
    moustache_width = np.interp(u,[0,1.2,4.5,8.8,12.4,16],[.30,.74,1.36,1.16,.81,.20])
    moustache = forward*np.exp(-((y-moustache_line)/moustache_width)**4)
    moustache *= np.clip((u-.13)/1.2,0,1)*np.clip((15.5-u)/2,0,1)
    soul_patch = forward*np.exp(-(x/2.4)**4-((y-108.1)/1.28)**2)
    colors = tone[...,None]*s_rgb
    colors += cheek[...,None]*[.047, .007, -.004]
    colors += lobe(0, 87.6, 6.2, 4.6)[...,None]*[.057, .003, -.004]
    colors += lobe(0, 102.5, 11.6, 2.2)[...,None]*[.024, -.025, -.012]
    stubble = .84+.16*np.sin(x*11.6+y*23.1)*np.sin(y*21.63)+rng.normal(0,.09,x.shape)
    colors -= ((beard+.81*moustache+.52*soul_patch)*stubble)[...,None]*[.240, .111, .047]
    paint(face, colors, 10, 170)

    quarter = sides//4
    xx = np.c_[x[:, -quarter:], x[:, :quarter+1]]
    dd = np.c_[d[:, -quarter:], d[:, :quarter+1]]

    def point(px, py, lift=0):
        row = np.clip((py-24)*(rows-1)/99, 0, rows-1.001)
        index = int(row)
        t = row-index
        depth = np.interp(px,xx[index],dd[index])*(1-t)+np.interp(px,xx[index+1],dd[index+1])*t
        return (px, depth+lift, py)

    neck = [
        (100, 0, -10, 21, 27), (118, 0, -11, 23.7, 29), (135, 0, -9, 24, 32),
        (151, 0, -6.5, 27, 35), (169, 0, -3.2, 35.5, 41), (191, 0, -5.5, 53, 46),
    ]
    h = np.linspace(100, 191, 101)[:,None]
    a = (np.arange(128)*TAU/128)[None,:]
    base = section(neck,h,a)
    px,pd,py = np.moveaxis(base,-1,0)
    tendon = np.exp(-((abs(px)-np.interp(h,[100,128,151,191],[19,16,11,4]))/3.0)**2)
    tendon *= np.exp(-((h-145)/29)**2)*np.maximum(0,np.cos(a))
    pd += 2.5*tendon+2.2*np.exp(-(px/4.2)**2-((h-141)/6.8)**2)*np.maximum(0,np.cos(a))
    obj = net('Neck and sternomastoids',base,skin,'neck')
    paint(obj,(1+.054*tendon+rng.normal(0,.021,tendon.shape))[...,None]*s_rgb,322,170)

    eye_u = np.linspace(-1, 1, 48)
    for s in (-1,1):
        ball('Ear lobe', (s*31.6,-8.4,89.1), (6.7,8.15,12.25), skin, 'head')
        ball('Ear bowl', (s*35.9,-3.1,89.8), (3.85,2.6,8.2), sepia, 'head')
        tube('Ear helix', guide([(s*31,-4.3,78.8),(s*36,-5,77.7),(s*38.3,-4.7,85),
                                 (s*37.1,-2.6,93.3),(s*34,-3.4,99.6)]),
             np.linspace(1.26,.95,38),skin,'head')
        tube('Ear antihelix',guide([(s*35,-.5,83.5),(s*36.1,.02,88.6),(s*35.1,.83,94.5)]),.74,warm,'head')
        ball('Tragus',(s*32.3,.5,89.9),(2.4,2.2,3.85),skin,'head')
        theta=np.linspace(0,TAU,36)
        tube('Sterling earring',np.c_[s*(34.5+1.9*np.cos(theta)),-2.5+2.1*np.cos(theta),
                                      101.4+4.55*np.sin(theta)],.89,chrome,'head',11)

        def eye(t,v):
            return point(s*(15.3+8.2*t),70.98-.69*t-(1-t*t)*(1.86*v+.05),
                         .23+1.45*(1-v*v)*(1-t*t))

        net('Sclera',np.array([[eye(t,v) for t in eye_u] for v in np.linspace(-1,1,14)]),
            milk,'head',wrap=False)
        cx,_,cy=eye(-.09,.12)

        def iris_at(px,py,lift):
            t = (s*px-15.3)/8.2
            v = ((70.98-.69*t-py)/(1-t*t)-.05)/1.86
            return point(px,py,.23+1.45*(1-np.clip(v,-1,1)**2)*(1-t*t)+lift)

        for label,radius,lift,mat in [('Iris rim',3.29,.21,deep),('Iris',3.03,.26,hazel),('Pupil',1.54,.34,pupil)]:
            disk = np.array([[iris_at(cx+r*cos(t),cy+.57*r*sin(t),lift)
                              for t in np.arange(32)*TAU/32] for r in np.linspace(.01,radius,7)])
            net(label,disk,mat,'head',caps=False)
        ball('Catchlight',iris_at(cx-.81,cy-.59,.47),(.30,.22,.25),gleam,'head',12)
        for v in (-1,1):
            rim = np.array([eye(t,v) for t in eye_u])
            tube('Eyelid margin',rim,.31+.22*(1-eye_u*eye_u),warm,'head')
            if v==1:
                tube('Upper lash line',rim+[0,.22,.16],.15+.24*(1-eye_u*eye_u),deep,'head',8)
                fold = [point(px,py-2.08*(1-t*t),.13) for t,(px,_,py) in zip(eye_u,rim)]
                tube('Upper eyelid fold',fold,.07+.12*(1-eye_u*eye_u),sepia,'head',7)
        brow = [point(s*(15.25+11.8*t),61.4+2.5*t*t-.7*t,.24) for t in eye_u]
        widths=np.interp(eye_u,[-1,-.85,-.44,.1,.57,1],[.14,1.0,2.0,1.85,1.2,.04])
        tube('Brow',brow,widths,root,'head',12)
        for t in np.linspace(-.97,.95,35):
            px,py=s*(15.25+11.8*t),61.4+2.5*t*t-.7*t
            tube('Brow fiber',guide([point(px,py+.86,.51),point(px+s*.97,py-.13,1.91),
                                    point(px+s*1.93,py-1.39,.42)],10),.10,curl,'head',6)

        ball('Nostril',point(s*5.32,92.6,.15),(1.9,.69,.63),deep,'head',19)
        q=np.linspace(0,1,49)
        tube('Lip seam',[point(s*t*12.8,101.1+.51*cos(t*12.8*.63)-1.08*t,.23) for t in q],
             .32*(1-.87*q**2),deep,'head')
        tube('Lower lip',[point(s*t*11.3,103.68-1.6*t*t,.31) for t in q],
             .51*(1-.95*q**2),mouth,'head')
        for n in range(60):
            px=rng.uniform(.6,13.4)
            py=95.2+.0165*(px-2)**2+.082*px+rng.uniform(-1,1)
            strand=guide([point(s*px,py,.09),point(s*(px+.25),py+.42,.38),
                          point(s*(px+.54),py+.96,.15)],7)
            tube('Moustache fiber',strand,rng.uniform(.079,.145),root if n%3 else curl,'head',6)
        for n in range(108):
            px=s*rng.uniform(.1,15.8)
            py=rng.uniform(113,121.1)-max(0,abs(px)-8)*.34
            strand=guide([point(px,py,.06),point(px+s*.19,py+.55,.30),
                          point(px+s*.29,py+1.14,.21)],7)
            tube('Chin beard fiber',strand,rng.uniform(.055,.135),root if n%4 else curl,'head',6)

    a=(np.arange(96)*TAU/96)[None,:]
    q=np.linspace(0,1,54)[:,None]
    edge = np.interp(abs(np.arctan2(np.sin(a),np.cos(a))),[0,.63,1.1,1.5,2.2,pi],[45,47,62,82,107,121])
    h=26+q*(edge-26)
    w,c,r=np.moveaxis(spline(HEAD,h),-1,0)
    fat=1.35+1.4*q+.55*np.sin(a*24+q*8)
    net('Hair roots',np.stack([(w+fat)*np.sin(a),c+(r+fat)*np.cos(a),h],-1),root,'head',caps=False)

    # Each loc has its own root, weight, bend and tapered end.
    for side in (-1,1):
        locs=[
            [(29,10,64),(42,6,79),(57,4,89),(66,0,96)],
            [(32,1,69),(42,-5,83),(53,-9,96),(61,-11,107)],
            [(33,-8,77),(42,-9,91),(51,-11,107),(57,-9,121)],
            [(34,-15,84),(41,-15,98),(44,-12,115),(46,-12,135)],
            [(33,-20,83),(36,-19,102),(35,-16,121),(33,-14,142)],
            [(31,-27,75),(37,-30,94),(46,-33,115),(53,-43,133)],
            [(28,-33,72),(35,-40,96),(34,-43,117),(40,-51,141)],
            [(18,-43,73),(26,-48,93),(30,-51,117),(28,-59,148)],
            [(9,-52,75),(16,-57,100),(20,-62,128),(17,-65,151)],
            [(3,-55,81),(4,-59,102),(8,-62,127),(7,-67,156)],
        ]
        for i,loc in enumerate(locs):
            controls=[(side*x+rng.uniform(-1.5,1.5),d+rng.uniform(-2,2),y+rng.uniform(-2.9,2.9)) for x,d,y in loc]
            braid = guide(controls, 46)
            t = np.linspace(0,1,len(braid))
            sizes=np.interp(t,[0,.15,.41,.72,.89,1],[2.6,4.05,4.55,3.97,3.52,3.52])
            sizes*=.05+.95*np.sqrt(1-np.clip((t-.89)/.11,0,1)**2)
            sizes*=rng.uniform(.83,1.18)*(1+.054*np.sin(t*19+i))
            tube('Freeform loc',braid,sizes,curl if i%4==2 else root,'head',15,twist=14+i*.25,ridge=.062)
            axis,binorm = frame(braid)
            for j in range(5):
                phi=j*TAU/5+t*(8.6+i*.29)
                detail=braid+(.985*sizes)[:,None]*(np.sin(phi)[:,None]*axis+np.cos(phi)[:,None]*binorm)
                tube('Loc fiber',detail,.30*(.1+.9*np.sin(pi*t)**.4),glint if j==1 else curl,'head',7)

    width, levels = 191, 114
    a=(np.arange(width)*TAU/width)[None,:]
    u=np.linspace(0,1,levels)[:,None]
    angle=abs(np.arctan2(np.sin(a),np.cos(a)))
    low = np.interp(angle,[0,.44,.61,.82,1.1,1.43,2.1,pi],[29,33,44,57,63,70,76,77])
    h=21+u*(low-21)
    crown=section(CAP,h,a,.93)
    crown[:,:,1] += .48*np.sin(6*a)*np.sin(pi*u)
    obj=net('Backwards cap crown',crown,gold,'head',caps=False)
    x,d,y=np.moveaxis(crown,-1,0)
    grain=1+.04*np.cos(a*67+u*81)*np.sin(u*107)+rng.normal(0,.022,x.shape)
    logo=polygon(-x,(y-34)/1.23,BOLT)&(np.cos(a)<-.65)
    pigment=np.where(logo[...,None],np.asarray(lining.diffuse_color[:3]),np.asarray(gold.diffuse_color[:3]))
    paint(obj,grain[...,None]*pigment,478,170)
    tube('Cap edge welt',np.r_[crown[-1],crown[-1,:1]],.82,seam,'head',8)
    tube('Cap edge topstitch',np.r_[crown[-6],crown[-6,:1]],.27,thread,'head',8)
    for phase in np.arange(6)*TAU/6+pi/6:
        col = int((phase%TAU)*width/TAU)
        path=crown[5:-2,col]
        tube('Six-panel crown seam',path, .53,seam,'head',9)
        tube('Crown topstitch',path+[.8*cos(phase),.2*sin(phase),0],.26,thread,'head',7)
        at = crown[int(levels*.53),col+2]
        ball('Crown eyelet',at,(1.16,.9,1.22),seam,'head',12)
    ball('Cap top button',(0,-14,21.6),(4,4,1.65),seam,'head',20)
    # The snap closure shows through the opening above his forehead.
    snap=section(CAP,np.full((1,51),46.),np.linspace(-.67,.67,51)[None,:],.93)[0]
    snap[:,1]+=3.7
    tube('Snapback closure',snap,3.35,gold,'head',10)
    for p in snap[9:42:6]:
        ball('Snap notch',p+[0,3.08,0],(.87,.42,.91),lining,'head',12)
    u=np.linspace(0,1,52)[:,None]
    a=np.linspace(pi-1.09,pi+1.09,120)[None,:]
    width=41.1+(9.5*np.sin(np.pi*u*.85))
    x=width*np.sin(a)+0*u
    d=-12+(44+31*u*np.cos((a-pi)*.98))*np.cos(a)
    h=76+26*u+14*abs(np.sin(a))**2-9*u**1.4+0*x
    brim=np.stack(np.broadcast_arrays(x,d,h),-1)
    net('Cap brim upper',brim,gold,'head',wrap=False)
    net('Cap brim underside',brim+[0,.12,2.12],lining,'head',wrap=False)
    tube('Bound bill rim',np.r_[brim[:-1,0],brim[-1],brim[-2::-1,-1]]+[0,0,.9],1.04,seam,'head',8)
    for rid in (24,32,40,47):
        tube('Bill stitching',brim[rid]+[0,0,-.24],.30,thread,'head',7)

