"""A common neutral wrestling pose for Bubba's two appearances."""
from person import Person

SHEET, GROUND = '07-tombhaul.webp', 968
PAGE = dict(views=(270, 650, 1037))
ZOOM = 1.86


def pose(sheet):
    f = Person(sheet, 'tombhaul', .00236)
    f.axis_of_head(270, 1037)
    trunk = [
        (200, 201, 339, 609, 702), (223, 192, 350, 597, 723), (249, 173, 367, 586, 736),
        (277, 144, 396, 544, 751), (308, 130, 408, 523, 765), (350, 132, 411, 520, 761),
        (395, 135, 406, 517, 749), (443, 138, 401, 511, 740), (489, 140, 399, 516, 744),
        (532, 136, 403, 529, 747), (578, 136, 406, 548, 742), (613, 143, 395, 575, 729),
        (645, 179, 365, 600, 699)
    ]
    arms = [('top', 119, 254, 29), ('shoulder', 101, 285, 52), (90, 336, 50),
            (78, 383, 50), ('elbow', 69, 418, 40), (64, 451, 54), (61, 493, 44),
            (63, 520, 37), ('wrist', 67, 542, 23)]
    legs = [('hip', 182, 566, 59), (159, 610, 64), (155, 648, 61), ('knee', 156, 699, 51),
            (153, 749, 59), (147, 792, 63), (141, 833, 59), ('ankle', 130, 888, 58),
            (124, 921, 72), (119, 967, 78)]
    arm_side = [(688, 254, 40), (691, 285, 54), (691, 336, 55), (681, 383, 54),
                (675, 418, 47), (665, 451, 49), (659, 493, 46), (650, 520, 38), (646, 542, 26)]
    leg_side = [(566, 535, 745), (612, 548, 744), (648, 562, 731), (699, 574, 714),
                (749, 570, 738), (792, 578, 749), (833, 597, 741), (888, 571, 735),
                (921, 526, 738), (967, 511, 744)]
    f.pose(trunk, arm=arms, leg=legs, arm_side=arm_side, leg_side=leg_side, neck=248, chin=225,
           crown=99, head_col=653, face_col=657, shoulder_col=684, chest=333, waist=480,
           hip=538, arm_x=177, leg_x=96, loose=('arm','leg'))
    return f


def build(sheet, alt=False):
    from portrait.crypt_costume import dress
    f = pose(sheet)
    dress(f, alt)
    return f
