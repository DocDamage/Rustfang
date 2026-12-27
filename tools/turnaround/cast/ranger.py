"""Ranger, trail hound. Drawn on all fours; here he stands up on his hind legs with his pack on his back."""
from night import *

SHEET, GROUND = '13_Drivers.png', 956
PAGE = dict(cols=[(50, 165, 275, 30), (672, 900, 1224, 54), (1274, 1385, 1494, 34)], feet=456, under=True)
TAN, SADDLE, EAR, RED, PACK, PEN = rgb(0xb56e34), rgb(0x3f3c40), rgb(0x4c4144), rgb(0x9f3a34), 0xb8672a, 0x35200f
UP, BACK = 36, 150

def build(sheet):
    f = Person(sheet, 'ranger', .00212); f.axis_of_head(278, 1898, 0, -36); fur = pelt(f, TAN, PEN, 7., light=0xdb9a58); dark = pelt(f, SADDLE, 0x17151a, 7., light=0x6a6468); two = f.cloth(RED, .6, 8)
    trunk = [(370, 208, 338, 806, 946), (400, 170, 376, 794, 976), (440, 142, 404, 790, 1002), (490, 128, 416, 792, 1014), (545, 126, 414, 800, 1016), (600, 132, 408, 814, 1012), (650, 146, 396, 838, 1006), (695, 176, 366, 866, 988)]
    row = lambda t: f.ground-t.P[..., 1]/f.k; px = lambda t: np.abs(t.P[..., 0])/f.k
    f.pose(trunk, arm=[('top', 176, 640, 38), ('shoulder', 176, 668, 43), (182, 724, 38), ('elbow', 187, 766, 35), (194, 806, 34), (198, 846, 33), ('wrist', 196, 872, 34)], arm_side=[(915, 640, 48), (915, 668, 48), (912, 724, 42), (908, 766, 40), (904, 806, 40), (900, 846, 42), (890, 872, 44)], arm_top=408,
           leg=[('hip', 176, 640, 34), (178, 695, 42), ('knee', 184, 760, 36), (194, 810, 34), (198, 855, 33), ('ankle', 195, 880, 37), (184, 904, 55), (180, 928, 60), (180, 954, 60)], leg_side=[(640, 864, 966), (695, 868, 958), (760, 868, 950), (810, 864, 946), (855, 852, 945), (880, 832, 938), (904, 796, 930), (928, 774, 925), (954, 772, 922)],
           neck=382, chin=370-UP, crown=162-UP, head_col=745+BACK, face_col=770+BACK, shoulder_col=904, waist=560, hip=640, arm_x=160, leg_x=84, chest=480, loose=('leg', 'arm'))
    w = f.trunk_weights(); art = f.art(turn=60, heal=[('front', [(110, 380), (205, 380), (205, 470), (160, 470)], TAN), ('front', [(345, 380), (430, 380), (400, 470), (345, 470)], TAN)])
    back_ = lambda t: np.cos(t.get('angle')) < -.2; plain_ = lambda t: (row(t) < 492) | (back_(t) & (row(t) < 446)); coat = lambda t: np.where((back_(t) & (row(t) < 560))[..., None], dark(t), fur(t))
    f.torso(grown(art, coat, lambda t: ~plain_(t))); nape(f, [(0, 440, 890), (0, 384, 884), (0, 324, 880), (0, 262, 880)], [84, 68, 60, 54], coat); f.arms(turn=54, joint=TAN); f.legs(paint=f.art(turn=56), tuck=1., side_find=False); f.hands(2.0, TAN, wide=.98, paint=fur, claw=(20, 0x2c2422))
    for q in (-1, 1):
        j = (q+1)//2; claws(f, f'toe claw {q}', [(q*(f.leg_x+u), 940, z) for u, z in ((-40, 792), (-14, 780), (13, 780), (40, 792))], 24, 6, f'foot{j}', 0x2c2422, curl=(0, -.6, .3), out=(0, .1, 1))
        # Harness: over the shoulder to the lamp, round the ribs, and down the back
        f.rod(f'harness {q}', f.lie(f.body, 'front', [(272+q*126, 416), (272+q*98, 462), (272+q*62, 504), (272+q*22, 524)], 7), [16]*4, w, two, flat=.28, n=22); f.rod(f'harness back {q}', f.lie(f.body, 'back', [(1896+q*112, 416), (1896+q*92, 470), (1896+q*82, 560), (1896+q*80, 640)], 7), [14]*4, w, two, flat=.28, n=22); x, y, z = f.lie(f.body, 'front', [(272+q*92, 470)], 15)[0]; box(f, f'harness buckle {q}', (x, y, z), (17, 15, 5), w, f.metal(0xc0a468, 1.4)); box(f, f'harness slot {q}', (x, y, z-4), (9, 8, 4), w, two)
        bag(f, f'pannier {q}', (q*78, 560, 1058), (66, 82, 46), PACK, w)
    f.drape('girth', f.body, 584, 616, w, out=8, thick=6, lining=0x3a1512, seg=52, step=7, paint=two); x, y, z = f.lie(f.body, 'front', [(272, 600)], 18)[0]; box(f, 'girth buckle', (x, y, z), (22, 18, 5), w, f.metal(0xc0a468, 1.4)); f.rod('breast strap', f.lie(f.body, 'front', [(273, 550), (273, 590)], 8), [15]*2, w, two, flat=.28, n=8)
    x, y, z = f.lie(f.body, 'front', [(275, 532)], 4)[0]; dial(f, 'lamp', (x, y, z+8), (x, y, z-26), 43, w, lamp, 0xb08a48)
    # A coil of rope over the pack
    for i, (dy, r, z) in enumerate(((0, 112, 1030), (-17, 118, 1040), (-32, 110, 1030), (-12, 96, 1062), (12, 104, 1052))): speckle(f, f'coil {i}', [(r*np.sin(a), 440+dy-26*np.cos(a)*(.4+.2*i), z-34*np.cos(a)) for a in np.linspace(-np.pi, np.pi, 17)], 11, 'chest')
    speckle(f, 'coil tie', [(6+22*np.sin(a)*.5, 432-40*np.cos(a), 1066-26*np.sin(a)) for a in np.linspace(-np.pi, np.pi, 11)], 10, 'chest')
    def brush(t): v = t.get('along')[..., None]; return dark(t)*(1-smooth((v-.3)/.3))+fur(t)*smooth((v-.3)/.3)
    tail_of(f, 'tail', [(0, 664, 988), (0, 700, 1040), (0, 756, 1078), (0, 820, 1098), (0, 868, 1108)], [20, 26, 28, 20, .6], 'hips', brush, 'hair', 1, .6, 3, n=34); head(ahead(f, BACK, UP), fur, dark); return f

