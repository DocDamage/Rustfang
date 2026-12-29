"""Mio's bind landmarks in front/profile plate coordinates and 45 joint weights."""
import numpy as np

FLOOR = 702
SCALE = 1.72 / 690


def xyz(x, depth, y):
    return np.asarray([x, -depth, FLOOR - y]) * SCALE


def game(x, depth, y):
    return [x * SCALE, (FLOOR - y) * SCALE, depth * SCALE]


JOINTS = [(0, 0, 278), (0, -2, 211), (0, -3, 105), (62, -1, 145), (88, -4, 220),
          (-62, -1, 145), (-88, -4, 220), (38, -1, 287), (57, 3, 475),
          (-38, -1, 287), (-57, 3, 475)]
PALMS = [(111, 1, 318), (-111, 1, 318)]
ANKLES = [(77, -6, 638), (-77, -6, 638)]
FINGERS = {
    'index': [(111, 10.8, 342), (111.7, 10, 352), (111.3, 12, 360), (109.7, 15.2, 367)],
    'middle': [(115, 5.1, 344), (116.4, 5.8, 357), (115.2, 8.2, 369), (112.4, 11.4, 378)],
    'ring': [(117.1, -.3, 344), (118.5, .8, 357), (117.6, 3, 366), (115, 6.1, 374)],
    'little': [(119.5, -5.5, 340), (122, -4.5, 350), (121, -2.5, 359), (118, .4, 365)],
    'thumb': [(106.4, 9, 329), (104, 13.6, 339), (101.3, 15.8, 347), (99.7, 17.4, 356)],
}
REST = dict(joints=[game(*p) for p in JOINTS], hands=[game(*p) for p in PALMS],
            feet=[game(*p) for p in ANKLES], footBones=[43, 44], wide=.178, deep=.16, coat=False)
HANDS = [dict(palm=11 + 16 * i, fore=4 + 2 * i,
              digits=[dict(index=12 + 16 * i + 3 * j, name=name,
                           points=[game(side * x, d, y) for x, d, y in points])
                      for j, (name, points) in enumerate(FINGERS.items())]) for i, side in enumerate((1, -1))]


def ramp(v, start, end):
    t = np.clip((v - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def influence(part, name, q):
    x, h, d = q.T / SCALE
    y = FLOOR - h
    side = int(x.mean() < 0)
    arm = 3 + side * 2
    leg = 7 + side * 2
    hand = HANDS[side]
    w = np.zeros((len(x), 45))

    def blend(a, b, t):
        w[:, a] = 1 - t
        w[:, b] = t

    def add(joint, t):
        w[:] *= 1 - t[:, None]
        w[:, joint] += t

    if part == 'face':
        w[:, 2] = 1
    elif part == 'torso':
        blend(1, 0, ramp(y, 205, 264))
        add(2, ramp(y, 126, 103))
    elif part == 'bolero':
        w[:, 1] = 1
    elif part == 'sleeve':
        blend(arm, arm + 1, ramp(y, 193, 242))
        add(1, ramp(y, 176, 132) * ramp(np.abs(x), 103, 49))
    elif part == 'palm':
        blend(arm + 1, hand['palm'], ramp(y, 318, 343))
    elif part in FINGERS:
        digit = next(choice for choice in hand['digits'] if choice['name'] == part)
        w[:, hand['palm']] = 1
        for level, (_, _, joint_y) in enumerate(FINGERS[part][:3]):
            add(digit['index'] + level, ramp(y, joint_y - 3.5, joint_y + 4.5))
    elif part == 'thigh':
        blend(leg, leg + 1, ramp(y, 444, 508))
        add(0, ramp(y, 352, 283))
    elif part == 'boot':
        blend(leg + 1, 43 + side, ramp(y, 612, 654))
    elif part == 'skirt':
        # Let the outer pleats follow the thigh underneath during an open step.
        # Centre pleats bridge both sides and retain enough drape to clear the leading leg.
        drape = .93*ramp(y, 275, 355)
        left = ramp(x, -29, 29)
        w[:, 0] = 1-drape
        w[:, 7] = drape*left
        w[:, 9] = drape*(1-left)
    else:
        raise ValueError(name)
    return w
