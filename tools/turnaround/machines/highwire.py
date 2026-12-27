"""Highwire, from 25-highwire.webp: a needle-nosed streamliner wearing a mask, and a jester on stilts with a bladed ring on its back.
The alternate, Death Trapeze, has talons for a nose and bat's wings for a tail; it carries a staff and a scythe on a chain."""
from suit import *

HARLEQUIN = METAL | dict(body=paint(0x732b3c, .35, .5), shade=paint(0x24232b, .35, .45), trim=paint(0xb58a50, .6, .35), white=paint(0xe4d5b5, .2, .55), black=paint(0x24232b, .2, .5, ''), glass=paint(0x64c7d0, .9, .12, ''), rubber=paint(0x2c2a30, .1, .5, ''), rim=paint(0xb58a50, .55, .4, ''), lamp=dict(hex=0x8ff0f8), eye=dict(hex=0x64e4f0), tail=dict(hex=0xff4a3a))
NIGHT = HARLEQUIN | dict(body=paint(0x744a9d, .4, .45), shade=paint(0x172337, .4, .45), trim=paint(0x8f8a86, .6, .35), white=paint(0xccd4da, .55, .35), black=paint(0x1b2029, .2, .5, ''), glass=paint(0x8bebe8, .9, .12, ''), rim=paint(0x8a8078, .55, .4, ''), lamp=dict(hex=0x8bebe8), eye=dict(hex=0x8bebe8), tail=dict(hex=0xb06cff))
ALMOND = [(0, 1), (.22, .55), (.30, .0), (.20, -.55), (0, -1), (-.20, -.5), (-.26, .05), (-.16, .6)]
H, F = hull, facet
q2 = lambda pts, b=.010: H([(s*x, y, z) for s in (1, -1) for x, y, z in pts], b)


def build(art, out, alt=False):
    CAR = look(1000, 1298, 1000, 330, 68, 48, 68) if alt else look(200, 546, 200, 329, 66, 48, 66); del CAR['f'], CAR['b']
    px = dict(K=108, f=1005, s=1310, b=1005, chest=344, pelvis=438, head=318, arm=[(1025, 353), (1034, 415), (1062, 465)], leg=[(1015, 440), (1007, 532), (1008, 690)], sleg=[(1310, 440), (1318, 540), (1312, 690)]) if alt else dict(K=108, f=210, s=537, b=210, chest=344, pelvis=438, head=318, arm=[(247, 353), (270, 413), (295, 463)], sarm=[(545, 355), (540, 415), (492, 480)], leg=[(235, 436), (240, 532), (265, 683)], sleg=[(538, 440), (535, 545), (520, 690)])
    arm = dict(shoulder=[.50, -.06, 0], upper=.78, fore=.80)
    m = Robot('highwire-alt' if alt else 'highwire', art, den=(0, .42, -.5, .10), rig=dict(hipHeight=2.80, hipJoint=[.25, -.04, 0], thigh=1.10, calf=1.20, ankle=.46, waist=.32, chestRise=.55, neck=[0, .26, .06], arms=dict(L=arm, R={**arm, 'shoulder': [-.50, -.06, 0]})), px=px)
    for v in m.views.values(): v.pop('b', None)
    (talons if alt else streamliner)(m, CAR); body(m, alt)
    for f in (aerialist if alt else jester,): f(m)
    return m.finish(out, [('cowl', 'side'), ('fairing', 'side'), ('midPanel', 'side'), ('noseMask', 'top'), ('hornBig', 'side')] if not alt else [('cowl', 'side'), ('fairing', 'side'), ('midPanel', 'side'), ('batWing', 'side')], NIGHT if alt else HARLEQUIN)


def half(z0, z1, y, w, h, n=1.):
    """A humped shell from z0 back to z1: `w` and `h` are functions of how far along it is, u goes over from side to side."""
    def f(u, v): a = (u-.5)*math.pi; c = math.cos(a); return np.array([w(v)*math.sin(a), y(v)+h(v)*abs(c)**n, z0+(z1-z0)*v])
    return surface(f, lambda u, v: np.array([0, y(v)-.05, z0+(z1-z0)*v]))


def wheels(m, Z, r=.30, x=.64, w=.22):
    for name, z, k, over in (('noseWheel', Z[0], .60, dict(bone='chest', bot=dict(p=[.24, -.36, -.34], r=[0, 0, 0]))), ('frontWheel', Z[1], .66, dict(bone='pelvis', bot=dict(p=[.44, .10, -.10], r=[0, 0, 0]))), ('midWheel', Z[2], .60, dict(bone='thigh', bot=dict(p=[.24, -.36, -.06], r=[0, 0, 0]))), ('rearWheel', Z[3], .56, dict(bone='calf', bot=dict(p=[.20, -.40, -.10], r=[0, 0, 0]))), ('tailWheel', Z[4], .50, dict(bone='calf', bot=dict(p=[.17, -.92, -.08], r=[0, 0, 0])))):
        c = (x, r, z); m.keep(name, {}, at=c, fold=k, radius=r, **over); m.add('', tyre(c, r, w, 'dish', 10, .66, .03, holes=0, colors=('rubber', 'rim', 'black', 'rim'))); m.add('rim', *[box((c[0]+w*.43, c[1]+r*.40*math.cos(a), c[2]+r*.40*math.sin(a)), (.03, .20, .022), .004, (a, 0, 0)) for a in np.arange(8)*math.pi/4]); m.add('trim', orb((c[0]+w*.5, r, z), .05, 10, 7))


