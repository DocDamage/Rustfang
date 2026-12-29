"""Static's bind landmarks and skin weights, in pixels of the realistic plate."""
import numpy as np

FLOOR = 859
SCALE = 1.74 / 839
JOINTS = [(0,-11,380), (0,-10,246), (0,-9,127),
          (78,-12,176), (95,-3,298), (-77,-11,176), (-96,-3,298),
          (41,-11,383), (54,3,580), (-42,-11,383), (-53,3,580)]
PALMS = [(105,4,418), (-108,4,418)]
ANKLES = [(65,-4,795), (-61,-4,795)]
FINGERS = {
    'index': [(104,15,452), (103,17,465), (102,20,476), (101,23,482)],
    'middle': [(109,8,455), (108,10,470), (107,13,482), (104,17,490)],
    'ring': [(112,2,453), (112,5,467), (111,8,478), (108,10,486)],
    'little': [(115,-3,449), (116,0,460), (115,3,472), (112,6,479)],
    'thumb': [(99,11,436), (95,18,448), (93,21,458), (93,25,468)],
}


def xyz(x, depth, y):
    return np.asarray([x, -depth, FLOOR-y])*SCALE


def game(x, depth, y):
    return [x*SCALE, (FLOOR-y)*SCALE, depth*SCALE]


def hand_points(side, name):
    return [(side*(x+3*(side<0)), d, y) for x,d,y in FINGERS[name]]


REST = dict(joints=[game(*p) for p in JOINTS], hands=[game(111,9,457),game(-114,9,457)],
            feet=[game(*p) for p in ANKLES], footBones=[43,44], wide=.15, deep=.118,
            coat=False, stanceWidth=.90)
HANDS = [dict(palm=11+16*i, fore=4+2*i,
              digits=[dict(index=12+16*i+3*j,name=name,
                           points=[game(*p) for p in hand_points(side,name)])
                      for j,name in enumerate(FINGERS)]) for i,side in enumerate((1,-1))]


def ramp(v, start, end):
    t = np.clip((v-start)/(end-start), 0, 1)
    return t*t*(3-2*t)


def influence(part, name, q):
    x, h, _ = q.T/SCALE
    y = FLOOR-h
    side = int(x.mean()<0)
    arm, leg = 3+2*side, 7+2*side
    hand = HANDS[side]
    w = np.zeros((len(x),45))

    def blend(a,b,t):
        w[:,a],w[:,b] = 1-t,t

    def add(joint,t):
        w[:] *= 1-t[:,None]
        w[:,joint] += t

    if part in ('face','hair'):
        w[:,2] = 1
    elif part in ('torso','vest'):
        blend(1,0,ramp(y,236,379))
        if part == 'torso':
            add(2,ramp(y,155,123))
        else:
            edge = .14*ramp(y,232,173)
            add(3,edge*ramp(x,54,79))
            add(5,edge*ramp(x,-54,-79))
    elif part == 'choker':
        blend(2,1,ramp(y,142,164))
    elif part == 'arm':
        blend(arm,arm+1,ramp(y,272,322))
        add(1,.53*ramp(y,232,178)*ramp(np.abs(x),94,63))
        add(hand['palm'],ramp(y,405,449))
    elif part in FINGERS:
        digit = next(d for d in hand['digits'] if d['name']==part)
        w[:,hand['palm']] = 1
        for k,(_,_,at) in enumerate(FINGERS[part][:3]):
            add(digit['index']+k,ramp(y,at-3,at+5))
    elif part in ('denim','plaid'):
        hip = ramp(y,333,429)
        left = ramp(x,-32,32)
        if part == 'denim':
            isolated = ramp(y,382,442)
            left = left*(1-isolated)+(side==0)*isolated
        bend = ramp(y,531,626)
        w[:,0] = 1-hip
        w[:,7],w[:,8] = hip*left*(1-bend),hip*left*bend
        w[:,9],w[:,10] = hip*(1-left)*(1-bend),hip*(1-left)*bend
    elif part == 'belt':
        w[:,0] = 1
    elif part == 'boot':
        blend(leg+1,43+side,ramp(y,751,814))
    else:
        raise ValueError(name)
    return w
