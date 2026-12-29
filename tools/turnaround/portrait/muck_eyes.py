"""Muck's irregular eyelids, amphibian irises and the Baron's cloudy eye."""
import numpy as np

from kit import Grid, orient
from .muck_face import color, eye_axes, pore, profile, space
from .muck_surface import noise
from .pigment import blend
from .sal import fade, g


def eye_patch(side, alt, lids):
    cx, cy, width, high = eye_axes(side, alt)
    a, r = np.meshgrid(np.linspace(-np.pi, np.pi, 61),
                       np.linspace(0, 1, 29 if lids else 23))
    s, c = np.sin(a), np.cos(a)
    high = high*(1+.26*fade(c, .16, -.83))
    high *= .83+.17*(1-abs(s)**1.6)+.15*s*side
    tip = 7*s*side-.032*side*width*s
    if lids:
        rx, ry = width+(38+7*c)*r, high+(34-9*c)*r
        under = 7.7*g(r-.21-.06*s*side, .16)*fade(c, -.53, .42)
        arch = 14*g(r-.39+.07*s*side, .30)*fade(c, .30, -.66)
        bag = 5.9*g(r-.66+.08*s*side, .14)*fade(c, -.04, .65)
        cap = 13*(1-r)**1.43+under+arch+bag-3.7*fade(r, .71, 1)
    else:
        rx, ry = width*r, high*r
        cap = 13+20*np.sqrt(np.maximum(0, 1-r*r))
    dx = rx*s
    h = cy+ry*c+tip*(1 if lids else r)
    x = cx+dx
    z = profile(x, h, alt)+cap
    section = 'eyelid' if lids else 'eye iris'
    grid = Grid(section, space(x, h, z), wrap=True, section='face', bones='face',
                crease=157, attrs=dict(x=x, h=h, z=z, a=a, r=r, dx=dx, dy=ry*c))
    for key, ratio, offset, shift in [
        ('Blink', .004, 4, 0), ('Focus', .53, 4, -2), ('Surprise', 1.23, -5, 0),
        ('Look', .99, 1, 0 if lids else 10), ('Shout', 1.10, -5, 0)
    ]:
        approach = fade(r, .98, .09) if lids else fade(r, 1, .38)
        dy = (ratio-1)*ry*c+offset
        new_x = x+shift*approach
        new_y = h+dy*(approach if lids else 1)
        flat = (23+24*(1-r)) if key == 'Blink' and not lids else 0
        if lids and key == 'Blink':
            flat = -6*g(r-.10, .19)
        new_z = profile(new_x, new_y, alt)+cap-flat
        grid.morph(key, space(new_x, new_y, new_z)-grid.P)
    return orient(grid)


def eyelid(ref, t, alt):
    x, h, z, a, r = [t.get(name) for name in ('x', 'h', 'z', 'a', 'r')]
    col = color(ref, x, h, z, np.ones_like(x), alt)
    bruise = np.array([.391, .309, .332] if alt else [.397, .318, .303])
    inner = fade(r, .89, .17)
    col = blend(col, bruise, .54*inner)
    lower = fade(np.cos(a), -.52, .64)
    crease = g(r-.46+.05*np.sin(a), .059)*lower
    col *= (1-.12*crease-.19*g(r-.006, .075)+.13*pore(x, h, z))[..., None]
    return col+.027*g(r-.09, .088)[..., None]


def iris(_, t, cloudy):
    x, y, r = t.get('dx'), t.get('dy'), t.get('r')
    d = np.hypot((x+3)/37, y/35)
    a = np.arctan2(y, x+3)
    fiber = .33*np.cos(39*a+9*d)+.27*np.cos(73*a-15*d)+.17*np.cos(111*a+8*d)+.23*np.cos(11*a+13*d)
    spot = noise(x, y, r*100, .23)
    gold = [.661, .502, .245] if not cloudy else [.544, .480, .422]
    amber = np.array(gold)*(.89+.20*fiber+.19*spot)[..., None]
    edge = np.array([.319, .282, .211])*(.74+.26*(1-r)+.11*spot)[..., None]
    col = blend(amber, edge, fade(d, .78, 1.14))
    opening = np.hypot((x+2)/26, (y+1.4+3.4*np.cos(x*.051))/9.8)
    pupil = fade(opening, 1.08, .88)
    col = blend(col, np.array([.045, .033, .024]), pupil)
    if cloudy:
        cloud = g(np.hypot(.77*(x+3), y+1), 32)*(.72+.19*spot)
        col = blend(col, np.array([.718, .671, .617]), cloud)
    reflection = .39*g(np.hypot((x+14)*.87, (y+9)*1.2), 2.8)
    reflection += .15*g(np.hypot(x+7, (y+13)*1.3), 1.5)
    return col+reflection[..., None]
