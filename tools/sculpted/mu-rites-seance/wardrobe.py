"""Sewn panels and detail meshes fitted to Séance's own silhouette."""

from math import cos, pi, sin
import json

import numpy as np

from mesh import TAU, ball, guide, net, shell, spline, surface, tube
from pigment import fabric, moth


def signpow(value, power):
    return np.sign(value)*abs(value)**power


def rows_from_cut(data, name, side):
    block = data['blocks'][name]
    panels = block['panels']['left' if side>0 else 'right']
    front, back = [np.asarray(data['pattern']['panels'][p]['vertices'])[1:-1] for p in panels]
    y, x, d, aspect, arc = np.asarray(block['rows']).T
    width = (front[:, 0]+back[:, 0])/(2*block['quarters']*data['cm']*arc)
    hem = lambda panel: panel[:, 1]-panel[-1, 1]
    assert np.allclose(y, block['hem']-(hem(front)+hem(back))/(2*data['cm']))
    return np.c_[y, x, d, width, width*aspect], block['power'], panels


def folds(h, angle, controls, grain):
    q = grain*(.53*np.cos(8*angle+.056*h)+.41*np.sin(13*angle-.087*h))
    q += .37*grain*np.cos(21*angle+.065*h)
    for y, strength, skew, breadth in controls:
        t = (h-y+skew*np.sin(angle+.2)+3*np.sin(3*angle+h*.039))/breadth
        q += strength*(.68*np.exp(-(t-1)**2)-.83*np.exp(-(t+.31)**2))
    return q


def facing(name, grid, mat, part, pieces, thickness=.0024, wrap=False):
    obj = net(name, grid, mat, part, wrap, False)
    obj['cutPanels'] = ', '.join(pieces)
    turned = obj.modifiers.new('Rolled seam allowance', 'SOLIDIFY')
    turned.thickness = thickness
    return obj


def box(name, center, half, bevel, mat, part):
    offsets = np.array([(-1,-1,-1), (1,-1,-1), (1,1,-1), (-1,1,-1),
                        (-1,-1,1), (1,-1,1), (1,1,1), (-1,1,1)])
    obj = surface(name, np.asarray(center)+offsets*half,
                  [(0,1,2,3), (4,7,6,5), (0,4,5,1), (1,5,6,2), (2,6,7,3), (3,7,4,0)],
                  mat, part)
    mod = obj.modifiers.new('Shaped high points', 'BEVEL')
    mod.width = bevel*.0022
    mod.segments = 3
    return obj


def rim(name, points, mat, part, radius=.54):
    return tube(name, np.r_[points, points[:1]], radius, mat, part, 7, closed=True)


def stitching(name, points, mat, part, stride=5, radius=.26):
    path = np.asarray(points)
    # Connect the bins below the cloth surface so the row exports as one mesh.
    t = np.arange(len(path))
    path = path.copy()
    path[:, 1] += np.where(t%stride<stride*.57, .25, -.34)
    return tube(name, path, radius, mat, part, 5)


def buckle(name, x, d, y, width, height, material, part, orient=1):
    body = guide([(x-width,d,y-height+2), (x-width+2,d,y-height), (x+width-2,d,y-height),
                  (x+width,d,y-height+2), (x+width,d,y+height-2), (x+width-2,d,y+height),
                  (x-width+2,d,y+height), (x-width,d,y+height-2), (x-width,d,y-height+2)], 28)
    tube(name, body, 1.56, material, part, 8, closed=True)
    tube(name+' tongue', [(x,d+.14,y-height), (x,d+1,y), (x+orient,d+.7,y+height)], .9, material, part, 7)


