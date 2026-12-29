from body import *
from arms import arms


def onto(fn, x, z, start=170., out=0.):
    """Drops points from the front onto a shape."""
    x, z = np.asarray(x, float), np.asarray(z, float); f = np.full(len(x), start)
    for _ in range(90): f = f-np.maximum(fn([x, f, z])-out, -3)*.7
    return f
HIPS = [(1012, 134, 92, 32, 0), (985, 138, 95, 32, 0), (940, 152, 106, 30, 0), (880, 173, 120, 26, 0), (838, 188, 126, 25, 0), (806, 190, 122, 26, 0)]
LEG = [(860, 92, 108, 28, 100), (790, 98, 122, 28, 106), (700, 96, 116, 27, 120), (600, 90, 108, 22, 136), (500, 84, 98, 10, 154), (420, 82, 90, -2, 170), (350, 86, 92, -14, 184), (290, 82, 88, -20, 194), (235, 78, 84, -24, 201), (204, 66, 72, -25, 205), (186, 54, 58, -25, 206)]
# folds, read off the drawing in its own coordinates: flat dark facets with raised bands between them
def pz(*L): return [((x-643)*1.0566, (1750-y)*1.0566) for x, y in L]
CREASE = px((553, 906, 640, 975, 8), (541, 948, 632, 975, 5), (750, 912, 645, 975, 8), (541, 1003, 632, 984, 6), (770, 996, 650, 981, 6), (578, 1042, 638, 988, 9), (702, 1025, 648, 988, 9), (712, 1180, 768, 1228, 5), (455, 940, 515, 912, 5), (825, 930, 775, 905, 5))
FACETS = [pz(*L) for L in (
    [(638, 995), (590, 1070), (524, 1160), (606, 1092), (637, 1046)], [(507, 1200), (487, 1248), (436, 1272), (462, 1231)],
    [(567, 1248), (487, 1317), (498, 1351), (521, 1403), (547, 1357), (580, 1306), (577, 1255)], [(456, 1306), (478, 1374), (493, 1403), (464, 1434), (424, 1443), (406, 1397), (411, 1363)], [(521, 1437), (437, 1466), (510, 1500), (534, 1460)], [(380, 1462), (398, 1517), (458, 1522), (427, 1486)],
    [(648, 1000), (672, 1072), (783, 1164), (690, 1056)], [(739, 1226), (807, 1254), (832, 1240), (827, 1317), (770, 1266)],
    [(698, 1258), (716, 1294), (801, 1346), (724, 1443), (708, 1431), (712, 1340), (686, 1288)], [(818, 1354), (848, 1357), (872, 1431), (842, 1483), (764, 1451), (793, 1408)], [(712, 1460), (793, 1506), (747, 1546), (730, 1511)])]
REAR = [pz(*L) for L in (
    [(640, 1000), (600, 1040), (505, 1062), (590, 1062), (636, 1046)], [(560, 1150), (480, 1230), (440, 1240), (500, 1190)], [(576, 1215), (500, 1290), (470, 1360), (560, 1318), (582, 1270)], [(425, 1275), (455, 1330), (440, 1400), (408, 1380)], [(548, 1360), (470, 1420), (520, 1450), (540, 1420)], [(390, 1420), (450, 1470), (520, 1492), (450, 1512), (392, 1490)],
    [(646, 1000), (690, 1040), (785, 1058), (700, 1066), (650, 1050)], [(720, 1160), (800, 1236), (842, 1244), (780, 1190)], [(702, 1225), (770, 1290), (815, 1372), (730, 1330), (700, 1290)], [(862, 1300), (826, 1340), (850, 1410), (872, 1385)], [(735, 1370), (815, 1425), (762, 1462), (742, 1430)], [(884, 1430), (820, 1476), (760, 1500), (830, 1520), (882, 1495)])]
