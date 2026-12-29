"""Hand-shaped mature facial anatomy, swept salt-and-pepper hair and handlebar moustache."""

from math import cos, pi, sin

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, shell, spline, tube
from wardrobe import bump


CRANIUM = [(17, .15, -7, .7), (23, 17, -7, 25), (30, 29, -6, 38), (39, 33, -6, 44),
           (48, 33.6, -5, 43), (57, 32, -4, 41), (66, 34, -3, 40), (75, 34, -1, 41),
           (86, 31, 2, 41), (96, 26, 7, 39), (105, 20, 13, 34), (112, 12, 23, 22),
           (115, 3, 30, 9), (116, .4, 31, 6)]


def build(skin):
    bark = material('Pike | skin shadows', '99634c', .69)
    lip = material('Pike | dry muted lips', 'a26555', .68)
    eyelid = material('Pike | warm eyelid', 'b47a5d', .61)
    lash = material('Pike | lash and nostril shadow', '442b25', .63)
    sclera = material('Pike | warm grey sclera', 'a89a8d', .59, coat=.07)
    iris_rim = material('Pike | dark iris limbus', '504638', .51, coat=.08)
    iris = material('Pike | hazel iris fleck', '7d6a51', .48, coat=.08)
    pupil = material('Pike | pupil', '231a16', .43, coat=.07)
    sheen = material('Pike | corneal glint', 'ece0ca', .36)
    root = material('Pike | smoke grey roots', '6f6258', .72)
    ash = material('Pike | silver ash hair', '958c80', .65)
    pewter = material('Pike | pewter hair', '786e63', .67)
    silver = material('Pike | pale silver hair', 'bcb2a3', .63)
    white = material('Pike | white muzzle highlights', 'cec4b2', .63)
    for material_obj in (root, ash, pewter, silver, white):
        material_obj.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value = .27
    bump(skin, 616, .00029, .26, (1, 1, .89))

    h = np.linspace(17, 116, 236)[:, None]
    a = (np.arange(288)*TAU/288)[None, :]
    width, center, radius = np.moveaxis(spline(CRANIUM, h), -1, 0)
    x = width*np.sin(a)
    y = h+0*a
    d = center+radius*np.cos(a)
    front = np.maximum(0, np.cos(a))**.57
    u = abs(x)
    rng = np.random.default_rng(1576)

    def area(column, height, x_range, y_range):
        return front*np.exp(-((u-column)/x_range)**2-((y-height)/y_range)**2)

    # Supraorbital ridges, eye sockets, malar fat pads, cheek furrows and squared chin.
    d += (4.2*area(15.6, 53, 11.5, 3.7)-4.7*area(14.9, 62.4, 12, 4.85)
          +4.4*area(20, 70, 10.4, 5.8)-2.4*area(23.8, 84, 7.4, 8)
          +2.2*area(10.5, 91, 15, 7.4)+5.9*area(0, 106, 14, 7.4))
    d += (5.8*area(0, 56, 5.1, 9.2)+10.4*area(0, 66.5, 4.1, 10.1)
          +15.8*area(0, 75.3, 6.1, 4.2)+6.1*area(6.13, 77.8, 3.4, 3.4)
          +2.1*area(0, 82, 2.9, 3.4)-1.9*area(0, 86.5, 1.4, 3))
    # Creases have depth and a nearby raised edge.
    line = y-(92+1.8*(u/12)**2-.39*np.cos(u*.57))
    mouth = np.exp(-(u/12.3)**6)*front
    d += mouth*(1.75*np.exp(-((line+1.5)/1.55)**2)+2.1*np.exp(-((line-2.1)/1.65)**2)
                -1.5*np.exp(-(line/.48)**2))
    fold = u-(6.5+.64*(y-78))
    nasolabial = front*np.exp(-((y-88)/10.3)**4)
    d -= 1.4*np.exp(-(fold/1.15)**2)*nasolabial
    d += .7*np.exp(-((fold-1.9)/1.14)**2)*nasolabial
    central = np.exp(-((u-(1.6+.116*(54-y)))/.68)**2)*np.exp(-((y-52)/5.5)**4)*front
    d -= central*1.4
    for index in range(3):
        cre = y-(44+index*2.6+.013*u*u+.26*np.cos(x*.62+index))
        d -= .40*np.exp(-(cre/.45)**2)*np.exp(-(u/(18.5-index))**4)*front
    d += .13*np.sin(x*5.9+y*2.32)*np.sin(y*3.1)*front
    face = net('Portrait', np.stack([x, d, y], -1), skin, 'head')
    shade = (1-.18*area(15.5, 62.8, 11, 5.5)-.11*area(25, 84, 7.8, 10)
             -.1*central-.13*np.exp(-(fold/.88)**2)*nasolabial
             -.18*mouth*np.exp(-(line/.66)**2)+.058*area(17, 46.5, 14, 5.9))
    complexion = np.array(skin.diffuse_color[:3])*shade[:, :, None]
    complexion += area(20, 73, 10, 6.5)[:, :, None]*[.057, -.007, -.011]
    complexion += area(0, 74, 6, 5)[:, :, None]*[.04, -.008, -.009]
    complexion += area(21, 95, 10, 14)[:, :, None]*[-.028, -.015, -.019]
    freckles = (rng.random(x.shape)>.965)*rng.uniform(.03, .19, x.shape)*front
    mottling = .038*np.sin(x*.41+y*.27)*np.sin(x*.67-y*.31)+.022*np.cos(y*1.45+x*1.69)
    complexion *= (1-freckles+mottling*front+rng.normal(0, .032, x.shape))[:, :, None]
    paint(face, complexion, 14, 118)

    x_lookup = np.concatenate([x[:, -70:], x[:, :71]], axis=1)
    d_lookup = np.concatenate([d[:, -70:], d[:, :71]], axis=1)

    def point(px, py, lift=0):
        row = np.clip((py-17)*235/99, 0, 234.999)
        i = int(row)
        f = row-i
        depth = np.interp(px, x_lookup[i], d_lookup[i])*(1-f)+np.interp(px, x_lookup[i+1], d_lookup[i+1])*f
        return (px, depth+lift, py)

    # The long, taut neck opens into the shirt's collar and scarf.
    neck = [(95, 0, -3, 21, 23), (111, 0, -6, 23, 27), (123, 0, -5, 24, 28),
            (135, 0, -4, 25, 29), (148, 0, -4, 32, 36), (167, 0, -4, 39, 42),
            (187, 0, -4, 46, 45)]
    nh = np.linspace(95, 187, 108)[:, None]
    na = (np.arange(126)*TAU/126)[None, :]
    _, nd, nw, nr = np.moveaxis(spline(neck, nh), -1, 0)
    nx = nw*np.sin(na)
    front_neck = np.maximum(0, np.cos(na))
    tendon_x = np.interp(nh, [95, 117, 157, 184], [14, 18, 10, 4])
    tendon = np.exp(-((abs(nx)-tendon_x)/2.2)**2)*front_neck*np.exp(-((nh-132)/29)**4)
    nd = nd+nr*np.cos(na)+2.1*tendon+2.0*np.exp(-(nx/4)**2-((nh-131)/7)**2)*front_neck
    neck_obj = net('Sternomastoid', np.stack(np.broadcast_arrays(nx, nd, nh), -1), skin, 'neck')
    tone = (1+.062*tendon-.048*(np.sin(nx*.41+nh*.24)**2)*front_neck
            +rng.normal(0, .032, (108, 126)))
    paint(neck_obj, tone[:, :, None]*np.asarray(skin.diffuse_color[:3]), 615, 118)

    for s in (-1, 1):
        ball('Ear', (34.3*s, 0, 82), (7.1, 9.4, 13.8), skin, 'head', 24)
        ball('Ear concha', (37.4*s, 6.1, 82.3), (4.3, 4.6, 9), bark, 'head', 18)
        path = guide([(31*s, 7, 71), (38*s, 7.6, 69.5), (42*s, 6, 76),
                      (40*s, 8, 86.8), (34.8*s, 7, 94)])
        tube('Ear helix', path, np.linspace(1.45, 1.0, len(path)), skin, 'head', 9)
        tube('Ear antihelix', guide([(37.8*s, 8, 74), (36.6*s, 9, 79),
                                    (35.1*s, 8.5, 83), (37.4*s, 8.7, 86.2)]), .88, eyelid, 'head')
        ball('Tragus', (34.1*s, 9.3, 84.3), (2.2, 2.35, 3.1), skin, 'head', 14)
        ball('Nostril', point(s*5.8, 79.5, .34), (2.68, 1.15, 1.27), lash, 'head', 16)

        us = np.linspace(-1, 1, 45)

        def eye(t, v):
            px = s*(15.2+8.1*t)
            py = 61.6+.69*t-(1-t*t)*(2.26*v+.18)
            return point(px, py, .36+1.67*(1-v*v)*(1-t*t))

        net('Sclera', np.array([[eye(t, v) for t in us] for v in np.linspace(-1, 1, 17)]),
            sclera, 'head', False)
        cx, cd, cy = eye(-.09, .02)

        def iris_coord(px, py, lift):
            ts = (s*px-15.2)/8.1
            vs = np.clip(((61.6+.69*ts-py)/(1-ts*ts)-.18)/2.26, -.995, .995)
            _, depth, height = eye(ts, vs)
            return (px, depth+lift, height)

        for name, rr, lift, mat in [('Iris rim', 3.38, .1, iris_rim),
                                    ('Iris', 2.86, .17, iris), ('Pupil', 1.54, .26, pupil)]:
            eye_ring = np.array([[iris_coord(cx+r*cos(t), cy+.79*r*sin(t), lift)
                                  for t in np.arange(38)*TAU/38] for r in np.linspace(.015, rr, 8)])
            net(name, eye_ring, mat, 'head', True, False)
        ball('Catchlight', iris_coord(cx-.69, cy-.62, .44), (.26, .18, .24), sheen, 'head', 12)
        for v in (-1, 1):
            shape = np.array([eye(t, v) for t in us])
            tube('Eyelid margin', shape, .59+.24*np.maximum(0, 1-us*us), eyelid, 'head', 9)
            if v == 1:
                tube('Upper lash line', shape+[0, .46, .23], .19+.24*np.maximum(0, 1-us*us), lash,
                     'head', 7)
            for j in range(1):
                yoff = -v*(2.15+1.56*j)
                foldline = [point(q[0], q[2]+yoff*(.64+.36*abs(t)), .22) for t, q in zip(us, shape)]
                tube('Lid crease', foldline, (.07+.14*(1-us**2))/(1+.31*j), bark, 'head', 6)
        for j in range(3):
            t = np.linspace(0, 1, 30)
            branch = [point(s*(22+(6+j*.92)*t), 62.2+(j-1)*2.2*t+1.48*t*t, .22) for t in t]
            tube('Crow’s foot', branch, .25*(1-t)+.06, bark, 'head', 6)
        brow = np.array([point(s*(14+10.5*t), 54.3+2.8*t*t-.1*t, .71) for t in us])
        w = np.interp(us, [-1, -.55, 0, .52, 1], [.17, .82, 1.22, .84, .07])
        tube('Brow mass', brow, w, pewter, 'head', 10)
        for j in range(24):
            t = j/24
            px = s*(5+19*t)
            py = 55.7+3.1*(2*t-1)**2
            q = guide([point(px, py, .72), point(px+s*.64, py-1.9, 1.42),
                       point(px+s*1.7, py-2.6+1.3*t, 1.11)], 12)
            tube('Brow hair', q, np.linspace(.24, .075, 12), ash if j%3 else silver, 'head', 5)

        t = np.linspace(0, 1, 39)
        lip_edge = [point(s*tau*12.3, 92+1.8*tau*tau-.39*cos(12.3*tau*.57), .38) for tau in t]
        tube('Lip line', lip_edge, .45*(1-.85*t**3), bark, 'head', 7)
        lower_lip = [point(s*tau*10.1, 94.14+1.2*tau*tau, .45) for tau in t]
        tube('Lower lip', lower_lip, .86*(1-.89*t**2), lip, 'head', 9)

    # Swept cap. Each crest is drawn as a coherent lock, with smaller silver strands over it.
    ca = (np.arange(182)*TAU/182)[None, :]
    ct = np.linspace(0, 1, 78)[:, None]
    angular = abs(np.arctan2(np.sin(ca), np.cos(ca)))
    hairline = np.interp(angular, [0, .18, .43, .65, .92, 1.21, 1.53, 1.9, 2.3, pi],
                         [29, 29, 32, 39, 48, 64, 85, 100, 109, 107])
    yy = 15+ct*(hairline-15)
    ww, dd, rr = np.moveaxis(spline(CRANIUM, np.clip(yy, 17, 116)), -1, 0)
    crest = (1.5+np.cos(27*ca+8*ct+1.2*np.sin(3*ca))+.36*np.sin(62*ca+13*ct))*np.sin(pi*ct/2)
    lift = 3+6*np.sin(pi*ct*.79)+crest
    cap = np.stack([(ww+lift)*np.sin(ca), dd+(rr+lift)*np.cos(ca), yy], -1)
    net('Hair foundation', cap, root, 'head', True, False)

    def lock(name, controls, radii, mats, view, dome=.65, fine=7, depth=0):
        path = guide(controls, 48)
        if name == 'Swept temple lock':
            side = np.clip((abs(path[:, 0])-24)/26, 0, 1)
            path[:, 2] -= side*.25*np.maximum(0, path[:, 2]-47)
            path[:, 1] -= 3.8*side
        t = np.linspace(0, 1, len(path))
        tangent = np.gradient(path, axis=0)
        tangent /= np.linalg.norm(tangent, axis=1)[:, None]
        radial = path-np.array([0, -9, 55])
        radial[:, 2] *= .78
        if view is not None:
            radial = .24*radial+np.asarray(view)*22
        rail = np.cross(tangent, radial)
        rail /= np.linalg.norm(rail, axis=1)[:, None]
        up = np.cross(rail, tangent)
        r = np.interp(t, np.linspace(0, 1, len(radii)), radii)
        angle = (np.arange(16)*TAU/16)[None, :, None]
        raised = r[:, None, None]*(1+.11*np.cos(10*angle+4*t[:, None, None]))
        p = path[:, None]+raised*(np.cos(angle)*rail[:, None]+dome*np.sin(angle)*up[:, None])
        net(name, p, mats[0], 'head')
        for j, f in enumerate(np.linspace(-.87, .89, fine)):
            motion = f+.047*np.sin(t*8.8+j)
            height = (dome+.016)*(np.sqrt(np.maximum(0, 1-motion**2))+.035)
            comb = path+r[:, None]*(motion[:, None]*rail+height[:, None]*up)+depth*up
            filament = (.19+.078*sin(j*2.5))*(.28+.72*np.sin(pi*t)**.49)
            tube(name+' fiber', comb, filament, mats[1+j%(len(mats)-1)], 'head', 6)

    forehead = [
        ([(11, 23, 31), (8, 24, 20), (-5, 26, 15), (-22, 28, 18), (-33, 28, 27),
          (-42, 23, 37), (-49, 18, 31)], [1, 5.6, 6.1, 6.3, 5.6, 4.4, .1]),
        ([(4, 32, 29), (-10, 37, 25), (-20, 39, 30), (-30, 38, 44), (-45, 34, 48),
          (-46, 33, 41)], [.2, 6.5, 6.7, 5.7, 4.2, .1]),
        ([(-14, 35, 26), (-25, 39, 31), (-32, 41, 46), (-42, 37, 57), (-50, 29, 63),
          (-56, 23, 56)], [.3, 5.2, 7, 6.7, 4.1, .1]),
        ([(-29, 25, 48), (-34, 21, 61), (-42, 17, 71), (-47, 11, 75), (-52, 9, 69)],
         [1, 5.4, 6.8, 5.5, .1]),
        ([(12, 27, 28), (23, 29, 35), (31, 29, 48), (44, 24, 49), (49, 18, 44)],
         [.2, 5.9, 6.7, 5.2, .2]),
        ([(20, 32, 34), (28, 36, 43), (32, 38, 54), (44, 29, 62), (52, 18, 62),
          (54, 18, 56)], [.23, 5.3, 6.7, 6.8, 4.1, .12]),
        ([(32, 20, 50), (39, 18, 63), (46, 13, 70), (51, 9, 72), (54, 7, 65)],
         [1, 5.1, 6.8, 4.7, .1]),
    ]
    for i, (controls, radii) in enumerate(forehead):
        lock('Swept temple lock', controls, radii, (ash if i%3 else pewter, ash, silver, pewter, silver),
             (0, 1, -.21), .57, 11)

    for i in range(25):
        phi = .89+(TAU-1.78)*i/24
        t = np.linspace(0, 1, 8)
        a = phi+.32*np.sin(7.1*t+i*.32)*(1-.39*t)+.17*(1-t)
        py = 20+t*(68+21*sin(phi/2))+8*np.sin(5.2*t+i*.59)*np.sin(pi*t)
        width, center, radius = np.moveaxis(spline(CRANIUM, py), -1, 0)
        lift = 5.2+5.8*np.sin(pi*t)+3*t+3.2*np.cos(i*.6+10*t)
        x = (width+lift)*np.sin(a)
        d = center+(radius+lift)*np.cos(a)
        lock('Rear wave', np.stack([x, d, py], -1), [.4, 5.7, 6.2, 6.9, 6.0, 4.8, .15],
             (pewter if i%4 else root, ash, silver, pewter), None, .67, 6)
    for s in (-1, 1):
        lock('Silver sideburn', [(s*31, 19, 56), (s*33, 14, 65), (s*34, 8, 74),
                                 (s*32, 8, 85)], [3.1, 3.4, 3.1, .3],
             (pewter, root, ash, silver), (0, 1, 0), .52, 6)
        lock('Nape curl', [(s*22, -22, 88), (s*28, -13, 104), (s*25, -8, 112),
                           (s*19, -5, 107)], [3.4, 6.1, 3.2, .2],
             (pewter, ash, silver, root), (0, -1, .35), .72, 7)

    # Close silver beard and handlebar moustache, shaped separately from the head surface.
    rs = np.linspace(0, 1, 37)
    angles = np.arange(79)*TAU/79
    beard = np.array([[point(23.1*r*cos(t), 105+11*r*sin(t)-3.2*r*abs(cos(t)),
                             .36+3.3*(1-r**1.8)) for t in angles] for r in rs])
    net('Chin beard', beard, ash, 'head', True, False)
    for i in range(71):
        ox = -22+44*i/70+rng.uniform(-.8, .8)
        extent = np.sqrt(max(0, 1-(ox/24)**2))
        end = np.clip(105+9.8*extent+rng.normal(0, 1.04), 104, 115.1)
        start = 104-9.8*extent+rng.uniform(0, 7.8)
        px = ox*np.linspace(.84, 1.04, 5)
        py = np.linspace(start, end, 5)
        strands = [point(x, y, .86+2.75*extent*sin(pi*j/4)) for j, (x, y) in enumerate(zip(px, py))]
        q = guide(strands, 19)
        tube('Chin whisker', q, np.interp(np.linspace(0, 1, 19), [0, .12, .85, 1], [.12, .39, .35, .05]),
             (silver, white, pewter, ash)[i%4], 'head', 6)
    for s in (-1, 1):
        controls = [(s*1.4, 54.5, 83), (s*8.1, 52.5, 85.8), (s*17.7, 47, 91.5),
                    (s*30, 35, 100), (s*41.5, 27, 102), (s*50.5, 25, 97),
                    (s*51.8, 27, 90), (s*47.3, 30, 86), (s*43.6, 32.8, 88)]
        radii = [.24, 4.2, 5.3, 4.88, 3.7, 2.4, 1.36, .79, .06]
        lock('Handlebar moustache', controls, radii, (ash, white, silver, ash, pewter),
             (0, 1, -.1), .6, 15, .105)
