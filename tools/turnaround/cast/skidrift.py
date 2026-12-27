"""Nell Switch. Numbers are pixels on docs/images/drivers/turnarounds/08-skidrift.webp."""
import numpy as np
from kit import *
from actor import *
import ink

SHEET, GROUND = '08-skidrift.webp', 962
RED, DEEP, SKIN, TANK = rgb(0xb82539), rgb(0x5a1c2f), rgb(0xe6b69f), rgb(0xcdb6b0)
CLOTH, PLUM, STEEL, BONE = rgb(0x463a44), rgb(0x5e4852), rgb(0xa39a9c), rgb(0xeadcd4)

def tone(c):
    """Pushes the sheet's dusty crimson towards the in-game signature, #de2230."""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    red = np.clip((r-np.maximum(g, b))*3.2-.12*(g > .4), 0, 1)*np.clip(1-(g-.3)*4, 0, 1)
    warm = np.stack([r*1.17, g*.95, b*.84], -1)
    c = c+(warm-c)*red[..., None]; m = c.max(-1)
    # Charcoal cloth sits a step lighter than drawn, because the engine lays its own shade over it.
    dull = np.clip(1-(m-c.min(-1))*5, 0, 1)*np.clip((m-.12)*12, 0, 1)*np.clip((.5-m)*5, 0, 1)
    return np.clip(c*(1+.24*dull[..., None]), 0, 1)

def redness(c): return np.clip((c[..., 0]-np.maximum(c[..., 1], c[..., 2])-.1)*7, 0, 1)

def fleshy(c):
    """Where a drawing shows skin."""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return np.clip((r-.55)*8, 0, 1)*np.clip((r-b-.12)*12, 0, 1)*np.clip((g-.36)*10, 0, 1)

def build(sheet):
    f = Figure(sheet, .00229, 962, 257, 592, 998, tone)
    f.meta.update(driver='skidrift')
    core(f, hips=(0, 446, 590), spine=(0, 405, 588), chest=(0, 345, 592), neck=(0, 228, 612), face=(0, 188, 612),
         jaw=(0, 170, 603), chin=(0, 200, 565), crown=(0, 98, 610), shoulder=(79, 262, 614), elbow=(79, 362, 614),
         wrist=(79, 479, 606), hip=(37, 452, 590), knee=(37, 648, 590), ankle=(37, 905, 608), toe=(37, 950, 530))
    tail0 = chain(f, ['hair0', 'lock0', 'tip0'], 'face', [(-33, 112, 628), (-78, 118, 640), (-122, 160, 654), (-150, 232, 660)], 'hair', -1, 1.25)
    tail1 = chain(f, ['hair1', 'lock1', 'tip1'], 'face', [(33, 112, 628), (66, 104, 648), (92, 142, 672), (92, 200, 688)], 'hair', 1, 1.25)
    bangs = chain(f, ['bangs'], 'face', [(-10, 112, 560), (-46, 178, 562)], 'hair', -1, .4)
    red = chain(f, ['cloth0', 'hem0'], 'hips', [(-42, 436, 528), (-68, 496, 530), (-88, 556, 540)], 'cloth', -1, 1.1)
    torso(f); arms(f); legs(f); kit(f, red); head(f, tail0, tail1, bangs)
    return f

def spine_weights(f):
    hip, waist, rib, neck = f.Y(424), f.Y(396), f.Y(345), f.Y(226)
    def weigh(P, g):
        y = P[..., 1]
        w = limb_weights([('neck', neck, .03), ('chest', rib, .05), ('spine', waist, .035), ('hips', None, 0)])(P, g)
        side = smooth((np.abs(P[..., 0])/f.k-48)/34)*smooth((f.Y(300)-y)/-.09)
        for j, q in enumerate((-1, 1)):
            s = side*(P[..., 0]*q > 0); w[f'clavicle{j}'] = w['chest']*s*.75
        w['chest'] = w['chest']*(1-.75*side)
        return w
    return weigh

BODY = [(166, 246, 268, 606, 640), (176, 243, 271, 602, 635), (188, 241, 273, 599, 629), (206, 240, 274, 599, 629), (220, 239, 276, 596, 631), (230, 228, 287, 588, 636),
        (240, 206, 308, 577, 640), (252, 196, 318, 566, 642), (264, 197, 317, 553, 643), (280, 199, 315, 543, 642),
        (294, 201, 313, 540, 640), (310, 206, 308, 546, 637), (328, 211, 303, 553, 634), (345, 214, 300, 554, 630),
        (360, 215, 299, 550, 627), (374, 215, 299, 546, 626), (386, 211, 303, 543, 629), (398, 204, 310, 541, 634),
        (412, 198, 316, 540, 640)]