def under(m, z0, z1, Z, copper='trim'):
    m.panel('chassis', {}, 'pelvis', (0, .3, 0), (0, .02, -.04), [0, 0, 0], .05, mirror=False, delay=.1); m.add('black', q2([(.30, .52, z0), (.26, .16, z0+.1), (.36, .54, 0), (.34, .16, 0), (.30, .50, z1), (.24, .18, z1)], .02))
    m.panel('linkage', {}, 'calf', (.5, .4, -.2), (.05, -.6, -.10), [UP, 0, 0], .16, delay=.14); m.add(copper, *[rod((.34, .30, z), (.60, .30, z), .035, seg=8) for z in Z], rod((.52, .36, Z[1]), (.46, .58, (Z[1]+Z[2])/2), .032, seg=8), rod((.46, .58, (Z[1]+Z[2])/2), (.52, .36, Z[2]), .032, seg=8), rod((.50, .30, Z[1]-.1), (.50, .26, Z[2]+.1), .026, seg=8), rod((.50, .30, Z[2]), (.50, .30, Z[4]), .026, seg=8), *[orb((.47, .58, (Z[1]+Z[2])/2), .06, 10, 7)])
    m.add('iron', *[tube([(.36, .46, z), (.46, .52, z-.10), (.42, .30, z-.22)], .028, 7, 3) for z in np.linspace(Z[2]-.1, Z[4]+.3, 4)])


def jets(m, z):
    m.keep('jetPipe', {}, at=(.20, .38, z), fold=.7, bone='pelvis', bot=dict(p=[.13, .06, -.30], r=[.3, 0, 0])); a, b = nozzle(.075); m.add('trim', [s.turn((0, math.pi, 0)).move(.20, .38, z) for s in a]); m.add('ember', [s.turn((0, math.pi, 0)).move(.20, .38, z) for s in b], glow=True)


def streamliner(m, CAR):
    Z = (1.90, 1.12, -.68, -1.32, -1.96); wheels(m, Z); under(m, 1.9, -2.15, Z); jets(m, -2.18)
    S = half(3.08, 1.50, lambda v: .10+.06*v, lambda v: .012+.47*v**.85, lambda v: .012+.62*v**.95, .8); m.panel('noseMask', CAR, 'chest', (0, .4, 2.2), (0, -.05, -.24), [-UP, 0, 0], .20, mirror=False, delay=.05); m.add('white', skin(S, 14, 14, .03), art='s'); m.add('black', q2([(.02, .10, 3.0), (.44, .14, 1.52), (.02, .16, 2.9), (.40, .55, 1.52), (.05, .74, 1.52)], .004))
    for s in (1, -1):
        u = .5+s*.27; m.add('body', *decal(S, [(x*s, y) for x, y in FLAME], u+s*.02, .66, .46, .010, turn=s*.35)); m.add('black', *decal(S, ALMOND, u, .74, .23, .018, turn=s*.20)); m.add('eye', *decal(S, ALMOND, u, .74, .15, .026, turn=s*.20), glow=True)
    m.add('body', *decal(S, [(0, 1), (.10, .2), (.05, -1), (-.05, -1), (-.10, .2)], .5, .62, .55, .012)); m.add('trim', tube([tuple(lifted(S, u, 1, .01)) for u in np.linspace(0, 1, 13)], .028, 7, 1))
    C = half(1.74, .55, lambda v: .20, lambda v: .52-.04*v, lambda v: .56+.04*math.sin(v*3), .9); m.panel('cowl', CAR, 'thigh', (.3, .5, 1.1), (.0, -.42, -.12), [UP, 0, 0], .26, mirror=False, delay=.1); m.now['info']['bone'] = 'pelvis'; m.now['info']['bot'] = dict(p=[0, .02, -.20], r=[UP, 0, 0]); m.add('body', skin(C, 16, 10, .03)); m.add('shade', *diamonds(C, 16, 8, 0, .008))
    m.add('white', tube([tuple(lifted(C, u, 0, .015)) for u in np.linspace(0, 1, 13)], .035, 7, 1), *[H([tuple(lifted(C, u, v, d)) for u, v in ((u0-.07, .0), (u0+.07, .0), (u0, .34)) for d in (.0, .035)], .003) for u0 in (.16, .5, .84)])
    m.panel('canopy', CAR, 'chest', (0, .7, .75), (0, .02, -.18), [0, 0, 0], .20, mirror=False, delay=.05); m.add('glass', orb((0, .74, .74), .30, 22, 12, (.82, .62, 1.75))); m.add('white', tube([(s*x, y, z) for s, rows in ((1, ((.0, .78, 1.32), (.20, .74, 1.0), (.27, .74, .70), (.20, .76, .34))), (-1, ((.20, .76, .34), (.27, .74, .70), (.20, .74, 1.0), (.0, .78, 1.32)))) for x, y, z in rows], .026, 7, 2), tube([(0, .74+.30*.62*math.cos(a)+.006, .74+.30*1.75*math.sin(a)) for a in np.linspace(-1.3, 1.3, 9)], .014, 6, 1))
    m.panel('strake', CAR, 'foreArm', (.5, .55, .6), (.02, -.30, .0), [UP, 0, 0], .22, delay=.12); m.add('white', H([(.50, .44, 1.62), (.54, .36, 1.30), (.53, .60, .70), (.52, .66, .10), (.46, .70, -.30), (.46, .50, .10), (.44, .52, .7), (.44, .62, .1)], .008), art='s')
    m.panel('midPanel', CAR, 'thigh', (.45, .45, -.1), (.02, -.40, -.10), [UP, 0, 0], .28, delay=.13); m.add('body', H([(x, y, z) for x in (.36, .47) for y, z in ((.62, .52), (.62, -.30), (.24, -.42), (.22, .40))], .01)); P = surface(lambda u, v: np.array([.471, .61-.37*v, .46-.80*u]), (0, .4, 0)); m.add('shade', *diamonds(P, 8, 4, 0, .008)); m.add('trim', orb((.48, .56, -.34), .07, 12, 8))
    m.panel('girder', CAR, 'chest', (0, .86, -.4), (0, -.10, -.26), [UP, 0, 0], .26, mirror=False, delay=.05); m.add('trim', *truss((0, .86, .34), (0, .92, -1.10), .17, .11, 8), *[orb((s*.18, y, .36), .055, 10, 7) for s in (1, -1) for y in (.76, .98)]); m.add('body', q2([(.18, .66, .50), (.12, .92, .30), (.18, .66, .20), (.12, .92, .16)], .01))
    m.panel('engineBay', CAR, 'chest', (0, .6, -1.2), (0, -.30, -.24), [0, 0, 0], .20, mirror=False, delay=.06); m.add('iron', q2([(.28, .50, -.4), (.24, .70, -.5), (.28, .50, -2.0), (.18, .66, -1.9)], .02)); m.add('trim', *[rod((-.30, .60, z), (.30, .60, z), .030, seg=8) for z in np.linspace(-.5, -1.9, 7)])
    m.panel('fairing', CAR, 'foreArm', (.42, .66, -1.2), (.02, -.34, -.04), [UP, 0, 0], .20, delay=.12); m.add('white', H([(.40, .60, -.20), (.54, .66, -.9), (.56, .62, -1.7), (.50, .74, -2.45), (.30, .84, -1.5), (.32, .78, -.7), (.36, .58, -1.6)], .010), art='s'); m.add('body', H([(.30, .84, -.62), (.44, .75, -.70), (.44, .74, -1.66), (.30, .86, -1.6)], .008))
    for name, col, dia, x, path, r, to, fold in (('hornBig', 'body', 'shade', .10, [(.80, -.80), (1.10, -1.25), (1.30, -1.85), (1.25, -2.50), (1.04, -2.98)], .25, (.09, .30, -.02), .36), ('hornSmall', 'shade', 'body', -.12, [(.72, -1.15), (.94, -1.60), (1.05, -2.10), (.96, -2.60), (.76, -2.86)], .19, (-.09, .30, -.02), .46)):
        T = horn([(x, y, z) for y, z in path], r, .55); m.panel(name, {}, 'head', (x, *path[0]), to, [0, -1.15 if x > 0 else 1.15, 0], fold, mirror=False, delay=.16); m.add(col, skin(T, 12, 16, .03)); m.add(dia, *diamonds(T, 8, 16, 0, .008)); m.add('trim', tube([tuple(lifted(T, u, .0, .01)) for u in np.linspace(0, 1, 13)], .026, 6, 1)); pendant(m, (x, *path[-1]), 1.0)
    m.panel('lights', {}, 'pelvis', (0, .4, -2.1), (0, .10, -.2), [0, 0, 0], .20, mirror=False, delay=.1)
    for s in (1, -1): m.add('tail', disc(.06, .05, (s*.30, .56, -2.05), 'z', 12), glow=True); m.add('trim', ring(.06, .085, .04, (s*.30, .56, -2.05), 'z', 14))


