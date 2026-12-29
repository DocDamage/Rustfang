"""Sculpt Raven's planes, eyelids, lip relief, jewelry and teased hair from her turnaround."""
from math import pi
from pathlib import Path

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, frame, guide, linear, material, net, paint, spline, tube

SKULL = [
    (28, 4, -13, 10), (34, 20, -13, 33), (45, 30, -12, 45),
    (56, 32, -11, 47), (69, 32, -10, 44), (83, 33, -9, 38),
    (95, 34, -7, 40), (107, 32, -6, 44), (116, 29, -3, 41),
    (123, 25, 2, 36), (129, 21, 9, 30), (135, 14, 17, 22),
    (138, 9, 20, 17), (140, 2, 24, 7),
]


def image(source):
    buf = oiio.ImageBuf(str(source))
    return buf.get_pixels(oiio.FLOAT, buf.roi)[..., :3]


def sample(picture, x, y):
    height, width = picture.shape[:2]
    x = np.clip(x, 0, width-1.001)
    y = np.clip(y, 0, height-1.001)
    i, j = x.astype(int), y.astype(int)
    u, v = (x-i)[..., None], (y-j)[..., None]
    bottom = picture[j, i]*(1-u)+picture[j, i+1]*u
    top = picture[j+1, i]*(1-u)+picture[j+1, i+1]*u
    return bottom*(1-v)+top*v


