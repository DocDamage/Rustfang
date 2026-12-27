"""Colette Volant's alternate, Death Trapeze. Her scythe hides one arm and half the skirt on the sheet, so its page
repeats the clear side."""
from circus import *

SHEET, GROUND = '25-highwire.webp', 956
PAGE = dict(views=(331, 812, 1378), split=(600, 1095))
BONE, PLUM, SHADE, HAIR, GLOW = rgb(0xd3c3a8), rgb(0x7d3a86), rgb(0x47366a), rgb(0xd8d0d2), 0x4fd0cc

def build(sheet):
    f = Person(sheet, 'highwire', .00222); f.axis_of_head(320, 1378); skin = f.pick(322, 212, 3)
    trunk = [(208, 306, 356, 800, 850), (225, 276, 386, 786, 856), (250, 272, 391, 768, 858), (280, 284, 378, 757, 852), (310, 290, 372, 759, 846), (345, 297, 365, 764, 842), (372, 291, 371, 762, 842), (400, 274, 388, 758, 848), (430, 263, 399, 758, 853), (456, 260, 402, 764, 855), (482, 280, 382, 776, 848)]
    f.pose(trunk, arm=[('top', 264, 258, 12), ('shoulder', 260, 285, 17), (250, 320, 18), ('elbow', 236, 355, 19), (222, 390, 18), (206, 425, 17), (195, 445, 17), ('wrist', 188, 463, 13)],
           others={'back left': [(1300, 258, 12), (1291, 285, 14), (1277, 320, 16), (1262, 355, 18), (1246, 390, 17), (1228, 425, 17), (1220, 445, 16), (1212, 463, 12)], 'back right': [(1460, 258, 12), (1467, 285, 14), (1480, 320, 16), (1494, 355, 18), (1508, 390, 17), (1525, 425, 17), (1533, 445, 16), (1540, 463, 12)]},
           arm_side=[(820, 258, 15), (824, 285, 16), (826, 320, 17), (831, 355, 18), (838, 390, 18), (848, 425, 17), (855, 445, 17), (859, 463, 13)],
           leg=[('hip', 296, 468, 35), (293, 500, 32), (288, 550, 31), (278, 600, 29), ('knee', 266, 650, 26), (262, 700, 27), (257, 750, 34), (250, 790, 22), (243, 830, 18), (240, 868, 18), ('ankle', 238, 890, 18), (226, 922, 26), (222, 955, 32)],
           leg_others={'back left': [(1343, 468, 34), (1340, 500, 33), (1333, 550, 31), (1328, 600, 30), (1320, 650, 28), (1314, 700, 28), (1312, 750, 34), (1303, 790, 22), (1300, 830, 18), (1300, 868, 18), (1300, 890, 19), (1290, 922, 23), (1282, 955, 30)], 'back right': [(1412, 468, 34), (1420, 500, 33), (1435, 550, 32), (1450, 600, 32), (1462, 650, 30), (1470, 700, 30), (1475, 750, 36), (1486, 790, 22), (1492, 830, 18), (1495, 868, 18), (1498, 890, 19), (1505, 922, 23), (1512, 955, 30)]},
           leg_side=[(468, 768, 850), (500, 768, 848), (550, 769, 846), (600, 776, 850), (650, 790, 855), (700, 805, 862), (750, 798, 865), (790, 805, 852), (830, 806, 848), (868, 806, 850), (890, 800, 855), (922, 774, 855), (955, 728, 855)],
           neck=205, chin=188, crown=90, head_col=835, face_col=826, shoulder_col=826, waist=375, hip=435, arm_x=78, leg_x=42)
    f.torso(f.art(side=False, heal=f.sleeves(0, 420, 5)+[('front', [(276, 215), (300, 230), (296, 310), (262, 310), (262, 215)], SHADE*.9), ('front', [(386, 215), (362, 230), (366, 310), (400, 310), (400, 215)], SHADE*.9)])); f.neck(16, 806, 846, skin); f.arms(turn=56); w = f.trunk_weights()
    f.legs(paint=f.art(turn=62, heal=[('side', [(790, 455), (905, 455), (905, 720), (845, 712), (838, 640), (806, 590)], 0x3b3340)])); f.hands(1.3, skin, wide=.85)
    for q in (-1, 1):
        f.cuff('arm', q, 434, 456, 3, 0, 'bracelet'); f.cuff('arm', q, 335, 350, 2, 0, 'arm wrap'); f.cuff('leg', q, 734, 768, 3, 5, 'boot top')
        for i, y in enumerate((800, 838)): f.cuff('leg', q, y-9, y+9, 3, 0, f'boot strap {i}')
        f.pad('knee bone', 'leg', q, [(x if q < 0 else 662-x, y) for x, y in ((250, 624), (306, 592), (292, 630), (262, 644), (259, 690), (252, 670))], 6, 2, bevel=.7, paint=f.cloth(BONE, .6, 9), n=20)
    f.drape('collar', [(192, 288, 374, 800, 874), (212, 302, 360, 800, 858), (236, 306, 356, 796, 854)], [(0, 214), (30, 200), (90, 194), (180, 192)], 236, 'chest', opening=[(192, 300, 362), (212, 312, 350), (236, 326, 336)], lining=0x2b2530, trim=BONE, thick=3, seg=34, step=6, paint=f.cloth(0x3b333f, .6, 9))
    M = f.profile([(212, 292, 370, 800, 858), (228, 262, 400, 780, 876), (255, 224, 438, 766, 898), (285, 192, 470, 764, 916), (312, 176, 486, 772, 926), (345, 166, 496, 780, 934)]); cape = f.cape_weights(.4)
    rib = [22, 40, 62, 86, 112, 140, 164, 180]; low = [292, 306, 300, 318, 322, 312, 318, 328]; hem = []
    for a, b, y, z in zip(rib, rib[1:], low, low[1:]): hem += [(a, y), (a+(b-a)*.25, (y*.75+z*.25)-20), (a+(b-a)*.5, (y+z)/2-27), (a+(b-a)*.75, (y*.25+z*.75)-20)]
    hem.append((180, low[-1])); edge = lambda a: np.interp(a, *zip(*hem))
    def bat(t):
        a = np.degrees(np.abs(turned(t.get('angle')))); y = f.ground-t.P[..., 1]/f.k; near = np.min([np.abs(a-r) for r in rib], 0); c = f.cloth(BONE*.9, .66, 10)(t); mark = np.clip((y-edge(a)+34)/8, 0, 1)*np.clip(near/6-.3, 0, 1); c = ink.over(c, PLUM, mark); return ink.over(ink.over(c, BONE*1.12, ink.cover(near-2.2, 1.)), INK, ink.cover(np.abs(near-3.4)-.45, .6))
    f.drape('bat mantle', M, 216, hem, cape, opening=[(212, 312, 350), (228, 296, 366), (255, 284, 378), (285, 276, 386), (345, 268, 394)], lining=PLUM*.6, trim=BONE*.75, thick=3, seg=112, step=7, paint=bat, density=1.3)
    for q in (-1, 1):
        for i, d in enumerate((40, 86, 140)):
            y = low[rib.index(d)]; p = M.point(np.radians(np.array([q*d])), np.array([float(y)]))[0]; x, r, z = p[0]/f.k, f.ground-p[1]/f.k, f.side-p[2]/f.k; long = (40, 52, 46)[i]; f.links(f'pendant chain {q} {i}', [(x, r-2, z), (x, r+20, z)], 4, cape, 0x5d5148); f.drum(f'pendant {q} {i}', (x, r+20, z), (x, r+20+long, z), [(0, .5), (.3, 8.5), (1, .3)], cape, f.crystal(0x8d45b5), seg=6)
        f.rod(f'horn {q}', [(q*40, 238, 838), (q*62, 224, 842), (q*76, 210, 846), (q*96, 200, 850)], [15, 12, 7, .5], cape, f.ringed(BONE, .7, 5), flat=.55, n=16); f.rod(f'back horn {q}', [(q*36, 240, 866), (q*62, 226, 880), (q*84, 206, 886), (q*108, 196, 886)], [14, 11, 7, .5], cape, f.ringed(BONE, .7, 5), flat=.55, n=16)
    skirt(f); head(f, skin); return f