def bat(m, name, root, spars, col, edge, x, t=.016, gems=()):
    """A bat's wing in the plane of z and y: skin between spars that all leave from `root`, with scalloped edges."""
    P = [np.array(p, float) for p in spars]; r = np.array(root, float); at = lambda p, d: (x+d, p[1], p[0])
    for a, b in zip(P, P[1:]):
        mid = (a+b)/2*.80+r*.20; q1, q2_ = (a*.72+mid*.28)*.94+r*.06, (b*.72+mid*.28)*.94+r*.06
        for tri in ((r, a, q1), (r, q1, mid), (r, mid, q2_), (r, q2_, b)): m.add(col, H([at(p, d) for p in tri for d in (t, -t)], 0), art='s')
    m.add(edge, *[tube([at(r, 0), at(r*.5+p*.5+np.array([0, .05]), 0), at(p, 0)], .026, 7, 4) for p in P])
    for (z, y), k, turn in gems: m.add('body', *[flat([(0, 1*k), (.42*k, 0), (0, -1*k), (-.42*k, 0)], (x, y, z), 1, 'x', s, (0, t+.012), turn*s) for s in (1, -1)])


def talons(m, CAR):
    Z = (.92, .16, -.56, -1.22, -1.95); wheels(m, Z, .29); under(m, 1.7, -2.05, Z); jets(m, -2.12)
    m.panel('noseMask', CAR, 'chest', (0, .4, 2.0), (0, -.05, -.24), [-UP, 0, 0], .20, mirror=False, delay=.05)
    for x, y0, tip, w in ((.30, .64, (.12, .36, 3.10), .15), (.24, .42, (.10, .18, 3.0), .13), (.36, .24, (.20, .05, 2.88), .13)):
        T = horn([(x, y0, 1.60), (x*1.1, y0+.06, 2.05), (x*.8, y0-.01, 2.6), tip], w, .55, 1.0); m.add('white', skin(T, 8, 12, .03), art='s', both=True); m.add('body', *[H([(x-.02, y0+.12, 1.5), (x+.09, y0+.05, 1.45), (x+.06, y0+.10, 2.0), (x, y0+.13, 1.98)], .003)], both=True)
    m.add('white', F(sym([(0, .82, 1.30), (.26, .74, 1.40), (.40, .50, 1.62), (.30, .22, 1.80), (0, .10, 1.96)]), [[(0, .82, 1.30), (0, .56, 1.96), (0, .10, 1.96)], [(-.40, .50, 1.62), (0, .56, 1.96), (.40, .50, 1.62)]], .20)); m.add('black', *[H([(s*x, y, z) for x, y, z in ((.10, .52, 1.90), (.30, .64, 1.60), (.33, .50, 1.67), (.16, .40, 1.86), (.2, .5, 1.6))], .004) for s in (1, -1)]); m.add('eye', *[H([(s*x, y, z) for x, y, z in ((.14, .52, 1.885), (.29, .61, 1.64), (.30, .52, 1.695), (.18, .44, 1.86), (.2, .5, 1.6))], .002) for s in (1, -1)], glow=True)
    C = half(1.50, .55, lambda v: .20, lambda v: .50-.02*v, lambda v: .58+.02*v, .8); m.panel('cowl', CAR, 'pelvis', (0, .5, 1.1), (0, .02, -.20), [UP, 0, 0], .26, mirror=False, delay=.1); m.add('shade', skin(C, 14, 8, .03), art='s'); m.add('body', *diamonds(C, 14, 4, 1, .008, k=.62))
    m.add('white', *[shard((s*x, y, 1.48), (s*x*1.05, y+.10, .50), .16, .025, (s*.8, .6, 0), .3) for s in (1, -1) for x, y in ((.50, .38), (.38, .64))], shard((0, .80, 1.35), (0, .98, .52), .16, .03, (0, 1, 0), .3)); m.add('body', *[shard((s*.46, .52, 1.4), (s*.54, .66, .20), .15, .02, (s*.8, .6, 0), .3) for s in (1, -1)])
    for s in (1, -1): m.add('white', H([(s*x, y, z) for x, y, z in ((.42, .86, 1.12), (.40, .70, 1.86), (.44, .10, 1.72), (.50, .40, 1.20), (.53, .52, 1.52), (.34, .5, 1.5))], .006)); m.add('black', H([(s*x, y, z) for x, y, z in ((.50, .70, 1.38), (.51, .54, 1.68), (.52, .30, 1.62), (.53, .46, 1.38), (.555, .50, 1.52))], .002)); m.add('eye', H([(s*x, y, z) for x, y, z in ((.53, .64, 1.43), (.53, .53, 1.63), (.54, .36, 1.58), (.54, .47, 1.43), (.57, .50, 1.52))], .002), glow=True)
    m.add('glass', *[box((s*.505, .32, z), (.03, .20, .045), .006, (.25, 0, 0)) for s in (1, -1) for z in (.90, .99, 1.08, 1.17)])
    m.panel('girder', CAR, 'chest', (0, .82, -.2), (0, -.10, -.26), [UP, 0, 0], .26, mirror=False, delay=.05); m.add('trim', *truss((0, .80, .60), (0, .80, -1.05), .18, .13, 9), *[orb((s*.19, y, .62), .05, 10, 7) for s in (1, -1) for y in (.67, .93)])
    m.panel('midPanel', CAR, 'thigh', (.45, .45, -.1), (.02, -.40, -.10), [UP, 0, 0], .28, delay=.13); m.add('shade', H([(x, y, z) for x in (.34, .43) for y, z in ((.58, .50), (.56, -.90), (.24, -.90), (.22, .50))], .01), art='s'); m.add('trim', *truss((.46, .44, .55), (.46, .44, -.95), .02, .15, 8, .020))
    m.panel('fairing', CAR, 'foreArm', (.42, .7, -1.2), (.02, -.34, -.04), [UP, 0, 0], .22, delay=.12); m.add('shade', H([(x, y, z) for x in (.30, .43) for y, z in ((.50, -.86), (1.06, -1.18), (1.06, -1.50), (.50, -1.36))], .01), art='s'); m.add('trim', *[rod((.44, a, b), (.44, c, d), .026, seg=7) for a, b, c, d in ((.46, -.84, 1.10, -1.20), (1.10, -1.20, 1.10, -1.54), (1.10, -1.54, .48, -1.38))]); m.add('lamp', *[box((.44, .60+.10*i, -1.12-.052*i), (.03, .045, .26), .006, (.12, 0, 0)) for i in range(5)], glow=True); m.add('white', H([(.32, .52, -1.30), (.50, .50, -1.4), (.46, .54, -2.4), (.30, .72, -1.5)], .008), art='s')
    m.panel('engineBay', CAR, 'chest', (0, .6, -1.2), (0, -.30, -.24), [0, 0, 0], .20, mirror=False, delay=.06); m.add('iron', q2([(.28, .50, .3), (.24, .64, .2), (.28, .50, -2.0), (.18, .66, -1.9)], .02))
    m.panel('batWing', CAR, 'pelvis', (.22, .8, -.8), (.20, .02, -.16), [-UP*.86, 0, .20], .48, delay=.13); bat(m, 'batWing', (-.70, .72), [(-1.35, 1.36), (-2.98, 1.92), (-2.98, 1.26), (-2.52, .74)], 'shade', 'trim', .20, gems=(((-2.05, 1.42), .16, .6), ((-2.30, 1.05), .16, .9), ((-1.55, 1.12), .13, .5))); pendant(m, (.20, 1.90, -2.96), .9, gem='body'); pendant(m, (.20, 1.24, -2.96), .8, gem='body')
    m.panel('lights', {}, 'pelvis', (0, .4, -2.0), (0, .10, -.2), [0, 0, 0], .20, mirror=False, delay=.1)
    for s in (1, -1): m.add('tail', H([(s*x, y, -2.03) for x, y in ((.18, .60), (.30, .66), (.27, .54))]+[(s*.25, .60, -1.96)], .002), glow=True)