def torso(f):
    bones = spine_weights(f)
    # Skin: throat, collarbones and midriff come from the drawing, the rest is under cloth.
    front = f.wrap(('front', 'back'), bias=.35)
    def skin(t):
        x, y = f.pixels(t, 'front'); c = np.broadcast_to(SKIN, t.P.shape); d = f.look(t, 'front'); u = np.abs(x-257)
        belly = smooth((y-365)/3)*smooth((36-u)/7); chest = smooth((y-236)/4)*smooth((17-u)/5)*smooth((282-y)/4)
        ring = smooth((13.5-np.hypot(x-259, y-238))/2)
        c = ink.over(c, d, np.maximum(belly, chest*(1-ring))*(t.N[..., 2] > 0))
        c = ink.over(c, SKIN*[.72, .56, .56], ink.stroke(x, y, [(249, 262, .2), (254, 268, .8), (257, 277, .5)], .8, .6)*(t.N[..., 2] > 0))
        c = ink.over(c, BLACK, ink.stroke(x, y, [(257, 362, .4), (257.6, 376, 1.1), (257, 392, .3)], .8, .7)*(t.N[..., 2] < 0))
        c = ink.over(c, BLACK*1.4, (t.N[..., 2] < .25)*ink.cover(y-(188+4*np.sin(x*1.1)), 1.))
        # Hard shadow the jaw throws on the throat.
        return ink.over(c, BLACK, ink.cover(y-(212-u*.8), 1.)*(t.N[..., 2] > .05))
    neck = [r for r in BODY]
    f.add(loft('body', f.rows(neck, 7, 2.15, x=257), 28, bones=bones, paint=skin, section='body'))
    # Torn vest.
    vest = [(268, 198, 316, 549, 645), *[(y, l-2, r+2, a-2, b+2) for y, l, r, a, b in BODY if 268 < y < 366], (367, 213, 301, 546, 628)]
    rows = f.rows(vest, 7, 2.15, x=257); n = 36
    teeth = np.array([0, -4, -9, -2, 4, -3, -11, -5, 3, 6, -2, -8]*4)[:n+1]
    def torn(P, a):
        out = np.zeros(P.shape[:2]); out[-1] = -teeth*f.k; out[-1, -1] = out[-1, 0]
        out[0] = np.maximum(np.cos(a[0]), 0)**2*-9*f.k; return out
    def linen(t):
        x, y = f.pixels(t, 'front'); d = f.look(t, 'front')
        use = (np.abs(x-256) < 20+(y > 330)*5) & (y > 281) & (y < 362) & (t.N[..., 2] > 0)
        c = np.where(use[..., None], d, TANK)
        c = ink.over(c, TANK*.62, ink.hatch(x, y, .5, 5, .8, 1.)*.8*(~use))
        return ink.over(c, BLACK, np.clip((t.v-.965)/.02, 0, 1))
    g = loft('vest', rows, n, bones=bones, paint=linen, tilt=torn); f.add(g, shell(g, .004, paint=f.flat(TANK*.35)))
    # Cropped jacket, open down the front.
    J = [(235, 216, 298, 578, 636, 2.2), (240, 196, 318, 572, 644, 2.3), (246, 180, 334, 565, 650, 2.4), (254, 173, 341, 558, 654, 2.5),
         (266, 172, 342, 548, 656, 2.5), (282, 178, 336, 538, 656, 2.4), (298, 186, 328, 533, 654, 2.4), (314, 190, 325, 534, 651, 2.4),
         (330, 192, 322, 536, 649, 2.4), (344, 192, 322, 535, 649, 2.4), (353, 190, 324, 533, 651, 2.4), (358, 191, 323, 536, 648, 2.4)]
    rows = f.rows(J, 6, x=257)
    ys = f.ground-np.array([r[1] for r in rows])/f.k
    gap = np.interp(ys, [235, 246, 258, 275, 345, 358], [36, 33, 25, 24, 25, 26])*f.k
    ang = []
    for r, h in zip(rows, gap):
        a0 = np.arcsin(np.clip(h/r[3], 0, .98)**(r[7]/2)); ang.append(np.linspace(a0, 2*np.pi-a0, 45))
    coat = f.wrap(('front', 'back', 'side'), side=.62, base=RED,
                  hide=lambda v, x, y: ((x > 582) & (y > 262)) | (y < 256) if v == 'side' else np.zeros(x.shape))
    def coated(t):
        c = coat(t); y = f.ground-t.P[..., 1]/f.k; z = t.P[..., 2]/f.k; side = smooth((np.abs(t.N[..., 0])-.72)/.12)
        for a in ([(-34, 268), (-12, 292), (-6, 316)], [(24, 288), (4, 306), (-22, 330)], [(20, 330), (0, 340), (-24, 346)]):
            c = ink.over(c, BLACK, ink.stroke(z, y, [(*q, w) for q, w in zip(a, (.2, 1.6, .2))], 1.4, .8)*side)
        return ink.over(c, DEEP, ink.hatch(z, y, .9, 4.6, .8, .8)*side*smooth((y-300)/30)*.8)
    g = loft('jacket', rows, angles=np.array(ang), bones=bones, paint=coated, density=1.25)
    inner = shell(g, .009, paint=f.flat(BLACK*1.6)); f.add(g, inner)
    for e in ('left', 'right', 'bottom'): f.add(rim(g, inner, e, paint=f.flat(DEEP)))
    # Standing collar with long points.
    low = curve([(-27, 252, 560), (-42, 249, 580), (-46, 246, 616), (-30, 245, 644), (0, 245, 651),
                 (30, 245, 644), (46, 246, 616), (42, 249, 580), (27, 252, 560)], 33)
    top = curve([(-71, 216, 556), (-58, 211, 585), (-52, 206, 618), (-33, 202, 648), (0, 200, 658),
                 (33, 202, 648), (52, 206, 618), (58, 211, 585), (71, 216, 556)], 33)
    P = []
    for t in np.linspace(0, 1, 7):
        q = top*(1-t)+low*t; q[:, 0] *= 1-.09*np.sin(np.pi*t); q[:, 2] += 3*np.sin(np.pi*t)*np.sign(q[:, 2]-600)
        P.append(f.at(q[:, 0], q[:, 1], q[:, 2]))
    def leather(t):
        x, y = f.pixels(t, 'back'); c = np.broadcast_to(RED, t.P.shape).copy(); edge = np.minimum(t.v, 1)
        b = f.look(t, 'back'); c = np.where((t.N[..., 2] < -.25)[..., None], b, c)
        s, sy = f.pixels(t, 'side'); d = f.look(t, 'side')
        c = np.where(((np.abs(t.N[..., 0]) > .55) & (s > 585) & (s < 640))[..., None], d, c)
        rimline = np.maximum(ink.cover(np.abs(edge-.13)-.012, .02), ink.cover(np.abs(np.minimum(t.u, 1-t.u)-.035)-.004, .006)*(edge > .13))
        c = ink.over(c, BLACK, rimline)
        h = ink.hatch(t.u*200, t.v*40, 1.2, 3.2, .55, .7)*((t.u < .17) | (t.u > .83))*(t.v > .25)
        return ink.over(c, DEEP, h)
    g = Grid('collar', P, bones=lambda Q, _: {'chest': np.full(Q.shape[:2], .75), 'neck': np.full(Q.shape[:2], .25)}, paint=leather, density=1.4, flip=True)
    lining = lambda t: ink.over(np.broadcast_to(BLACK*1.3, t.P.shape), DEEP*1.2, np.clip(1-t.v*2.2, 0, 1)*ink.hatch(t.u*300, t.v*40, .9, 4, 1.6, .8))
    inner = shell(g, .011, paint=lining); f.add(g, inner)
    for e in ('left', 'right', 'top'): f.add(rim(g, inner, e, paint=f.flat(RED*.8)))
    # Trousers from the waistband to the crotch.
    P = [(386, 205, 313, 538, 637), (400, 200, 317, 535, 641), (420, 192, 323, 532, 646), (440, 186, 329, 530, 651),
         (456, 181, 333, 530, 653), (472, 178, 337, 532, 651), (486, 179, 336, 537, 646), (498, 190, 325, 546, 636), (507, 226, 290, 566, 616)]
    def dip(P, a):
        out = np.zeros(P.shape[:2]); w = np.linspace(1, 0, 4)[:, None]
        out[:4] = -w*np.maximum(np.cos(a[:4]), 0)**2*11*f.k; return out
    def hipw(P, g):
        w = limb_weights([('spine', f.Y(390), .03), ('hips', None, 0)])(P, g)
        low = smooth((f.Y(462)-P[..., 1])/.09)*.55
        for j, q in enumerate((-1, 1)): w[f'leg{j}'] = w['hips']*low*(P[..., 0]*q > .004)
        w['hips'] = w['hips']*(1-low*(np.abs(P[..., 0]) > .004)); return w
    f.add(loft('waist', f.rows(P, 7, 2.3, x=257), 32, bones=hipw, paint=trousers(f, 0), tilt=dip))

def trousers(f, side):
    draw = f.wrap(('front', 'back', 'side') if side else ('front', 'back'))
    def paint(t):
        c = draw(t)
        if side:                      # each view draws the stripe somewhere else; the front one wins
            other = (t.get('front weight') < np.maximum(t.get('back weight'), t.get('side weight'))).astype('f')
            c = ink.over(c, CLOTH, redness(c)*other)
        else: c = ink.over(c, CLOTH, redness(c)*(t.N[..., 2] < .2))
        y = f.ground-t.P[..., 1]/f.k; c = ink.over(c, CLOTH, fleshy(c)*(y < 575))
        if not side: c = ink.over(c, CLOTH*.8, ink.cover(y-402, 2.)*(t.N[..., 2] < .15)); c = ink.over(c, BLACK, ink.cover(np.abs(y-402)-.7, .8)*(t.N[..., 2] < .15))
        # Lift the drawing's solid blacks slightly: the engine adds its own shadow.
        dark = np.clip(1-c.max(-1)*5, 0, 1)
        return ink.over(c, CLOTH*.72, dark*.45)
    return paint