def skirt(f):
    S = f.profile([(378, 292, 370, 768, 838), (396, 276, 386, 762, 848), (425, 252, 410, 764, 868), (470, 238, 424, 770, 888), (560, 208, 454, 786, 918), (700, 166, 496, 806, 952), (890, 126, 536, 826, 992)]); tail = chain(f, ['cloth0', 'cloth1', 'hem0'], 'hips', [(0, 420, 862), (0, 560, 905), (0, 710, 945), (0, 870, 980)], 'cloth', 1, .8); w = f.skirt_weights(420, 860, .4, tail); r = np.random.default_rng(11)
    tone = lambda i: [PLUM*1.06, SHADE*1.15, rgb(0x5f3f86), PLUM*.86, SHADE*.95][i % 5]
    def torn(name, a, top, long, wide, colour, out):
        """One long torn strip hung from the belt at an angle, pointing down and split at the tip."""
        def paint(t):
            u, v = t.u*2-1, t.v; c = f.cloth(colour, .6, 10)(t); c = ink.over(c, colour*.55, ink.cover(np.abs(u-.35+.3*v)-.06*(1-v), .05)); c = ink.over(c, np.clip(colour*1.45+.06, 0, 1), ink.cover(np.abs(u+.3-.2*v)-.03*(1-v), .04)); return ink.over(c, INK, np.maximum(ink.cover(.9-np.abs(u), .04), ink.cover(np.abs(u+.05+.35*v)-.022, .03)*(v > .2)))
        n, m = 15, 8; v = np.linspace(0, 1, n)[:, None]; u = np.linspace(-1, 1, m+1)[None]; half = wide*np.interp(v, [0, .3, .62, .8, 1], [.55, 1, .8, .5, .03])*(1+.16*np.sin(v*23+a)*(v > .3)); lean = np.sign(np.sin(np.radians(a)))*8*v**1.6; A = np.radians(a+lean+u*half); y = top+(long-top)*v; g = Grid(name, S.point(A, np.broadcast_to(y, A.shape), out*np.clip(v*5, .15, 1)+5*np.cos(u*np.pi/2)*(1-v)*np.clip(v*5, 0, 1)), bones=w, paint=paint, crease=70, density=1.1, tags=('lining',))
        N = normals(g); c = g.P-np.stack([g.P[..., 0]*0, g.P[..., 1], g.P[..., 2]*0+f.Z(815)], -1); g.flip = bool((c*N).sum() < 0); under = shell_(g, 2.2*f.k, f.cloth(colour*.8, .6, 11)); f.grids += [g, under]
        for e in ('left', 'right'): b = rim(g, under, e, paint=f.flat(colour*.45)); b.tags.add('lining'); f.grids.append(b)
    under = [(-172, 850), (-150, 740), (-126, 872), (-100, 760), (-76, 700), (76, 690), (100, 770), (126, 876), (150, 750), (172, 830)]; over_ = [(-160, 640), (-136, 700), (-112, 640), (-88, 690), (-64, 590), (-48, 520), (48, 510), (64, 600), (88, 690), (112, 650), (136, 706), (160, 630), (180, 700)]; short = [(-168, 500), (-142, 540), (-116, 510), (-90, 545), (-66, 500), (-46, 470), (46, 466), (66, 505), (90, 548), (116, 512), (142, 540), (168, 505)]
    for k, (row, wide, out) in enumerate(((under, 19, -2), (over_, 17, 5), (short, 16, 11))):
        for i, (a, long) in enumerate(row): torn(f'skirt {k} {i}', a, 380+k*2, long, wide, tone(i*2+k), out)
    f.drape('belt', f.body, {'front': [(270, 362), (331, 384), (398, 412)], 'back': [(1310, 402), (1378, 392), (1440, 374)]}, {'front': [(270, 386), (331, 408), (398, 436)], 'back': [(1310, 424), (1378, 412), (1440, 396)]}, 'hips', out=9, thick=5, lining=0x3b2c22, seg=36, step=6, paint=f.cloth(0x8a7558, .6, 9)); f.drape('waist belt', f.body, 352, 368, 'spine', out=4, thick=4, lining=0x3b2c22, seg=30, step=5, paint=f.cloth(0x7a664e, .6, 9))
    for i, x in enumerate((-46, -20)): c = f.lie(f.body, 'front', [(331+x, 372+(x+60)*.36)], 15)[0]; f.add(torus(f'buckle {i}', f.at(*c), (0, .1, 1), 11*f.k, 3.2*f.k, 4, 6, squash=1, bones='hips', paint=f.metal(BONE)))
    c = f.lie(f.body, 'front', [(369, 424)], 16)[0]; f.add(torus('belt ring', f.at(*c), (.15, .1, 1), 17*f.k, 5.5*f.k, 24, 8, bones='hips', paint=f.metal(BONE, 1.2)))
    f.links('chain', [(34, 432, 748), (0, 455, 744), (-40, 482, 758), (-72, 508, 796), (-88, 530, 836)], 7.5, 'hips', 0xa8987e); swing = chain(f, ['sickle0'], 'hips', [(-88, 530, 840), (-128, 700, 870)], 'cloth', -1, .5); cloth_piece(f, 'hip sickle', 'back', [(1520, 556), (1536, 548), (1548, 556), (1552, 580), (1566, 604), (1580, 640), (1587, 680), (1583, 730), (1572, 690), (1556, 650), (1536, 616), (1518, 590)], lambda x, y: 846+0*x, swing, 7, n=36, lining=0xa8987e, density=1.5)