def body(m, alt):
    """What both of them are built round: the thin frame, the spindle limbs and the stilts."""
    m.frame(arm=.62, leg=.60, body=.52, skip=('fist',)); W, C = 'white', 'trim'
    m.on('chest', 'ribs', (0, -.2, 0)); m.add('black', q2([(.27, .06, .10), (.27, .06, -.12), (.14, -.46, .10), (.14, -.46, -.10), (.12, .10, .16)], .02)); m.add('body', q2([(.02, .02, .24), (.24, .0, .16), (.20, -.22, .15), (.02, -.46, .17), (.12, -.44, .12), (.20, -.05, .05)], .01), art='f')
    m.add(W, *[tube([(s*.03, y, .235), (s*.20, y+.05, .16), (s*(.27-i*.03), y+.09, .0), (s*.18, y+.08, -.12)], .024, 6, 3) for s in (1, -1) for i, y in enumerate((-.16, -.27, -.38))])
    for s in (1, -1): m.add(W, shard((s*.05, -.02, .20), (s*.44, .20, .06), .17, .035, (0, .5, 1), .4), shard((s*.04, .06, .16), (s*.20, .30, .0), .12, .03, (0, .3, 1), .3), art='f')
    m.on('chest', 'waistRods', (0, -.6, 0)); m.add('black', rod((0, -.40, 0), (0, -.90, 0), .085, seg=10)); m.add(C, *[ring(.08, .115, .022, (0, y, 0), 'y', 16) for y in (-.50, -.60, -.70, -.80)], *[rod((s*.13, -.42, .04), (s*.17, -.86, .05), .022, seg=7) for s in (1, -1)]); m.add(W, shard((0, -.40, .13), (0, -.80, .16), .16, .03, (0, 0, 1), .3), art='f')
    m.on('upperArm', 'bicep'); m.add(W, F([(.0, .02, .10), (.075, -.10, .06), (.06, -.60, .05), (.0, -.70, .075), (-.05, -.60, .05), (-.06, -.10, .06)], [[(0, .02, .10), (0, -.70, .075)]], .11), art='f'); m.add(C, *[ring(.05, .095, .025, (0, y, 0), 'y', 14) for y in (-.12, -.66)]); m.add('iron', rod((.0, 0, -.06), (0, -.74, -.07), .024, seg=7))
    m.on('foreArm', 'bracer'); m.add(W, F([(.0, .16, .02), (.10, -.06, .08), (.085, -.34, .08), (.05, -.60, .06), (-.05, -.60, .06), (-.085, -.34, .08), (-.09, -.06, .08)], [[(0, .16, .02), (0, -.10, .14), (0, -.60, .09)]], .15), art='f'); m.add('body', H([(x, y, z) for x, y, z in ((-.03, -.06, .145), (.03, -.06, .145), (0, -.52, .115), (.05, -.2, .11), (-.05, -.2, .11), (0, -.1, .06))], .002)); m.add(C, *[lathe([(.055, -.05), (.10, -.05), (.115, 0), (.10, .05), (.055, .05)], (0, y, 0), 'y', 16) for y in (-.66, -.76)], disc(.08, .10, (0, 0, 0), seg=14))
    m.on('pelvis', 'tabard'); m.add(W, F(sym([(0, .22, .15), (.17, .18, .12), (.20, .0, .13), (.09, -.22, .15), (0, -.44, .18)]), [[(0, .22, .15), (0, -.02, .22), (0, -.44, .18)]], .06), art='f'); m.add('body', q2([(.0, .12, .205), (.05, .06, .205), (.0, -.24, .215), (.04, -.06, .1)], .002)); m.add(C, tube([(.28*math.cos(a), .20, .17*math.sin(a)) for a in np.linspace(0, 2*math.pi, 17)], .032, 7, 1), *[disc(.10, .06, (s*.29, .0, 0), seg=16) for s in (1, -1)])
    m.on('thigh', 'cuisse'); m.add(W, F([(0, .06, .12), (.12, -.10, .10), (.12, -.46, .10), (.05, -.92, .09), (-.05, -.92, .09), (-.10, -.46, .10), (-.10, -.10, .10)], [[(0, .06, .12), (0, -.36, .19), (0, -.92, .11)]], .17), art='fs'); m.add('black', H([(x, y, z) for x, y in ((.07, -.12), (.08, -.44), (.0, -.80), (-.06, -.44), (-.06, -.12)) for z in (-.07, -.13)], .01)); m.add(C, *[rod((.05, -.1, -.10), (.04, -1.02, -.10), .022, seg=7)], *[ring(.06, .10, .03, (0, y, 0), 'y', 14) for y in (-.96, -1.03)])
    m.on('calf', 'greave'); m.add(W, F([(0, .26, .14), (.14, .02, .12), (0, -.24, .16), (-.14, .02, .12)], [[(0, .26, .14), (0, .02, .24), (0, -.24, .16)], [(-.14, .02, .12), (0, .02, .24), (.14, .02, .12)]], .10), F([(0, -.34, .10), (.11, -.52, .08), (.09, -.90, .07), (.04, -1.16, .06), (-.04, -1.16, .06), (-.09, -.90, .07), (-.11, -.52, .08)], [[(0, -.34, .10), (0, -.60, .17), (0, -1.16, .08)]], .16), art='fs')
    m.add('body', H([(x, y, z) for x, y, z in ((-.028, -.56, .17), (.028, -.56, .17), (0, -1.06, .115), (.05, -.7, .125), (-.05, -.7, .125), (0, -.6, .05))], .002)); m.add(C, *[ring(.05, .09, .03, (0, y, 0), 'y', 14) for y in (-.27, -1.12)], disc(.09, .13, (0, .0, 0), seg=16), *[rod((s*.05, -.2, -.05), (s*.035, -1.12, -.05), .018, seg=6) for s in (1, -1)])
    g = -.455; m.on('foot', 'stilt'); m.add(W, H([(x, y, z) for x, y, z in ((.085, .08, .06), (-.085, .08, .06), (.075, .08, -.08), (-.075, .08, -.08), (.06, -.12, .12), (-.06, -.12, .12), (.05, -.14, -.02), (-.05, -.14, -.02))], .01), H([(.07, -.02, .09), (-.07, -.02, .09), (0, .14, .16), (0, -.06, .16)], .004), art='fs'); m.add(C if not alt else W, H([(.06, -.10, .12), (-.06, -.10, .12), (.05, -.12, -.02), (-.05, -.12, -.02), (.012, g, .26), (-.012, g, .26), (0, g+.05, .16)], .004)); m.add('body', H([(.0, -.02, .165), (.03, -.10, .15), (-.03, -.10, .15), (0, -.34, .24), (0, -.1, .05)], .002)); m.add(C, H([(.035, -.04, -.04), (-.035, -.04, -.04), (.03, -.10, -.02), (-.03, -.10, -.02), (.010, g, -.20), (-.010, g, -.20)], .003))