# and on the outside of both legs, as forward and up
FLANK = [(48, 578), (-4, 552), (-52, 498), (4, 524)], [(62, 505), (12, 474), (-58, 424), (-14, 470)], [(44, 424), (-24, 396), (-88, 332), (-18, 354)], [(-92, 480), (-58, 446), (-72, 398), (-100, 432)], [(66, 352), (22, 338), (-42, 284), (16, 302)], [(32, 284), (-50, 262), (-98, 230), (-20, 246)]
def leg(P): return loft((np.abs(P[0]), P[1], P[2]), LEG, 2.2)
def pants0(P):
    d = su(loft(P, HIPS, 2.3), leg(P), 12); a = np.abs(P[0]); d = su(d, ell((a, P[1], P[2]), (78, -58, 866), (86, 66, 84)), 26); return d
def fold(P):
    x, f, z = P; a = np.full(np.shape(x), 1e9); b = a
    for q in FACETS: a = np.minimum(a, poly(x, z, q))
    for q in REAR: b = np.minimum(b, poly(x, z, q))
    a = np.minimum(a, strokes(x, z, CREASE)); e = np.full(np.shape(x), 1e9); q = np.array(sorted(LEG)); out = (np.abs(x)-np.interp(z, q[:, 0], q[:, 4]))/np.interp(z, q[:, 0], q[:, 1])
    for q in FLANK: e = np.minimum(e, poly(f, z, q))
    return np.minimum(np.where(f > SIDE(z), a, b)+14*ramp(np.abs(f-SIDE(z)), 16, 3), e+60*ramp(out, .62, .40))
def SIDE(z): return np.interp(z, [LEG[-1][0], 350, 700], [-22, -8, 14])
def pants(P):
    s = fold(P); a = np.abs(P[0]); z = P[2]; d = pants0(P)+17*ramp(s, 16, -20)-7*ramp(s, 48, 12); return ss(d, np.maximum(loft((a, P[1], z), [(150, 50, 55, -25, 206), (215, 50, 55, -25, 206)], 2.), z-214), 2)
def pants_c(P, n):
    x, f, z = P; a = np.abs(x); c = coat(PANT, len(x)); s = fold(P); lay(c, PANTL, .5*ramp(n[:, 2], .12, .3)*(z < 860)); lay(c, hexa('48437A'), .8*ramp(s, 6, -8)); lay(c, PANTD, .7*ramp(s, 3, -5)*np.maximum(ramp(n[:, 2], -.05, -.28), .75*ramp(np.minimum.reduce([strokes(x, z, CREASE), np.where(a < 40, 1., 99.)]), .5, -.5)*(f > 30))); lay(c, SEAM, .8*ramp(np.abs(x), 1.5, .7)*(z > 812)); lay(c, PANTD, .9*ramp(np.abs(line(a, z, [(100, 962), (150, 905), (176, 902)])), 1.8, .8)*(f > 30)); lay(c, PANTD, .8*ramp(np.abs(f-SIDE(z)), 1.4, .6)*(a > 100)*(z < 780)); lay(c, PANTD, .7*ramp(z, 200, 190))
    pk = np.abs(poly(a, z, [(40, 940), (112, 940), (112, 855), (76, 838), (40, 855)])); lay(c, PANTD, .9*ramp(pk, 1.6, .7)*(f < -30)); lay(c, hexa('48437A'), .8*ramp(-n[:, 0]*np.sign(x), .60, .78)*ramp(z, 806, 770)*ramp(z, 380, 520)); fly = line(x, z, [(18, 948), (18, 862), (4, 838)]); lay(c, PANTD, .8*ramp(fly, 1.5, .7)*(f > 40)); return c
def cargo(P):
    x, f, z = P; a = np.abs(x); out = np.maximum(120-a+.12*(790-z), -999); r = lambda f0, f1, z0, z1, k: np.sqrt(np.maximum(np.abs(f-(f0+f1)/2)-(f1-f0)/2+k, 0)**2+np.maximum(np.abs(z-(z0+z1)/2)-(z1-z0)/2+k, 0)**2)-k; d = pants0(P); side = np.interp(z, [500, 700, 790, 860], [154, 120, 106, 100])-a; b = si(d-19, np.maximum(r(-50, 90, 588, 770, 9), side), 5); fl = si(d-25, np.maximum(r(-56, 96, 722, 796, 8), side), 5); return np.minimum(b, fl)
