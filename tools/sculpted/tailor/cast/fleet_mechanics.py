"""The fleet mechanics RF035A, C and D (B has files of his own)."""
import numpy as np
from cloth import Pants, Top
from faces import Head, chin
from fit import Body
from frame import lay, lin
from kit import ramp
from tops import Hair, Scalp, baseball, tail
from wear import chain, earrings, plate, rag, shoes, tied, watch


def stains(spots, col='3A2C28'):
    """Oil on cloth: (across, height, width, tall)."""
    def paint(c, P, b):
        x, f, z = P; n = np.sin(x*.11+z*.07+1)+np.sin(z*.13-x*.05)+np.sin(x*.21+f*.1)
        for cx, cz, w, h in spots: r = np.hypot((x-cx)/w, (z-b.real(cz))/h)+.16*n; lay(c, lin(col), .72*ramp(r, .95, .6)*(f > b.centre(z)-20))
    return paint


def smudges(c, h, ang, t):
    n = np.sin(h*.13+ang*.05)+np.sin(h*.07-ang*.09)+np.sin(ang*.17)
    for a, u, w in ((40, 150, 26), (100, 330, 30), (10, 420, 24), (150, 210, 20)): lay(c, lin('4A3228'), .55*ramp(np.hypot((ang-a)/w, (h-u)/w)+.18*n, .95, .55))


def rf035a():
    b = Body('rf035a', 'Woman 2 strong', 'tan', crown=1690, neck=57, wide=(1.14, 1.20, 1.10, 1.02), built=1.18); h = Head(b, 'Woman 0', 'tan', k=1.03, eyes='4A2C18', brow='1C100B', smile=.5, lips='A8584C', features=[((50, -150, 22, 24), (3, 1, 0))]); h.build(); C = Scalp(h)
    g = Hair(C, '3A2116', 'woman', top=12, side=13, nape=12, comb='curl', locks=None, hat=1.0); g.hang = (92, 9, 1.02, -.12); g.make(g.curls(300, 6.2, 8)+g.falls(26, 8, .62), lay_locks=False); tail(g, C.at(np.array(1.95), np.array(3.1), 12), [(0, 0, 0), (0, -22, -12), (4, -34, -50), (2, -30, -92), (6, -24, -124)], 24, wave=11, tie='B0342E'); baseball(C, 'A93439', back=True); earrings(C, r=13)
    t = Top(b, 'Tee', '7E3340', hem=985, ease=.75, neck='crew', sleeve='short', pattern=stains([(-60, 1240, 34, 40), (70, 1160, 40, 50), (20, 1330, 26, 24), (-90, 1110, 26, 40)])); b.neck(); t.make(ink=smudges)
    p = Pants(b, '8A7A80', ease=(26, 26, 30, 32, 20), hem=140, roll=40, boots=1.05, pattern=stains([(-150, 640, 40, 60), (150, 560, 36, 60), (170, 380, 30, 40)])).make(); p.cargo(); tied(b, p, '8A7A80'); shoes(b, 'boot', '7A4F30', '4A3A30', 'D9A02E'); return b


def rf035c():
    b = Body('rf035c', 'Woman 1 slim', 'fair', crown=1690, neck=50); h = Head(b, 'Woman 3', 'fair', k=1.05, eyes='3A2A20', brow='14100F', lips='BE7464', brows=(.6, .9), smile=.5); h.build(); C = Scalp(h)
    g = Hair(C, '15121A', 'woman', top=16, side=2.5, nape=2.5, comb='side', part=1, locks=(150, 84, 13, 1.2), rough=.7, flare=30, over=.5); g.make(g.spikes([(t, p) for t in (.5, .8, 1.05) for p in (-.5, -.8, -1.1, -1.5, -2., -2.5)], 74, 12, (-.55, .25, -.55), .3)); earrings(C, r=9)
    red = '9C3B3E'; c = Top(b, 'Coverall', red, hem=1000, ease=1.15, neck='shirt', sleeve='rolled', cuff='roll', pattern=stains([(60, 1180, 26, 40), (-70, 1100, 24, 34)])); b.neck(); c.make(glove='262329'); c.collar('shirt'); c.zip(1466); c.pocket(84, 1310, (42, 48)); plate(b, c, -84, 1402, 'E4DFD8', (36, 14), '5A565C', 'Name patch', 0., .25); plate(b, c, 84, 1402, 'E4DFD8', (36, 14), '5A565C', 'Sleeve patch', 0., .25)
    p = Pants(b, red, boots=.95, blouse=True, ease=(24, 24, 28, 28, 20), pattern=stains([(-130, 600, 36, 60), (140, 480, 34, 60)])).make(); p.cargo(); p.belt_on(red, None, 20, 1., True); shoes(b, 'boot', '2A262B', '1E1A1E', 'D9A02E'); return b


def rf035d():
    b = Body('rf035d', 'Man 2 strong', 'dark', crown=1815, neck=66, wide=(1., 1.06, 1.04, 1.02), built=1.18); h = Head(b, 'Man 3', 'dark', k=1.04, eyes='2A1810', brow='0E0908'); h.build(); C = Scalp(h); h.beard(chin, '0E0908', '241712', 3, 4, 2400); earrings(C, kind='stud')
    g = Hair(C, '15100E', 'man', top=17, side=3, nape=2.5, comb='curl', locks=None, rough=.6); g.make(g.curls(520, 4.4, 4.6, 22, 1.5, 1.12)); t = Top(b, 'Vest', 'E8E4DC', hem=985, ease=.35, neck='tank', sleeve=None, fold=.7, pattern=stains([(-50, 1230, 34, 46), (60, 1150, 30, 40)], '7A6A5A')); b.shoulders(); t.make(ink=smudges); chain(b, drop=1462)
    blue = '434C7E'; p = Pants(b, blue, boots=.95, blouse=True, ease=(24, 24, 28, 30, 20), pattern=stains([(-150, 560, 36, 60), (150, 440, 36, 60)])).make(); p.cargo(); tied(b, p, blue); rag(b, p, -160, z=900); watch(b); shoes(b, 'boot', '7A4F30', '4A3A30', 'D9A02E'); return b
