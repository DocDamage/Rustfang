"""The Boiler Wraith, what the river gave back of Captain Soot."""
from night import *

SHEET, GROUND = '01_Drivers.png', 1056
PAGE = dict(cols=[(26, 226, 400, 492), (772, 915, 1118, 492), (1126, 1316, 1502, 492)], feet=998)
RAG, BONE, RUST, EMBER = rgb(0x4a4341), rgb(0xc9a35c), 0x7a5340, rgb(0xffa21e)

def build(sheet):
    f = Person(sheet, 'whistlestop', .00212); f.axis_of_head(446, 1940); iron = 0x4d4340
    trunk = [(330, 396, 486, 1020, 1180), (360, 356, 528, 992, 1215), (400, 338, 548, 976, 1235), (450, 336, 550, 982, 1240), (500, 340, 545, 1000, 1232), (545, 338, 548, 1010, 1228), (600, 326, 558, 1014, 1232), (650, 316, 568, 1016, 1236), (690, 326, 558, 1030, 1226)]
    f.pose(trunk, arm=[('top', 296, 306, 30), ('shoulder', 280, 345, 46), (246, 415, 46), ('elbow', 214, 485, 42), (186, 545, 40), (172, 590, 34), ('wrist', 164, 628, 30)],
           others={'left': [(588, 306, 30), (602, 345, 46), (640, 415, 46), (668, 485, 42), (680, 545, 40), (690, 590, 33), (700, 628, 30)]},
           leg=[('hip', 366, 670, 62), (350, 740, 64), ('knee', 328, 800, 68), (314, 860, 66), (298, 905, 58), ('ankle', 295, 950, 56), (274, 990, 82), (262, 1055, 92)],
           leg_others={'left': [(504, 670, 62), (516, 740, 64), (532, 800, 68), (546, 860, 64), (548, 905, 58), (548, 950, 56), (568, 990, 82), (578, 1055, 94)]},
           leg_side=[(670, 1030, 1232), (740, 1050, 1240), (800, 1080, 1262), (860, 1116, 1276), (905, 1138, 1268), (950, 1126, 1268), (985, 1056, 1272), (1055, 1036, 1274)],
           neck=320, chin=330, crown=158, head_col=1010, face_col=1050, shoulder_col=1110, waist=548, hip=640, arm_x=176, leg_x=100)
    w = f.trunk_weights(); f.torso(f.art(side='lit')); f.neck(40, 1010, 1110, 0x3a3331, paint=f.ringed(0x4a4240, .5, 7)); f.arms(paint=f.cloth(RAG*.95, .55, 9)); f.legs(); f.hands(2.35, 0x5a504c, paint=f.ringed(0x625650, .55, 5), claw=(58, 0xb8622c), wide=.92)
    for q in (-1, 1): f.cuff('arm', q, 594, 622, 6, 3, 'shackle', paint=f.metal(RUST)); f.cuff('leg', q, 882, 908, 7, 3, 'boot strap'); f.cuff('leg', q, 930, 952, 6, 4, 'boot strap low')
    # Ribs over the firebox stand off the drawing
    for i, y in enumerate((388, 422, 455, 490)):
        for q in (-1, 1): f.rod(f'rib {i} {q}', f.lie(f.body, 'front', [(441+q*u, y+v) for u, v in ((12, 8), (45, 11), (78, 4), (98, -10))], 6), [6, 7.5, 7, 5], w, f.metal(RUST, 1.3), seg=7, n=14)
    f.rod('breastbone', f.lie(f.body, 'front', [(441, y) for y in (360, 400, 450, 505, 540)], 8), [9, 10, 10, 11, 8], w, f.metal(RUST, 1.3), n=14)
    f.drape('belt', f.body, 552, 590, 'hips', out=8, thick=7, lining=0x2b211c, seg=44, step=7, paint=f.metal(RUST, 1.25)); f.add(torus('belt wheel', f.at(20, 574, 1000), (0, 0, 1), 28*f.k, 5*f.k, 26, 7, bones='hips', paint=f.metal(0xa87c3a, 1.4)))
    for i in range(6): a = np.pi*i/3; f.rod(f'belt spoke {i}', [(20, 574, 1000), (20+27*np.sin(a), 574-27*np.cos(a), 1000)], [4, 3], 'hips', f.metal(0xa87c3a), seg=5, n=3)
    f.blob('belt hub', (20, 574, 996), (8, 8, 6), 'hips', f.metal(0xa87c3a, 1.4), n=6, seg=10)
    # Rags: a long coat, a cape over it and torn strips along every edge
    cloth = chain(f, ['coat0', 'coat1', 'coat2'], 'hips', [(0, 640, 1230), (0, 730, 1262), (0, 820, 1300), (0, 900, 1330)], 'cloth', 1, .8)
    L = f.profile([(400, 336, 550, 990, 1262), (560, 300, 586, 1002, 1290), (680, 250, 634, 1012, 1322), (780, 214, 668, 1016, 1346), (880, 186, 692, 1016, 1364)]); art = f.art(turn=56, heal=[('back', [(1880, 260), (2040, 260), (2040, 490), (1880, 490)], RAG*.9), ('back', [(1900, 700), (2010, 700), (1990, 980), (1920, 980)], RAG*.8)]+[('side', [(1090, 540), (1170, 540), (1170, 640), (1140, 700), (1150, 800), (990, 800), (990, 680), (1060, 600)], RAG*.95)])
    f.drape('coat', L, 400, ragged(-180, 180, 47, 760, 896, 3), f.coat_weights(880, .5, cloth), opening=[(400, 334, 552), (560, 330, 556), (700, 372, 500), (890, 402, 476)], lining=0x231d1d, trim=0x9a5a34, thick=5, seg=92, step=13, paint=art, density=1.2)
    C = f.profile([(276, 384, 506, 1040, 1196), (300, 340, 546, 1020, 1240), (330, 288, 596, 1004, 1268), (380, 236, 650, 990, 1290), (450, 196, 690, 984, 1306), (560, 158, 726, 984, 1322)]); cw = f.cape_weights(.62)
    f.drape('cape', C, 280, ragged(-180, 180, 39, 436, 566, 8), cw, opening=[(276, 402, 486), (330, 352, 536), (400, 334, 552), (570, 316, 566)], lining=0x231d1d, trim=0x9a5a34, thick=5, seg=84, step=12, paint=art, density=1.2)
    f.drape('cape top', C.grown(9), 278, ragged(-180, 180, 33, 350, 430, 5), f.cape_weights(.4), opening=[(276, 398, 490), (330, 344, 542), (440, 318, 564)], lining=0x231d1d, trim=0x9a5a34, thick=5, seg=70, step=11, paint=f.art(turn=56), density=1.1)
    strip = f.folds(RAG, .5, 2.)
    fringe(f, 'cape rag', around(238, 470, 1010, 1310, 19), 84, 14, 26, cw, strip, 4, .3); fringe(f, 'coat rag', around(200, 800, 1030, 1340, 19), 92, 16, 24, f.coat_weights(880, .5, cloth), strip, 6, .12)
    for q in (-1, 1): fringe(f, f'sleeve rag {q}', [(q*(f.arm_x+36*np.sin(a)), 505, 1110-40*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 9)], 74, 14, 9, f'hand{(q+1)//2}', strip, 9+q, .3)
    f.fur('collar rag', around(76, 306, 1040, 1200, 15), (1, .7), 42, 11, 20, 'chest', strip, rows=1, droop=.4)
    # The boiler he carries
    brass, hot = f.metal(0xa87630, 1.45), ember(f)
    f.drum('boiler', (0, 262, 1330), (0, 478, 1330), [(0, 40), (.05, 50), (.26, 56), (.4, 58), (.42, 64), (.47, 64), (.49, 52), (.76, 52), (.78, 66), (.92, 66), (.95, 40), (1, 20)], 'chest', lambda t: np.where(((t.get('along') > .49) & (t.get('along') < .77))[..., None], hot(t), brass(t)), seg=28, up=(0, 0, 1)); f.blob('boiler dome', (0, 262, 1330), (40, 30, 40), 'chest', brass)
    for i in range(12): a = 2*np.pi*i/12; f.rod(f'grate {i}', [(56*np.sin(a), 362, 1330-56*np.cos(a)), (56*np.sin(a), 432, 1330-56*np.cos(a))], [5, 5], 'chest', f.metal(0x5a4038), seg=6, n=2)
    for q in (-1, 1): f.rod(f'boiler pipe {q}', [(q*50, 352, 1338), (q*64, 330, 1342), (q*66, 250, 1342), (q*60, 206, 1336), (q*34, 194, 1326), (q*20, 210, 1318), (q*18, 240, 1318)], [9]*7, 'chest', brass, seg=10, n=26)
    f.add(torus('boiler wheel', f.at(30, 340, 1396), (.2, 0, -1), 24*f.k, 4*f.k, 20, 6, bones='chest', paint=brass)); f.rod('strap', [(0, 330, 1250), (0, 380, 1290)], [26, 26], 'chest', f.metal(RUST), n=3)
    ring = f.ringed(0x6a4a3c, .5, 26); tail_of(f, 'tail', [(20, 690, 1240), (30, 720, 1330), (50, 770, 1420), (90, 850, 1478), (150, 930, 1490), (210, 985, 1440), (240, 1014, 1370)], [20, 19, 17, 15, 12, 9, 3], 'hips', ring, 'hair', 1, .7, 4, n=44)
    head(f, brass); return f