def cargo_c(P, n):
    x, f, z = P; c = coat(PANT, len(x)); lay(c, PANTL, .6*ramp(n[:, 2], .4, .8)); lay(c, PANTD, ramp(np.abs(z-720), 3.2, 1.6)); lay(c, PANTD, .85*ramp(np.abs(f-20), 1.6, .8)*(z < 718)); e = np.minimum(np.minimum(np.abs(f+43), np.abs(f-83)), np.abs(z-595)); lay(c, PANTD, .8*ramp(e, 1.3, .6)*(z < 718)); lay(c, PANTD, .8*ramp(np.minimum(np.minimum(np.abs(f+49), np.abs(f-89)), np.abs(z-729)), 1.3, .6)*(z > 722)); return c
def belt(P): return si(np.abs(loft(P, HIPS, 2.3)-6)-5, np.abs(P[2]-980)-28, 3)
def belt_c(P, n): x, f, z = P; c = coat(LEATH, len(x)); lay(c, LEATHD, ramp(np.abs(np.abs(z-980)-22), 1.3, .6)); return c


# ---- boots, each turned out a little
def foot(P): return turn((np.abs(P[0]), P[1], P[2]), (207, -25, 0), rz=-20)
def outline(x, f, grow=0.):
    t = np.clip((f+14)/134, 0, 1); return np.hypot(x-3*t, f+14-134*t)-(44+11*t+grow)
def boot(P):
    q = foot(P); x, f, z = q; up = np.array([0, 0, 0]); toe = ell(q, (4, 110, 34), (50, 74, 47)); mid = cap(q, (0, 0, 62), (2, 86, 38), 45, 37); heel = ell(q, (0, -10, 58), (46, 52, 62)); shaft = loft(q, [(60, 47, 54, -2, 0), (105, 42, 48, 0, 0), (150, 46, 51, 0, 0), (180, 49, 54, 0, 0), (186, 55, 60, 0, 0), (212, 57, 62, 0, 0), (226, 54, 59, 0, 0)], 2.); d = su(su(toe, mid, 20), su(heel, shaft, 26), 22); tongue = cap(q, (1, 58, 110), (0, 50, 205), 20, 17); d = su(d, tongue, 9); cut = f-(100-.55*np.maximum(z-40, 0)-.012*x*x); d = d-3*ramp(cut, -1, 1.5)*(z < 90); d = d-2.6*ramp(np.minimum(np.abs(x-1)-22, 206-z), -1, 1.5)*(z > 78)*ramp(f, 40, 20)-2.6*ramp(np.abs(x-1)-22, -1, 1.5)*(z > 78)*ramp(f, 20, 40)*(z < 206); d = d-2.4*ramp(20-np.abs(x), -1, 1.5)*(f < -20)*(z > 40)*(z < 206); d = si(d, outline(x, f, -1), 5); return ss(np.maximum(d, 26-z), cap(q, (0, 0, 190), (0, 0, 260), 42, 46), 3)
def boot_c(P, n):
    x, f, z = foot(P); c = coat(BOOT, len(x)); lay(c, BOOTL, .55*ramp(n[:, 2], .35, .85)); lay(c, SEAM, ramp(np.abs(f-(100-.55*np.maximum(z-40, 0)-.012*x*x)), 1.8, .8)*(z < 88)*(z > 30)); lay(c, SEAM, .9*ramp(np.abs(f-(-22+.1*z)), 1.5, .7)*(z < 150)*(z > 34)); lay(c, BOOTL, .5*(z > 183)); lay(c, SEAM, ramp(np.abs(z-183), 2.2, 1.)); lay(c, SEAM, .9*ramp(np.abs(line(f, z, [(-60, 92), (-20, 104), (22, 78), (52, 34)])), 1.6, .8)*(np.abs(x) > 24)); lay(c, SEAM, .9*ramp(np.abs(np.abs(x-1)-22), 1.5, .7)*(f > 22)*(z > 78)); lay(c, hexa('8B7470'), .5*ramp(np.hypot((x-6)/24, (f-140)/18), 1, .6)*(z > 50)); return c
