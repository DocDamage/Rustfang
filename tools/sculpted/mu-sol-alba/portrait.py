"""Sculpt Alba's face, swept curls, hibiscus and sun earrings in Blender."""
import numpy as np
import bpy

from mesh import AROUND, ellipsoid, grid, linear, material, paint, pigment, smooth_profile, stitch
from rig import ramp


def make_portrait(reference, skin, gold, bronze):
    image = bpy.data.images.load(str(reference))
    image.pack()
    width, height = image.size
    pixels = np.empty(width*height*4, 'f')
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height, width, 4)[::-1, :, :3]
    rng = np.random.default_rng(946129)

    def sample(x, y):
        x = np.clip(x, 0, width-2)
        y = np.clip(y, 0, height-2)
        ix, iy = x.astype(int), y.astype(int)
        u, v = x-ix, y-iy
        return linear(sum(pixels[iy+j, ix+i]*((u if i else 1-u)*(v if j else 1-v))[..., None]
                          for i in (0, 1) for j in (0, 1)))

    shape = [(25, 0, -12, 3, 5), (34, 0, -11, 24, 29), (48, .6, -12, 32, 36),
             (60, .6, -12, 35, 39), (72, .2, -11, 33.5, 39), (84, .1, -9, 34.6, 38),
             (97, .1, -8, 31.5, 37.5), (107, .1, -6, 28.6, 36.3), (117, .1, -4, 24.4, 32),
             (125, .1, -3, 18.4, 30), (131, .1, 3, 11.2, 24.9), (134.1, 0, 6.3, 2, 14.8)]
    yy = np.linspace(25, 134.1, 136)
    a = np.linspace(0, AROUND, 202, endpoint=False)[None, :]
    center, d, radius, profile = smooth_profile(shape, yy)
    x = center+radius*np.sin(a)
    y = yy[:, None]+0*a
    depth = d+profile*np.cos(a)

    def plane(px, py, w, h):
        return np.exp(-((abs(x)-px)/w)**2-((y-py)/h)**2)

    depth += np.maximum(np.cos(a), 0)**1.65*(
        4.8*plane(19.2, 92, 10, 12.3) - 4.9*plane(14.5, 80, 8.5, 4.9)
        + 3.9*plane(13.4, 69, 10.7, 4.3) + 9.6*plane(0, 85.8, 4.55, 13.1)
        + 11.6*plane(0, 96.5, 4.55, 4.8) + 5.1*plane(4.8, 98.2, 2.43, 3.45)
        + 3.55*plane(0, 109.8, 11, 4.9) + 2.55*plane(0, 125.1, 10.8, 3.9)
        - 2.1*plane(22.8, 111, 6.2, 6.8) - 1.5*plane(0, 119.3, 9.5, 2.25))
    head = grid('Alba portrait', 'face', np.stack([x, depth, y], -1), skin, True, True)
    front = ramp(np.cos(a), .26, .85)
    hairline = 57-15*ramp(x, -26, 10)+10*ramp(x, 18, 37)
    reference_color = sample(239+x, y)
    mask = front*ramp(y, hairline, hairline+5)*ramp(y, 134, 129)*ramp(abs(x), 35, 29.6)
    mask *= 1-.99*np.exp(-((abs(x)-13.5)/9.5)**8-((y-81)/3.25)**8)
    mask *= 1-.73*np.exp(-(x/12.5)**8-((y-113)/3.05)**8)
    mask *= ramp(reference_color[..., 0]-reference_color[..., 2], .08, .23)
    base = pigment(skin)*(1+.042*np.sin(.54*x+.21*y)[..., None]+.028*rng.normal(size=y.shape)[..., None])
    mask *= .49
    paint(head, base*(1-mask[..., None])+reference_color*mask[..., None], 'portrait')

    def face_at(px, py):
        py = np.clip(py, yy[0], yy[-1])
        i = np.clip(np.searchsorted(yy, py)-1, 0, len(yy)-2)
        indices = np.roll(np.arange(x.shape[1]), x.shape[1]//4)[:x.shape[1]//2]
        f = (py-yy[i])/(yy[i+1]-yy[i])
        return np.interp(px, x[i, indices], depth[i, indices])*(1-f)+np.interp(px, x[i+1, indices], depth[i+1, indices])*f

    def follow(px, py, clearance):
        return np.c_[px, [face_at(u, v)+clearance for u, v in zip(px, py)], py]

    liner = material('Soft black lash', '221311', .59)
    brow = material('Dark umber brow', '352015', .68, finish=126)
    crease = material('Warm concha and nostril', '77412c', .78)
    waterline = material('Warm lower waterline', 'b36d50', .50, coat=.07)
    sclera = material('Wet cornea and sclera', 'bda38b', .34, finish=246, coat=.17)
    lip_surface = material('Satin terracotta lip', 'ae634b', .41, finish=191, coat=.21)
    lip_seam = material('Dark rose lip seam', '753628', .63)

    for side in (-1, 1):
        ellipsoid('Ear helix', 'face', (side*32, -5, 95), (5.8, 7.7, 12.1), skin)
        ellipsoid('Ear concha', 'face', (side*35, -.9, 96), (1.8, 4.1, 5.6), crease, 16)
        ellipsoid('Nostril', 'face', (side*4.5, face_at(side*4.5, 99.9)+.11, 99.9),
                  (1.52, .32, .61), crease, 14)
        u = np.linspace(0, 1, 85)
        ex = side*(6+17.9*u)
        margin = 82.5-2.65*u+.22*(side<0)
        upper = margin-2.59*np.sin(np.pi*u)**.76
        lower = margin+2.00*np.sin(np.pi*u)**.86
        f = np.linspace(0, 1, 29)[:, None]
        ey = upper+f*(lower-upper)
        ed = np.asarray([[face_at(px, py) for px, py in zip(ex, row)] for row in ey])
        ed += .22+2.28*np.sin(np.pi*f)**.77*np.sin(np.pi*u)**.75
        iris_x, iris_y = ex-side*14.5-.22, ey-80.45
        radius = np.hypot(iris_x, iris_y)
        phase = np.arctan2(iris_y, iris_x)
        iris = (1+.18*np.cos(31*phase+radius*13)+.14*np.cos(47*phase-radius*5))[..., None]*[.104,.058,.028]
        rim = ramp(radius, 2.45, 2.92)[..., None]
        spot = ramp(radius, 3.11, 2.83)[..., None]
        pupil = ramp(radius, 1.36, 1.08)[..., None]
        iris = (iris*(1-rim)+rim*[.027,.019,.013])*(1-pupil)+pupil*[.007,.004,.003]
        rgb = (pigment(sclera)*(1-spot)+iris*spot)*(.55+.22*np.sin(np.pi*f*.76))[..., None]
        rgb += .39*np.exp(-((iris_x+.79)/.31)**2-((iris_y+.77)/.31)**2)[..., None]
        rgb += .14*np.exp(-((iris_x-1.35)/.21)**2-((iris_y-.99)/.20)**2)[..., None]
        points = np.stack([np.broadcast_to(ex, ed.shape), ed, ey], -1)
        # The surface normals of both exposed eye slits face outwards.
        order = slice(None, None, -1) if side < 0 else slice(None)
        eye = grid('Eye aperture', 'face', points[:, order], sclera)
        paint(eye, rgb[:, order], 'eye')
        stitch('Upper flesh eyelid', 'face', follow(ex, upper-.5, .10),
               .13+.49*np.sin(np.pi*u)**.85, skin)
        stitch('Lash line', 'face', follow(ex, upper+.02, .37),
               .09+.36*np.sin(np.pi*u)**.7, liner)
        stitch('Lower waterline', 'face', follow(ex, lower+.07, .18),
               .12+.23*np.sin(np.pi*u)**.8, waterline)
        for j, k in enumerate(np.linspace(.45, .985, 11)):
            px, py = np.interp(k,u,ex), np.interp(k,u,upper)
            d = face_at(px, py)+.37
            stitch('Individual curled eyelash', 'face', [(px,d,py), (px+side*.55,d+.55,py-.13),
                   (px+side*(1.1+1.2*k),d+.52,py-.48-k)], [.19,.12,.025], liner, 5)
        bt = np.linspace(0, 1, 54)
        bx = side*(6.6+19.1*bt)
        by = np.interp(bt,[0,.22,.51,.72,.91,1],[71.2,69.6,67.8,67.5,69.2,71.1])+.25*(side<0)
        stitch('Tapered arched eyebrow', 'face', follow(bx, by, -.05),
               .13+.88*np.sin(np.pi*bt)**.76*(1-.51*bt), brow, 9)
        for k in np.linspace(.04, .94, 23):
            px, py = np.interp(k,bt,bx), np.interp(k,bt,by)
            thread = np.array([px, px+side*.64, px+side*1.4])
            stitch('Individual eyebrow', 'face', follow(thread, [py+.7,py-.1,py-.65+k*.24], .19),
                   [.17,.14,.020], brow, 5)

    lx = np.linspace(-12.9, 12.9, 92)
    lf = lx/12.9
    lip_line = 112.4+.92*(1-lf**2)-.32*np.sin(lf*2.91)
    upper = lip_line-(1-lf**2)*(2.04+1.69*np.exp(-((abs(lx)-3.75)/1.9)**2))
    lower = lip_line+(1-lf**2)**1.38*3.18
    t = np.linspace(0, 1, 21)[:, None]
    lip_y = upper+t*(lower-upper)
    lip_d = np.asarray([[face_at(px, py) for px, py in zip(lx, row)] for row in lip_y])
    lip_d += .11+.97*np.sin(np.pi*t)*(1-lf**2)
    lips = grid('Terracotta lip vermilion', 'face', np.stack([np.broadcast_to(lx, lip_d.shape),lip_d,lip_y], -1), lip_surface)
    lip_color = .47*sample(239+lx, lip_y)+.53*pigment(lip_surface)
    cover = np.sin(np.pi*t)**.45*(1-lf**2)**.28
    paint(lips, cover[..., None]*lip_color+(1-cover[..., None])*pigment(skin), 'eye')
    stitch('Closed smile seam', 'face', follow(lx, lip_line, .91), .042+.23*(1-lf**2), lip_seam)

    build_hair(rng, face_at)
    hibiscus()
    for side in (-1, 1):
        d = 13 if side > 0 else 12
        cx, cy = side*37.6, 124.5
        ellipsoid('Gold earring hook', 'face', (side*35.7, d-3, 107.1), (1.6, 2, 2.2), gold, 12)
        stitch('Gold sunburst earring wire', 'face', [(side*35.7,d-3,107.1), (side*36.5,d,111),
               (cx,d,116.3)], .64, gold)
        sun('Earring', 'face', cx, d, cy, 7.4, 14, gold, bronze)


def sun(label, group, x, d, y, radius, ray_count, gold, bronze):
    ellipsoid(label+' raised sun face', group, (x,d,y), (radius,radius*.34,radius), gold, 32)
    a = np.linspace(0, AROUND, 85)
    stitch(label+' rope bezel', group, np.c_[x+radius*np.sin(a), d+.35+.15*np.sin(a*43),
           y+radius*np.cos(a)], radius*.060, bronze, 8)
    for i in range(ray_count):
        a0 = i*AROUND/ray_count
        ext = (1.47 if i%2 else 1.74)*radius
        u = np.linspace(0, 1, 14)
        r = radius*.88+(ext-radius*.88)*u
        phase = a0+.18*np.sin(np.pi*u*.65)
        p = np.c_[x+r*np.sin(phase), d+.27*radius*np.sin(np.pi*u)-.09*radius*u, y+r*np.cos(phase)]
        stitch(label+' chased flame ray', group, p, radius*(.17*(1-u)**1.05+.017), gold, 7)
    for side in (-1,1):
        p = np.linspace(0, 1, 12)
        stitch(label+' repoussé closed eyelid', group, np.c_[x+side*radius*(.18+.4*p),
               d+radius*(.315-.06*p), y+radius*(-.16+.09*np.sin(np.pi*p))], radius*.027, bronze, 6)
    ellipsoid(label+' repoussé nose', group, (x,d+radius*.29,y+.045*radius),
              (radius*.115,radius*.115,radius*.19), gold, 16)
    p = np.linspace(-1, 1, 19)
    stitch(label+' repoussé smile', group, np.c_[x+.29*radius*p, d+radius*(.313-.04*p*p),
           y+radius*(.36-.10*p*p)], radius*.028, bronze, 6)


def build_hair(rng, face_at):
    hair = material('Dark espresso curls', '24180f', .68, finish=127, coat=.045)
    hair.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = .62
    locks = [material('Espresso ribbon '+str(i), tone, .65+i*.017, finish=127, coat=.055)
             for i,tone in enumerate(('302015','34241a','3b291c','493426','503b2a','624831'))]
    u = np.linspace(0,1,100)[:, None]
    a = np.linspace(0,AROUND,185,endpoint=False)[None,:]
    front, around = np.cos(a), np.sin(a)
    top = 19-.4*np.sin(a)+.26*np.cos(a*2)
    undone = 1-ramp(front,.28,.68)
    bottom = 188+43*ramp(-front,.05,.97)-140*ramp(front,.31,.82)
    bottom += (17*ramp(-around,.08,.80)+7*ramp(around,.26,.78))*ramp(front,.36,.86)
    bottom += undone*(4*np.sin(a*11)+3*np.cos(a*16))
    y = top+u*(bottom-top)
    width = np.interp(y,[18,21,27,42,62,85,119,151,192,225,245],[1,14,28,44,50,53,65,71,73,63,43])
    depth = np.interp(y,[18,21,30,50,76,105,142,177,213,234,245],[3,23,37,51,52,54,58,62,59,42,25])
    volume = (.66+.34*undone)*(1.38*np.cos(9*a+.086*y)+1.6*np.sin(14*a-.119*y))*ramp(y,20,40)
    groove = (.76*np.cos(71*a+.15*y+1.28*np.sin(.067*y+8*a))+.27*np.cos(119*a-.24*y))*ramp(y,20,32)
    x = (width+volume+groove)*around-7*ramp(front,.35,.91)*(1-u)
    d = -17+(depth+volume+groove)*front-9*u*u
    forehead = (front > .63)&(y > 29)&(y < 73)&(abs(x) < 35)
    painted_hairline = np.array([face_at(px, py)+.61 for px,py in zip(x[forehead],y[forehead])])
    d[forehead] = np.maximum(d[forehead], painted_hairline)
    shell = grid('Scalp and nape mass', 'hair', np.stack([x,d,y], -1), hair, True)
    shading = .93+.19*np.cos(71*a+.15*y+1.28*np.sin(.067*y+8*a))+.13*np.cos(14*a-.119*y)
    paint(shell, shading[...,None]*pigment(hair), 'hair')

    for side in (-1, 1):
        for j in range(34):
            t = np.linspace(0, 1, 102)
            start = .73+.069*j
            end = min(np.pi+.09, start+.13+.32*rng.random())
            length = 137+104*np.sin(.55+1.39*j/33)+rng.uniform(-13,13)
            length += 11*(side<0 and j<7)
            if side < 0 and j < 9:
                length = min(length, 175+rng.uniform(0,18))
            top = 25+10*abs(np.sin(start))+rng.uniform(-3,8)
            h = top+(length-top)*t
            tangent = side*(start+(end-start)*t+.082*np.sin(12*t+j*.69))
            rx = np.interp(h,[22,35,58,80,112,144,180,215,242,271],[11,32,48,57,66,76,86,83,65,29])
            rd = np.interp(h,[22,32,56,85,127,174,215,245,274],[18,37,47,55,63,70,70,55,29])
            turns = 27+j%6
            wave = (2.2+5.55*t)*np.sin(turns*t+j*1.68)*ramp(t,0,.18)
            spiral = (1.65+6.3*t)*np.cos(turns*t+j*1.68)*ramp(t,0,.18)
            path = np.c_[np.sin(tangent)*(rx+wave)+spiral*np.cos(tangent),
                         -18+(rd+wave)*np.cos(tangent)-10*t*t-spiral*np.sin(tangent), h+2.6*spiral*t]
            if j < 7:
                path[:,1] += (11 if side < 0 else 6)*np.sin(np.pi*t)**2
            if side > 0:
                path[:, 1] -= 46*ramp(h,139,195)*ramp(np.cos(tangent),-.61,.72)
            volume = .095+(2.6+.33*(j%6))*np.sin(np.pi*t)**.77
            stitch('Long ringlet', 'hair', path, volume, locks[j%4], 9)
            for k in (-.63,.12,.72):
                fine = path.copy()
                fine[:,0] += volume*(.75*np.sin(tangent)+k*np.cos(tangent))
                fine[:,1] += volume*(.75*np.cos(tangent)-k*np.sin(tangent))
                stitch('Curl filament', 'hair', fine, .055+.27*np.sin(np.pi*t)**.67,
                       locks[(j+(2 if k > 0 else 1))%5], 5)

    # Broad swept S-waves are separate from the small curls at the side and nape.
    points = np.array([(20,1,28),(9,17,24),(-12,24,26),(-26,31,37),(-34,35,47),
                       (-37,37,56),(-44,37,64),(-53,33,74),(-51,38,89),(-49,43,98),
                       (-61,40,109),(-68,34,124),(-62,30,131),(-71,24,151)])
    from mesh import smooth_profile
    t = np.linspace(0, 1, 123)
    track = np.asarray(smooth_profile(np.c_[np.linspace(0,1,len(points)),points], t))[:, :, 0].T
    for k in range(10):
        p = track.copy()
        p[:,0] -= k*.97 + np.sin(t*19+k*.30)*1.36
        p[:,2] += k*1.11
        p[:,1] -= 2.3*np.sin(k*.41)+.8*np.cos(t*11+k)
        stitch('Swept temple S-wave', 'hair', p, .13+2.28*np.sin(np.pi*t)**.65, locks[k%5], 9)

    sweep = np.asarray([(21,8,29),(15,23,28),(6,29,31),(-5,33,35),(-12,35,41),
                        (-17,36,48),(-21,37,55),(-27,36,58),(-35,36,64),(-43,34,79)])
    track = smooth_profile(np.c_[np.linspace(0,1,len(sweep)),sweep],t)[:, :, 0].T
    for layer in range(5):
        p = track.copy()
        p[:, 0] -= 1.1*layer
        p[:, 2] += 1.9*layer
        p[:, 1] += np.sin(np.pi*t)**1.41*(1.49-.27*layer)
        stitch('Side part curl over the forehead', 'hair', p, .16+1.98*np.sin(np.pi*t)**.73,
               locks[layer%4], 9)


def hibiscus():
    coral = material('Hibiscus vermilion petals', 'd84b32', .47, finish=114, coat=.12)
    gold = material('Hibiscus pollen', 'edb654', .61)
    center = np.array([44.0, 17.8, 61.0])
    bx = np.array([.56,-.80,-.11])
    by = np.array([-.08,-.18,.98])
    normal = np.cross(by,bx)
    for i, a in enumerate(np.linspace(-1.9, AROUND-1.9, 5, endpoint=False)):
        u = np.linspace(0, 1, 25)[:, None]
        s = np.linspace(-1,1,31)[None,:]
        length = [28,24,26,24,22][i]
        size = [12,11,11,10,11][i]
        radial = bx*np.cos(a)+by*np.sin(a)
        tangent = -bx*np.sin(a)+by*np.cos(a)
        r = (3+length*u)*(1-.14*s*s*u)
        width = size*np.sin(np.pi*u)**.68*s
        rib = .43*np.cos(s*22-u*8)
        height = 3.7*np.sin(np.pi*u)+4*u*u+2.4*s*s*u+rib
        chart = center+r[...,None]*radial+width[...,None]*tangent+height[...,None]*normal
        petal = grid('Hibiscus fluted petal', 'face', chart, coral)
        paint(petal, pigment(coral)*(.68+.53*u+.16*rib+.22*np.abs(s)**3)[...,None], 'eye')
        grid('Hibiscus petal underside','face',chart[::-1]-normal*.31,coral)
    stalk = np.asarray([center, center+bx*3-by*4+normal*7, center+bx*6-by*7+normal*11])
    stitch('Hibiscus stamen', 'face', stalk, [.92,.59,.48], gold, 8)
    for a in np.linspace(0, AROUND, 8,endpoint=False):
        ellipsoid('Hibiscus anther', 'face', stalk[-1]+1.3*(np.cos(a)*bx+np.sin(a)*by), (.72,.72,.72), gold, 12)