def arms(f):
    for j, q in enumerate((-1, 1)):
        m = lambda pts: [(p[0] if q < 0 else 514-p[0], *p[1:]) for p in pts]
        name = 'right ' if q < 0 else 'left '
        X = f.X(257+q*79); top = 262
        # Sleeve: shoulder to the rolled cuff below the elbow pad.
        path = m([(190, 246), (183, 262), (166, 300), (151, 332), (140, 356), (130, 386)])
        lim = [(0, 14, 16), (.14, 30, 24), (.35, 40, 27), (.5, 27, 30), (.8, 25, 34), (.88, 34, 34), (1, 40, 44)]; lim = lim if q < 0 else [(a, c, b) for a, b, c in lim]
        s, c, n, L, R = f.trace(path, step=6.5, limits=lim, level=False)
        if q > 0: pass
        y = 246+s*(386-246+4)/s[-1]*1.0
        cos = .94
        depth = stations([(246, 594, 628), (256, 583, 652), (268, 578, 660), (284, 581, 661), (300, 585, 655), (312, 582, 658), (320, 580, 661),
                          (334, 585, 650), (346, 584, 655), (354, 584, 658), (366, 588, 648), (376, 584, 642), (386, 586, 641), (391, 588, 640)], y)
        cz = 616
        rows = [[X, f.Y(yy), f.Z(cz), l*cos*f.k, r*cos*f.k, (cz-a)*f.k, (b-cz)*f.k, 2.3] for yy, l, r, (a, b) in zip(y, L, R, depth)]
        # A closed shoulder.
        cap = rows[0][:]; cap[1] += 3*f.k; cap[3:7] = [v*.45 for v in cap[3:7]]; tip = cap[:]; tip[1] += 1*f.k; tip[3:7] = [1e-5]*4
        rows = [tip, cap]+rows; c = np.vstack([c[:1], c[:1], c]); L = np.concatenate([[1, L[0]*.45], L]); R = np.concatenate([[1, R[0]*.45], R]); n = np.vstack([n[:1], n[:1], n])
        w = limb_weights([(f'arm{j}', f.Y(362), .05), (f'hand{j}', None, 0)])
        def sleeve_w(P, g, w=w, j=j):
            o = w(P, g); up = smooth((P[..., 1]-f.Y(286))/.08)*.45
            o[f'clavicle{j}'] = o[f'arm{j}']*up; o[f'arm{j}'] = o[f'arm{j}']*(1-up)
            b = .7*(1-smooth(np.abs(P[..., 1]-f.Y(362))/.06)); o[f'elbow{j}'] = o[f'arm{j}']*b+o[f'hand{j}']*b
            o[f'arm{j}'] = o[f'arm{j}']*(1-b); o[f'hand{j}'] = o[f'hand{j}']*(1-b); return o
        g = loft(name+'sleeve', rows, 24, bones=sleeve_w, density=1.2)
        path = [(925, 246), (918, 262), (904, 300), (892, 332), (886, 356), (872, 386)] if q > 0 else [(1073, 246), (1080, 262), (1092, 300), (1098, 332), (1102, 356), (1112, 386)]
        lim = [(0, 14, 16), (.14, 28, 24), (.35, 38, 24), (.5, 27, 30), (.8, 25, 34), (.88, 34, 34), (1, 40, 44)]; lim = lim if q > 0 else [(a, c, b) for a, b, c in lim]
        drawn(f, g, (c, n, L, R), f.trace(path, step=6.5, limits=lim, level=False)[1:])
        g.attrs['side weight'] = smooth((np.abs(np.sin(g.attrs['angle']))-.62)/.2)*(np.sin(g.attrs['angle'])*q > 0)*1.4
        side = np.stack([f.side-g.P[..., 2]/f.k, f.ground-g.P[..., 1]/f.k], -1); g.attrs['side'] = side.astype('f')
        def sleeve_paint(t, draw=f.wrap(('front', 'back', 'side')), q=q):
            c = draw(t); y = f.ground-t.P[..., 1]/f.k; zone = smooth((y-318)/6)*smooth((372-y)/6)*smooth((np.sin(t.get('angle'))*q+.15)/.3)
            plain = ink.over(np.broadcast_to(RED, t.P.shape), DEEP, ink.hatch(t.P[..., 2]/f.k, y, .8, 4.4, .9, .8)); return ink.over(c, plain, zone)
        g.paint = sleeve_paint
        inner = Grid(name+'cuff', np.stack([g.P[-1], g.P[-1]*[1, 1, 1]+[0, .012, 0]])*1., wrap=True, bones=f'hand{j}', paint=f.flat(BLACK), flip=False, tags=('lining',))
        mid = inner.P[0].mean(0); inner.P[1] = mid+(inner.P[1]-mid)*.72; f.add(g, inner)
        # Forearm skin.
        path = m([(134, 372), (123, 396), (108, 420), (92, 446), (82, 466)])
        s, c, n, L, R = f.trace(path, step=8, level=False)
        y = 372+s*(480-372)/s[-1]
        half = np.interp(y, [372, 392, 410, 440, 455, 480], [17, 16.5, 14.5, 11, 10.5, 10.5]); L = R = half
        dep = np.interp(y, [372, 392, 410, 440, 455, 480], [17, 16, 14, 10.5, 10.5, 10.5]); cz = np.interp(y, [372, 420, 480], [613, 609, 606])
        rows = [[X, f.Y(yy), f.Z(z), h*f.k, h*f.k, d*f.k, d*f.k, 2] for yy, h, d, z in zip(y, half, dep, cz)]
        w = limb_weights([(f'arm{j}', f.Y(362), .05), (f'hand{j}', f.Y(472), .03), (f'wrist{j}', None, 0)])
        g = loft(name+'forearm', rows, 16, bones=w)
        drawn(f, g, (c, n, L*.93, R*.93)); g.attrs['front'] = g.attrs['front mirrored']; g.paint = f.wrap(('front',))
        f.add(g)
        # Wrist wrap and red band.
        def ringed(label, table, paint, power=2.1, bone=None, seg=18):
            rows = [[X, f.Y(yy), f.Z(z), h*f.k, h*f.k, d*f.k, d*f.k, power] for yy, h, d, z in table]
            return f.add(loft(name+label, rows, seg, bones=bone or w, paint=paint, crease=40))
        ringed('wrap', [(446, 9, 9, 607), (446.5, 13, 13, 607), (460, 13.5, 13, 606.5), (478, 12.5, 13, 606), (488, 11.5, 13.5, 606)], cloth(CLOTH*.62))
        ringed('band', [(451, 13, 13, 607), (451, 16.5, 16.5, 607), (466, 17.5, 17, 606.5), (466.5, 13, 13, 606.5)],
               lambda t: ink.over(np.broadcast_to(RED, t.P.shape), BLACK, np.maximum(ink.cover(np.abs(np.abs(t.v-.5)-.22)-.012, .03), ink.cover(np.abs(np.modf(t.u*4+.5)[0]-.5)-.006, .01))))
        # Fingerless glove closed on the grip.
        parts, grip = fist(f, q, (79, 479, 606), 44, cloth(CLOTH*.72), fingertips, finger=5.2, span=16.5, thick=9)
        palm = parts[0]; palm.attrs['side'] = np.stack([f.side-palm.P[..., 2]/f.k-14, f.ground-palm.P[..., 1]/f.k], -1).astype('f'); palm.density = 1.6
        palm.paint = lambda t, q=q: np.where((t.N[..., 0]*q > .45)[..., None], f.look(t, 'side'), cloth(CLOTH*.72)(t))
        f.add(*parts); f.meta.setdefault('grip', []).append([round(float(v), 5) for v in grip])
        # Elbow pad and strap.
        o = [(602, 336), (608, 329), (636, 331), (647, 344), (637, 366), (600, 354)]
        face = f.X(257+q*(79+21))
        def place(u, v, wd, q=q, face=face): return np.stack([face+q*(wd-(u-622)**2*.013-(v-347)**2*.004)*f.k, f.Y(v), f.Z(u)], -1)
        pad = plate(name+'elbow pad', o, 7, place, rise=5, bevel=.8, bones=lambda P, g, j=j: {f'elbow{j}': np.ones(P.shape[:2])}, crease=22,
                    paint=lambda t: f.look(t, 'px'))
        f.add(pad)
        ringed('elbow strap', [(338, 24, 33, 618), (338, 28.5, 38, 618), (350, 28.5, 38, 618), (350, 24, 33, 618)],
               lambda t: ink.over(ink.over(np.broadcast_to(PLUM*.8, t.P.shape), PLUM*.4, ink.hatch(t.u*170, t.v*30, .5, 5, .9, .9)), BLACK, ink.cover(np.abs(np.abs(t.v-.5)-.2)-.016, .03)), 2.3,
               bone=lambda P, g, j=j: {f'elbow{j}': np.ones(P.shape[:2])}, seg=24)

def cloth(color):
    def paint(t):
        x, y = t.P[..., 2]*400+t.P[..., 0]*300, t.P[..., 1]*400
        return ink.over(np.broadcast_to(color, t.P.shape), color*.55, ink.hatch(x, y, .7, 5.5, 1.1, 1.1))
    return paint

def fingertips(t):
    a = t.get('along'); c = np.broadcast_to(SKIN, t.P.shape)
    c = ink.over(c, SKIN*.72, ink.cover(np.abs(a-.68)-.008, .012))
    return ink.over(c, rgb(0x1d141c), (a > .88).astype('f'))

def drawn(f, g, front, back=None):
    """Stores where every vertex of a limb sits in the front and back drawings. Each view is (centre, across, left, right)."""
    def table(view):
        c, n, L, R = [np.asarray(v, 'f') for v in view]
        rows = len(g.P)
        if len(c) != rows:
            i = np.linspace(0, len(c)-1, rows); at = np.arange(len(c))
            c, n = [np.stack([np.interp(i, at, v[:, k]) for k in (0, 1)], 1) for v in (c, n)]; L, R = np.interp(i, at, L), np.interp(i, at, R)
        def look(a):
            u = spread(a); off = np.where(u < 0, u*L[:, None], u*R[:, None])
            return np.stack([c[:, :1]+n[:, :1]*off, c[:, 1:]+n[:, 1:]*off], -1).astype('f')
        return look
    a = g.attrs['angle']; look = table(front)
    g.attrs['front'] = look(np.clip(a, -np.pi/2, np.pi/2))
    m = np.where(np.abs(a) > np.pi/2, np.sign(a)*np.pi-a, a); g.attrs['front mirrored'] = look(m)
    if back is not None:
        # Seen from behind, +X runs to the left of the page.
        g.attrs['back'] = table(back)(np.clip(np.where(a > 0, a-np.pi, a+np.pi), -np.pi/2, np.pi/2))
    g.attrs['front weight'] = np.cos(a).astype('f'); g.attrs['back weight'] = -g.attrs['front weight']