def eyelets(P):
    q = foot(P); d = np.full(np.shape(P[0]), 1e9)
    for k in range(7):
        z = 88+k*18
        for w in (24.5, -22.5): d = np.minimum(d, ell(q, (w, np.interp(z, [80, 110, 205], [85, 63, 57])-3, z), (4.2, 9, 4.2)))
    return np.maximum(d, boot(P)-2.6)
def sole(P):
    q = foot(P); x, f, z = q; d = si(outline(x, f, 3), np.abs(z-17)-16.5, 4); d = ss(d, np.maximum(np.abs(f-30)-15, z-19), 5); lug = np.maximum(np.abs((f+4) % 24-12)-3.4, np.maximum(z-9, 30-np.abs(x))); return ss(d, lug, 2)
def sole_c(P, n): x, f, z = foot(P); c = coat(hexa('241E20'), len(x)); lay(c, hexa('5A4C4E'), ramp(np.abs(z-28), 2.2, 1.)); return c
def laces():
    L = []
    for s in (1, -1):
        a = math.radians(-20); R = lambda p: np.array([s*(207+p[0]*math.cos(a)-p[1]*math.sin(a)*1.), -25+p[0]*math.sin(a)*1.+p[1]*math.cos(a), p[2]])
        for k in range(7):
            z = 88+k*18; f = np.interp(z, [80, 110, 205], [90, 74, 68]); w = 21; pts = []
            for u in np.linspace(-1, 1, 9): pts.append(R((u*w, f+4-7*u*u, z+u*9*(1 if k % 2 else -1))))
            L.append((spline(pts, 14), 3.1))
        for d in (1, -1): L.append((spline([R((0, 72, 202)), R((d*13, 82, 214)), R((d*25, 80, 200)), R((d*14, 78, 190)), R((0, 74, 200))], 16), 2.8)); L.append((spline([R((0, 72, 202)), R((d*10, 80, 184)), R((d*17, 82, 164))], 10), 2.6))
    tube('Laces', L, hexa('171315'), .3, sides=6)


# ---- arms and hands
ARM = [(180, 10, 1326), (250, 4, 1092), (292, 12, 1010), (360, 34, 868)]
CHAIN = [(166, 12, 1326, 36, 36), (205, 12, 1220, 38, 38), (218, 11, 1170, 42, 42), (232, 8, 1112, 42, 44), (248, 6, 1066, 40, 42), (268, 12, 1030, 44, 45), (286, 17, 996, 43, 43), (311, 23, 948, 36, 36), (339, 29, 898, 27, 29), (364, 34, 858, 21.5, 25)]
def watch(P):
    q = turn(P, (356, 33, 878), ry=26); ring = np.maximum(np.abs(np.hypot(q[0]/1., q[1]*.93)-27.5)-3, np.abs(q[2])-13); face = box(q, (28.5, 6, 0), (4.5, 16, 17), 3); return np.minimum(ring, face)-.8
def watch_c(P, n): q = turn(P, (356, 33, 878), ry=26); c = coat(hexa('1E1B1F'), len(P[0])); r = np.hypot(q[1]-6, q[2]); on = (q[0] > 32.2); lay(c, GOLD, ramp(r, 16, 15)*on); lay(c, hexa('E8E2D0'), ramp(r, 12.5, 11.5)*on); return c


