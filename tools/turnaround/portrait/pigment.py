"""Project the two calibrated views into the surface atlas in linear light."""
import bpy
import numpy as np
from kit import Grid
from .sal import axis, fade, g, space


def source(sheet, size=(1536, 1024)):
    image = bpy.data.images.load(str(sheet))
    w, h = image.size
    assert (w, h) == size
    p = np.empty((h, w, 4), 'f')
    image.pixels.foreach_get(p.ravel())
    bpy.data.images.remove(image)
    pixels = p[::-1, :, :3]

    def sample(x, y):
        u, v = np.clip(x-.5, 0, w-2), np.clip(y-.5, 0, h-2)
        i, j = u.astype(int), v.astype(int)
        a, b = (u-i)[..., None], (v-j)[..., None]
        return ((1-a)*pixels[j, i]+a*pixels[j, i+1])*(1-b)+((1-a)*pixels[j+1, i]+a*pixels[j+1, i+1])*b

    return sample


def blend(a, b, t):
    return a+(b-a)*t[..., None]


def face(sample, t):
    x, y, d, c, q = [t.get(k) for k in ('x', 'y', 'd', 'c', 'q')]
    # Keep the scar and stubble from the front. Bring the sideburns, temples and neck
    # around from the side. Keep the original ears out of the skin on the cranium.
    f = sample(axis+x, np.clip(y, 16, 816))
    temple = fade(y, 285, 339)*fade(y, 660, 529)
    a = np.clip(d, 839, 1482)
    a -= 12*fade(a, 1110, 1200)*temple
    side = sample(a, np.maximum(51, y))
    hair = sample(1215+82*np.sin(d/105), np.clip(y*.8, 91, 345))
    side = blend(side, hair, fade(d, 1415, 1500)*fade(y, 739, 596))
    # The cheek is wide in the frontal view. Push the transition past both eye corners.
    col = blend(side, f, fade(c, .32, .72))
    # Keep the dark, swept hair colour continuous across the temples and onto the sideburn.
    root = fade(abs(x), 161, 215)*fade(y, 365, 235)
    col = blend(col, hair, root*fade(c, .82, .26)*fade(y, 94, 211))
    # Preserve the photographed catchlights when the iris covers only a few texels.
    eyes = fade(c, .65, .81)*g(abs(x)-98, 53)*g(y-429, 19)
    col += eyes[..., None]*(.009+col*.36)
    glint = g(abs(x+3)-99, 2.3)*g(y-422, 2.5)*fade(c, .72, .89)
    col += glint[..., None]*.26
    col = blend(col, hair, fade(y, 87, 22)*fade(c, .87, .29))
    lip = sample(axis+x, y-7)
    corner = .58*g(abs(x-5)-95, 23)*g(q, 3)*fade(c, .54, .84)
    col = blend(col, lip, corner)
    # Only the oral cavity stretches during a shout. Each tooth has its own unmoving root.
    mouth = fade(abs(x-5), 85, 51)*fade(abs(q), 1.69, .9)*fade(c, .64, .82)
    inside = np.array([.013, .002, .003])+np.array([.092, .018, .022])*fade(q, .3, 1.7)[..., None]
    return blend(col, inside, mouth)


def pinna(side):
    theta, r = np.meshgrid(np.linspace(-np.pi, np.pi, 61), np.linspace(0, 1, 29))
    # Angle from the lower lobe toward the helix. Return the rim into the skull.
    t = np.minimum(r*1.24, 1)
    a, b = np.sin(theta)*t, np.cos(theta)*t
    u = 1252+54*a-11*b
    h = 513+96*b
    bowl = 28*g(a+.2, .4)*g(b, .57)
    rim = 18*g(t-.83, .15)+10*g(t-.52, .13)
    x = 259+25*a-bowl*.56+rim*.68-67*fade(r, .82, 1)
    x -= 19*fade(b, .55, 1)
    h -= 25*fade(r, .82, 1)*fade(b, .51, .94)
    grid = Grid('ear '+str(side), space(side*x, h, u+5*a-3), wrap=True, section='face', bones='face',
                crease=142, attrs=dict(u=u, h=h))
    grid.flip = side < 0
    return grid