def build(skin, gold, folder: Path):
    rng = np.random.default_rng(4207)
    rows = np.linspace(28, 140, 284)[:, None]
    a = np.arange(408)[None, :]*TAU/408
    width, center, radius = np.moveaxis(spline(SKULL, rows), -1, 0)
    x = width*np.sin(a)+.21*np.sin((rows-33)*.065)
    y = rows+0*a
    facing = np.maximum(np.cos(a), 0)**.78
    u = np.abs(x)

    def form(cx, cy, rx, ry):
        return facing*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    brow_plate = form(16, 77, 11, 5)
    orbit = form(17.4, 87.1, 10.5, 5.7)
    cheek = form(21.6, 96, 12, 7.5)
    cheek_lift = form(23.2, 101.4, 9.6, 10.3)
    hollow = form(23.6, 116.1, 9.0, 8.0)
    d = center+radius*np.cos(a)+3.3*brow_plate-2.65*orbit+6.2*cheek+2.4*cheek_lift-1.8*hollow
    d += 7.3*form(0, 91, 5.65, 13.4)+8.55*form(0, 100.2, 5.20, 4.9)
    d += 4.72*form(5.0, 103.1, 3.2, 3)+1.18*form(2.1, 111.2, 1.35, 4.1)
    d -= 1.43*form(0, 108.2, 2.14, 2.19)
    d -= .24*form(12.2,112.5,3.7,6.4)
    line = 119.25-1.04*(u/13)**1.9
    bow = .58*np.exp(-((u-3.7)/2.3)**2)-.23*np.exp(-(u/1.4)**2)
    upper = facing*np.exp(-((y-line+1.26+bow)/1.15)**2-(u/12.2)**5)
    lower = facing*np.exp(-((y-line-1.37)/1.78)**2-(u/12.4)**6)
    d += 1.78*upper+2.18*lower-.48*form(0, 124.4, 10.2, 3.6)
    d -= .63*facing*np.exp(-((y-line)/.37)**2-(u/12.7)**8)
    d += 2.9*form(0, 131.2, 13.9, 5.6)+.76*form(25.2, 119.7, 5.8, 4.1)
    # Relief measured against the left profile. A broad tangent around 100 px
    # gives the shape its curved dorsal tip and the slight columella below it.
    nose_profile = [(80,32.8),(85,33.4),(90,36.4),(94,40.9),(97,43.7),(100,45.1),
                    (102.5,44.8),(105,42.6),(108,39.8),(111,38.9),(114,39.1)]
    measured=spline(nose_profile,np.clip(rows,80,114))[...,0]
    blend=np.clip((rows-79.8)/6.0,0,1)*np.clip((114.2-rows)/4.6,0,1)
    d+=(measured-d[:,:1])*blend*facing*np.exp(-(u/5.8)**2)
    d += .04*np.sin(x*8.4+y*5.7)*np.cos(y*6.5)*facing
    face = net('Raven portrait', np.stack((x, d, y), -1), skin, 'head')
    base = np.asarray(skin.diffuse_color[:3])
    pigment = (1+.066*brow_plate-.15*orbit+.038*cheek-.104*hollow+rng.normal(0,.012,x.shape))[..., None]*base
    pigment += cheek[..., None]*[.045, -.012, -.018]

    # Anchor the higher-frequency portrait to the original eye height,
    # nose tip, vermilion, and chin. Keep the side planes and crown shaded in 3D.
    reference = image(folder/'live-action.png')
    detail = image(folder/'face-detail.png')
    dy = spline([(53, 336), (63, 403), (76, 529), (86.6, 588),
                 (97, 690), (101.6, 728), (105, 752), (112, 810),
                 (119.25, 855), (123.0, 885), (129, 937), (139.4, 1002), (141, 1013)],
                y)[..., 0]
    dx = 618+np.where(x<0, 7.04, 7.1)*x
    dx += np.interp(y, [59, 83, 97, 112, 125, 139], [9, 0, 9, 7, 9, 12])
    dy += np.where(x>0, -.055*x, -.026*x)
    main_color = sample(reference, x+254, y)
    refined = sample(detail, dx, dy)
    refined = np.clip(.90*refined+np.array([.071, .056, .049]), 0, 1)
    photo = .81*refined+.19*main_color
    # Keep the hairline, projected eyes, and mouth seam out of the underlying skin where geometry covers them.
    fade_side = np.clip((np.cos(a)-.43)*4.3, 0, 1)
    fade_top = np.clip((y-53-.011*(x-5)**2)/14, 0, 1)
    fade_chin = np.clip((140.0-y)/3.4, 0, 1)
    photo_alpha = fade_side*fade_top*fade_chin
    photo_alpha *= np.clip((photo.max(-1)-.11)/.13, .24, 1)
    pigment = pigment*(1-photo_alpha[..., None])+linear(photo)*photo_alpha[..., None]
    paint(face, pigment, 8, 176)

    quarter = a.shape[1]//4
    xx = np.c_[x[:, -quarter:], x[:, :quarter+1]]
    dd = np.c_[d[:, -quarter:], d[:, :quarter+1]]

    def point(px, py, lift=0):
        row = np.clip((py-28)*(len(rows)-1)/112, 0, len(rows)-1.0001)
        i = int(row)
        dep = np.interp(px, xx[i], dd[i])*(i+1-row)+np.interp(px, xx[i+1], dd[i+1])*(row-i)
        return px, dep+lift, py

    lip = material('Skin | satin raspberry vermilion', '985052', .53, coat=.04)
    gap = material('Skin | lip closure', '492725', .59)
    waterline = material('Skin | smoky eyelid margin', '6c3f40', .51)
    lash = material('Eyes | black aubergine eyeliner', '2a1829', .50)
    wing = material('Eyes | dark plum shadow', '43223d', .63)
    sclera = material('Sclera | shadowed warm gray pearl', 'a7938f', .42)
    brow = material('Brow | ash black', '362528', .63)
    brow_light = material('Brow | brown fine fibers', '493032', .63)
    cut = material('Skin | warm ear and nostril shadows', '764834', .68)

    lip_x = np.linspace(-13.2, 13.15, 105)
    lip_y = 119.25-1.04*(np.abs(lip_x)/13)**1.9+.20*lip_x/13
    tube('Fine lip closure', [point(xp, yp, .14) for xp, yp in zip(lip_x, lip_y)],
         .035+.17*np.sin(np.linspace(0, pi, len(lip_x)))**.63, gap, 'head', 6)
    p = np.linspace(-1, 1, 113)
    for lower_lip in (False, True):
        grid = []
        for t in np.linspace(0, 1, 24):
            curve = 119.25-1.04*np.abs(p)**1.9+.20*p
            contour = (1-p*p)**.71
            if lower_lip:
                y_lip = curve+t*(3.19*contour)
            else:
                bow = .66*np.exp(-((np.abs(p)-.26)/.12)**2)-.31*np.exp(-(p/.15)**2)
                y_lip = curve-t*(2.31*contour+bow)
            grid.append([point(px, py, .19+.21*np.sin(pi*t)*c) for px, py, c in zip(13.1*p, y_lip, contour)])
        grid = np.array(grid)
        patch = net('Lower lip' if lower_lip else 'Cupid bow', grid, lip, 'head', wrap=False)
        texture = sample(detail, 630+7.3*grid[..., 0],
                         855+9.52*(grid[..., 2]-119.25)-.17*grid[..., 0])
        texture = np.maximum(texture, [.29, .12, .14])
        paint(patch, linear(.92*texture+[.051,.025,.028]), 447, 178 if lower_lip else 221, wrap=False)

    span = np.linspace(-1, 1, 87)
    for side in (-1, 1):
        eye_mid = 17.25 if side==1 else 16.18
        eye_y = 86.82

        def eye(t, v, lift=0):
            # The exposed corneal surface stops at the four independently fitted lid arcs.
            flare = (1-t*t)**.95
            width = 8.54 if side==1 else 8.27
            horizontal = side*(eye_mid+width*t)
            vertical = eye_y-.47*t-flare*((2.91 if v>=0 else 2.34)*v+.06)
            front = 1.13*(1-v*v)*flare+.35+lift
            return point(horizontal, vertical, front)

        v=np.linspace(-1, 1, 41)
        surface=net('Sclera and corneal convexity',np.array([[eye(t,w) for t in span] for w in v]),sclera,'head',wrap=False)
        # Fit the reference iris and tear duct to the same eyelid edges as the cornea.
        # The sampled eye keeps the original brown radial detail and aligned catchlights.
        tx=(739 if side==1 else 501)+side*(52*span-.9)
        center=(580.8 if side==1 else 582.4)-2.2*span+7.6*span**2
        ty=center[None,:]-v[:,None]*np.where(v[:,None]>0,15.1,26.6)*(1-span[None,:]**2)**.72
        color=sample(detail, tx+0*ty, ty)
        paint(surface,linear(np.clip(color*.91+[.034,.027,.031],0,1)),877,320 if side==1 else 373,wrap=False)
        for v, width in [(-1, .29), (1, .39)]:
            r = width*(1-span*span)**.74+.035
            tube('Eyelid marginal relief', [eye(t, v, .09) for t in span], r, waterline, 'head', 8)
        tube('Upper swept liner', [eye(t, 1, .29) for t in span],
             .12+.25*(1-span*span)**.47+.05*span, lash, 'head', 7)
        tube('Lower lash line', [eye(t, -1, .13) for t in span],
             .05+.13*(1-span*span), wing, 'head', 6)
        for j, t in enumerate(np.linspace(-.76, .985, 38)):
            start = np.asarray(eye(t, 1, .34))
            reach = .46+1.16*(.5+.5*t)+.35*rng.random()
            path = np.array([start, start+[side*.22,.22,-reach*.43], start+[side*.63,.31,-reach]])
            tube('Individual upper lash', guide(path, 8), np.linspace(.092,.016,8), lash, 'head', 5)
        crease = [point(side*(eye_mid+8.6*t), eye_y-1.12-.94*t-(1-t*t)*3.71, .09) for t in span]
        tube('Sculpted upper lid crease', crease, .02+.15*(1-span*span), wing, 'head', 6)
        brow_y = eye_y-10.95+2.37*(span-.22)**2-1.25*np.exp(-((span-.40)/.66)**2)
        brow_x = side*(16.86+11.08*span)
        tube('Shaped brow', [point(px, py, .14) for px, py in zip(brow_x, brow_y)],
             np.interp(span, [-1,-.81,-.53,.11,.5,.82,1], [.03,.39,.84,.86,.55,.28,.032]), brow, 'head', 8)
        for j in np.linspace(1, len(span)-3, 47):
            i = int(j)
            bx, by = brow_x[i], brow_y[i]
            axis = .5+(i/len(span))*.94
            tube('Brow fiber', guide([point(bx, by+.48, .47), point(bx+side*.6, by-.34, 1.16),
                 point(bx+side*axis, by-.76+(i/len(span))*.22, .58)], 8), .06, brow_light, 'head', 5)
        ball('Nostril', point(side*4.66, 104.4, .18), (1.57,.29,.65), cut, 'head', 20)
        tube('Nasal wing crease', guide([point(side*6.58,102.6,.13), point(side*6.12,104.1,.15),
             point(side*4.62,105.39,.17)], 26), .17, cut, 'head', 7)
        ball('Auricle', (side*32.55,-6.5,109.3), (5.8,8.3,12.4), skin, 'head', 24)
        ball('Ear concha', (side*35.7,-1.4,110), (3.39,1.64,7.30), cut, 'head', 20)
        tube('Auricle helix', guide([(side*33.25,-2.6,98.83),(side*37.25,-3.47,100.8),
              (side*38.4,-2.3,105),(side*37.8,-.90,113.7),(side*34.9,.84,119.7)], 31), .92, skin, 'head', 8)
        ball('Hoop fitting', (side*34.8,2.7,116.0), (2.1,2.5,2.3), gold, 'head', 18)
        a = np.linspace(0, TAU, 95)
        hoop = np.c_[side*(34.8+7.9*np.sin(a)+.7*(1-np.cos(a))),
                     2.3+9.13*np.sin(a+.26), 132.1-16.1*np.cos(a)]
        tube('Hammered gold hoop', hoop, 1.12+.19*np.sin(31*a)**2, gold, 'head', 12)
    groom(rng)


