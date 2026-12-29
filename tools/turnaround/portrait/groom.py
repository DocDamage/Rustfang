"""Sal's two arches of teeth. Coordinates are in portrait pixels."""
import numpy as np
from kit import Grid, orient
from .sal import space, lips, fade


def dentition():
    # The roots meet inside the lips. Lower incisors sit slightly posterior to the upper arch.
    for lower in (False, True):
        for side in (-1, 1):
            for i, (offset, width) in enumerate(((13, 13), (37, 11), (58, 10), (77, 9))):
                x = 5+side*offset
                h = lips(x)
                depth = 869+offset*offset*.0036+lower*13
                a, v = np.meshgrid(np.linspace(-np.pi, np.pi, 13), [0, .07, .17, .55, .88, .98, 1])
                edge = h+(4 if lower else 10)+(i == 2)*3
                # Rounded rectangular incisor with a tapered root and a curved incisal edge.
                radius = np.interp(v, [0, .07, .17, .55, .88, .98, 1], [0, .72, .89, 1, .97, .8, 0])
                span = width*radius
                u = np.sign(a)*abs(np.sin(a))**.54
                h = edge+(v if lower else v-1)*28+.9*u*u
                d = depth-8*radius*np.sign(np.cos(a))*abs(np.cos(a))**.59
                d += side*offset*.0072*span*u
                p = space(x+span*u, h, d)
                p[0] = p[0].mean(0)
                p[-1] = p[-1].mean(0)
                yield orient(Grid('tooth', p, wrap=True, section='face', bones='jaw' if lower else 'face',
                                  crease=126))


def enamel(sample, t):
    u = t.v if t.g.bones == 'face' else 1-t.v
    shade = .58+.42*fade(u, .13, .83)-.045*np.cos(t.u*65)
    return shade[..., None]*np.array([.66, .57, .46])
