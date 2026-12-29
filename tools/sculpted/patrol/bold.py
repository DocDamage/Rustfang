"""Gives the officer a little more presence once everything is modelled: sturdy boots, a narrow waist and clear gear. Her
head, arms and hands come from sculpted people and are left alone. The joints stay where the game bends them. Millimetres: x to her left, f, z."""
import numpy as np
from lower import CHAIN, LEG
TORSO = 'Shirt', 'Vest', 'Webbing', 'Chest', 'Collar', 'Strap buckles', 'Badge', 'Name plate', 'Radio', 'Aerial', 'Cord', 'Vest pouch'
BIG = {'Badge': 1.10, 'Name plate': 1.05, 'Radio': 1.04, 'Buckle': 1.10, 'Buckle bar': 1.10, 'Belt pouch': 1.04, 'Belt pouch stud': 1.2, 'Vest pouch': 1.05, 'Watch': 1.08}


def ramp(v, a, b): t = np.clip((v-a)/(b-a), 0, 1); return t*t*(3-2*t)
def at(z, rows): q = np.array(sorted(rows), float); return [np.interp(z, q[:, 0], q[:, k]) for k in range(1, q.shape[1])]


def bold(kind, P):
    x, f, z = P.T.astype(float).copy(); s = np.where(x < 0, -1., 1.); a = np.abs(x)
    if kind in BIG: c = [(v.min()+v.max())/2 for v in (x, f, z)]; k = BIG[kind]; x, f, z = (c[i]+(v-c[i])*k for i, v in enumerate((x, f, z)))
    s = np.where(x < 0, -1., 1.); a = np.abs(x)
    if kind in TORSO+('Shoulder patches',):
        w, d = at(z, [(980, 0, 1.), (1050, -.09, .95), (1150, -.03, 1.01), (1260, .0, 1.04), (1340, .0, 1.03), (1420, .01, 1.)]); limb = np.ones(len(x)) if kind == 'Shoulder patches' else ramp(a, 140, 180)*(z > 1090)
        a = a+w*np.minimum(a, 150)*(1-limb)+3*ramp(z, 1090, 1300)*limb; f = 10+(f-10)*(1+(d-1)*(1-limb))
    if kind in ('Shirt', 'Shoulder patches'):
        limb = ramp(a, 165, 215) if kind == 'Shirt' else np.ones(len(x)); limb = limb*(z > 1090) if kind == 'Shirt' else limb; cx, cf = at(z, [(c[2], c[0], c[1]) for c in CHAIN]+[(780, 374, 48), (640, 366, 48)]); cx = cx+3*ramp(z, 1090, 1300)
        k, = at(z, [(640, 1.12), (800, 1.12), (858, 1.12), (900, 1.13), (960, 1.14), (1030, 1.08), (1110, 1.05), (1200, 1.05), (1300, 1.03), (1380, 1.03)]); a = a+(a-cx)*(k-1)*limb; f = f+(f-cf)*(k-1)*limb
    if kind in ('Trousers', 'Cargo pockets'):
        cf, cx = at(z, [(r[0], r[3], r[4]) for r in LEG]); k, = at(z, [(186, 1.14), (240, 1.13), (330, 1.08), (450, 1.04), (600, 1.02), (780, 1.0), (900, 1.0), (1000, 1.)]); inner = np.where(a < cx, ramp(z, 760, 560), 1.); a = a+(a-cx)*(k-1)*inner; f = f+(f-cf)*(k-1)*ramp(z, 1000, 800)
    if kind in ('Boots', 'Soles', 'Eyelets', 'Laces'): k, = at(z, [(0, 1.16), (90, 1.15), (150, 1.12), (200, 1.12)]); a = 207+(a-207)*k; f = -14+(f+14)*k; z = z*1.03
    if kind == 'Belt': f = 25+(f-25)*1.03; a = a*1.03; z = 980+(z-980)*1.18
    return np.stack([s*a, f, z], 1).astype('f4')
