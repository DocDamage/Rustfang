"""Alba's bind landmarks measured on the front and profile plates."""
import numpy as np

FLOOR = 846
SCALE = 1.80 / 827


def xyz(x, depth, y):
    return np.asarray([x, -depth, FLOOR - y]) * SCALE


def game(x, depth, y):
    return [x * SCALE, (FLOOR - y) * SCALE, depth * SCALE]


JOINTS = [(0, -7, 377), (0, -6, 243), (0, -5, 143),
          (85, -10, 189), (93, -8, 311), (-86, -10, 189), (-95, -8, 311),
          (49, -9, 378), (60, 0, 582), (-49, -9, 378), (-60, 0, 582)]
PALMS = [(122, 7, 416), (-126, 7, 416)]
ANKLES = [(90, 1, 813), (-89, 1, 813)]
FINGERS = {
    'index': [(120, 14, 446), (118, 17, 462), (117, 20, 472), (116, 23, 478)],
    'middle': [(125, 8, 450), (124, 10, 466), (122, 13, 478), (119, 17, 486)],
    'ring': [(128, 3, 448), (128, 5, 463), (126, 7, 475), (123, 12, 483)],
    'little': [(130, -2, 444), (131, 0, 457), (130, 3, 466), (127, 6, 474)],
    'thumb': [(114, 11, 430), (109, 17, 442), (107, 22, 451), (108, 26, 461)],
}


def hand_points(side, label):
    return [(side * (x + (4 if side < 0 else 0)), d, y) for x, d, y in FINGERS[label]]


GRIP_AXIS = [(130, 11, 452), (-134, 11, 452)]
REST = dict(joints=[game(*p) for p in JOINTS], hands=[game(*p) for p in GRIP_AXIS],
            feet=[game(*p) for p in ANKLES], footBones=[43, 44], wide=.18, deep=.136, coat=False, stanceWidth=.94)
HANDS = [dict(palm=11 + 16*i, fore=4 + 2*i,
              digits=[dict(index=12 + 16*i + 3*j, name=name,
                           points=[game(*p) for p in hand_points(side, name)])
                      for j, name in enumerate(FINGERS)]) for i, side in enumerate((1, -1))]


def ramp(v, start, end):
    t = np.clip((v-start)/(end-start), 0, 1)
    return t*t*(3-2*t)


def influence(part, name, q):
    x, h, _ = q.T / SCALE
    y = FLOOR - h
    side = int(x.mean() < 0)
    arm, leg = 3 + side*2, 7 + side*2
    hand = HANDS[side]
    w = np.zeros((len(x), 45))

    def blend(a, b, t):
        w[:, a], w[:, b] = 1-t, t

    def add(joint, t):
        w[:] *= 1-t[:, None]
        w[:, joint] += t

    if part == 'face':
        w[:, 2] = 1
    elif part in ('torso', 'bodice'):
        blend(1, 0, ramp(y, 246, 309))
        if part == 'torso':
            add(2, .95*ramp(y, 158, 126))
        else:
            add(3, .26*ramp(x, 48, 95)*ramp(y, 229, 169))
    elif part == 'hair':
        blend(2, 1, .28*ramp(y, 129, 260))
    elif part == 'ruffle':
        blend(1, 3, ramp(y, 158, 197))
    elif part == 'chest-flounce':
        blend(1, 0, ramp(y, 246, 309))
    elif part == 'arm':
        blend(arm, arm+1, ramp(y, 285, 338))
        add(1, ramp(y, 240, 191)*ramp(np.abs(x), 99, 60))
        add(hand['palm'], ramp(y, 400, 451))
    elif part in FINGERS:
        digit = next(d for d in hand['digits'] if d['name'] == part)
        w[:, hand['palm']] = 1
        for level, (_, _, joint_y) in enumerate(FINGERS[part][:3]):
            add(digit['index']+level, ramp(y, joint_y-2, joint_y+5))
    elif part in ('pants', 'sash'):
        thigh = ramp(y, 320, 444)
        left = ramp(x, -37, 37)
        isolated = ramp(y, 393, 452)
        left = left*(1-isolated)+(side == 0)*isolated
        w[:, 0], w[:, 7], w[:, 9] = 1-thigh, thigh*left, thigh*(1-left)
        if part == 'pants':
            add(leg+1, ramp(y, 526, 673))
    elif part == 'belt':
        w[:, 0] = 1
    elif part == 'shoe':
        blend(leg+1, 43+side, ramp(y, 796, 825))
    else:
        raise ValueError(name)
    return w