def jacket(data, cloth, stitch, seam, strap, brass, shadow):
    rows, power, panel_names = rows_from_cut(data, 'Jacket', 1)
    angle = np.arange(428)[None, :]*TAU/428
    u = np.linspace(0, 1, 218)[:, None]
    h = rows[0, 0]+u*(rows[-1, 0]-rows[0, 0])
    flare = np.clip(np.cos(angle), 0, 1)**12
    h = h+7*flare*(1-u)**6
    wave = folds(h, angle, [(183, 2.9, -22, 12), (231, 3.15, 28, 12), (271, 3.26, -27, 11),
                             (303, 3.8, 17, 13), (330, 3.9, -11, 9), (350, 1.9, 8, 6)], .85)
    _, center, width, radius = np.moveaxis(spline(rows, h), -1, 0)
    x = (width+wave)*signpow(np.sin(angle), power)
    d = center+(radius+wave)*signpow(np.cos(angle), power)
    h = h+.35*wave+2.6*np.sin(3*angle)*u**3
    grid = np.stack([x, d, h], -1)
    torso = facing('Zipped canvas jacket', grid, cloth, 'body',
                   [*panel_names, *data['blocks']['Jacket']['panels']['right']], wrap=True)
    back = np.broadcast_to(np.cos(angle)<0, x.shape)
    fabric(torso, grid, cloth, (10, 164), 651, artwork=lambda rgb, xx, yy: moth(rgb, xx, yy, back))
    rim('Jacket bottom seam', grid[-1], seam, 'body', .85)

    def on_body(x0, y0, front=True, lift=.4):
        begin = 0 if front else 214
        side = 1 if front == (x0>=0) else -1
        selected = grid[:, (begin+side*np.arange(103))%428]
        values = [[np.interp(abs(x0), abs(row[:,0]), row[:,j]) for j in (1,2)] for row in selected]
        return [x0, np.interp(y0, np.asarray(values)[:,1], np.asarray(values)[:,0])+lift*(1 if front else -1), y0]

    for side in (-1, 1):
        for delta in (0, 2.1):
            curve = np.asarray([on_body(side*(40+60*(u**.78))+delta, 147+53*u)
                                for u in np.linspace(0, 1, 51)])
            stitching('Jacket shoulder topstitch', curve, stitch, 'body')
        strap_mesh = np.array([[on_body(side*(center+width), h, lift=3.4)
                                for width in np.linspace(-8, 8, 12)]
                               for h, center in zip(np.linspace(159, 331, 81), np.linspace(61, 44, 81))])
        facing('Front harness webbing', strap_mesh, strap, 'body',
               ['Harness webbing '+('left' if side>0 else 'right')], .0042)
        for edge in (1, -2):
            stitching('Harness topstitch', strap_mesh[:,edge], stitch, 'body', radius=.33)
        shoulder_path = guide([strap_mesh[0,6], (side*62,31,153), (side*64,6,150),
                               (side*63,-23,153), (side*62,-40,160), (side*59,-51,184)], 55)
        shoulder_pad = shoulder_path[:,None,:]+np.linspace(-7.9,7.9,13)[None,:,None]*[side,0,.24]
        facing('Shoulder harness return', shoulder_pad, strap, 'body',
               ['Harness webbing '+('left' if side>0 else 'right')], .0039)
        for edge in (1,-2):
            tube('Shoulder harness lockstitch',shoulder_pad[:,edge]+[0,0,-.4],.33,stitch,'body',6)
        for y0, x0 in [(180, 53), (246, 51)]:
            x0 *= side
            _, d0, _ = on_body(x0, y0, lift=5.9)
            buckle('Harness brass adjuster', x0, d0, y0, 10.1, 12 if y0>200 else 5.2, brass, 'body')
        for y0, x0 in [(189, 32), (198, 32), (227, 51), (263, 50), (275, 49), (301, 47)]:
            px, pd, py = on_body(side*x0, y0, lift=5.2 if x0>43 else 2.9)
            ball('Tarnished strap rivet', (px,pd,py), (1.6,.7,1.65), brass, 'body', 10)
        p = np.array([on_body(side*(17+k), 182+.22*k, lift=1.2) for k in np.linspace(0, 48, 50)])
        tube('Chest pocket lip', p, 1.3, shadow, 'body', 8)
        stitching('Chest pocket topstitch', p+[0, .6, 2.1], stitch, 'body')
    for offset in (-4.3, 0, 4.3):
        path = np.array([on_body(offset, y0, lift=1.08) for y0 in np.linspace(145, 334, 120)])
        tube('Closing zipper tape' if offset==0 else 'Zipper topstitch', path,
             1.61 if offset==0 else .32, shadow if offset==0 else stitch, 'body', 8)
        if offset == 0:
            for k in range(0, len(path)-1, 2):
                q = path[k]+[0,.95,0]
                tube('Brass zipper tooth', [q+[-1.28,0,0], q+[1.32,0,.4]], .33, brass, 'body', 5)
    x0, d0, y0 = on_body(0, 185, lift=3.4)
    buckle('Zipper slider', x0, d0, y0, 2.3, 6.2, brass, 'body')