# ---- metal and radio
def plate(name, shape, x, z, fn, thick, paint, ext, gloss=.7, metal=1., step=.9, lift=0.):
    f, rz = seat(fn, x, z); solid(name, lambda P: si(shape(P[0]-x, P[2]-z), np.abs(fn(P)-thick/2-lift)-thick/2, 1.2), (x-ext[0], f-25, z-ext[1]), (x+ext[0], f+25, z+ext[1]), step, paint, gloss, metal)
def front(P): return np.where(P[1] > 20, vest(P), 99.)
def extras():
    star = lambda u, v: np.minimum(poly(u, v, [(-27, 14), (-20, 27), (0, 24), (20, 27), (27, 14), (25, -10), (12, -27), (0, -36), (-12, -27), (-25, -10)]), np.minimum(np.hypot(u, v-31)-10, np.minimum(np.hypot(u-15, v-29)-7, np.hypot(u+15, v-29)-7)))
    def badge_c(P, n): u, v = P[0]-93, P[2]-1290; c = coat(GOLD, len(u)); r = np.hypot(u, v+2); lay(c, hexa('8A5A14'), ramp(np.abs(r-15), 1.8, .8)); lay(c, hexa('8A5A14'), ramp(np.abs(star(u, v)+4), 1.3, .6)); a = np.arctan2(u, v+2); lay(c, hexa('A06D1C'), ramp(np.abs(r-6-3*np.cos(a*5)), 1.8, .8)); return c
    base = lambda P: torso(P)-18.; plate('Badge', star, 93, 1290, base, 7, badge_c, (36, 48)); plate('Name plate', lambda u, v: np.maximum(np.abs(u)-34, np.abs(v)-8.5), -92, 1303, base, 4, lambda P, n: _name(P), (40, 14))
    solid('Buckle', lambda P: ss(si(np.abs(loft(P, HIPS, 2.3)-13)-4, np.maximum(np.abs(P[0])-29, np.abs(P[2]-980)-33), 3), np.maximum(np.abs(P[0])-19, np.abs(P[2]-980)-22), 2), (-36, 100, 940), (36, 160, 1020), 1.2, hexa('F0C04A'), .75, 1.); solid('Buckle bar', lambda P: si(np.abs(loft(P, HIPS, 2.3)-13)-2.5, np.maximum(np.abs(P[0]-3)-3, np.abs(P[2]-980)-24), 1.5), (-10, 100, 950), (12, 160, 1010), 1.2, hexa('C9B27A'), .7, 1.)
    rc = (132, 74, 1384); T = dict(rx=-14, rz=-12)
    def radio(P): q = turn(P, rc, **T); b = box(q, (0, 0, 0), (31, 17, 42), 9); b = ss(b, box(q, (0, 19, 4), (23, 5, 26), 3), 1.5); b = np.minimum(b, np.maximum(box(q, (0, 15.5, 4), (22, 2.5, 25), 1), -np.maximum(np.abs((q[2]+3) % 7-3.5)-1.4, 14-q[1]))); return su(np.minimum(b, box(q, (33, -2, 14), (3, 6, 14), 2)), box(q, (0, -14, -20), (16, 12, 20), 5), 4)
    def radio_c(P, n): q = turn(P, rc, **T); c = coat(hexa('2B2A2F'), len(P[0])); on = (np.abs(q[0]) < 23)*(np.abs(q[2]-4) < 26)*(q[1] > 11); lay(c, hexa('77747C'), on*1.); lay(c, hexa('1A191C'), on*ramp(np.abs((q[2]+3) % 7-3.5), 2, 1.2)); return c
    solid('Radio', radio, (85, 40, 1325), (180, 110, 1440), 1.4, radio_c, .5); solid('Aerial', lambda P: cap(P, (156, 62, 1400), (158, 54, 1462), 7.5, 5), (142, 40, 1390), (172, 80, 1474), 1.4, hexa('1D1C20'), .4)
    way_ = spline([(138, 92, 1346), (128, 132, 1300), (134, 146, 1240), (140, 138, 1150), (136, 128, 1080), (132, 128, 1030)], 420); t = np.arange(420)*.62; T_ = np.gradient(way_, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); u = np.cross(T_, [1., 0, 0]); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(T_, u); keep = np.maximum(front_at(way_)+7, way_[:, 1]); way_[:, 1] = keep; tube('Cord', [(way_+5.2*(np.cos(t)[:, None]*u+np.sin(t)[:, None]*v), 1.9)], hexa('2A282D'), .5, sides=6)