def legs(f):
    side = {r[0]: r[1:] for r in SIDE}; ys = np.array(sorted(side)); front = np.array([side[y][0] for y in ys]); rear = np.array([side[y][1] for y in ys])
    for j, q in enumerate((-1, 1)):
        name = 'right ' if q < 0 else 'left '
        X = f.X(257+q*37)
        path = [(206, 466), (201, 500), (190, 540), (180, 580), (171, 615), (165, 650), (151, 700), (133, 750), (118, 800), (108, 836)] if q < 0 else \
               [(305, 466), (308, 500), (314, 540), (321, 580), (327, 615), (331, 650), (341, 700), (346, 750), (349, 800), (350, 836)]
        inner = [(0, 41), (.1, 42), (.18, 46), (1, 60)]; outer = [(0, 38), (.08, 42), (.16, 44), (.24, 43), (.3, 44), (1, 60)]
        t = np.linspace(0, 1, 11)
        a = np.interp(t, *zip(*outer)); b = np.interp(t, *zip(*inner))
        s, c, n, L, R = f.trace(path, step=7.5, limits=np.column_stack([t, a, b] if q < 0 else [t, b, a]))
        y = c[:, 1]; cz = np.interp(y, [466, 560, 650, 760, 836], [590, 582, 583, 612, 611])
        zf = np.interp(y, ys, front); zb = np.interp(y, ys, rear)
        k = f.k
        rows = [[X, f.Y(yy), f.Z(z), l*k, r*k, (z-a)*k, (b-z)*k, 2.35] for yy, z, l, r, a, b in zip(y, cz, L, R, zf, zb)]
        w = limb_weights([(f'leg{j}', f.Y(648), .06), (f'shin{j}', None, 0)])
        def leg_w(P, g, w=w, j=j):
            o = w(P, g); up = smooth((P[..., 1]-f.Y(492))/.07)*.6; o['hips'] = o[f'leg{j}']*up; o[f'leg{j}'] = o[f'leg{j}']*(1-up)
            b = .75*(1-smooth(np.abs(P[..., 1]-f.Y(648))/.08)); o[f'knee{j}'] = (o[f'leg{j}']+o[f'shin{j}'])*b
            o[f'leg{j}'] = o[f'leg{j}']*(1-b); o[f'shin{j}'] = o[f'shin{j}']*(1-b); return o
        g = loft(name+'trouser', rows, 20, bones=leg_w, crease=40, density=1.05); 
        path = [(950, 466), (940, 500), (932, 540), (925, 580), (918, 615), (912, 650), (893, 700), (888, 750), (885, 800), (880, 836)] if q > 0 else \
               [(1046, 466), (1053, 500), (1060, 540), (1064, 580), (1070, 615), (1076, 650), (1090, 700), (1096, 750), (1100, 800), (1102, 836)]
        drawn(f, g, (c, n, L, R), f.trace(path, step=7.5, limits=np.column_stack([t, a, b] if q > 0 else [t, b, a]))[1:])
        an = g.attrs['angle']; out = np.sin(an)*q
        g.attrs['side weight'] = np.where(out > .8, .95, 0).astype('f')*np.interp(y, [572, 592], [0, 1])[:, None].astype('f')
        g.paint = trousers(f, q); f.add(g)
        # Boot: shaft, ankle and foot are one surface, the sole another.
        cx = (102, 97, 92, 88, 85) if q < 0 else (351, 354, 359, 364, 368)
        axis = lambda yy: np.interp(yy, [832, 870, 900, 930, 962], cx)
        B = [(826, 20, 20, 588, 630), (834, 21, 21, 586, 632), (850, 19, 19, 588, 630), (868, 17, 17, 587, 627), (884, 15.5, 15.5, 585, 627),
             (896, 16.5, 16.5, 582, 629), (906, 19, 18, 575, 633), (916, 22, 20, 562, 636), (926, 25, 21, 546, 639), (936, 27, 22, 524, 641),
             (944, 28, 23, 512, 643), (950, 28, 23, 508, 644)]
        T = curve_rows(np.array([[*r] for r in B], 'f'), yy := np.linspace(826, 950, 24))
        z0 = np.interp(yy, [826, 900, 930, 950], [609, 607, 588, 578])
        o, i = (0, 1) if q < 0 else (1, 0)
        rows = [[X, f.Y(v), f.Z(z), r[o]*k, r[i]*k, (z-r[2])*k, (r[3]-z)*k, 2.4] for v, r, z in zip(yy, T, z0)]
        w = limb_weights([(f'shin{j}', f.Y(902), .035), (f'foot{j}', None, 0)])
        g = loft(name+'boot', rows, 26, bones=w, density=1.15, crease=50)
        half = np.interp(yy, [832, 870, 890, 905, 930, 950], [20, 17, 14, 18, 27, 31])
        ones = np.tile([1., 0.], (24, 1)); behind = np.interp(yy, [832, 870, 900, 930, 962], (868, 865, 866, 862, 850) if q > 0 else (1112, 1113, 1111, 1113, 1125))
        drawn(f, g, (np.column_stack([axis(yy), yy]), ones, half, half), (np.column_stack([behind, yy]), ones, half, half)); an = g.attrs['angle']
        g.attrs['side weight'] = (np.abs(np.sin(an))*np.interp(yy, [860, 900, 925], [.75, 1.1, 2.4])[:, None]).astype('f')
        g.paint = f.wrap(('front', 'back', 'side')); f.add(g)
        S = [(944, 30, 25, 506, 646), (946, 32, 26.5, 502, 648), (960, 32, 26.5, 501, 648), (962, 31, 25.5, 503, 647)]
        rows = [[X, f.Y(v), f.Z(576), r[o-0]*k, r[i]*k, (576-r[2])*k, (r[3]-576)*k, 2.8] for v, *r in [(S[0][0], 20, 16, 530, 636)]+S+[(962, 1e-3, 1e-3, 575.9, 576.1)]]
        def sole(t):
            s = t.P[..., 2]/k; c = np.broadcast_to(PLUM*.82, t.P.shape)
            return ink.over(c, BLACK, np.maximum(ink.cover(np.abs(np.modf(np.abs(s)/13)[0]-.5)*13-1.1, 1.)*((t.P[..., 1]/k < 7)), (t.P[..., 1]/k < .4).astype('f')))
        f.add(loft(name+'sole', rows, 26, bones=f'foot{j}', paint=sole, crease=35))
        # Boot strap with a side buckle.
        band = [[X, f.Y(v), f.Z(607), h*k, h*k, d*k, (d+1)*k, 2.4] for v, h, d in ((867, 16, 20), (867, 19.5, 23.5), (879, 19, 24), (879, 15, 20))]
        f.add(loft(name+'boot strap', band, 24, bones=f'shin{j}', crease=35, paint=lambda t: ink.over(np.broadcast_to(PLUM, t.P.shape), BLACK, ink.cover(np.abs(np.abs(t.v-.5)-.24)-.01, .03))))
        def place(u, v, wd, X=X, q=q): return np.stack([X+q*(17.5+wd-(u-607)**2*.012)*k, f.Y(v), f.Z(u)], -1)
        b = plate(name+'boot buckle', [(598, 863), (618, 863), (618, 883), (598, 883)], 4, place, bevel=.86, bones=f'shin{j}', crease=30, density=1.3,
                  paint=buckle(608, 873, 10, 10))
        f.add(b)
        # Knee plate.
        O = [(147, 622), (165, 616), (190, 622), (193, 638), (175, 681), (161, 683), (142, 671), (139, 650)] if q < 0 else \
            [(305, 635), (322, 616), (341, 617), (358, 635), (353, 666), (340, 683), (324, 678), (311, 666)]
        mid = 165 if q < 0 else 331
        def shin_place(u, v, wd, X=X, mid=mid):
            x = u-mid; z = np.interp(v, [610, 640, 650, 685], [557, 556, 556, 566])
            return np.stack([X+x*.9*k, f.Y(v), f.Z(z-wd+x*x*.019)], -1)
        f.add(plate(name+'knee plate', O, 5, shin_place, rise=6, bevel=.82, crease=20, bones=lambda P, g, j=j: {f'knee{j}': np.full(P.shape[:2], .7), f'shin{j}': np.full(P.shape[:2], .3)},
                    density=1.5, paint=lambda t: f.look(t, 'px')))

SIDE = [(466, 532, 650), (478, 530, 647), (492, 529, 640), (504, 529, 630), (516, 529, 626), (528, 531, 628), (540, 533, 627), (552, 535, 625), (564, 536, 626),
        (576, 538, 629), (588, 536, 635), (600, 539, 635), (612, 551, 629), (624, 553, 624), (636, 553, 624), (648, 553, 619), (660, 554, 628), (672, 558, 636),
        (684, 562, 633), (696, 565, 644), (708, 572, 651), (720, 575, 651), (732, 579, 650), (744, 583, 649), (756, 581, 646), (768, 575, 643),
        (780, 583, 640), (792, 586, 637), (804, 584, 640), (816, 580, 643), (828, 585, 637), (840, 586, 636)]

def buckle(cx, cy, w, h):
    def paint(t):
        x, y = np.abs(t.get('px')[..., 0]-cx)/w, np.abs(t.get('px')[..., 1]-cy)/h; d = np.maximum(x, y)
        c = np.broadcast_to(STEEL, t.P.shape); c = ink.over(c, BONE, (y > .7)*(d < .95)*.6)
        return ink.over(c, CLOTH*.6, ink.cover(d-.58, .08))
    return paint

def strap_paint(color, holes=0, keepers=(), steel=STEEL):
    """Edge-stitched leather. `keepers` are metal bands at fractions of the length."""
    def paint(t):
        a, v = t.get('along'), t.get('across'); c = np.broadcast_to(color, t.P.shape)
        c = ink.over(c, color*.5, ink.hatch(a*260, v*9, .5, 5, .9, .9)*.9)
        c = ink.over(c, BLACK, ink.cover(np.abs(np.abs(v)-.8)-.035, .07)); c = ink.over(c, color*1.55, ink.cover(np.abs(np.abs(v)-.66)-.02, .06)*.55)
        if holes: c = ink.over(c, BLACK, ink.cover(np.hypot((np.modf(a*holes)[0]-.5)*2.6, v)-.22, .1))
        for k in keepers:
            d = np.abs(a-k); c = ink.over(c, BLACK, ink.cover(d-.0125, .002)); c = ink.over(c, steel, ink.cover(d-.009, .002)); c = ink.over(c, BONE, ink.cover(np.abs(a-k+.004)-.002, .001))
        return c
    return paint

