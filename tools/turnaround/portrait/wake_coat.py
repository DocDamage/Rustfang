"""The undertaker's long piped coat and crossed lapels."""
import numpy as np

from kit import Grid, torus
from .cut import dye, lined, mix, path
from .sal import fade, g
from .wake_body import BLACK, IVORY, PLUM, fibres
from .wake_hair import hanging

PIPING = dye(0xa29a84)


def panel(f, label, p, bones, paint, flip=False, density=1.38, lining=0x342637):
    grid = f.add(Grid(label, p*.001, bones=bones, paint=paint, density=density,
                      flip=flip, crease=137, tags=('lining',)))
    lined(f, grid, lining, 2.8)
    return grid


def coat_paint(sample, t, alt=False):
    x, y, z = np.moveaxis(t.P*1000, -1, 0)
    u, v = t.u, t.v
    region = 1187+91*u if not alt else 1172+94*u
    row = 438+355*v
    swatch = sample(region, row)
    cloth = np.minimum(swatch, np.array([.248, .209, .256]))
    tone = .42*cloth+.58*(.77*BLACK if not alt else .62*PLUM)
    shear = .027*np.cos(.043*x+.029*y-z*.021)+.021*np.sin(.19*y+z*.207)
    faded = fade(y, 1344, 377)*(.046+.034*np.cos(x*.051+y*.044+z*.038))
    return fibres(t, tone+shear[..., None]+faded[..., None], .24)


def torso(f, sample):
    stations = np.array([
        (1766, 68, 78, -75, 52), (1739, 113, 112, -94, 72), (1690, 161, 141, -113, 105),
        (1644, 161, 153, -119, 93), (1592, 151, 154, -112, 77), (1536, 137, 149, -111, 68),
        (1470, 127, 148, -108, 64), (1388, 130, 146, -113, 66), (1293, 144, 149, -116, 73),
        (1222, 153, 161, -129, 76)
    ], float)
    i = np.linspace(0, len(stations)-1, 30)
    y, w, front, rear, opening = [np.interp(i, np.arange(len(stations)), p)[:, None] for p in stations.T]
    u = np.linspace(0, 1, 52)[None]
    start = np.arcsin(opening/w)
    a = 2*np.pi*u+start*(1-2*u)
    s, c = np.sin(a), np.cos(a)
    crease = 4.9*np.sin(10*a+y*.026)*g(y-1530, 163)+2.9*np.cos(16*a-.045*y)
    h = y-15*c*fade(y, 1594, 1766)+5*np.sin(3*a)*g(y-1463, 103)
    x = s*(w+crease)
    z = (front+rear)*.5+(.5*(front-rear)+crease)*c
    p = np.stack([x, h, z], -1)
    weights = f.trunk_weights()
    grid = panel(f, 'wake fitted coat', p, weights, lambda t: coat_paint(sample, t))
    for side in (0, -1):
        points = p[:, side]
        path(f, 'coat piping', points, 2.55, PIPING, grid.bones, n=42, seg=7, up=(1, 0, 0))
        lapel(f, grid, p, side)
    return grid


def lapel(f, coat, p, side):
    s = 1 if side == 0 else -1
    idx = np.arange(17)
    bound = p[idx, side]
    tip = bound.copy()
    start = fade(idx, 0, 5)
    spread = start*fade(idx, 16, 4)
    tip[:, 0] += s*(12+41*spread)
    tip[:, 2] -= (3+18*spread)
    tip[:, 1] += 11*spread
    u = np.linspace(0, 1, 10)[None, :, None]
    q = bound[:, None]+(tip-bound)[:, None]*u
    q[..., 2] += 4+4*np.sin(u[..., 0]*np.pi)*spread[:, None]
    flap = panel(f, 'wake lapel', q, coat.bones, lambda t: fibres(t, BLACK*.83), flip=side < 0)
    path(f, 'lapel piping', q[:, -1], 2.9, PIPING, flap.bones, n=30, seg=7)
    x, y, z = q[8, 5]
    cross(f, 'lapel embroidery', x, y, z+3, 10, 19, flap.bones, dye(0xb7a887), slope=-.26*s)


def collar(f, alt=False):
    u, v = np.meshgrid(np.linspace(0, 1, 55), np.linspace(0, 1, 13))
    a = .84+u*(2*np.pi-1.68)
    s, c = np.sin(a), np.cos(a)
    edge = fade(c, -.13, .69)
    x = s*(77+45*v+21*edge*v)
    y = 1732+v*(115+39*edge)-15*edge
    z = -8+(63+31*v+15*edge)*c+26*edge*v
    p = np.stack([x, y, z], -1)
    w = f.trunk_weights()
    panel(f, 'wake standing collar', p, w, lambda t: fibres(t, .74*BLACK if not alt else .61*PLUM),
          flip=True, density=1.27)
    path(f, 'collar piping', p[-1], 3.15, PIPING, w, n=57, seg=7, up=(0, 1, 0))
    for k in (0, -1):
        path(f, 'collar piping', p[:, k], 3.15, PIPING, w, n=17, seg=7)