def front_at(W): return onto(lambda P: torso(P)-18, W[:, 0], W[:, 2], 260)
def _name(P): u, v = P[0]+92, P[2]-1303; c = coat(GOLD, len(u)); lay(c, hexa('6B4510'), ramp(np.maximum(np.abs(v)-2.4, np.abs(u)-24), .4, -.4)*(np.abs((u % 7)-3.5) > .9)); return c


def buckles(P):
    x, f, z = P; a = np.abs(x); d = np.maximum(np.abs(torso(P)-19)-4, poly(a, z, [(84, 1352), (118, 1352), (118, 1322), (84, 1322)])); return np.where(f > 0, d, np.maximum(np.abs(torso(P)-18)-5, poly(a, z, [(70, 1352), (108, 1352), (108, 1324), (70, 1324)])))-1


def everything(fine=1., parts='head upper lower'):
    s = fine
    if 'head' in parts:
        face.build(); hair(); earrings()
    if 'upper' in parts:
        solid('Shirt', shirt, (-310, -110, 980), (310, 170, 1450), 2.4*s, shirt_c, .22); solid('Shoulder patches', patches, (-310, -50, 1190), (310, 75, 1325), 1.4*s, patch_c, .3)
        solid('Chest', chest, (-125, -80, 1290), (125, 130, 1416), 1.8*s, chest_c, .38); solid('Collar', collar, (-115, -100, 1325), (115, 110, 1455), 1.6*s, collar_c, .22)
        solid('Vest', vest, (-200, -120, 1050), (200, 190, 1430), 2.0*s, vest_c, .25); solid('Webbing', web, (-120, -110, 1055), (120, 190, 1346), 1.6*s, web_c, .25); solid('Strap buckles', buckles, (-130, -130, 1310), (130, 150, 1365), 1.4*s, hexa('1D1B20'), .55)
        arms(); solid('Watch', watch, (310, -10, 835), (410, 80, 920), 1.3, watch_c, .6); base = lambda P: torso(P)-17.
        for i, (x, z, half) in enumerate(((-58, 1132, (34, 15, 54)), (62, 1132, (34, 15, 54)))): pouch(f'Vest pouch {i}', base, x, z, half, stud=False)
    if 'lower' in parts:
        solid('Trousers', pants, (-310, -140, 170), (310, 190, 1020), 2.4*s, pants_c, .2); solid('Cargo pockets', cargo, (-270, -80, 575), (270, 130, 810), 2.0*s, cargo_c, .2); solid('Belt', belt, (-180, -110, 940), (180, 170, 1020), 1.8*s, belt_c, .5)
        solid('Boots', boot, (-310, -110, 15), (310, 210, 235), 1.7*s, boot_c, .6); solid('Eyelets', eyelets, (-300, -40, 75), (300, 120, 210), 1.3, hexa('A08A5C'), .7, 1.); solid('Soles', sole, (-320, -120, -6), (320, 210, 42), 1.8*s, sole_c, .3); laces(); hip = lambda P: loft(P, HIPS, 2.3)-9
        for i, (x, z, half, back) in enumerate(((-88, 962, (34, 19, 54), 0), (-146, 955, (30, 22, 62), 0), (104, 964, (38, 20, 60), 0), (152, 955, (28, 21, 58), 0), (84, 972, (34, 20, 56), 1), (150, 962, (30, 20, 62), 1), (-98, 972, (32, 20, 52), 1), (-152, 962, (28, 20, 58), 1))): pouch(f'Belt pouch {i}', hip, x, z, half, bool(back))
    if 'upper' in parts: extras()