def kit(f, red_w):
    k = f.k; core_ = f.at(0, 425, 588)
    def around(table): return [f.at(*p) for p in table]
    hips = lambda P, g: {'hips': np.ones(P.shape[:2])}
    # Main belt sags to the buckle; the second one slants over the left hip to its own buckle at the back.
    A = around([(0, 425, 529), (32, 424, 531), (56, 421, 543), (70, 417, 566), (73, 413, 592), (69, 410, 618), (50, 408, 640), (20, 407, 648),
                (-20, 407, 648), (-50, 405, 640), (-69, 404, 618), (-73, 405, 592), (-70, 407, 566), (-56, 412, 543), (-32, 420, 531)])
    f.add(band('belt', A, 12.5*k, 1.7*k, core_, True, 60, bones=hips, density=1.5, paint=strap_paint(PLUM*.95, 26, (.12, .2, .36, .62, .8, .9))))
    B = around([(34, 430, 527), (52, 440, 531), (70, 462, 541), (82, 488, 558), (86, 503, 580), (85, 505, 600), (80, 494, 624), (66, 468, 645),
                (44, 446, 654), (18, 431, 655), (-10, 423, 655), (-40, 413, 649), (-64, 406, 628)])
    def slung(P, g):
        low = smooth((f.Y(452)-P[..., 1])/.1)*.4; return {'hips': 1-low, 'leg1': low}
    f.add(band('slung belt', B, 9.5*k, 1.5*k, core_, False, 48, bones=slung, density=1.5, paint=strap_paint(PLUM*.84, 0, (.1, .3, .56, .72))))
    q = [(255, 411), (288, 414), (287, 443), (252, 439)]
    place = lambda u, v, w: np.stack([f.X(u), f.Y(v), f.Z(528-w+((u-257)**2)*.0095)], -1)
    f.add(plate('buckle', q, 6, place, bevel=.9, bones='hips', crease=30, density=2.4, paint=lambda t: f.look(t, 'px')))
    q = [(968, 415), (989, 409), (998, 435), (975, 443)]
    place = lambda u, v, w: np.stack([-(u-998)*k, f.Y(v), f.Z(656+w-((u-998)**2)*.006)], -1)
    f.add(plate('back buckle', q, 5, place, bevel=.9, bones='hips', crease=30, density=2.4, paint=lambda t: f.look(t, 'px')))
    f.add(band('back strap', around([(-17, 402, 652), (-30, 432, 657), (-46, 465, 657), (-61, 497, 650), (-76, 522, 640), (-86, 530, 630)]), np.array([8, 9, 9.5, 9.5, 9, 6])*k, 1.4*k, core_, False, 22,
               bones=lambda P, g: {'hips': np.full(P.shape[:2], .7), 'leg0': np.full(P.shape[:2], .3)}, density=1.3, paint=strap_paint(RED, 0, (.52,), BONE)))
    # Red strap on its carabiner.
    f.add(torus('carabiner', f.at(-40, 437, 520), (0.25, 0, 1), 8*k, 1.9*k, 18, 8, squash=1.35, bones='hips',
                paint=lambda t: np.broadcast_to(STEEL, t.P.shape)))
    def ribbon(t):
        a = t.get('along'); s = np.sin(t.get('angle')); c = np.broadcast_to(RED, t.P.shape)
        check = ((np.floor(a*17)+np.floor(s*1.5+4)) % 2 > .5) & (a > .42) & (a < .93)
        c = np.where(check[..., None], BONE, c); c = ink.over(c, BLACK, ink.cover(np.abs(np.abs(s)-.86)-.02, .05))
        return ink.over(c, BLACK, ink.cover(np.abs(a-.12)-.004, .008))
    f.add(tube('red strap', [f.at(-41, 443, 518), f.at(-54, 474, 520), f.at(-70, 510, 524), f.at(-84, 540, 531), f.at(-90, 556, 536)],
               np.array([9.5, 11, 12, 12, 9])*k, 8, flat=.17, up=(-.35, 0, 1), n=20, power=5, bones=red_w, paint=ribbon, crease=35, density=1.3))
    def pouch(t):
        y = f.ground-t.P[..., 1]/k; c = np.broadcast_to(PLUM*.72, t.P.shape); c = ink.over(c, PLUM*.42, ink.hatch(t.u*260, y, .9, 6, 1, 1))
        c = ink.over(c, BLACK, ink.cover(np.abs(y-499)-1.1, .8)); z = np.modf(t.u*4+.5)[0]
        c = ink.over(c, STEEL, ink.shape(z*30, y, [(12, 490), (18, 490), (18, 506), (12, 506)], .8)); return ink.over(c, BLACK, ink.cover(np.abs(np.abs(z-.5)-.44)-.01, .03)*.8)
    box = [(474, .8), (475, .97), (490, 1), (500, 1.08), (501, 1), (542, .95), (548, .85), (549, 1e-3)]
    rows = [[f.X(257-98), f.Y(y), f.Z(620), 13*s*k, 13*s*k, 20*s*k, 20*s*k, 5] for y, s in [(473.5, 1e-3)]+box]
    f.add(loft('pouch', rows, 24, bones=lambda P, g: {'hips': np.full(P.shape[:2], .7), 'leg0': np.full(P.shape[:2], .3)}, paint=pouch, crease=35))
    # Zip pull, choker and ring.
    q = [(278, 330), (284, 331), (285, 351), (274, 351), (275, 338)]
    f.add(plate('zip pull', q, 3, lambda u, v, w: np.stack([f.X(u+4), f.Y(v+16), f.Z(537-w)], -1), bevel=.8, bones='chest', density=2, crease=30,
                paint=lambda t: ink.over(np.broadcast_to(STEEL, t.P.shape), BLACK, ink.shape(*np.moveaxis(t.get('px'), -1, 0), [(278, 342), (281, 342), (281, 348), (278, 348)], .7))))
    B = [(219, 16.5, 595, 630.5), (219, 19, 593, 633), (228, 20, 591, 634), (228, 17, 594, 631)]
    f.add(loft('choker', [[0, f.Y(y), f.Z(612), h*k, h*k, (612-a)*k, (b-612)*k, 2.1] for y, h, a, b in B], 26, bones='neck', crease=35, paint=f.flat(CLOTH*.7)))
    chrome = lambda t: ink.over(np.broadcast_to(BONE, t.P.shape), STEEL*.6, (t.N[..., 1] < -.1).astype('f'))
    f.add(torus('choker ring', f.at(0, 239, 571), (0, .55, 1), 7.4*k, 1.7*k, 22, 8, bones='neck', paint=chrome),
          tube('choker clasp', [f.at(0, 224, 588), f.at(0, 233, 577)], [2.4*k, 2.4*k], 8, bones='neck', paint=chrome))