def sleeve(data, side, cloth, stitch, tape, seam):
    rows, power, names = rows_from_cut(data, 'Sleeve', side)
    h = np.linspace(rows[0, 0], rows[-1, 0], 194)[:, None]
    a = np.arange(156)[None, :]*TAU/156
    x, d, w, f = np.moveaxis(spline(rows, h), -1, 0)
    bump = folds(h, a, [(215, 2.3, 7, 9), (267, 1.3, -10, 10), (293, 3.85, -15, 13), (322, 3.9, 11, 10),
                        (346, 4.65, -14, 11), (374, 5.1, 11, 7), (392, 3.25, -7, 6)], 1.4)
    shift = np.sin(a)*(2.5+.026*np.maximum(0, h-161))
    x = side*(x+(w+bump)*signpow(np.sin(a), power))
    d = d+(f+bump)*signpow(np.cos(a), power)
    y = h+shift+.37*bump
    grid = np.stack([x, d, y], -1)
    sleeve = facing('Workwear sleeve', grid, cloth, 'sleeve', names, wrap=True)
    fabric(sleeve, grid, cloth, (458 if side>0 else 630, 162), 744+side)
    outer = grid[11:-2, 37]
    inner = grid[16:-4, 116]
    stitching('Sleeve outer lockstitch', outer+[.33*side, 0, 0], stitch, 'sleeve')
    tube('Sleeve inner fold', inner, .45, seam, 'sleeve', 7)
    for begin, end, name in [(238, 251, 'Upper sleeve tape'), (265, 277, 'Lower sleeve tape')]:
        mask = (h[:, 0]>=begin)&(h[:, 0]<=end)
        sl = grid[mask]+np.stack([side*1.2*np.sin(a), 1.2*np.cos(a), 0*a], -1)
        facing(name, sl, tape, 'sleeve', [name+' '+('left' if side>0 else 'right')], wrap=True)
        for edge in (1, -2):
            rim('Hemmed reflective tape', sl[edge], stitch, 'sleeve', .43)
    cuff = grid[-18:]+np.stack([side*.9*np.sin(a), .9*np.cos(a), 0*a], -1)
    facing('Button wrist cuff', cuff, seam, 'sleeve', ['Wrist cuff '+('left' if side>0 else 'right')], wrap=True)
    for ring in (cuff[2], cuff[-3]):
        rim('Wrist cuff running seam', ring, stitch, 'sleeve', .42)
    q = cuff[-8, 24]
    ball('Cuff fastener', q+[side*.7,.9,0], (2.1,.9,2.1), tape, 'sleeve', 12)


def trousers(data, side, cloth, seam, stitch, tape, brass):
    rows, power, names = rows_from_cut(data, 'Cargo leg', side)
    h = np.linspace(rows[0, 0], rows[-1, 0], 221)[:, None]
    a = np.arange(200)[None, :]*TAU/200
    x, d, w, f = np.moveaxis(spline(rows, h), -1, 0)
    wave = folds(h, a, [(379, 2.3, -11, 9), (455, 2.6, 17, 10), (545, 2.9, -21, 17),
                         (607, 4.6, -24, 13), (645, 7.2, 23, 15), (674, 5.45, 17, 13),
                         (707, 6.15, -17, 11), (736, 7.1, 8, 6)], 1.55)
    release = np.clip((h-416)/83, 0, 1)
    release = release**2*(3-2*release)
    x = (x+(w+wave)*signpow(np.sin(a), power))*release+(x+w+wave)*np.maximum(0, np.sin(a))*(1-release)
    d = d+(f+wave)*signpow(np.cos(a), power)
    y = h+.37*wave+np.sin(a+.35)*(np.clip((h-545)/190, 0, 1)*9)
    grid = np.stack([side*x, d, y], -1)
    pants = facing('Balloon cargo leg', grid, cloth, 'legs', names, wrap=True)
    fabric(pants, grid, cloth, (12 if side>0 else 232, 416), 1741+side)
    for j, label in [(73,'Cargo outside seam'), (150,'Cargo inside seam')]:
        tube(label, grid[50:-2, j], .59, seam, 'legs', 8)
        stitching(label+' topstitch', grid[50:-2, j]+[side*(.68 if j==73 else -.68),0,0], stitch, 'legs')
    band = grid[(h[:,0]>681)&(h[:,0]<703)] + np.stack([side*1.4*np.sin(a), 1.4*np.cos(a), 0*a], -1)
    facing('Lower reflective tape', band, tape, 'legs',
           ['Lower reflective tape '+('left' if side>0 else 'right')], wrap=True)
    for edge in (1, -2):
        rim('Leg web tape topstitch', band[edge], stitch, 'legs', .44)

    # Cargo pocket is placed beyond the thigh seam. The face bulges away from the sewn gusset.
    def cargo(h0, a0, delta):
        i = np.argmin(abs(h[:,0]-h0))
        j = int(a0/TAU*200)%200
        shift = [side*delta*sin(a0), delta*cos(a0), 0]
        point = grid[i,j]+shift
        point[2] = h0
        return point

    for rear in (False, True):
        lo, hi, a0, a1 = (361, 427, 2.62, 3.59) if rear else (464, 565, -.48, 1.04)
        shape = np.linspace(a0, a1, 40)
        height = np.linspace(lo, hi, 53)
        panel = np.array([[cargo(y0, t, 1.3+(1.4 if rear else 7.5)*sin(pi*u)**.65*sin(pi*v)**.4)
                           for t,v in zip(shape,np.linspace(0,1,len(shape)))]
                          for y0,u in zip(height,np.linspace(0,1,len(height)))])
        if rear:
            v = 2*abs(np.linspace(0,1,len(shape))-.5)
            panel[...,2] -= 8*v[None,:]*np.linspace(0,1,len(height))[:,None]**5
            name = 'Rear patch pocket'
        else:
            name = 'Bellows cargo pocket'
            panel[...,2] -= 3*(2*abs(np.linspace(0,1,len(shape))-.5))[None,:]*np.linspace(0,1,len(height))[:,None]**4
        obj = facing(name, panel, cloth, 'legs', [name+' '+('left' if side>0 else 'right')], .0048)
        x0 = 11 if side>0 else 64
        fabric(obj,panel,cloth,(x0,708 if rear else 636),443+side+rear,wrap=False)
        if not rear:
            fabric(pants=0) if False else None
            # Visible top-fold and snaps at both corners.
            flap_h = np.linspace(lo-4, lo+34, 21)
            flap = np.array([[cargo(y0, t, 6.5+2.8*f)
                              for t in np.linspace(a0-.045, a1+.06, 42)]
                             for y0,f in zip(flap_h,np.linspace(0,1,len(flap_h)))])
            obj = facing('Cargo pocket flap', flap, seam, 'legs',
                         ['Cargo pocket flap '+('left' if side>0 else 'right')], .0037)
            fabric(obj,flap,seam,(x0+120,636),450+side,wrap=False)
            tube('Cargo flap turned edge', flap[-2], .84, stitch, 'legs', 7)
            for j in (4,-5):
                q = flap[-5,j]
                p = np.array([side*sin(shape[j]), cos(shape[j]), 0])
                ball('Pocket flap snap', q+p*.8, (2.4,1.65,2.4), brass, 'legs', 12)
                ball('Cargo corner rivet', panel[-4,j]+p*.8, (2,1.5,2), brass, 'legs', 11)
        for row in (panel[2], panel[-2], panel[:,2], panel[:,-3]):
            stitching('Cargo double topstitch', row, stitch, 'legs', radius=.43)


