"""Jinx's 45 performance joints fitted to her own front and profile measurements."""
import numpy as np

FLOOR = 855
SCALE = 1.78 / 838
JOINTS = [(0,-14,376), (0,-9,239), (0,-7,132),
          (77,-11,180), (104,-4,300), (-77,-11,180), (-104,-4,300),
          (45,-11,382), (55,0,575), (-45,-11,382), (-55,0,575)]
PALMS = [(111,5,404), (-111,5,404)]
ANKLES = [(70,-11,811), (-70,-11,811)]
FINGERS = {
    'index': [(108,13,439),(108,16,451),(106,18,461),(105,22,466)],
    'middle': [(113,8,442),(112,11,455),(111,14,466),(109,18,472)],
    'ring': [(116,1,440),(116,5,453),(116,8,463),(113,11,469)],
    'little': [(119,-4,436),(119,-1,447),(118,2,457),(116,5,463)],
    'thumb': [(105,11,418),(100,17,429),(98,20,439),(97,23,448)],
}


def xyz(x, depth, y):
    return np.asarray([x, -depth, FLOOR-y])*SCALE


def game(x, depth, y):
    return [x*SCALE, (FLOOR-y)*SCALE, depth*SCALE]


def hand_points(side, name):
    return [(side*x, d, y) for x,d,y in FINGERS[name]]


REST = dict(joints=[game(*p) for p in JOINTS], hands=[game(110,10,444),game(-110,10,444)],
            feet=[game(*p) for p in ANKLES], footBones=[43,44], wide=.145, deep=.117,
            coat=False, stanceWidth=.92)
HANDS = [dict(palm=11+16*i, fore=4+2*i,
              digits=[dict(index=12+16*i+3*j,name=name,
                           points=[game(*p) for p in hand_points(side,name)])
                      for j,name in enumerate(FINGERS)]) for i,side in enumerate((1,-1))]


def ramp(value, start, end):
    v = np.clip((value-start)/(end-start), 0, 1)
    return v*v*(3-2*v)


def influence(part, name, coordinates):
    x, h, _ = coordinates.T/SCALE
    y = FLOOR-h
    side = int(x.mean() < 0)
    arm, leg = 3+2*side, 7+2*side
    hand = HANDS[side]
    weights = np.zeros((len(x),45))

    def blend(a,b,t):
        weights[:,a], weights[:,b] = 1-t, t

    def add(bone, weight):
        weights[:] *= 1-weight[:,None]
        weights[:,bone] += weight

    if part in ('face','hair'):
        weights[:,2] = 1
    elif part == 'ponytail':
        blend(2, 1, .72*ramp(y,161,287))
    elif part in ('torso','jersey'):
        blend(1, 0, ramp(y,245,379))
        if part == 'torso':
            add(2, ramp(y,158,126))
        else:
            add(3, .26*ramp(y,224,176)*ramp(x,56,76))
            add(5, .26*ramp(y,224,176)*ramp(x,-56,-76))
    elif part == 'choker':
        blend(2, 1, ramp(y,141,163))
    elif part == 'arm':
        blend(arm, arm+1, ramp(y,268,332))
        add(1, .85*ramp(y,227,174)*ramp(abs(x),98,70))
        add(hand['palm'], ramp(y,395,432))
    elif part in FINGERS:
        digit = next(digit for digit in hand['digits'] if digit['name'] == part)
        weights[:,hand['palm']] = 1
        for i, (_,_,at) in enumerate(FINGERS[part][:3]):
            add(digit['index']+i, ramp(y,at-3,at+4))
    elif part in ('denim','chain'):
        hip = ramp(y,342,454)
        if part == 'denim':
            left = ramp(x,-12,12)
            isolated = ramp(y,404,473)
            left = left*(1-isolated) + (side == 0)*isolated
        else:
            left = np.full_like(x, side == 0)
            hip *= .83
        bend = ramp(y,523,637)
        settle = ramp(y,757,816) * .43
        weights[:,0] = 1-hip
        weights[:,7],weights[:,8] = hip*left*(1-bend),hip*left*bend*(1-settle)
        weights[:,9],weights[:,10] = hip*(1-left)*(1-bend),hip*(1-left)*bend*(1-settle)
        weights[:,43],weights[:,44] = hip*left*bend*settle,hip*(1-left)*bend*settle
    elif part == 'belt':
        weights[:,0] = 1
    elif part == 'shoe':
        blend(leg+1,43+side,ramp(y,788,830))
    else:
        raise ValueError(name)
    return weights