def head(f, tail0, tail1, bangs):
    k = f.k; g3 = lambda c, w: (lambda x, y: np.exp(-(x/w)**2))
    nose = [(147, 0), (152, .4), (157, 2.6), (162, 6), (167.5, 10.5), (170, 9), (173, 3.4), (176, .6), (179, 0)]
    def nose_f(x, y): return np.interp(y, *zip(*nose))*np.exp(-(x/np.interp(y, [150, 160, 168, 175], [2.6, 3.2, 4.6, 6]))**2)
    def socket(x, y): return -2.4*np.exp(-((np.abs(x)-17)/9)**2-((y-148)/7)**2)
    def brow(x, y): return 1.4*np.exp(-((np.abs(x)-13)/13)**2-((y-137)/5)**2)
    def lips(x, y): return 1.2*np.exp(-(x/11)**2-((y-179)/4.5)**2)-.9*np.exp(-(x/9)**2-((y-187)/3)**2)
    def cheek(x, y): return -1.6*np.exp(-((np.abs(x)-25)/8)**2-((y-180)/9)**2)
    H = [(97, 3, 603, 618, 2), (99, 12, 595, 628, 2), (104, 22, 585, 640, 2), (112, 30, 576, 649, 2.1), (122, 35, 569, 655, 2.15), (134, 37, 564, 658, 2.2),
         (146, 36.5, 562, 658, 2.25), (156, 35.5, 563, 656, 2.25), (166, 33.5, 562.5, 651, 2.2), (176, 30.5, 561, 640, 2.1), (184, 26, 560, 625, 2.05),
         (191, 20, 559.5, 610, 1.95), (197, 13.5, 559.5, 594, 1.9), (202, 8, 561, 580, 1.9), (205, 3, 564, 573, 2)]
    jaw_y, chin_z = f.Y(172), f.Z(588)
    def bones(P, g):
        y, z = P[..., 1], P[..., 2]
        w = smooth((f.Y(176)-y)/(16*k))*smooth((z-f.Z(606))/(22*k)); return {'face': 1-w, 'jaw': w}
    h = Head(f, H, (nose_f, socket, brow, lips, cheek), 46, bones)
    # Eyes: narrowed, slanted, heavy lashes.
    U = [(6.2, 153), (10, 150.6), (15, 147.7), (20.5, 144.7), (25.5, 142.1), (29.5, 140.2)]
    D = [(6.2, 153.6), (10, 154.8), (15, 154.2), (20.5, 151.2), (25.5, 146.4), (29.5, 140.8)]
    lash = [(4.6, 154.4, .5), (7.5, 152.1, 1.1), (12, 149, 1.7), (18, 145.5, 2.1), (24, 141.7, 2.1), (29.5, 139, 1.5), (33.2, 135.6, .2)]
    under = [(5.6, 154.4, .3), (10, 155.4, .6), (15, 154.9, .7), (21, 151.8, .6), (26.5, 146.4, .25)]
    browline = [(2.6, 147, .8), (6.5, 143.5, 1.9), (12, 138, 2.2), (18, 132.4, 1.9), (22.5, 129.8, 1.3), (26, 131.4, .9), (29.5, 134.5, .15)]
    def sclera(t):
        x, y = np.abs(t.get('px')[..., 0]), t.get('px')[..., 1]
        c = np.broadcast_to(rgb(0xf4ece6), t.P.shape); return ink.over(c, rgb(0xa99aa4), ink.cover(t.v-.3, .06))
    def iris(t):
        x, y = np.moveaxis(t.get('full'), -1, 0); d = np.hypot(x-18.4, y-148.6); c = np.broadcast_to(rgb(0x9dbbb2), t.P.shape)
        c = ink.over(c, rgb(0x55776f), ink.cover(-(d-3.9), .5)); c = ink.over(c, BLACK, ink.cover(np.abs(d-5.7)-.7, .4)); c = ink.over(c, BLACK, ink.cover(d-2, .4))
        return ink.over(c, rgb(0xffffff), ink.disc(x, y, 16.6, 146.8, 1.15, .4))
    for q in (-1, 1):
        f.add(*eye(h, q, U, D, (18.4, 148.6, 6.1), lash, under, browline, sclera, iris, name=f'eye{"l" if q > 0 else "r"}'))
    # A crooked, toothy smirk.
    up = [(-17, 177), (-11, 179.2), (-4, 178.4), (3, 176.2), (10, 172.4), (17.5, 166)]
    lo = [(-17, 177.2), (-11, 181.6), (-4, 183), (3, 181.8), (10, 177.6), (17.5, 166.4)]
    def teeth(t):
        x, y = np.moveaxis(t.get('px'), -1, 0); v = np.interp(t.v, [0, 3/8, 4/8, 6/8, 7/8, 1], [0, .4, .5, .7, .9, 1]); c = np.broadcast_to(rgb(0x3a0f18), t.P.shape)
        c = np.where((v > .56)[..., None], rgb(0xb8444f), c); white = (v < .43) | (v > .9); c = np.where(white[..., None], rgb(0xf3ebe2), c)
        gaps = ink.cover(np.abs(np.modf((x+40)/4.3)[0]-.5)*4.3-.22, .35)*(np.abs(x) < 13)
        c = ink.over(c, rgb(0x6a5358), gaps*white); return ink.over(c, BLACK, ink.cover(np.abs(v-.44)-.02, .03))
    f.add(*mouth(h, up, lo, teeth, drop=12))
    def face(t):
        x, y = t.P[..., 0]/k, f.ground-t.P[..., 1]/k; s = .45; front = t.N[..., 2] > -.2
        c = np.broadcast_to(SKIN, t.P.shape).copy(); S = SKIN*[.8, .66, .66]
        w = lambda pts, wd, col, a=1.: ink.over(c, col, ink.stroke(x, y, pts, wd, s)*front*a)
        blush = np.exp(-((np.abs(x)-20)/9)**2-((y-163)/6)**2)*front; c = ink.over(c, rgb(0xd98a7c), blush*.42)
        for q in (-1, 1):
            c = ink.over(c, S*.95, ink.shape(q*x, y, [(6, 150), (12, 142.5), (20, 137.5), (28, 136), (31, 138), (24, 141), (15, 145.5), (9, 150)], 1.)*front*.7)
            c = w([(q*20, 137.6, .1), (q*26, 135.6, .6), (q*31, 134.6, .1)], .7, BLACK)
            c = w([(q*8, 158.6, .1), (q*13, 160, .6), (q*18, 159.4, .1)], .55, S*.75)
            for i in range(3): c = w([(q*(20+i*3), 160.5+i*.4, .5), (q*(18.6+i*3), 164.5+i*.4, .2)], .55, S*.8)
        c = ink.over(c, S, ink.shape(x, y, [(-1, 153), (-3.6, 160), (-6.4, 169), (-4, 173.6), (1, 174.6), (-1, 168)], .8)*front*.75)
        c = w([(-6.8, 166.5, .3), (-7, 170, .9), (-4, 173.4, .8), (-1, 172, .2)], .9, BLACK); c = w([(2.6, 173.4, .5), (4.6, 172.6, .3)], .8, BLACK)
        c = w([(-1.6, 150.5, .2), (-3, 156, .5), (-3, 160, .1)], .6, S*.6)
        c = w([(-4, 187.4, .1), (0, 188.4, .7), (4, 187.2, .1)], .6, S*.7); c = w([(17.8, 163, .1), (19, 166.4, .7), (17.6, 169, .1)], .8, BLACK)
        c = w([(-18.4, 175, .1), (-19, 177.4, .6), (-17.6, 179.4, .1)], .7, BLACK)
        for a, b in ((8, 162), (-9, 165), (12, 185), (5, 131), (-4, 128)): c = ink.over(c, S*.7, ink.disc(x, y, a, b, .55, s)*front)
        zs = f.side-t.P[..., 2]/k; left = (t.P[..., 0] > 0)*(t.N[..., 0] > .15)
        P = [(579, 161.5), (584, 156), (599, 166), (595, 172)]
        c = ink.over(c, BLACK, ink.shape(zs, y, P, s, .8)*left); c = ink.over(c, rgb(0xf6ded0), ink.shape(zs, y, P, s, -.1)*left)
        for p in ([(583, 163.6, .4), (587, 158.6, .4)], [(591, 169, .4), (595, 164, .4)]): c = ink.over(c, S*.8, ink.stroke(zs, y, p, .5, s)*left)
        for q in ([(577, 171, .1), (585, 179, .8), (590, 188, .1)],): c = ink.over(c, S*.8, ink.stroke(zs, y, q, .6, s)*(np.abs(t.N[..., 0]) > .5))
        return ink.over(c, BLACK, (t.N[..., 1] < -.62).astype('f')*(y > 183))
    f.add(h.grid(face))
    # Hair cap: parted on top, shaved below the goggle strap.
    a = h.angles; hair_y = np.interp(np.abs(a), np.radians([0, 30, 55, 72, 84, 94, 104, 122, 150, 180]), [116, 118, 124, 134, 150, 158, 146, 172, 186, 190])
    f_ = np.linspace(0, 1, 15)[:, None]; Y = 98.2+(hair_y[None]-98.2)*f_**1.25; out = np.interp(f_, [0, .7, 1], [4.2, 3.8, 1.])
    P = h.surface(np.broadcast_to(a, Y.shape), Y, out, bumps=False); P[0] = P[0].mean(0)+[0, 3.5*k, 0]; P[:, -1] = P[:, 0]
    def scalp(t):
        x, y, z = t.P[..., 0]/k, f.ground-t.P[..., 1]/k, t.P[..., 2]/k
        c = np.broadcast_to(RED*.92, t.P.shape).copy(); line = 118+(-z+10)*.42
        flow = np.arctan2(y-110, np.abs(x)-31+(z+34)*.5); c = ink.over(c, DEEP, ink.cover(np.abs(np.modf(np.abs(flow*4.2+.13*np.sin(z*.3)))[0]-.5)-.07, .09))
        low = ink.cover(-(y-line), 1.5); under = ink.over(np.broadcast_to(BLACK*1.4, t.P.shape), PLUM, ink.hatch(np.arctan2(x, -z)*60, y, 1.35, 5, 1.5, .8))
        temple = np.broadcast_to(PLUM*.95, t.P.shape); temple = ink.over(temple, BLACK, ink.hatch(z, y, .55, 3.1, .85, .6))
        under = np.where((z > -8)[..., None], temple, under); c = ink.over(c, under, low)
        c = ink.over(c, BLACK, ink.cover(np.abs(x-(-3))-.9, .7)*(y < 126)); return ink.over(c, BLACK, np.clip((t.v-.97)/.02, 0, 1)*(z > 0))
    f.add(Grid('hair cap', P, wrap=True, section='face', bones='face', paint=scalp, density=1.6, crease=70))
    ears(f); locks(f, h, tail0, tail1, bangs); goggles(f)