def tails(m, rows):
    """Coat tails, each a part of its own so that they swing: name, side, path, width, colour, diamonds, how many."""
    for name, s, path, w, col, dia, n, edge in rows:
        q = path[0]; m.on('pelvis', name, (s*q[0], q[1], q[2])); m.now['info']['sway'] = .5
        P = [(s*x, y, z) for x, y, z in path]; a = (.75, 0, -.66*s) if s > 0 else (.75, 0, .66)
        for k in (1, -1):
            S = cape(P, w, a, .10, side=k)
            if k > 0: m.add(col, skin(S, 6, 14, .026))
            if n: m.add(dia, *diamonds(S, 4, n, 0, .008 if k > 0 else .034))
        if edge: m.add(edge, *[tube([tuple(S(u, v)) for v in np.linspace(0, .99, 12)], .020, 6, 1) for u in (0, 1)])


def jester(m):
    m.on('head', 'jesterMask', (0, .14, 0)); m.add('black', orb((0, .20, -.03), .15, 14, 10, (1, 1.2, 1.1)), rod((0, -.16, -.03), (0, .1, -.02), .06, seg=10))
    face = lambda s: F([(0, .40, .13), (s*.12, .44, .08), (s*.20, .30, .02), (s*.16, .14, .07), (s*.08, -.02, .12), (0, -.15, .15)], [[(0, .40, .13), (0, .24, .21), (0, .06, .20), (0, -.15, .15)], [(s*.20, .30, .02), (0, .24, .21)], [(s*.16, .14, .07), (0, .06, .20)]], .07)
    m.add('white', face(-1), face(1)); m.add('body', H([(0, .41, .135), (.07, .40, .115), (.10, .24, .15), (.05, .02, .165), (0, -.12, .16), (0, .24, .225), (.03, .1, .1)], .003), *[flat([(x*.09, y*.09) for x, y in FLAME], (-.125, .14, .125), 1, 'z', 1, (-.02, .008), .4)])
    for s in (1, -1): m.add('black', H([(s*x, y, z) for x, y, z in ((.035, .215, .205), (.155, .275, .105), (.165, .23, .10), (.075, .175, .175), (.1, .22, .08))], .003)); m.add('eye', H([(s*x, y, z) for x, y, z in ((.055, .215, .205), (.14, .255, .130), (.145, .232, .128), (.085, .19, .180), (.1, .22, .08))], .002), glow=True)
    m.add('white', H([(-.035, .20, .19), (.035, .20, .19), (.0, .24, .20), (0, .06, .42), (.03, .07, .19), (-.03, .07, .19)], .004)); m.add('black', tube([(-.115, .085, .135), (-.06, .02, .175), (0, .0, .19), (.06, .02, .175), (.115, .085, .135)], .011, 6, 3))
    m.add('trim', *[rod((x, .38, z), (x*.25, .72, z*.25-.02), .020, seg=7) for x, z in ((.11, .08), (-.11, .08), (.10, -.14), (-.10, -.14), (0, .13), (0, -.16))], *[tube([(r*math.cos(a), y, r*math.sin(a)-.02) for a in np.linspace(0, 2*math.pi, 13)], .018, 6, 1) for r, y in ((.14, .40), (.085, .56))], spire((0, .70, -.02), .34, .045)); m.add('black', lathe([(0, .36), (.11, .36), (.04, .66), (0, .66)], (0, 0, -.02), 'y', 10))
    m.on('chest', 'heart', (0, 0, .2)); m.add('trim', lathe([(.075, -.02), (.115, -.02), (.10, .03), (.075, .03)], (0, .02, .30), 'z', 8)); m.add('glass', H([(0, .17, .31), (.11, .04, .31), (0, -.17, .31), (-.11, .04, .31), (0, .04, .39), (0, .02, .22)], .002)); m.add('lamp', H([(0, .10, .36), (.045, .04, .365), (0, -.07, .35), (-.045, .04, .365), (0, .04, .40)], .001), glow=True)
    # ---- the ring of blades, its spokes and the staff through it
    R, z, y = .98, -.62, -.10; m.on('chest', 'trapezeRing', (0, y, z)); at = lambda r, a, d=0.: (r*math.cos(a), r*math.sin(a), d)
    for i in range(8):
        a = (i+.5)*math.pi/4; m.add('trim', tube([at(R-.10, a+t) for t in np.linspace(-.33, .33, 7)], .028, 7, 1), *[lathe([(0, -.05), (.045, -.05), (.045, .05), (0, .05)], at(R-.10, a+t), 'z', 10) for t in (-.36, .36)])
        m.add('white', *[H([at(r, a+t, d) for r, t, d in rows for d in (d, -d)], 0) for rows in (((R-.08, -.24, .016), (R-.08, .24, .016), (R+.03, .16, .006), (R+.03, -.16, .006)), ((R-.06, .12, .014), (R-.06, .24, .014), (R+.03, .10, .006), (R+.22, .30, .003)), ((R-.06, -.12, .014), (R-.06, -.24, .014), (R+.03, -.10, .006), (R+.22, -.30, .003)))]); m.add('steel', *[rod(at(.10, a+t), at(R-.11, a+t), .009, seg=5) for t in (-.12, .12)])
    m.add('trim', orb((0, 0, 0), .11, 14, 9), ring(.10, .15, .03, (0, 0, 0), 'z', 18), rod((0, 0, 0), (0, .06, .42), .045, seg=9), rod((0, 1.0, .09), (0, -2.18, .09), .032, seg=9), *[lathe([(0, -.04), (.05, -.04), (.062, 0), (.05, .04), (0, .04)], (0, h, .09), 'y', 12) for h in (.92, .5, -.5, -1.0, -1.5, -2.0)], spire((0, 1.0, .09), .30, .06)); m.add('trim', lathe([(0, -.42), (.075, -.10), (.045, 0), (0, 0)], (0, -2.16, .09), 'y', 8))
    for piece in m.now['pieces']: piece[1].move(0, y, z)
    # ---- shoulders, hooks
    m.on('upperArm', 'pauldron'); m.add('white', F([(-.14, .16, .10), (.06, .20, .10), (.26, .05, .04), (.14, -.16, .10), (-.08, -.12, .13)], [[(-.14, .16, .10), (.04, .04, .19), (.26, .05, .04)], [(.06, .20, .10), (.04, .04, .19), (-.08, -.12, .13)]], .20), shard((.0, .10, .02), (.34, .30, -.04), .16, .04, (0, .4, 1), .3), art='f'); m.add('body', shard((.02, .02, .17), (.24, -.12, .08), .12, .03, (0, 0, 1), .4)); m.add('trim', orb((.02, .02, .19), .045, 10, 7))
    m.fist('hand', 'claw', .62, 'trim', 'iron'); m.on('hand', 'crescentHook', (0, -.18, 0)); c = (.10, -.28, .04); m.add('trim', *crescent(c, .36, 2.5, 5.9, .17, .026, 'x', 11, .5)); m.add('black', *[disc(.024, .056, (c[0], c[1]+.29*math.sin(a), c[2]+.29*math.cos(a)), seg=10) for a in (2.9, 3.25, 3.6)]); m.add('trim', rod((c[0], .10, -.22), (c[0], -.16, -.24), .034, seg=8)); pendant(m, (c[0], c[1]-.32, c[2]-.02), .7)
    A = [(.16, .10, -.12), (.40, -.60, -.34), (.72, -1.35, -.62), (.86, -2.10, -.80)]; B = [(.05, .08, -.18), (.16, -.60, -.44), (.30, -1.25, -.74), (.34, -1.75, -.94)]
    tails(m, [('coatL', 1, A, .52, 'body', 'shade', 12, 'white'), ('coatR', -1, A, .52, 'shade', 'black', 12, 'white'), ('innerL', 1, B, .40, 'shade', 'body', 0, 'white'), ('innerR', -1, B, .40, 'body', 'shade', 0, 'white')])


