"""Vivi Gnash, Sawtooth. Rig dimensions measured in the neutral racing stance."""
from person import Person
from portrait.cut import fabric
from portrait.gnash import head_drop
from portrait.reef import features
from portrait.rider import leathers
from portrait.tread import trousers

SHEET, GROUND = '02-sawtooth.webp', 1012
PAGE = dict(views=(309, 750, 1223))


def pose(sheet):
    f = Person(sheet, 'sawtooth', .002)
    trunk = [(159, 273, 345, 725, 776), (205, 228, 390, 696, 803), (277, 232, 386, 681, 803),
             (333, 238, 380, 694, 794), (388, 235, 383, 687, 805), (442, 221, 397, 684, 813),
             (488, 217, 401, 687, 813), (514, 244, 374, 699, 799)]
    arm = [('top', 196, 166, 13), ('shoulder', 196, 195, 31), (196, 252, 30),
           ('elbow', 196, 337, 25), (196, 377, 24), (196, 449, 17), ('wrist', 196, 485, 16)]
    leg = [('hip', 263, 461, 41), (259, 525, 40), (250, 621, 33), ('knee', 247, 692, 28),
           (237, 760, 33), (224, 834, 28), ('ankle', 213, 919, 25), (207, 956, 33), (207, 1011, 36)]
    f.pose(trunk, arm=arm, leg=leg, neck=141, chin=89+head_drop/f.k, crown=-25+head_drop/f.k,
           arm_side=[(y, 750, 27) for y in (166, 195, 252, 337, 377, 449, 485)],
           leg_side=[(461, 681, 813), (528, 686, 805), (627, 697, 798), (692, 705, 781),
                     (795, 715, 792), (919, 710, 788), (958, 676, 795), (1011, 646, 799)],
           face_col=754, head_col=745, chest=234, waist=371, hip=444, arm_x=113, leg_x=50)
    return f


def build(sheet):
    f = pose(sheet)
    cloth = fabric('sawtooth-wardrobe.png')
    features(f)
    leathers(f, cloth, fabric('sawtooth-reference.png'))
    trousers(f, cloth)
    return f