def ears(f):
    k = f.k
    for q in (-1, 1):
        o = [(612, 171), (610, 158), (612, 148), (620, 143.5), (627, 147), (629, 156), (627, 166), (620, 174), (614, 176)]
        def place(u, v, w, q=q): return np.stack([q*(32.5+(u-610)*.42+w*.8)*k, f.Y(v), f.Z(u+w*.2)], -1)
        g = plate(f'ear {q}', o, 4, place, bevel=.85, rise=-2.2, n=20, section='face', bones='face', density=2.4, crease=60,
                  paint=lambda t: ink.over(f.look(t, 'px'), BLACK, (t.get('ring') > .9).astype('f')))
        f.add(g)
        chrome = lambda t: ink.over(np.broadcast_to(BONE, t.P.shape), STEEL*.55, (t.N[..., 1] < -.1).astype('f'))
        f.add(torus(f'hoop {q}', f.at(q*36, 178, 612), (1, 0, .25*q), 5.6*k, 1.25*k, 18, 6, squash=1.25, section='face', bones='face', paint=chrome))
        for y, u in ((166, 626), (159, 628.5)):
            f.add(torus(f'stud {q} {y}', f.at(q*41, y, u), (.3*q, 0, -1), 2.1*k, .8*k, 10, 5, section='face', bones='face', paint=chrome))