def lamp(x, y):
    r = np.hypot(x, y); c = np.broadcast_to(rgb(0xf4ecd8), (*x.shape, 3)); c = ink.over(c, rgb(0xb9b4a6), ink.cover(np.abs(np.modf(np.arctan2(x, y)*4/np.pi+50)[0]-.5)-.06, .04)*(r > .3)); return ink.over(ink.over(c, rgb(0xffffff), ink.cover(r-.3, .04)), INK, ink.cover(.93-r, .03))

def speckle(f, name, pts, half, bones):
    c0, c1 = rgb(0xa8463c), rgb(0xe8d6c4)
    def paint(t): v = t.get('along')*len(pts)*1.6; a = t.get('angle')*2/np.pi; g = np.modf(np.abs(np.sin(np.floor(v+a*.5)*12.9+np.floor(a)*78.2)*437.5))[0]; c = np.where((g > .72)[..., None], c1, c0); return ink.over(c, INK, ink.cover(.45-np.abs(np.modf(v+a*.5+50)[0]-.5), .03)*.7)
    return f.rod(name, pts, [half]*len(pts), bones, paint, n=5*len(pts), seg=10)

def bag(f, name, c, r, color, bones):
    x, y, z = c; a, b, d = r; skin = f.cloth(color, .58, 9); box(f, name, c, r, bones, skin, n=13, seg=24); box(f, name+' flap', (x, y-b*.45, z+d*.35), (a*1.05, b*.58, d*.8), bones, f.cloth(hexed(color)*1.12, .58, 9), n=13, seg=24)
    for s in (-1, 1): box(f, f'{name} strap {s}', (x+s*a*.45, y+b*.1, z+d*1.14), (a*.12, b*.6, d*.16), bones, f.cloth(0x4a3a34, .5, 6), n=7, seg=12); f.add(torus(f'{name} buckle {s}', f.at(x+s*a*.45, y+b*.18, z+d*1.32), (0, 0, 1), a*.18*f.k, a*.05*f.k, 4, 6, bones=bones, paint=f.metal(0xc0a468, 1.4)))

def head(f, fur, dark):
    H = [(162, 26, 700, 782), (174, 46, 672, 806), (194, 64, 650, 826), (220, 73, 640, 836), (248, 76, 640, 834), (278, 73, 644, 820), (308, 66, 652, 798), (336, 54, 664, 780), (356, 34, 680, 756)]
    f.head(H, TAN, eyes=[(240, 186, 13, 10), (317, 186, 13, 10)], turn=60, density=2.8, brow=9, area=ALL, side_area=ALL, back=ALL, heal=[('side', [(690, 200), (850, 200), (850, 470), (680, 470)], TAN)])
    snout(f, 'muzzle', [(0, 262, 676), (0, 272, 632), (0, 280, 592), (0, 276, 562), (0, 270, 550)], [50, 47, 42, 30, 12], TAN, paint=f.planar(), flat=1.02, n=26, seg=20, density=1.9)
    for q in (-1, 1): f.blob(f'jowl {q}', (q*24, 322, 612), (21, 44, 48), 'face', f.planar(), 'face', n=13, seg=20, density=1.6); f.rod(f'brow {q}', [(q*14, 200, 650), (q*36, 192, 644), (q*58, 206, 658)], [6, 8, 5], 'face', fur, section='face', seg=8, n=12, flat=.7)
    f.rod('lower jaw', [(0, 330, 700), (0, 346, 660), (0, 350, 620), (0, 344, 600)], [30, 27, 20, 8], 'jaw', f.cloth(TAN*.8, .6, 7), section='face', seg=14, n=14, flat=.6, up=(0, 1, .2)); f.blob('nose', (4, 256, 552), (28, 21, 20), 'face', wet(f, 0x35323a, 0x9a96a0, (0, 246), 3.4), 'face', n=11, seg=18, density=1.8)
    for q in (-1, 1): lop(f, f'ear{(q+1)//2}', q, [(q*62, 208, 752), (q*86, 236, 748), (q*104, 296, 742), (q*112, 360, 736), (q*106, 414, 730), (q*92, 446, 728), (q*84, 456, 728)], [20, 32, 44, 48, 42, 24, 3], TAN*.92, EAR, 0x1e1614, up=(q*.75, .2, .7), n=34)