def aerialist(m):
    m.on('head', 'nightMask', (0, .14, 0)); m.add('black', orb((0, .20, -.05), .14, 14, 10, (1, 1.2, 1.1)), rod((0, -.16, -.03), (0, .1, -.02), .055, seg=10))
    m.add('white', F(sym([(0, .46, .10), (.13, .42, .04), (.21, .28, -.02), (.12, .08, .08), (0, -.20, .16)]), [[(0, .46, .10), (0, .20, .25), (0, -.20, .16)], [(-.21, .28, -.02), (0, .20, .25), (.21, .28, -.02)]], .07)); m.add('black', H([(0, .37, .175), (.055, .19, .225), (0, .0, .215), (-.055, .19, .225), (0, .19, .262), (0, .19, .1)], .002)); m.add('eye', H([(0, .33, .20), (.036, .19, .242), (0, .05, .225), (-.036, .19, .242), (0, .19, .275), (0, .19, .1)], .002), glow=True)
    m.add('white', *[shard((s*.10, .34, .02), (s*.34, .16, -.16), .12, .03, (0, .2, 1), .3) for s in (1, -1)], shard((0, .38, .10), (0, .70, -.10), .10, .03, (0, 0, 1), .3))
    m.on('head', 'nightHorns', (0, .5, 0)); L = [(-.08, .28, -.02), (-.34, .50, -.10), (-.78, .54, -.22), (-1.12, .34, -.34), (-1.32, .06, -.42)]; N = [(.06, .30, -.04), (.18, .52, -.10), (.40, .54, -.18), (.54, .36, -.22), (.54, .18, -.20)]; B = [(0, .32, -.08), (-.02, .56, -.30), (-.04, .58, -.70), (-.02, .42, -1.05)]; off = lambda P: [(x, y-.0, z) for x, y, z in P]
    for P, r in ((L, .13), (N, .10), (B, .11)): T = horn(off(P), r, 1., .7, (0, 0, 1) if P is not B else (1, 0, 0)); m.add('shade', skin(T, 10, 16, .025)); m.add('white', tube([tuple(lifted(T, u, .04, .006)) for u in np.linspace(0, 1, 11)], .018, 6, 1))
    pendant(m, (-.78, .46, -.22), .8, 'white')
    m.on('chest', 'heart', (0, 0, .2)); m.add('white', F(sym([(0, .10, .24), (.13, .20, .16), (.09, -.02, .22), (0, -.24, .25)]), [[(0, .10, .24), (0, -.02, .31), (0, -.24, .25)]], .05)); m.add('body', H([(0, .05, .31), (.03, -.03, .30), (0, -.14, .295), (-.03, -.03, .30), (0, -.03, .33)], .001))
    m.on('chest', 'trapezeWings', (0, -.1, -.5)); z = -.46
    for s in (1, -1):
        c = (.62, -.62, z); put = lambda col, *q, **k: m.add(col, *[x if s > 0 else x.flipped() for x in q], **k)
        put('white', *crescent(c, 1.12, 1.80, -.28, .24, .032, 'z', 14, .55)); put('trim', rod((.10, .02, -.20), (.46, .06, z), .045, seg=8), rod((.46, .06, z), (.50, .44, z), .040, seg=8), rod((.46, .06, z), (.98, .06, z), .034, seg=8), rod((.98, .06, z), (1.18, .16, z), .026, seg=7), orb((.46, .06, z), .075, 12, 8), orb((.98, .06, z), .055, 10, 7), ring(.05, .09, .04, (.48, .46, z), 'z', 14))
        pt = lambda a, r: (c[0]+r*math.cos(a), c[1]+r*math.sin(a)); pane = lambda P: H([(x, y, z+d) for x, y in P for d in (.012, -.012)], 0)
        put('body', pane([pt(1.55, .90), pt(1.20, .90), pt(1.28, .70), pt(1.52, .72)])); put('glass', pane([pt(1.16, .90), pt(.80, .90), pt(.62, .92), pt(.90, .74), pt(1.18, .70)])); put('steel', *[rod((*pt(a, .92), z), (x, .06, z), .012, seg=5) for a, x in ((.55, .98), (1.3, .60))])
        for x in (.72, 1.04): put('trim', *chain((x, .04, z), (x, -.26, z), 4, .024, .009)); put('white', H([(x, -.26, z), (x+.09, -.46, z), (x-.09, -.46, z), (x, -.46, z+.05), (x, -.46, z-.05), (x, -.60, z)], .002)); put('body', H([(x+.07, -.50, z), (x-.07, -.50, z), (x, -.50, z+.045), (x, -.50, z-.045), (x, -1.02, z)], .002))
    m.on('upperArm', 'pauldron'); m.add('white', shard((-.06, .06, .04), (.34, .26, -.06), .20, .05, (0, .5, 1), .35), shard((-.04, .0, .08), (.26, .02, .0), .16, .04, (0, .3, 1), .35), art='f'); m.add('body', shard((-.02, .10, .0), (.20, .40, -.10), .13, .03, (0, .3, 1), .3)); m.add('trim', orb((.0, .02, .10), .05, 10, 7))
    m.fist('hand', 'claw', .60, 'white', 'iron')
    x, z = .03, .13; m.on('hand', 'staff', (0, -.2, 0), 'L'); m.add('trim', rod((x, 1.30, z), (x, -1.50, z), .030, seg=9), *[lathe([(0, -.05), (.045, -.05), (.06, 0), (.045, .05), (0, .05)], (x, y, z), 'y', 12) for y in (1.24, 1.0, .1, -.5, -.72, -1.1, -1.4)], spire((x, 1.28, z), .32, .055)); m.add('body', *[lathe([(.0, -.05), (.05, -.05), (.05, .05), (0, .05)], (x, y, z), 'y', 10) for y in (-.62, -1.25)]); m.add('white', lathe([(0, -.46), (.05, -.14), (.10, -.06), (.03, 0), (0, 0)], (x, -1.48, z), 'y', 6))
    m.on('hand', 'chainScythe', (0, -.2, 0), 'R'); m.now['info']['sway'] = .6; x = -.03; m.add('trim', rod((x, .06, .30), (x, -.10, -.30), .034, seg=9), *[orb((x, a, b), .05, 10, 7) for a, b in ((.06, .30), (-.10, -.30))], *chain((x, -.10, .30), (x, -.92, .30), 9, .038, .013)); c = (x, -1.16, .02); m.add('white', *crescent(c, .50, 1.05, -1.75, .22, .030, 'x', 13, .5)); m.add('lamp', *[q for q in crescent(c, .515, .60, -1.60, .05, .012, 'x', 11, .6)], glow=True); m.add('white', shard((x, -.86, .30), (x, -.62, -.06), .14, .04, (1, 0, 0), .4)); m.add('body', orb((x, -.90, .30), .06, 10, 7))
    A = [(.16, .10, -.10), (.44, -.60, -.30), (.84, -1.25, -.62), (1.06, -1.95, -.84)]; B = [(.10, .08, -.16), (.24, -.60, -.44), (.40, -1.25, -.84), (.42, -1.90, -1.16)]; C = [(.20, .12, -.04), (.56, -.40, -.20), (.92, -.80, -.42), (1.22, -1.05, -.60)]
    tails(m, [(n+('L' if s > 0 else 'R'), s, P, w, col, dia, k, e) for s in (1, -1) for n, P, w, col, dia, k, e in (('coat', A, .50, 'shade', 'body', 0, 'trim'), ('inner', B, .36, 'body', 'shade', 0, None), ('outer', C, .34, 'shade', 'body', 0, None))])
    for s, n in ((1, 'coatL'), (-1, 'coatR')):
        m.back(n); P = [(s*x, y, z) for x, y, z in A]; a = (.75, 0, -.66*s)
        for k in (1, -1): S = cape(P, .50, a, .10, side=k); m.add('body', *[p for v in (.34, .47, .60) for p in decal(S, [(.6, 0), (0, 1), (-.6, 0), (0, -1)], .5, v, .15, .010 if k > 0 else .036)])
