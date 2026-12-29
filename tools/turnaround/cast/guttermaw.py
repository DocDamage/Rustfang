"""Muck's stocky neutral form. Both outfits use these joint positions."""
from person import Person

SHEET, GROUND = '05-guttermaw.webp', 868
PAGE = dict(views=(278, 735, 1160))
ZOOM = 1.4


def pose(sheet):
    f = Person(sheet, 'guttermaw', .00236)
    f.axis_of_head(278, 1160)
    trunk = [
        (320, 205, 351, 642, 803), (350, 168, 388, 624, 839), (386, 147, 409, 603, 856),
        (435, 134, 422, 585, 872), (480, 130, 426, 571, 885), (535, 123, 433, 553, 884),
        (590, 122, 434, 550, 878), (640, 135, 421, 560, 868), (680, 150, 406, 579, 850),
        (715, 162, 394, 613, 822)
    ]
    arms = [('top', 114, 349, 30), ('shoulder', 104, 368, 39), (84, 411, 43),
            (72, 461, 45), ('elbow', 64, 505, 33), (59, 536, 32), (55, 571, 27),
            ('wrist', 49, 609, 19)]
    legs = [('hip', 199, 655, 48), (186, 686, 54), ('knee', 179, 723, 46),
            (181, 747, 40), (183, 766, 29), ('ankle', 176, 791, 31), (168, 816, 48),
            (158, 841, 61), (151, 867, 66)]
    arm_side = [(771, 349, 47), (778, 368, 54), (775, 411, 55), (764, 461, 50),
                (756, 505, 41), (751, 536, 37), (739, 571, 31), (731, 609, 24)]
    leg_side = [(655, 632, 815), (688, 633, 812), (723, 651, 807), (746, 668, 793),
                (766, 690, 783), (791, 683, 778), (810, 656, 784), (841, 613, 788), (867, 609, 785)]
    f.pose(trunk, arm=arms, leg=legs, arm_side=arm_side, leg_side=leg_side, neck=331, chin=358,
           crown=151, head_col=711, face_col=751, shoulder_col=749, waist=536, hip=624, arm_x=159, leg_x=91)
    return f


def build(sheet, alt=False):
    from portrait.muck_costume import dress
    f = pose(sheet)
    dress(f, alt)
    return f
