"""Hank Hitch's proportions in the two driving outfits."""
from person import Person
from portrait.cut import fabric
from portrait.hitch import HEAD_DROP
from portrait.hankgear import upper
from portrait.hankhat import headwear
from portrait.hanklegs import trousers, coat

SHEET, GROUND = '04-gallows.webp', 972
PAGE = dict(views=(230, 540, 908))


def build(sheet, alt=False):
    f = Person(sheet, 'gallows', .002)
    # Both outfits share a figure and rest pose. Station rows are in two-millimetre units.
    trunk = [(128, 176, 284, 489, 590), (158, 115, 345, 464, 635), (224, 112, 348, 447, 641),
             (275, 123, 337, 438, 632), (324, 138, 322, 453, 625), (399, 137, 323, 443, 626),
             (451, 135, 325, 451, 628), (493, 138, 322, 455, 628)]
    arm = [('top', 88, 144, 30), ('shoulder', 88, 173, 38), (88, 238, 42), ('elbow', 88, 326, 36),
           (88, 365, 42), (88, 414, 32), ('wrist', 88, 480, 25)]
    leg = [('hip', 174, 456, 52), (172, 521, 57), (168, 595, 52), ('knee', 165, 668, 42),
           (164, 724, 45), (161, 775, 49), (160, 821, 42), ('ankle', 161, 878, 38),
           (162, 935, 45), (164, 972, 46)]
    f.pose(trunk, arm=arm, leg=leg, neck=115, chin=94+HEAD_DROP/f.k, crown=-43+HEAD_DROP/f.k, chest=197, waist=345, hip=421,
           face_col=540, head_col=539, shoulder_col=534, arm_x=131, leg_x=67,
           arm_side=[(y, 535, 40) for y in (144, 173, 238, 326, 365, 414, 480)],
           leg_side=[(450, 441, 627), (530, 453, 626), (611, 461, 615), (668, 467, 606),
                     (752, 470, 611), (822, 477, 612), (878, 488, 596), (972, 417, 605)],
           loose=('arm', 'leg'))
    tag = 'gallows-alt' if alt else 'gallows'
    clothes = fabric(tag+'-wardrobe.png')
    head_src = fabric('gallows-reference.png')
    headwear(f, clothes, head_src, alt)
    upper(f, clothes, head_src, alt)
    trousers(f, clothes, alt)
    if alt:
        coat(f, clothes)
    return f