def capelet(f):
    a, v = np.meshgrid(np.linspace(.65, 2*np.pi-.65, 53), np.linspace(0, 1, 13))
    c, s = np.cos(a), np.sin(a)
    r = v*(6*np.sin(a*14)+6*np.cos(a*7))
    x = (109+120*v+r)*s
    y = 1725-(165+29*np.sin(a*3)+11*np.cos(a*13))*v+22*c
    z = (88+28*v+r)*c-9
    p = np.stack([x, y, z], -1)
    weights = f.cape_weights(.28)
    panel(f, 'wake capelet', p, weights, lambda t: fibres(t, BLACK*.91), lining=0x211c25)
    path(f, 'capelet welt', p[-1], 2.35, dye(0x635662), weights, n=65, seg=7, up=(0, 1, 0))


def train(f, sample):
    for s in (-1, 1):
        j = '0' if s < 0 else '1'
        w = hanging(f, ['coat'+j, 'coat hem'+j, 'coat train'+j], 'hips',
                    [(s*103, 1244, -91), (s*148, 952, -132), (s*195, 600, -195), (s*191, 260, -272)])
        u, v = np.meshgrid(np.linspace(0, 1, 45), np.linspace(0, 1, 24))
        for inner in (True, False):
            a = .53+2.61*u+v*(.12-.09*u)
            fold = (11*np.sin(22*u+v*5)+8*np.cos(44*u-v*6))*fade(v, .02, .39)
            hem = 602-314*fade(u, .02, .67)+77*g(u-.98, .09)
            hem += (24*np.sin(135*u)+33*np.sin(59*u))*(.47 if not inner else 1.16)
            if inner:
                hem -= 148
            y = 1240-v*(1240-hem)
            radius = 152+v*132+fold-(9 if inner else 0)
            x = s*radius*np.sin(a)
            z = -8+(139+51*v+fold)*np.cos(a)-v**1.6*91+(8 if inner else 0)
            p = np.stack([x, y, z], -1)

            def paint(t, inner=inner):
                return fibres(t, .68*PLUM, .22) if inner else coat_paint(sample, t)

            grid = panel(f, 'wake underskirt' if inner else 'wake coat tail', p, w, paint, flip=s < 0,
                         density=1.34, lining=0x382940)
            if not inner:
                path(f, 'tail piping', p[:, 0], 2.7, PIPING, grid.bones, n=40, seg=7, up=(1, 0, 0))
                path(f, 'tail piping', p[-1], 2.2, PIPING, grid.bones, n=70, seg=6, up=(0, 1, 0))


def cravat(f, alt=False):
    tone = .90*IVORY if alt else .89*PLUM
    for i in range(3 if not alt else 2):
        u, v = np.meshgrid(np.linspace(-1, 1, 24), np.linspace(0, 1, 13))
        width = 24+28*v-4*i
        x = u*width
        y = 1794-49*i-(74+9*np.sin(9*u-i))*v
        z = 82+64*v+5*np.sin(u*14-v*5)*(1+.7*v)+(2-i)*6
        z -= 8*u*u
        paint = lambda t: fibres(t, tone*(1+.18*np.cos(t.u*17-3*t.v))[..., None], .15)
        panel(f, 'wake cravat silk', np.stack([x, y, z], -1), 'chest', paint,
              lining=0x49374a if not alt else 0x746451)
    if not alt:
        path(f, 'cameo brooch', [(0, 1776, 101), (0, 1776, 111)], 14,
             dye(0x776951), 'chest', n=5, seg=18, flat=1.31, up=(1, 0, 0))
        f.add(torus('brooch rim', [0, 1.776, .112], [0, 0, 1], .014, .0024, seg=36,
                    squash=.77, ref=(0, 1, 0), bones='chest', paint=dye(0xb9aa8f), crease=103))
        path(f, 'cameo stone', [(0, 1776, 111), (0, 1776, 117)], 9.4,
             dye(0xccbdad), 'chest', n=5, seg=18, flat=1.28, up=(1, 0, 0))


def cross(f, name, x, y, z, w, h, bones, paint, slope=0, back=False):
    n = -1 if back else 1
    points = [(x, y-h, z), (x, y+h*.87, z+n*3)]
    path(f, name, points, max(1.8, w*.13), paint, bones, n=13, seg=8)
    points = [(x-w, y+h*.23, z-w*slope), (x, y+h*.27, z+n*2), (x+w, y+h*.23, z+w*slope)]
    path(f, name, points, max(1.8, w*.13), paint, bones, n=13, seg=8)


def watches(f):
    for i in (0, 1):
        for k in range(20):
            u = k/19
            x = 91*u-43
            y = 1396-(53+57*i)*np.sin(u*np.pi)+12*u-9*i
            z = 132+14*np.sin(u*np.pi)-.12*abs(x)
            a = (1, .16, .21) if k%2 else (.23, .31, 1)
            f.add(torus('watch chain', np.array([x, y, z])*.001, a, .0048, .00115,
                        seg=11, sides=5, squash=1.34, bones='spine', paint=dye(0xb9ac94), crease=106))
