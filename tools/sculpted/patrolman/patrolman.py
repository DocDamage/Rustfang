"""The second patrol officer (RF001D), modelled by hand over a sculpted man and head.
blender -b --factory-startup -P patrolman.py -- make head|upper|lower TMP | join TMP OUT.blend | bake TMP OUT.rfs"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent/'mechanic'), str(HERE.parent/'patrol'), str(HERE.parent)]
import numpy as np
import person
from kit import ramp

JOB, *REST = sys.argv[sys.argv.index('--')+1:]
# what goes together, its triangles in the game, and how large it lies on the sheet
SPARE = {'Head': (12000, 2.1), 'Eye': (700, 2.4), 'Lids': (560, 1.6), 'Brows': (500, 1.8), 'Beard': (6000, 1.5), 'Shirt': (6500, 1.05), 'Sleeves': (2800, 1.05), 'Patches': (420, 1.7), 'Collar': (900, 1.1), 'Chest': (260, .9),
         'Shoulder straps': (420, 1.1), 'Chest pockets': (1300, 1.3), 'Buttons': (360, 1.2), 'Badge': (460, 2.2), 'Name plate': (90, 2.2), 'Radio': (560, 1.4), 'Cord': (900, .8), 'Arms': (4200, 1.2), 'Watch': (700, 1.7),
         'Trousers': (7500, 1.05), 'Cargo pockets': (760, 1.1), 'Belt pouch stud': (200, 1.), 'Belt pouch': (2400, 1.1), 'Belt': (420, 1.), 'Buckle bar': (40, 1.2), 'Buckle': (180, 1.4), 'Boots': (1900, 1.1), 'Eyelets': (420, .8), 'Soles': (760, .9), 'Laces': (1000, .8)}


def kind(name): return 'Belt pouch stud' if ' stud' in name else max((k for k in SPARE if name.startswith(k)), key=len)


def hang(p, Q):
    """Which bones pull on every point (metres, Y up)."""
    x, y = Q[:, 0], Q[:, 1]; one = np.ones(len(Q)); left = (x > 0)*1.; k = p.name
    def sides(name, w): return {name+'L': w*left, name+'R': w*(1-left)}
    if k in ('Eye', 'Lids', 'Brows', 'Beard'): return {'head': one}
    if k == 'Head': h = ramp(y, 1.520, 1.600); return {'head': h, 'chest': 1-h}
    if k in ('Sleeves', 'Patches'): return sides('arm', one)
    if k == 'Arms': f = ramp(y, 1.115, 1.040); return {**sides('arm', 1-f), **sides('fore', f)}
    if k == 'Watch': return sides('fore', one)
    if k == 'Shirt': c = ramp(y, 1.040, 1.140); return {'chest': c, 'hips': 1-c}
    if k in ('Belt', 'Belt pouch', 'Belt pouch stud', 'Buckle', 'Buckle bar'): return {'hips': one}
    if k in ('Trousers', 'Cargo pockets'):
        up, low = ramp(y, .745, .895), ramp(y, .535, .405); l = ramp(x, -.03, .03) if k == 'Trousers' else left; l = l*ramp(y, .70, .79)+left*(1-ramp(y, .70, .79)); t = (1-up)*(1-low)
        return {'hips': up, 'thighL': t*l, 'thighR': t*(1-l), **sides('shin', low)}
    if k in ('Boots', 'Eyelets', 'Soles', 'Laces'): return sides('shin', one)
    return {'chest': one}


def build(part):
    if part == 'head': import man_head; man_head.build()
    else: import uniform; uniform.everything(part)


if JOB == 'make': person.make(build, kind, *REST)
if JOB == 'join': person.join(*REST)
if JOB == 'bake': person.cook('rf001d', SPARE, hang, *REST)
