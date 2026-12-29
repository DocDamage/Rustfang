from hair import *
SHIRT, SHIRTD, PANT, PANTD, PANTL, VEST, VESTL, VESTD, LEATH, LEATHD, GOLD, BOOT, BOOTL, SEAM = map(hexa, ('2F4A93', '1B2A5C', '5D5891', '353058', '7C76B4', '35333F', '625E70', '1A1820', '5A3A2C', '2A1914', 'F4B52C', '2E2A33', '625C6C', '1A1B33'))


def loft(P, prof, p=2.4, mid=0.):
    """A body along z: rows of (z, half width, half depth, centre forward, centre sideways)."""
    x, f, z = P; q = np.array(sorted(prof)); at = lambda k: np.interp(z, q[:, 0], q[:, k])
    def soft(k): return (at(k)+np.interp(z-14, q[:, 0], q[:, k])+np.interp(z+14, q[:, 0], q[:, k]))/3
    w, d, c, s = (soft(k) for k in (1, 2, 3, 4)); r = (np.abs((x-s)/w)**p+np.abs((f-c)/d)**p+1e-9)**(1/p); return np.maximum((r-1)*np.minimum(w, d), np.maximum(z-q[-1, 0], q[0, 0]-z))
def poly(u, v, pts):
    """Signed distance to an outline drawn flat."""
    p = np.array(pts, float); d = np.full(np.shape(u), 1e9); s = np.ones(np.shape(u))
    for a, b in zip(p, np.roll(p, 1, 0)):
        e = b-a; wu, wv = u-a[0], v-a[1]; t = np.clip((wu*e[0]+wv*e[1])/(e@e), 0, 1); d = np.minimum(d, (wu-e[0]*t)**2+(wv-e[1]*t)**2); c1, c2, c3 = v >= a[1], v < b[1], e[0]*wv > e[1]*wu; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s*np.sqrt(d)
def line(u, v, pts):
    d = np.full(np.shape(u), 1e9)
    for a, b in zip(pts[:-1], pts[1:]): a, b = np.array(a, float), np.array(b, float); e = b-a; t = np.clip(((u-a[0])*e[0]+(v-a[1])*e[1])/(e@e), 0, 1); d = np.minimum(d, np.hypot(u-a[0]-e[0]*t, v-a[1]-e[1]*t))
    return d
def strokes(u, v, L):
    """Folds as an inker draws them: lines that swell in the middle. Negative inside."""
    d = np.full(np.shape(u), 1e9)
    for x0, y0, x1, y1, w in L: e = np.array([x1-x0, y1-y0], float); t = np.clip(((u-x0)*e[0]+(v-y0)*e[1])/(e@e), 0, 1); d = np.minimum(d, np.hypot(u-x0-e[0]*t, v-y0-e[1]*t)-w*np.sin(np.pi*np.clip(t*.96+.02, 0, 1))**.8)
    return d
def px(*L): return [((a-643)*1.0566, (1750-b)*1.0566, (c-643)*1.0566, (1750-d)*1.0566, w) for a, b, c, d, w in L]
def coat(base, n): return np.broadcast_to(base, (n, 3)).copy()
def lay(c, col, w): c[:] = c*(1-w[:, None])+col*w[:, None]


TORSO = [(985, 134, 90, 34, 0), (1050, 122, 82, 38, 0), (1120, 122, 90, 42, 0), (1200, 130, 101, 42, 0), (1275, 146, 100, 32, 0), (1330, 146, 82, 18, 0), (1375, 118, 66, 8, 0), (1408, 70, 58, 6, 0), (1440, 56, 53, 8, 0)]
def torso(P): return loft(P, TORSO, 2.3)
SH, HEM = np.array([168, 12, 1334.]), np.array([234, 12, 1158.])
def sleeve(P): M = (np.abs(P[0]), P[1], P[2]); d = cap(M, SH, HEM+(HEM-SH)*.12, 54, 60, 1.); ax = (HEM-SH)/np.linalg.norm(HEM-SH); h = sum((M[i]-HEM[i])*ax[i] for i in range(3)); return d, h
def shirt(P):
    x, f, z = P; d, h = sleeve(P); d = si(d, h, 5); d = ss(d, np.maximum(cap((np.abs(x), f, z), SH, HEM+(HEM-SH)*.3, 48, 54), -h-26), 3); d = su(torso(P), d, 34); d = su(d, cap((np.abs(x), f, z), (58, 6, 1378), (166, 12, 1352), 34, 40), 22); s = strokes(np.abs(x), z, FOLD_S); d = d+6*ramp(s, 12, -8)-1.5*ramp(s, 26, 10)
    neck = np.maximum(poly(x, z, [(-60, 1460), (60, 1460), (36, 1385), (3, 1318), (-3, 1318), (-36, 1385)]), 20-f); d = ss(d, neck, 3); return ss(d, cap(P, (0, 4, 1360), (0, 6, 1480), 47, 50), 3)
