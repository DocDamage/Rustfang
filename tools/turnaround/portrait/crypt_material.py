"""Canvas, tire rubber, wrestling tape and the fractured bone trim."""
import numpy as np

from .cut import mix
from .muck_surface import noise
from .sal import fade, g

LEATHER = np.array([.236, .182, .168])
RUBBER = np.array([.153, .137, .153])
STEEL = np.array([.432, .392, .353])
BONE = np.array([.737, .647, .480])
VIOLET = np.array([.512, .248, .621])
WINE = np.array([.416, .205, .216])
CALICO = np.array([.713, .629, .505])
FLESH = np.array([[.472, .377, .418], [.522, .416, .353]])


def tone(color):
    return lambda t: color


def cloth(t, color, weave=.78, grease=.95):
    x, y, z = np.moveaxis(t.P*1000,-1,0)
    mineral = noise(x,y,z,.059)
    dust = noise(x,y,z,.20)
    mud = fade(.63*noise(x,y,z,.026)+.31*mineral+.23*dust, .11, .61)
    softened = mix(color, np.array([.343,.276,.194]), mud*.56*grease)
    thread = np.sin(3.6*x+.82*z)*np.sin(3.3*y+.48*x)
    return softened*(.98+.081*mineral+.033*weave*thread)[...,None]+.048*dust[...,None]


def flesh(alt):
    tone = FLESH[int(alt)]

    def paint(t):
        x, y, z = np.moveaxis(t.P*1000,-1,0)
        mottle = .12*noise(x,y,z,.030)+.066*noise(x,y,z,.113)
        pores = .062*noise(x,y,z,.32)
        tone_shift = np.array([.07,.021,.011])*(.47*mottle+.28*pores)[...,None]
        c = tone*(.98+mottle+pores)[...,None]+tone_shift
        variation = fade(y,980,1498)*fade(z,-112,125)*.12
        c = mix(c,np.array([.514,.382,.373] if not alt else [.572,.438,.356]),variation)
        return np.clip(c,.018,.86)
    return paint


def iron(t, color=STEEL):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    scale = .64*noise(x,y,z,.048)+.34*noise(x,y,z,.19)
    oxide = fade(scale,.10,.43)
    base = mix(color, np.array([.282,.188,.131]), .76*oxide)
    scratch = fade(np.sin(y*.68+.28*x-.093*z)*noise(x,y,z,.072), .37,.77)
    return base+.219*scratch[...,None]


def bone(t):
    x,y,z = np.moveaxis(t.P*1000,-1,0)
    pores = fade(noise(x,y,z,.30)*noise(x,y,z,.51),.06,.35)
    splits = fade(noise(x*.49,y,z*.64,.24),.29,.78)
    ground = .88+.15*noise(x,y,z,.105)+.12*noise(x,y,z,.026)
    return BONE*(ground-.27*pores-.21*splits)[...,None]


def fire(u, v, asym=1.):
    u = np.clip(u, -1.5, 1.5)
    a = np.sin(11*u+2.3*v)
    b = np.sin(17*u-4.1*v+.7*asym)
    reach = .70+.21*a+.13*b+.034*np.sin(33*u)
    tongue = fade(v, reach+.02, reach-.016)
    island = g(u-.10-.16*np.sin(7*v), .081)*g(v-.47,.32)
    return tongue*fade(island,.67,.30)
