"""RF117A's structured red and ivory shoulder bag."""
import numpy as np
from kit import box, si, spline


def purse(b, t):
    leather, seam, cream, gold = 'A52031', '5B1520', 'FFECCA', 'EAB448'
    c = np.array([168., 151., b.real(930)])
    along = np.array([.60, -.80, 0.])
    out = np.array([.80, .60, 0.])
    up = np.array([0., 0., 1.])

    def at(u, v, h):
        return c + np.asarray(u)[..., None]*along + np.asarray(v)[..., None]*out + np.asarray(h)[..., None]*up

    def local(P):
        x, f = P[0]-c[0], P[1]-c[1]
        return .60*x-.80*f, .80*x+.60*f, P[2]-c[2]

    def case(P):
        u, v, h = local(P)
        return box((u*(1+.0009*h), v, h), (0, 0, 0), (103, 40, 85), 16)

    b.add('Oxblood gussets', case, c-134, c+134, 2.6, leather, .43, 0., 'hips', 920)
    b.add('Ivory inset', lambda P: box(local(P), (0, 40, -5), (91, 5, 62), 5),
          c+[-40, -65, -74], c+[110, 112, 65], 2., cream, .38, 0., 'hips', 420)

    def edge(u):
        return 12 + .0014*u*u - 30*np.exp(-(u/27)**4)

    def flap(P):
        u, v, h = local(P)
        return si(box((u, v, h), (0, 45, 31), (94, 8, 53), 7), edge(u)-h, 4)

    b.add('Scalloped lid', flap, c+[-44, -64, -29], c+[116, 121, 93],
          1.85, 'BC2938', .48, 0., 'hips', 730)
    u = np.linspace(-91, 91, 75)
    border = spline([at(x, 44, z) for x, z in
                     [(-90, 29), (-90, -45), (-87, -63), (-68, -66),
                      (68, -66), (87, -63), (90, -45), (90, 29)]], 80)
    b.rope('Bound leather edges', [(at(u, 51, edge(u)+3), 2.8), (border, 2.4)],
           seam, .35, 0., 'hips', 720, sides=7)
    for name, d, size, color in [('Lock plate', 54, (18, 4, 13), gold),
                                 ('Keyway', 58, (11, 3, 6), seam),
                                 ('Turn key', 62, (5, 5, 10), gold)]:
        p = at(0, d, 7)
        b.add(name, lambda P: box(local(P), (0, d, 7), size, 3),
              p-25, p+25, 1.05, color, .8, float(color == gold), 'hips', 140)

    a = np.linspace(0, 2*np.pi, 33)
    b.rope('Strap rings', [(at(s*86, 10*np.cos(a), 88+10*np.sin(a)), 3.3)
                          for s in (-1, 1)], gold, .72, 1., 'hips', 520, sides=8)
    # Carry the strap over the shoulder and back around the waist to the far ring.
    x = b.S[0]*.79
    z = np.array([1150., 1290., 1410., 1470.])
    xs = np.linspace(x+14, x, len(z))
    front = np.c_[xs, t.onto(xs, z)+10, b.real(z)]
    front[:, 1] = np.maximum(front[:, 1], b.mid+np.array([164., 144., 97., 61.]))
    path = spline([at(-86, 0, 96), *front, [x, b.mid, b.real(1510)],
                   [x, b.mid-65, b.real(1470)], [x, b.mid-103, b.real(1340)],
                   [x+31, b.mid-100, b.real(1210)], [175, b.mid-58, b.real(1120)],
                   [214, b.mid+8, b.real(1060)], at(86, 0, 96)], 128)
    # Make a flattened leather strip with rolled edges.
    tangent = np.gradient(path, axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    width = np.array([1., 0., 0.])
    across = width - tangent*tangent[:, :1]
    across /= np.linalg.norm(across, axis=1)[:, None]
    b.rope('Leather shoulder strap', [(path+k*across, 4.4) for k in (-5, 0, 5)],
           leather, .42, 0., 'torso', 1450, sides=7)