def head(f, skin):
    H = [(92, 10, 820, 862), (99, 20, 803, 875), (112, 27, 794, 882), (127, 30, 787, 884), (142, 31, 781, 880), (156, 29, 778, 868), (169, 24, 778, 848), (180, 17, 782, 828), (188, 8, 788, 814)]
    f.head(H, skin, eyes=[(300, 144, 8, 4), (337, 141, 8, 4)], mouth=dict(x=[305, 313, 322, 332, 341], y=[167, 170, 170, 168, 163], drop=9), turn=66, density=3,
           area=[(291, 128), (306, 122), (320, 134), (334, 122), (349, 126), (352, 150), (344, 172), (322, 187), (302, 176), (290, 150)], side_area=[(785, 120), (812, 112), (822, 130), (822, 160), (815, 186), (785, 188), (766, 150)])
    f.ear([(825, 164), (824, 150), (834, 143), (844, 148), (842, 164), (832, 176)], 27, .3, 4); purple, white = f.strands(PLUM*.8, PLUM*.35), f.strands(HAIR, 0x7b6f80, 0xf4eef0)
    f.cap([(0, 114), (34, 118), (60, 132), (92, 146), (126, 172), (180, 176)], 3, paint=f.combed(PLUM*.82, PLUM*.35, 30))
    for q in (-1, 1): f.hoop(31, 176, 834, 6, 1.8, BONE, sides=(q,)); f.drum(f'earring {q}', (q*31, 182, 834), (q*31, 206, 834), [(0, .4), (.35, 5), (1, .3)], 'face', f.crystal(0x7f9bd6), 'face', seg=6)
    f.cutout('brow gem', 'front', [(316, 80), (328, 106), (318, 134), (305, 106)], 787, 5, 'face', 'face', rise=4, paint=f.crystal(GLOW), n=16); f.rod('tiara', [(-29, 124, 806), (-16, 116, 790), (0, 122, 784), (16, 116, 790), (29, 122, 806)], [3, 4, 4, 4, 3], 'face', f.metal(BONE), section='face', head=True, seg=6)
    for i, x in enumerate((-22, -15, -8, 0, 8, 15, 22)):                       # swept up off the brow and back to the band
        f.lock([(x*1.05, 114, 796+abs(x)*.35), (x*1.2-2, 88-abs(x)*-.4, 788), (x*1.25, 64+abs(x)*.5, 812), (x*.9+2, 66+abs(x)*.4, 850), (x*.35+5, 96, 878)], [9, 14, 16, 14, 8], white, 'face', flat=.62, n=26)
    path = np.array([(5, 98, 876), (24, 66, 900), (62, 58, 930), (104, 76, 962), (136, 116, 984), (150, 166, 988), (160, 214, 988), (186, 254, 1004), (204, 300, 1016)], 'f'); tail = chain(f, ['mane0', 'mane1', 'mane2', 'mane3'], 'face', [(5, 98, 876), (62, 58, 930), (136, 116, 984), (160, 214, 988), (204, 300, 1016)], 'hair', 1, .9)
    for i, (dx, dy, dz, s, cut) in enumerate(((0, 0, 0, 1.2, 9), (-8, 14, 6, 1.1, 8), (10, -9, -5, 1.05, 7), (-14, 26, -6, 1., 7), (4, 8, 16, 1., 8), (16, 6, -14, .9, 6), (-4, 32, 12, .85, 7), (24, -4, 6, .7, 6))):
        grow = np.linspace(0, 1, 9)[:, None]; p = (path+np.array([dx, dy, dz])*np.clip(grow*3, 0, 1))[:cut]; h = (np.array([9, 17, 22, 23, 21, 17, 12, 7, 3])*s*.82)[:cut]; h[-1] = .4; f.lock([tuple(v) for v in p], list(h), purple if i in (3, 6) else white, tail, flat=.6, n=36)
    for p in ([(110, 72, 960), (150, 82, 980), (186, 100, 996)], [(140, 118, 984), (176, 142, 1000), (214, 140, 1012)], [(150, 170, 986), (140, 200, 984), (128, 226, 976)]): f.lock(p, [6, 5, .4], white, tail, n=10)
    f.add(torus('hair band', f.at(6, 97, 877), (.25, .35, -1), 15*f.k, 5*f.k, 18, 7, section='face', bones='face', paint=f.metal(BONE, 1.2)))
