"""Sal Bellows."""
from person import *
from portrait.sal import fit_rig

SHEET, GROUND = '01-hellblock.webp', 963
PAGE = dict(views=(250, 640, 1031))
SKIN = rgb(0xd9917a)

def pose(sheet):
    f = Person(sheet, 'hellblock', .002316); f.axis_of_head(258, 1020, -13, -9)
    trunk = [(222, 205, 297, 592, 672), (240, 172, 328, 565, 690), (262, 158, 342, 545, 700), (285, 154, 346, 535, 703), (310, 157, 343, 532, 702), (335, 167, 333, 539, 695), (360, 171, 329, 541, 690), (390, 171, 329, 536, 690), (420, 165, 335, 541, 690),
             (460, 163, 337, 540, 690), (500, 160, 340, 526, 690), (560, 148, 351, 517, 692), (604, 142, 354, 513, 692), (624, 175, 326, 540, 672)]
    f.pose(trunk, arm=[('top', 126, 238, 26), ('shoulder', 108, 268, 36), (90, 320, 45), (74, 368, 53), ('elbow', 66, 405, 46), (60, 430, 41), (57, 462, 34), (46, 492, 31), ('wrist', 46, 520, 30)],
           leg=[('hip', 190, 575, 40), (182, 640, 40), (164, 690, 53), ('knee', 150, 715, 53), (143, 735, 53), (143, 772, 41), (130, 788, 53), (121, 830, 41), (120, 840, 41), ('ankle', 117, 885, 42), (110, 908, 54), (100, 935, 65), (100, 962, 66)],
           arm_side=[(668, 238, 30), (672, 270, 42), (668, 320, 52), (662, 370, 58), (655, 405, 48), (640, 440, 42), (620, 480, 38), (605, 520, 40)],
           leg_side=[(575, 535, 690), (640, 530, 692), (690, 560, 692), (720, 578, 690), (760, 582, 688), (786, 578, 695), (830, 585, 682), (870, 590, 678), (892, 574, 682), (906, 545, 686), (922, 520, 696), (962, 516, 697)],
           neck=228, chin=222, crown=129, face_col=634, chest=330, waist=420, hip=520, arm_x=150, leg_x=60)
    fit_rig(f)
    return f


def build(sheet):
    f = pose(sheet)
    from portrait.cut import fabric, shirt, coat, collar
    from portrait.corner import arms, hardware
    from portrait.feet import legs
    sample = fabric()
    tail = chain(f, ['cloth0', 'hem0'], 'hips', [(0, 500, 715), (0, 590, 735), (0, 700, 752)], 'cloth', 1, .9)
    shirt(f, sample)
    coat(f, sample, tail)
    collar(f, sample)
    arms(f, sample)
    hardware(f, sample)
    legs(f, sample)
    return f