def ember(f):
    """Coals behind bars: bright low down, dark above."""
    def paint(t):
        P = t.P/f.k; v = .5+.5*np.sin(P[..., 0]*.21+np.sin(P[..., 1]*.17)*2)*np.cos(P[..., 1]*.13+P[..., 2]*.2); return ink.over(ink.over(np.broadcast_to(rgb(0xd8480c), t.P.shape), EMBER, np.clip(v*2-.5, 0, 1)), rgb(0xffe27a), np.clip(v*3-2.1, 0, 1))
    return paint

def head(f, brass):
    H = [(160, 20, 1000, 1052), (170, 40, 986, 1062), (185, 52, 976, 1068), (205, 60, 966, 1070), (225, 62, 954, 1068), (243, 58, 940, 1062), (262, 48, 922, 1050), (282, 36, 904, 1030), (300, 28, 895, 1006), (318, 26, 894, 976), (332, 20, 906, 952), (342, 9, 918, 940)]
    f.head(H, BONE*.95, eyes=[(411, 229, 16, 12), (482, 229, 16, 12)], mouth=dict(x=[424, 434, 446, 458, 468], y=[316, 322, 324, 322, 316], fangs=1, gap=5, drop=16, teeth=0xe0c890), turn=54, density=2.8, area=ALL, side_area=[(890, 160), (1070, 160), (1070, 270), (1040, 270), (985, 275), (960, 300), (950, 350), (890, 350)])
    for q in (-1, 1):
        f.blob(f'eye glow {q}', (q*36, 229, 968), (13, 11, 10), 'face', lambda t: ink.over(np.broadcast_to(EMBER, t.P.shape), rgb(0xd83a10), (t.N[..., 2] < .55).astype('f')), 'face', n=8, seg=12, density=2)
        for i, (y, a, b, l) in enumerate(((290, 14, 20, 100), (298, 4, 60, 112), (306, 24, 70, 96), (314, 50, 60, 84))): f.rod(f'whisker {q} {i}', [(q*22, y, 912), (q*(22+l*.5), y+a*.4, 900), (q*(22+l), y+a+b*.3, 890-b*.3)], [1.6, 1.2, .5], 'face', f.flat(0xb09468), section='face', seg=5, n=9)
        f.drum(f'filter {q}', (q*44, 298, 1000), (q*70, 302, 996), [(0, 26), (.3, 30), (.8, 30), (1, 24)], 'jaw', f.metal(0x7a6a4c, 1.4), 'face', seg=18); f.drum(f'filter hub {q}', (q*70, 302, 996), (q*76, 302, 995), [(0, 9), (1, 7)], 'jaw', brass, 'face', seg=10)
        f.rod(f'hose {q}', [(q*66, 306, 1006), (q*72, 330, 1050), (q*66, 310, 1090), (q*54, 262, 1088), (q*44, 212, 1070)], [11]*5, 'face', f.ringed(0x4d4340, .5, 14), section='face', n=30, seg=9)
        f.rod(f'axle {q}', [(q*46, 206, 1052), (q*86, 192, 1080), (q*120, 180, 1120)], [13, 12, 12], 'face', f.ringed(0x8a6448, .55, 7), section='face', n=14, seg=9)
        f.rod(f'horn pipe {q}', [(q*26, 180, 1036), (q*42, 158, 1042), (q*58, 142, 1050)], [12, 12, 14], 'face', f.ringed(0x8a6448, .55, 5), section='face', n=10, seg=9)
        wheel(f, f'paddle wheel {q}', (q*160, 152, 1150), (q*.5, .06, -1), 92, 58, 'face', spokes=14, paddles=14)
    f.drum('valve', (0, 172, 1040), (0, 140, 1046), [(0, 18), (.5, 14), (.6, 20), (1, 18)], 'face', brass, 'face', up=(0, 0, 1), seg=14); f.fur('nape rag', [(-60, 262, 1070), (0, 262, 1110), (60, 262, 1070)], (1, 1), 60, 14, 12, 'neck', f.folds(RAG, .5, 2.), section='face', rows=2)
