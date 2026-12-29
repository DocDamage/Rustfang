"""June's plate measurements, bind landmarks and 45-joint weight rules."""
import numpy as np

FLOOR = 861
SCALE = 1.72 / 850


def xyz(x, depth, y):
    return np.asarray([x, -depth, FLOOR - y]) * SCALE


def game(x, depth, y):
    return [x * SCALE, (FLOOR - y) * SCALE, depth * SCALE]


JOINTS = [(0, -9, 373), (0, -8, 263), (0, -11, 126), (78, -9, 185), (108, -8, 312),
          (-78, -9, 185), (-108, -8, 312), (57, -10, 384), (78, 1, 568),
          (-57, -10, 384), (-78, 1, 568)]
PALMS = [(115, 10, 419), (-115, 10, 419)]
ANKLES = [(90, -2, 819), (-90, -2, 819)]
FINGERS = {
    'index': [(113, 18, 454), (111, 19, 466), (108.5, 21.5, 474), (108.5, 24, 483)],
    'middle': [(119.2, 11.8, 457), (118.6, 14, 472), (115, 17.3, 483), (111, 20.5, 494)],
    'ring': [(121.8, 6.4, 455), (121.9, 7.9, 469), (119.9, 10.4, 480), (116, 14.2, 490)],
    'little': [(124.1, 1.1, 450), (125.5, 3.8, 462), (124, 6.4, 471), (121.5, 9.1, 479)],
    'thumb': [(105.5, 13, 434), (102, 19.5, 447), (99.6, 23.8, 459), (101, 28.4, 472)],
}
REST = dict(joints=[game(*p) for p in JOINTS], hands=[game(*p) for p in PALMS],
            feet=[game(*p) for p in ANKLES], footBones=[43, 44], wide=.191, deep=.147, coat=False)
HANDS = [dict(palm=11 + 16*i, fore=4 + 2*i,
              digits=[dict(index=12 + 16*i + 3*j, name=name,
                           points=[game(side*x, d, y) for x, d, y in points])
                      for j, (name, points) in enumerate(FINGERS.items())]) for i, side in enumerate((1, -1))]


def ramp(v, start, end):
    t = np.clip((v-start)/(end-start), 0, 1)
    return t*t*(3-2*t)


def influence(part, name, q):
    x, h, d = q.T / SCALE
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
    elif part == 'torso':
        blend(1, 0, ramp(y, 270, 327))
        add(2, .72*ramp(y, 151, 119))
        upper = .68*ramp(np.abs(x), 60, 90)*ramp(y, 240, 200)
        add(3, upper*(x > 0))
        add(5, upper*(x < 0))
    elif part == 'hair':
        blend(2, 1, ramp(y, 128, 226))
    elif part == 'sleeve':
        blend(arm, arm+1, ramp(y, 284, 345))
        add(1, ramp(y, 216, 161)*ramp(np.abs(x), 120, 61))
    elif part == 'palm':
        blend(arm+1, hand['palm'], ramp(y, 413, 450))
    elif part in FINGERS:
        digit = next(d for d in hand['digits'] if d['name'] == part)
        w[:, hand['palm']] = 1
        for level, (_, _, joint_y) in enumerate(FINGERS[part][:3]):
            add(digit['index']+level, ramp(y, joint_y-3, joint_y+5))
    elif part in ('hips','jeans'):
        thigh = ramp(y,352,449)
        left = ramp(x,-37,37)
        if part == 'jeans':
            isolated = ramp(y,439,461)
            left = left*(1-isolated)+(side == 0)*isolated
        w[:, 0], w[:, 7], w[:, 9] = 1-thigh, thigh*left, thigh*(1-left)
        if part == 'jeans':
            add(leg+1, ramp(y, 533, 609))
            add(43+side, .40*ramp(y, 772, 825))
    elif part == 'boot':
        blend(leg+1, 43+side, ramp(y, 790, 837))
    else:
        raise ValueError(name)
    return w