FOLD_S = [(150, 1290, 196, 1196, 5), (168, 1262, 214, 1178, 4), (142, 1238, 178, 1180, 4), (238, 1268, 258, 1190, 4), (128, 1040, 60, 1022, 5), (118, 1062, 80, 1016, 4), (30, 1012, 62, 1046, 4)]
def shirt_c(P, n):
    x, f, z = P; a = np.abs(x); c = coat(SHIRT, len(x)); s = strokes(a, z, FOLD_S); lay(c, SHIRTD, .55*ramp(s, 3, -4)); d, h = sleeve(P); on = (a > 170)*(d > -6); lay(c, SEAM, ramp(np.abs(h+22), 1.6, .8)*on); lay(c, SHIRTD, ramp(h, -5, -2.5)*on)
    lay(c, SEAM, ramp(np.abs(x-2), 1.4, .6)*(z < 1316)*(f > 60)); return c
def patches(P):
    x, f, z = P; a = np.abs(x); d, h = sleeve(P); s = poly(f-10, z-1262, SHIELD); return si(np.abs(d-1.2)-2.2, np.maximum(s, 6+SH[0]+(SH[2]-z)*(HEM[0]-SH[0])/(SH[2]-HEM[2])-a), 1.2)
SHIELD = [(-44, 42), (-26, 48), (0, 45), (26, 48), (44, 42), (42, 0), (26, -34), (0, -56), (-26, -34), (-42, 0)]
def patch_c(P, n):
    x, f, z = P; s = poly(f-10, z-1262, SHIELD); c = coat(GOLD, len(x)); lay(c, hexa('1D2A5E'), ramp(s, -5, -6)); lay(c, GOLD, ramp(s, -9, -10)); lay(c, hexa('C9D4E6'), ramp(s, -12, -13)); r = np.hypot(f-10, z-1258); lay(c, hexa('D59B35'), ramp(r, 15, 14)); lay(c, hexa('8F5E1D'), ramp(np.abs(r-9), 1.5, .8)); lay(c, hexa('1D2A5E'), ramp(np.abs(z-1295), 4.5, 3.8)*ramp(np.abs(f-10), 28, 27)); return c
COL = [(49, 1428), (72, 1430), (104, 1388), (86, 1362), (40, 1346), (33, 1364)]
def collar(P):
    x, f, z = P; a = np.abs(x); neck = loft(P, [(1360, 70, 66, 6, 0), (1396, 60, 58, 5, 0), (1440, 53, 52, 7, 0), (1450, 53, 52, 8, 0)], 2.); band = np.maximum(np.abs(neck-2)-3.2, np.maximum(z-1429, 1385-z)); band = np.maximum(band, -np.maximum(a-48, 12-f))
    fold = np.maximum(np.abs(su(torso(P), neck, 22)-8)-3.2, np.maximum(poly(a, z, COL), 5-f)); back = np.maximum(np.abs(loft(P, [(1360, 82, 78, 0, 0), (1445, 55, 54, 7, 0)], 2.)-3)-3, np.maximum(np.maximum(z-1430, 1376-z), f-12)); return np.minimum(su(fold, back, 6), band)-.8
def collar_c(P, n): x, f, z = P; c = coat(hexa('3C5BB0'), len(x)); s = poly(np.abs(x), z, COL); lay(c, SHIRTD, ramp(np.abs(s+5), 1.2, .5)*(f > 5)); lay(c, SHIRTD, .8*(n[:, 2] < -.5)); return c


# ---- vest
def vest(P):
    x, f, z = P; a = np.abs(x); front = f > 32; body = torso(P)-ramp(z, 1050, 1100)*2-15; top = np.where(front, np.where(a < 74, 1296, 1420), np.where(a < 66, 1352, 1420)); cut = np.maximum(z-top, 1064-z); hole = np.maximum(np.maximum(ell(P, (np.sign(x)*190, 12, 1296), (76, 104, 122)), 0*x-9), -999); plate = np.maximum(np.maximum(a-112, np.abs(z-1180)-108), -999.); body = body-4.5*ramp(plate, 3, -3); d = si(body, cut, 6); d = ss(d, hole, 6)
    d = ss(d, np.maximum(np.maximum(a-74, 1292-z), 32-f), 6); return np.maximum(d, -(torso(P)-3))
