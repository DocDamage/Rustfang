"""Wrapped fists, rolled racing sleeves and the grille trophy."""
import numpy as np
from .cut import dye, mix, path, ring
from .sal import fade, g
from kit import Grid


def arms(f, sample):
    # Tape covers the full palm and first finger joints, with exposed tips around the grip.
    def tape(t):
        return sample(103+32*t.u, 451+t.v*73)
    f.hands(1.23, 0x9b6047, glove=0xd6c3a4, bare=.43, wide=1.03, paint=tape)
    for j, sign in enumerate([-1, 1]):
        weights = f.arm_weights(j)
        def sleeve(t, sign=sign):
            a, v = t.get('a'), t.get('v')
            x = np.sin(a)*sign
            center = np.interp(v, [178, 230, 291, 339, 372], [413, 449, 460, 466, 464])
            width = np.interp(v, [178, 230, 291, 339, 372], [9, 17, 25, 37, 13])
            rolled = sample(457+33*x, 304+(v-302)*.72+15*(1-x))
            satin = sample(center+width*x, v)
            # Carry the race stripe over the outside of the deltoid from the profile camera.
            profile = sample(788-49*np.cos(a), np.clip(v-4, 179, 278))
            satin = mix(satin, profile, fade(x, .26, .69))
            return mix(satin, rolled, fade(v, 286, 305))

        def gathered(x, y, z, a, v):
            crease = 6*np.sin(a*7+y*.023)+4*np.sin(13*a-.012*y)
            crown = fade(v, 182, 212)
            crease *= crown
            x -= 28*sign*g(y-1581, 132)
            y -= 51*fade(v, 269, 178)*(.49+.46*sign*np.sin(a)*crown)
            x += np.sin(a)*crease
            z += np.cos(a)*crease
            y += fade(v, 267, 353)*(12*np.cos(2*a)+18*sign*np.sin(a))
        ring(f, 'sleeve', [
            (1711, 239*sign, 0, 40, 40, 182), (1697, 267*sign, 73, 106, -37, 192),
            (1651, 298*sign, 101, 144, -80, 207), (1592, 327*sign, 105, 162, -91, 231),
            (1508, 339*sign, 96, 153, -71, 267), (1433, 344*sign, 98, 141, -65, 294),
            (1421, 344*sign, 108, 161, -78, 307), (1383, 346*sign, 111, 170, -82, 324),
            (1340, 347*sign, 105, 156, -78, 347), (1331, 347*sign, 78, 126, -47, 360),
            (1357, 347*sign, 68, 111, -31, 361)], weights, sleeve, 36, 15, shape=gathered, density=1.24)

        u = sign*347
        def skin(t):
            v, a = t.get('v'), t.get('a')
            center = np.interp(v, [348, 395, 447], [467, 477, 491])
            width = np.interp(v, [348, 395, 447], [20, 23, 16])
            return sample(center+width*np.sin(a), v)
        ring(f, 'forearm', [(1426, u, 71, 118, -31, 352), (1317, u, 79, 125, -42, 364),
             (1259, u, 70, 111, -38, 379), (1214, u, 74, 120, -32, 393),
             (1143, u, 63, 114, -17, 417), (1061, u, 45, 90, 0, 449),
             (970, u, 36, 84, 7, 448)], weights, skin, 32, 15, density=1.32)
        def wind(x, y, z, a, v):
            y += 6*np.sin(a+.011*y)
            lip = 1.4*np.cos(y*.31+a*2)
            x += np.sin(a)*lip
            z += np.cos(a)*lip
        ring(f, 'cotton tape', [(1090, u, 43, 88, -1, 451), (1088, u, 53, 98, -7, 454),
             (1022, u, 46, 96, -4, 493), (983, u, 39, 96, -2, 501), (943, u, 32, 99, 0, 534),
             (919, u, 26, 96, 6, 539)], weights, tape, 28, 6, shape=wind, density=1.5)


def hardware(f, sample):
    # The buckle and its rivets live on one rigid spine joint so the grille cannot shear.
    def band(t):
        a = t.get('a')
        return sample(1231-106*np.sin(a), t.get('v'))
    ring(f, 'belt leather', [(1331, 0, 238, 233, -148, 369), (1326, 0, 251, 242, -154, 371),
         (1214, 0, 253, 245, -158, 412), (1208, 0, 244, 227, -139, 415)],
         'spine', band, 52, 22, power=2.35, density=1.21)

    def grille(t):
        return sample(315+t.P[..., 0]*448, 391-(t.P[..., 1]-1.265)*480)
    ring(f, 'buckle core', [(1356, 0, 0, 238, 238, 0), (1350, 0, 116, 252, 197, 0),
         (1338, 0, 175, 264, 184, 0), (1313, 0, 198, 271, 180, 0), (1257, 0, 201, 274, 178, 0),
         (1205, 0, 182, 266, 182, 0), (1191, 0, 121, 258, 189, 0), (1185, 0, 0, 237, 237, 0)],
         'spine', grille, 48, 15, power=3.5, density=2.)
    nickel = dye(0xbdb4a4)
    for dy in (-67, -39, -16, 8, 32, 59):
        wide = abs(dy) > 50
        x = 164 if wide else 98
        path(f, 'grille bar', [(-x, 1269+dy*.91, 251 if wide else 267), (0, 1269+dy, 274),
             (x, 1269+dy*.91, 251 if wide else 267)], 4 if wide else 2.5, nickel, 'spine', n=14, up=(0, 1, 0))
    for sign in (-1, 1):
        # A turned concentric bezel and the fluted amber glass inside.
        for name, rings in [('headlight rim', [(49, 222), (49, 263), (45, 272), (39, 272), (37, 265)]),
                            ('headlight glass', [(38, 265), (34, 269), (24, 273), (0, 276)])]:
            a = np.linspace(-np.pi, np.pi, 33)
            r, d = np.array(rings).T[:, :, None]
            x = np.sin(a)*r
            y = np.cos(a)*r
            z = d-.22*sign*x
            def lens(t):
                x = t.get('x')
                return sample(383+x*.43, 388-t.get('y')*.47)
            paint = lens if 'glass' in name else nickel
            grid = Grid(name, np.stack([sign*144+x, 1279+y, z], -1)*.001, wrap=True, bones='spine',
                        paint=paint, attrs={'x': x, 'y': y}, density=1.6, crease=36)
            f.add(grid)
        path(f, 'crest edge', [(0, 1304, 284), (sign*41, 1282, 282), (sign*24, 1212, 281),
             (0, 1180, 272)], 5, nickel, 'spine', n=17)
        for height in (1243, 1302):
            path(f, 'belt stud', [(sign*201, height, 168), (sign*208, height, 177)], 7, nickel,
                 'spine', seg=8, n=3, up=(0, 1, 0))