def fingers(side):
    paths = [
        [(107, 25, 449), (105, 30, 466), (102, 32, 475), (98, 32, 480)],
        [(115, 26, 454), (113, 30, 472), (109, 35, 481), (105, 36, 486)],
        [(123, 24, 453), (122, 28, 470), (118, 33, 480), (114, 33, 484)],
        [(131, 20, 451), (130, 23, 467), (126, 28, 475), (122, 29, 479)],
        [(106, 20, 429), (100, 29, 439), (96, 33, 451), (96, 34, 461)],
    ]
    return [[(side*x, d, y) for x, d, y in path] for path in paths]


def hands(side, skin, nail, seam):
    palm = [(408,118,8,13,12), (419,118,12,14,12.4), (431,119,16,17.5,12.5),
            (441,119,20,17.4,11.2), (451,119,23,15.5,8.5), (458,118,24,10.4,5.8)]
    shell('Palm', [(y,side*x,d,w,r) for y,x,d,w,r in palm], skin, 'hands', .89, .31, 40)
    for i, (name, path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(side))):
        t = np.linspace(0,1,43)
        q = guide(path, len(t))
        w = np.interp(t, [0,.2,.51,.72,.88,1], [4.85,4.7,4.45,3.69,3.3,1.65])
        w *= (1,1.05,1.01,.84,1.2)[i]
        tube(name+' articulated phalanges', q, w, skin, 'hands', 14)
        px,pd,py = q[-6]
        ball(name+' nail', (px,pd-w[-6]*.83,py+.5), (2.08,.74,3.1), nail, 'hands', 16)
        for k in (12,25):
            xs,ds,ys = q[k]
            line = guide([(xs-w[k]*.63,ds-w[k]*.65,ys+.38),
                          (xs,ds-w[k]*.98,ys-.24),
                          (xs+w[k]*.65,ds-w[k]*.65,ys+.34)], 9)
            tube(name+' knuckle crease', line, .22, seam, 'hands', 6)


def build(pattern, m):
    data = json.loads(pattern.read_text())
    jacket(data, m['canvas'], m['stitch'], m['seam'], m['strap'], m['brass'], m['black'])
    for side in (1,-1):
        sleeve(data, side, m['canvas'], m['stitch'], m['tape'], m['seam'])
        trousers(data, side, m['canvas'], m['seam'], m['stitch'], m['tape'], m['brass'])
        hands(side, m['skin'], m['nail'], m['crease'])