def vest_c(P, n):
    x, f, z = P; a = np.abs(x); c = coat(VEST, len(x)); lay(c, VESTL, .5*ramp(n[:, 2], .5, .9)); lay(c, VESTD, ramp(np.abs(x-1), 1.6, .8)*(f > 60)*(z < 1290)); lay(c, VESTD, ramp(np.abs(a-104), 1.4, .7)*(z > 1080)*(z < 1290)); lay(c, VESTD, ramp(np.abs(z-1284), 1.3, .6)*(a < 100)); lay(c, SEAM, ramp(np.abs(a-70), 2., 1.)*(z > 1300)*(f < 0)); lay(c, SEAM, ramp(np.abs(z-1300), 2., 1.)*(a > 70)*(f < 0)); return c
ROWS = [1258, 1226, 1194, 1162, 1122, 1090]
def web(P):
    x, f, z = P; a = np.abs(x); d = torso(P)-ramp(z, 1050, 1100)*2-15; b = np.full(np.shape(x), 1e9)
    for r in ROWS: b = np.minimum(b, np.abs(z-r)-11.5)
    ribs = 1.5*ramp(np.abs((x+21) % 42-21), 3.4, 1.4); strip = np.maximum(np.maximum(np.abs(z-1326)-15, a-64), f); return np.minimum(si(d-7.6+ribs, np.maximum(b, a-98), 2), si(d-4, strip, 2))
def chest(P): return loft(P, [(1296, 118, 84, 26, 0), (1330, 98, 75, 18, 0), (1358, 70, 62, 9, 0), (1385, 51, 53, 0, 0), (1412, 45, 46, -7, 0)], 2.1)
def z_(P): return P[2]
def chest_c(P, n): x, f, z = P; c = coat(SKIN, len(x)); lay(c, SHADE, .6*ramp(np.abs(np.abs(x)-(5+.42*(z-1318))), 3.2, 1.2)*(f > 20)); lay(c, SHADE, .55*ramp(z, 1330, 1312)); return c
def web_c(P, n): x, f, z = P; c = coat(VESTL, len(x)); lay(c, VESTD, .8*ramp(np.abs((x+21) % 42-21), 2.2, 1.2)*(z < 1290)); lay(c, VESTD, ramp(np.abs(np.maximum(np.abs(z-1326)-11, np.abs(x)-59)), 1.6, .8)*(z > 1300)); return c


# ---- things that hang on her: (across, height, half sizes, colour, from behind)
def seat(fn, x, z, back=False):
    """Where something sits on a surface, and which way that faces."""
    s = -1 if back else 1; f = 260.*s
    for _ in range(120): f -= s*max(float(fn([np.array([x*1.]), np.array([f]), np.array([z*1.])])[0]), -2)*.6
    g = [float(fn([np.array([x+(1.5 if k == 0 else 0)]), np.array([f+(1.5 if k == 1 else 0)]), np.array([z*1.])])[0]-fn([np.array([x-(1.5 if k == 0 else 0)]), np.array([f-(1.5 if k == 1 else 0)]), np.array([z*1.])])[0]) for k in (0, 1)]; return f, math.degrees(math.atan2(-g[0], g[1]))
def pouch(name, fn, x, z, half, back=False, stud=True, rx=0):
    f, rz = seat(fn, x, z, back); a = math.radians(rz); out = np.array([-math.sin(a), math.cos(a)]); w, d, h = half; c = (x+out[0]*(d-2), f+out[1]*(d-2), z)
    def fnp(P):
        q = turn(P, c, rz=rz, rx=rx); O = (0, 0, 0); b = box(q, O, (w, d, h), 7); flap = box(q, (0, 3, h*.55), (w+3, d+3, h*.50), 7); tip = np.maximum(flap, -(q[2]-(h*.10+6*np.abs(q[0]/w)**2-4))); b = ss(b, np.maximum(np.abs(np.abs(q[0])-w*.62)-1.2, np.maximum(d-2.5-q[1], q[2]+2)), 1.5); return np.minimum(b, tip)
    def paint(P, n):
        q = turn(P, c, rz=rz, rx=rx); k = coat(LEATH, len(q[0])); lay(k, hexa('7D5440'), .75*ramp(n[:, 2], .35, .8)); edge = h*.10+6*np.abs(q[0]/w)**2-4; lay(k, LEATHD, ramp(np.abs(q[2]-edge+1), 2.2, 1.)*(q[1] > 0)); lay(k, LEATHD, .8*ramp(np.abs(np.abs(q[0])-w+6), 1.1, .5)*(q[1] > d-3)*(q[2] < edge)); return k
    r = math.hypot(w, d)+12; solid(name, fnp, (c[0]-r, c[1]-r, z-h-10), (c[0]+r, c[1]+r, z+h+12), 1.6, paint, .5)
    if stud: p = np.array([c[0], c[1]])+out*(d+6.5); solid(name+' stud', lambda P: ell(P, (p[0], p[1], z+h*.10+7), (5.5, 5.5, 5.5)), (p[0]-8, p[1]-8, z+h*.1-1), (p[0]+8, p[1]+8, z+h*.1+15), 1., GOLD, .75, 1.)