def locks(f, h, tail0, tail1, bangs):
    k = f.k
    def strands(dark, seed):
        base = DEEP if dark == 1 else BLACK*1.25 if dark == 2 else RED
        def paint(t):
            a, th = t.get('along'), t.get('angle'); s = np.sin(th); front = np.cos(th) > 0
            c = np.broadcast_to(base, t.P.shape)
            if dark < 2:
                wave = .12*np.sin(a*7+seed)
                for off, w in (((-.38, .04), (.24, .05)) if seed % 2 else ((-.1, .045), (.5, .035))):
                    c = ink.over(c, BLACK, ink.cover(np.abs(s-off-wave*(1+off))-w*np.sin(np.pi*np.clip((a-.06)/.86, 0, 1)), .035))
                c = ink.over(c, DEEP if dark == 0 else BLACK, ink.cover(-(s-.62-wave), .05)*.85)
                c = ink.over(c, DEEP*.9, ink.cover(-(a-.86+.05*np.cos(s*9)), .02)*.8)
                if dark == 0: c = ink.over(c, rgb(0xf08a86), ink.cover(np.abs(s+.12-wave)-.05, .03)*ink.cover(np.abs(a-.3)-.035, .012))
            else: c = ink.over(c, PLUM, ink.cover(np.abs(s-.2)-.05, .04)*.7)
            return ink.over(c, BLACK, ink.cover(-(np.abs(s)-.93), .05)*.8)
        return paint
    def lock(name, pts, w, bones, dark=0, flat=.42, up=None, n=None, seg=8):
        P = np.array([f.at(*p) for p in pts]); mid = P[len(P)//2]
        if up is None: up = (0, .25, 1)
        f.add(tube(name, P, np.asarray(w, 'f')*k, seg, flat=flat, up=up, n=n or 5*len(pts), section='face', bones=bones, paint=strands(dark, len(f.grids)), crease=75, density=1.15))
    # x offset, row, side column; right-hand bunch first.
    R = [([(-34, 110, 628), (-52, 88, 632), (-82, 72.5, 638), (-116, 82, 646), (-141, 102, 652)], [8, 10.5, 9.5, 5, .3], 0),
         ([(-34, 106, 626), (-49, 90, 622), (-55, 74, 618)], [6.5, 6, .3], 0),
         ([(-34, 112, 630), (-78, 97, 644), (-116, 104, 656), (-140, 130, 664), (-158, 140, 668), (-173, 130, 672)], [10, 15, 14, 9, 5, .3], 0),
         ([(-34, 114, 628), (-90, 106, 640), (-126, 126, 652), (-151, 156, 660), (-163, 181, 662), (-149, 210, 660)], [11, 17, 15.5, 11, 6.5, .3], 0),
         ([(-34, 116, 624), (-88, 120, 632), (-122, 160, 642), (-136, 203, 650), (-157, 240, 656), (-164, 268, 660)], [11, 19, 19, 14, 7, .3], 0),
         ([(-33, 118, 620), (-74, 138, 620), (-98, 186, 628), (-107, 232, 634), (-112, 256, 638), (-106, 280, 640)], [10, 14, 13, 9, 5, .3], 1),
         ([(-70, 150, 636), (-92, 198, 642), (-108, 236, 646), (-124, 252, 650), (-141, 256, 654)], [7, 9, 7, 3.5, .3], 1),
         ([(-32, 118, 612), (-72, 138, 608), (-88, 172, 606), (-84, 194, 604), (-68, 208, 602)], [8, 10, 8, 5, .3], 0),
         ([(-32, 120, 616), (-66, 146, 614), (-86, 190, 616), (-80, 228, 618)], [8, 10, 7, .3], 1),
         ([(-31, 112, 624), (-54, 122, 624), (-70, 150, 624), (-72, 186, 624), (-62, 204, 622)], [10, 15, 14, 8, .3], 2),
         ([(-32, 108, 634), (-60, 104, 660), (-92, 128, 684), (-104, 168, 700), (-116, 200, 712)], [10, 15, 14, 9, .3], 0),
         ([(-32, 112, 636), (-56, 126, 662), (-76, 168, 682), (-80, 214, 694), (-88, 244, 704)], [10, 14, 13, 8, .3], 1)]
    for i, (p, w, d) in enumerate(R): lock(f'bunch right {i}', p, w, tail0, d)
    L = [([(29, 104, 626), (24, 88, 624), (29, 78, 622), (45, 73.5, 622)], [6, 7, 5, .3], 0),
         ([(33, 108, 630), (46, 88, 640), (72, 83.5, 654), (98, 92, 666)], [8, 9, 6, .3], 0),
         ([(33, 110, 632), (62, 93, 648), (86, 112, 668), (100, 114, 680), (109, 104, 690)], [9.5, 13, 9.5, 5, .3], 0),
         ([(33, 112, 632), (64, 110, 650), (86, 132, 672), (99, 152, 684), (101, 170, 690)], [10, 14, 11.5, 6.5, .3], 0),
         ([(33, 114, 630), (62, 119, 644), (82, 150, 660), (82, 176, 668), (69, 197, 672)], [10, 14.5, 12, 7.5, .3], 0),
         ([(33, 116, 626), (54, 126, 634), (69, 156, 642), (64, 178, 646), (52, 188, 648)], [9, 11, 8.5, 5, .3], 1),
         ([(32, 112, 628), (50, 122, 634), (60, 146, 640), (56, 168, 642)], [10, 14, 10, .3], 2),
         ([(32, 106, 636), (48, 96, 664), (64, 112, 694), (72, 150, 714), (76, 196, 724), (70, 232, 730)], [10, 15, 16, 14, 8, .3], 0),
         ([(32, 110, 638), (44, 112, 668), (58, 144, 692), (62, 196, 706), (60, 236, 716), (56, 262, 726)], [10, 15, 15, 12, 7, .3], 1),
         ([(33, 108, 636), (56, 100, 676), (78, 118, 712), (84, 128, 734), (82, 106, 752)], [9, 12, 9, 5, .3], 0)]
    for i, (p, w, d) in enumerate(L): lock(f'bunch left {i}', p, w, tail1, d)
    # The same bunches seen side-on: these locks turn their flat to the side.
    B = [([(36, 108, 638), (40, 90, 638), (44, 71, 663), (46, 73, 686)], [6, 8, 6, .3], 0),
         ([(36, 108, 640), (50, 84, 672), (58, 88, 700), (62, 114, 726)], [9, 13, 9, .3], 0),
         ([(36, 110, 642), (52, 94, 682), (62, 114, 710), (68, 127, 731), (72, 107, 753)], [9, 13, 10, 5, .3], 0),
         ([(36, 112, 642), (54, 106, 694), (64, 138, 722), (68, 164, 732), (66, 186, 730)], [9, 15, 11, 6, .3], 0),
         ([(36, 114, 640), (54, 110, 676), (66, 136, 696), (66, 176, 698), (60, 206, 688), (54, 232, 671)], [10, 17, 18, 14, 8, .3], 0),
         ([(35, 116, 640), (46, 130, 676), (56, 176, 698), (58, 222, 697), (58, 260, 711)], [10, 15, 14, 8, .3], 1),
         ([(35, 118, 636), (46, 126, 664), (56, 156, 678), (54, 186, 674), (48, 208, 662)], [10, 13, 12, 7, .3], 0),
         ([(34, 120, 632), (42, 140, 656), (46, 166, 666), (42, 188, 655)], [9, 11, 7, .3], 2)]
    for q, links in ((1, tail1), (-1, tail0)):
        for i, (p, w, d) in enumerate(B if q > 0 else B[1:7]):
            wide = 1 if q > 0 else 1.25
            lock(f'fan {q} {i}', [(q*x*wide if n else q*x, y, z if q > 0 else 628+(z-628)*.8) for n, (x, y, z) in enumerate(p)], w, links, d, flat=.5, up=(q, .1, .15), seg=7)
    for i, (p, w, d) in enumerate([([(-36, 108, 618), (-58, 90, 584), (-72, 86, 552), (-80, 100, 528)], [7, 10, 7, .3], 0),
                                   ([(-36, 112, 616), (-62, 112, 578), (-78, 134, 546), (-88, 166, 532), (-86, 198, 530)], [9, 14, 11, 6, .3], 0),
                                   ([(-36, 114, 616), (-60, 126, 582), (-78, 156, 560), (-84, 196, 552), (-78, 238, 562)], [9, 15, 14, 9, .3], 0)]):
        lock(f'far fan {i}', p, w, tail0, d, flat=.5, up=(-1, .1, .5), seg=7)
    for q in (-1, 1):
        f.add(torus(f'hair tie {q}', f.at(q*35, 111, 629), (q, .1, -.45), 9*k, 3.6*k, 14, 7, section='face', bones='face',
                    paint=lambda t: ink.over(np.broadcast_to(CLOTH, t.P.shape), BLACK, ink.cover(np.abs(np.modf(t.v*8)[0]-.5)-.08, .1))))
    # The fringe sweeps over the right eye, following the brow.
    def drape(pts, lift):
        out = []
        for x, y in pts:
            yy = min(y, 176); z = float(h.depth(np.clip(x, -34, 34), max(yy, 104)))
            if abs(x) > 34: z -= (abs(x)-34)*.5*k
            out.append((x, y, f.side-z/k-lift))
        return out
    F = [([(-2, 107), (-24, 118), (-50, 140), (-82, 158)], [8, 12, 9, .3], 0, 6), ([(-2, 106), (-23, 126), (-44, 158), (-53, 192), (-46, 224)], [9, 13.5, 13, 8, .3], 0, 7.5),
         ([(-2, 107), (-15, 130), (-31, 156), (-37, 184), (-29, 206)], [8, 11.5, 10.5, 6, .3], 0, 9), ([(-1, 107), (-6, 128), (-15, 154), (-27, 180)], [7, 10, 8.5, .3], 0, 10.5),
         ([(0, 108), (-1, 126), (-5, 148), (-15, 167)], [6, 7, 5, .3], 0, 11.5), ([(2, 108), (9, 118), (20, 124), (30, 134)], [6, 6, 4, .3], 1, 4)]
    for i, (p, w, d, lift) in enumerate(F): lock(f'fringe {i}', drape(p, lift), w, bangs, d, flat=.3, up=(0, .1, 1))
    for q in (-1, 1):
        lock(f'temple {q}', [(q*34, 122, 594), (q*37, 142, 600), (q*36.5, 158, 603), (q*34, 174, 602)], [6, 5.5, 3.6, .3], 'face', 1, flat=.35, up=(q, 0, .3))
    for i, (x, z) in enumerate(((-22, 632), (-9, 640), (8, 641), (21, 633))):
        lock(f'nape {i}', [(x, 176, z), (x*1.05, 190, z+2), (x*1.35, 203, z+7)], [5.5, 4.2, .3], 'face', 2, flat=.4)

def goggles(f):
    k = f.k; S = dict(section='face', bones='face')
    # Two hexagonal cups pushed up on the hairline.
    for q in (-1, 1):
        c = np.array([q*24, 106.5]); tilt = q*.42
        hexa = np.array([(-19, 3), (-14.5, -10), (8, -13.5), (19.5, -6), (17, 8), (-9, 12.5)], 'f')*[q, 1]
        R = np.array([[np.cos(tilt), -np.sin(tilt)], [np.sin(tilt), np.cos(tilt)]])
        normal = unit([q*.32, .5, .82]); right = unit(np.cross([0, 1, 0], normal)); up = np.cross(normal, right)
        O = f.at(c[0], c[1], 570)
        def place(u, v, w): return O+(np.stack([u, v], -1)@R.T)[..., :1]*right*k-(np.stack([u, v], -1)@R.T)[..., 1:]*up*k+np.asarray(w)[..., None]*normal*k
        def ringed(name, table, paint, **kw):
            o = corners(hexa, 4); rows = [place(o[:, 0]*s, o[:, 1]*s, np.full(len(o), w)) for s, w in table]
            P = np.stack(rows); P[:, -1] = P[:, 0]; area = np.sum(o[:-1, 0]*o[1:, 1]-o[1:, 0]*o[:-1, 1])
            g = Grid(name, P, wrap=True, paint=paint, crease=38, density=1.8, flip=area > 0, **S, **kw); g.attrs['px'] = np.stack([o*s for s, _ in table]).astype('f'); return f.add(g)
        ringed(f'goggle rubber {q}', [(1.1, -9), (1.14, -2), (1.08, 2.5), (.98, 3)], cloth(CLOTH*.8))
        def frame(t):
            c = np.broadcast_to(STEEL, t.P.shape); a = np.arctan2(*np.moveaxis(t.get('px'), -1, 0)); c = ink.over(c, BONE, (np.sin(a*3+1) > .35)*.8)
            c = ink.over(c, STEEL*.6, ink.hatch(a*40, t.v*22, 1.1, 5, 1, .8)); return ink.over(c, BLACK, ink.cover(np.abs(t.v-.52)-.03, .05))
        ringed(f'goggle frame {q}', [(1.04, 1.5), (1.03, 5.5), (.93, 7.5), (.78, 6.5), (.73, 3.5)], frame)
        def glass(t, q=q):
            x, y = np.moveaxis(t.get('px'), -1, 0); c = np.broadcast_to(RED*.85, t.P.shape); s = x*.8+y
            c = ink.over(c, DEEP, ink.cover(-(y-1+x*.15*q), .6)); c = ink.over(c, rgb(0xf0929a), ink.cover(np.abs(s-3)-1.5, .5)); c = ink.over(c, rgb(0xf9c8c8), ink.cover(np.abs(s+2)-.6, .5))
            return ink.over(c, BLACK, ink.cover(-(t.v-.93), .04))
        o = [(.0, 5.6), (.3, 5.5), (.55, 5), (.78, 3.6)]; ringed(f'goggle lens {q}', o, glass)
    f.add(tube('goggle bridge', [f.at(-9, 105, 562), f.at(0, 103.5, 559), f.at(9, 105, 562)], np.array([3, 2.6, 3])*k, 8, flat=1., paint=lambda t: np.where((np.abs(t.get('along')-.5) < .14)[..., None], BONE, CLOTH*.8), **S))
    # Strap: over the temples, down to the back of the skull.
    pts = []
    for a in np.linspace(38, 322, 25):
        r = np.radians(a); t = (1-np.cos(r))/2; y = 107+t*22
        q = Rim(f, a, y); pts.append(q)
    pts = np.array(pts); mid = pts.mean(0); up = unit((pts-mid)*[1, 0, 1])
    data = tube('goggle strap', pts, np.full(len(pts), 6.2*k), 8, flat=.3, up=(0, 0, 1), n=40, power=5, **S,
                paint=lambda t: ink.over(ink.over(np.broadcast_to(PLUM*.8, t.P.shape), BLACK, ink.cover(np.abs(np.abs(np.cos(t.get('angle')))-.72)-.03, .08)), BLACK, ink.cover(np.abs(np.modf(t.get('along')*14)[0]-.5)-.02, .03)*.8))
    # Turn the ribbon flat against the head.
    ring = curve(pts, 40); ring = np.vstack([ring[:1], ring, ring[-1:]]); n = unit((ring-mid)*[1, .0, 1]); T = unit(np.gradient(ring+1e-7, axis=0)); w = unit(np.cross(T, n))
    a = data.attrs['angle'][0]; s, c = np.sin(a), np.cos(a); sx, cx = np.sign(s)*np.abs(s)**.4, np.sign(c)*np.abs(c)**.4
    r = np.full(len(ring), 6.2*k); r[[0, -1]] = 0
    data.P = (ring[:, None]+w[:, None]*(cx[None, :, None]*r[:, None, None])+n[:, None]*(sx[None, :, None]*r[:, None, None]*.27)).astype('f'); data.P[:, -1] = data.P[:, 0]; data.flip = False
    f.add(data)
    q = [(-9, 122), (9, 122), (9, 135), (-9, 135)]
    f.add(plate('strap buckle', q, 5, lambda u, v, w: np.stack([-u*k, f.Y(v), f.Z(663.5+w-u*u*.012)], -1), bevel=.86, crease=30, density=2, paint=buckle(0, 128.5, 9, 6.5), **S))

def corners(pts, n):
    """A polygon with `n` points per side and its corners slightly eased."""
    p = np.asarray(pts, 'f'); out = []
    for a, b in zip(p, np.roll(p, -1, 0)): out += [a+(b-a)*t for t in np.linspace(.09, .91, n)]
    return np.array(out+out[:1], 'f')

def Rim(f, deg, y):
    """Point just outside the hair cap at an angle around the skull."""
    r = np.radians(deg); s, c = np.sin(r), np.cos(r); cz = 611
    hw = np.interp(y, [100, 104, 112, 122, 134], [18, 26, 34, 39.5, 41.5]); hd = np.interp(y, [100, 104, 112, 122, 134], [22, 31, 41, 47.5, 51.5])
    return f.at(s*hw, y, cz-c*hd)