def groom(rng):
    colors = ['171315','20191c','281e24','362730','4a3743','51283f','652454','7d3463','954277']
    yarn = [material(f'Hair | Raven tone {i}', hex_code, .64-.013*(i%3)) for i, hex_code in enumerate(colors)]
    for mat in yarn:
        shader=mat.node_tree.nodes.get('Principled BSDF').inputs
        shader['Anisotropic'].default_value = .41
        shader['Specular IOR Level'].default_value = .23
    mass = [
        (10.2,5,-16,10), (20,35,-16,36), (36,59,-17,48), (52,68,-19,50),
        (77,72,-20,48), (104,74,-22,49), (131,77,-28,52),
        (162,82,-35,53), (197,76,-43,51), (231,70,-45,46),
        (258,58,-43,43), (283,41,-44,37), (299,6,-48,16),
    ]

    def scalp(angle, y):
        w, center, radius = np.moveaxis(spline(mass, y), -1, 0)
        ripple = 2.1*np.sin(13*angle+y*.10)+1.04*np.cos(29*angle-y*.14)
        return np.stack(((w+ripple)*np.sin(angle), center+(radius+ripple)*np.cos(angle), y+0*angle), -1)

    a = np.arange(232)[None,:]*TAU/232
    open_angle = abs(np.arctan2(np.sin(a), np.cos(a)))
    edge = np.interp(open_angle, [0,.24,.48,.76,1.12,1.48,1.91,2.32,pi],
                     [48,52,66,91,133,198,248,286,296])+1.37*np.cos(a*16)
    y = 10.2+np.linspace(0,1,137)[:,None]*(edge-10.2)
    dense = net('Dark layered scalp', scalp(a,y), yarn[0], 'rear hair', caps=False)
    dark, mid = (np.asarray(yarn[i].diffuse_color[:3]) for i in [0,2])
    stream = .41+.24*np.sin(18*a+y*.095)+.15*np.cos(48*a-y*.083)+rng.uniform(-.17,.17,y.shape)
    paint(dense, dark+[.0,.0,.0]+stream[...,None]*(mid-dark), 13, 485)

    def lock(path, peak, color, part, seed, fibers=5):
        path = guide(path, 66 if path[-1][-1]>130 else 52)
        t = np.linspace(0,1,len(path))
        width = .69*peak*np.interp(t,[0,.09,.24,.44,.70,.91,1],[.12,.70,.98,1,.71,.32,.009])
        width *= 1+.14*np.sin(t*29+seed)
        normal, binormal = frame(path)
        angles = np.arange(10)*TAU/10
        radius = width[:,None]*(1+.13*np.sin(4*angles[None,:]+t[:,None]*11+seed))
        ring = np.cos(angles)[None,:,None]*normal[:,None]+.59*np.sin(angles)[None,:,None]*binormal[:,None]
        net('Tousled wave', path[:,None]+radius[...,None]*ring, yarn[color], part)
        for j in range(fibers):
            phase = j*TAU/fibers+.20*np.sin(t*17+seed)+rng.uniform(-.17,.17)
            rays = path+(width*1.058)[:,None]*(np.cos(phase)[:,None]*normal+
                   .64*np.sin(phase)[:,None]*binormal)
            palette = int(np.clip(color+rng.choice([-1,0,1,1]),0,8))
            fine = rng.uniform(.047,.201)*(.13+np.sin(t*pi)**.72)
            tube('Hair filament', rays, fine, yarn[palette], part, 5)
        if seed%3==0:
            phase = 3.1+17*t+seed*.08
            twist = (width+np.sin(t*pi)**1.5*rng.uniform(1.4,4.7))[:,None]
            wisps = path+twist*(np.cos(phase)[:,None]*normal+np.sin(phase)[:,None]*binormal)
            tube('Frizz', wisps, .032+.16*np.sin(t*pi)**.65, yarn[min(7,color+1)], part, 5)

    for i in range(142):
        angle = (i+.51)*TAU/142
        bearing = abs(np.arctan2(np.sin(angle),np.cos(angle)))
        last = np.interp(bearing,[0,.32,.73,1.14,1.53,2.17,2.65,pi],
                         [55,64,87,134,176,239,276,291])+rng.uniform(-19,17)*np.sin(bearing*.56)
        t = np.linspace(0,1,34)
        turn = angle+(rng.uniform(.10,.38)*np.sin(angle)+.11*np.sin(i*2.48))*(1-t)
        turn += (.052+.039*np.cos(i))*np.sin(t*(12+i%5)+i*.9)*np.sin(t*pi)
        y = 10.4+rng.uniform(.1,9.3)+(last-13.1)*t**1.42
        path = scalp(turn,y)
        expansion = (1.7+7.2*np.sin(t*pi)**.72)*(1+.28*np.sin(18*t+i*.387))
        path[:,:2] += expansion[:,None]*np.c_[np.sin(turn),np.cos(turn)]
        path[:,2] -= (2.1+.65*np.sin(i*2.38))*np.sin(t*pi)**1.1
        color = 1+i%4
        if bearing>1.48 and i%9 in (2,3):
            color = 5+i%2
        lock(path, 1.81+2.04*np.sin(t*pi).max()+rng.uniform(-1.02,1.5), color,
             'head' if last<110 else 'rear hair', i+17, 7)

    for side in (-1,1):
        for i in range(28):
            step = i/27
            t = np.linspace(0,1,35)
            a = (1.0+1.87*step+.15*np.sin(i+14*t))*side
            last = 183+105*step+rng.uniform(-15,13)
            y = 28+16*step+(last-28-16*step)*t**1.11
            path = scalp(a,y)
            path[:,0] += side*((5.0+8.9*step)*np.sin(t*pi)+7*np.sin(20*t+i*.29)*np.sin(t*pi)**.73)
            path[:,1] += (6.2*np.sin(17*t+i*.88)-5.2)*np.sin(t*pi)**.69
            lock(path, 2.6+3.45*step+rng.uniform(-.65,1), 5+i%3 if i in (5,6,7,14,15,24) else 1+i%4,
                 'rear hair', i+111, 6)
        for i in range(24):
            t = np.linspace(0,1,34)
            step=i/23
            y = 13+29*step+(104+84*step)*t**1.6
            root = 2.9+3.6*step
            x = side*(root+54*np.sin(t*pi*.55)+24*step*t+
                       (4.4+4.7*step)*np.sin(15*t+i*.31)*np.sin(t*pi)**.79)
            d = 24-41*step-45*t+11*np.sin(9*t+i*.33)*np.sin(t*pi)**.58
            d -= (17+5*step)*np.exp(-((y-98)/31)**2)
            lock(np.c_[x,d,y], 2.6+1.8*step+rng.uniform(-.68,.62),
                 5+i%2 if i in (15,18,20,21) else 1+i%4,'front hair',i+177,5)
        for i in range(27):
            t = np.linspace(0,1,24)
            step=i/26
            y0=26+197*step
            x0=side*(55+31*np.sin(pi*step*.9)+7*np.sin(i))
            depth=-22-38*step+16*np.cos(i*.68)
            path=np.c_[x0+side*(15*np.sin(pi*t)+7*t), depth+8*np.cos(5.4*t+i*.2), y0+28*t+7*np.sin(8.4*t)]
            tube('Loose contour curl', path, .035+.26*np.sin(t*pi)**.7, yarn[2+i%3], 'front hair', 6)
        for i in range(25):
            j=i/24
            t=np.linspace(0,1,23)
            phase=3.9*t+i*.76
            x=side*(43+25*j+7.6*t+(3.2+3*j)*np.sin(phase*2.57)*np.sin(pi*t)**.86)
            d=13-15*j-29*t+(2.7+4.7*j)*np.cos(2.40*phase)*np.sin(pi*t)**.67
            y=62+26*j+(105+55*j)*t
            lock(np.c_[x,d,y],1.86+1.44*j,2+i%2 if i%8 else 5,'front hair',i+222,6)

    # A few broken bangs sweep left across the forehead and curl clear of the brows.
    for i in range(21):
        s=i/20
        end=rng.uniform(-6,5)
        path=[(4+8*s,7+18*s,16+6*s),(-2+12*s,24+8*s,24+6*s),
              (-19+18*s,37+3*s,36+12*s),(-31+20*s,41+2*s,51+10*s),
              (-37+26*s,40,58+8*s),(-34+26*s,39,63+4*s+end*.36),
              (-30+22*s+rng.uniform(-4,3),37+rng.uniform(-.7,2),64-5*s+end)]
        lock(path, 1.03+1.06*rng.random(),2+i%3,'head',i+275,7)

