"""Original adult male anatomy aligned to the Fog Index four-view sheet."""

import numpy as np
from mesh import TAU, ball, freckles, material, net, paint, section, shell, spline, tube


TORSO = [
    (111,0,-9,19,18),(123,0,-9,20,20),(136,0,-11,22,24),(148,0,-11,27,27),
    (157,0,-11,44,33),(169,0,-11,68,39),(185,0,-11,83,47),(206,0,-11,84,50),
    (231,0,-12,77,49),(252,0,-13,68,45),(277,0,-14,65,42),(311,0,-14,62,40),
    (337,0,-15,64,41),(359,0,-14,71,45),(380,0,-14,76,48),(420,0,-13,76,45),
]
ARM = [
    (166,70,-5,9,13),(179,80,-7,17,23),(195,87,-8,22,27),(218,93,-8,22,27),
    (244,99,-6,19,25),(276,103,-1,16,23),(301,106,0,15,21),(321,109,-1,15,20),
    (346,112,2,17,21),(367,110,8,15,21),(389,109,11,12,18),(417,108,16,11,14),
    (440,108,18,10.1,13),
]
PALM = [(433,108,18,10.2,12.9),(447,107,19,11.8,13.65),(460,106,20,13.3,13.1),
        (470,106,22,12.6,11.7),(478,107,24,10.7,10.1)]
DIGITS = [
    [(98,29,471),(98,33.7,483),(99.2,38.2,492),(101.2,42.5,501)],
    [(104,27,476),(104.4,31.6,491),(105.6,36.8,501),(107.7,43.2,508)],
    [(110,22,474),(111.1,26.7,489),(111.8,32.2,499),(114,38.4,505)],
    [(116,16,471),(117.4,20.8,483),(118,26.0,493),(119,32.3,499)],
    [(100,16,449),(94,21,460),(92.4,27,471),(92.4,30.1,480)],
]
NAMES = ('Index','Middle','Ring','Little','Thumb')


def fingers(side):
    return [[(x*side,d,y) for x,d,y in chain] for chain in DIGITS]


def lobe(y, a, center, direction, h, circumference):
    delta = np.angle(np.exp(1j*(a-direction)))
    return np.exp(-((y-center)/h)**2 - (delta/circumference)**2)


def chest(y, a, lift=0):
    grid = section(TORSO, y, a, .91)
    folds = (2.4*lobe(y,a,305,0,59,.7) - 2.0*lobe(y,a,130,0,22,.28)
             + 1.9*lobe(y,a,145,.21,17,.18) + 1.7*lobe(y,a,146,-.29,18,.19))
    for sign in (-1,1):
        folds += (3.6*lobe(y,a,169,sign*.77,7.4,.6) + 7.7*lobe(y,a,207,sign*.53,28,.52)
                  + 4.1*lobe(y,a,222,np.pi+sign*.55,61,.6) - .81*lobe(y,a,286,sign*1.2,24,.24))
    grid[...,0] += lift*np.sin(a)
    grid[...,1] += (lift+folds)*np.cos(a)
    return grid


def arm(y, a, side, lift=0):
    grid = section(ARM, y, a, .95)
    delta = (4*lobe(y,a,196,1.31,19,.95) + 2.4*lobe(y,a,242,.42,32,.79)
             - 1.6*lobe(y,a,308,.15,10,.71) + 2.9*lobe(y,a,344,1.11,29,.66)
             + .48*lobe(y,a+.16*np.sin(y*.09),385,-.26,27,.12))
    grid[...,0] = side*(grid[...,0]+(lift+delta)*np.sin(a))
    grid[...,1] += (lift+delta)*np.cos(a)
    return grid


def build(skin):
    nails = material('Fog | unpainted keratin', 'bb8e79', .43, coat=.07, finish=190)
    seam = material('Fog | hand crease tone', '9c644f', .69, finish=190)
    y = np.linspace(TORSO[0][0], 389, 116)[:, None]
    a = np.arange(136)[None,:]*TAU/136
    points = chest(y, a)
    torso = net('Fog Index neck, clavicles and torso', points, skin, 'neck')
    torso['lod'] = 3400
    for side in (-1,1):
        y = np.linspace(ARM[0][0], ARM[-1][0], 147)[:,None]
        a = np.arange(72)[None,:]*TAU/72
        points = arm(y, a, side)
        sleeve = net('Forearm, elbow and deltoid', points, skin, 'arm')
        sleeve['lod'] = 2700
        sleeve['surfaceProfile'] = 'skin'
        paint(sleeve, freckles(points, skin, 87213+side, .45), 715 if side<0 else 808, 142)
        palm = shell('Palm', [(y, side*x, d,w,r) for y,x,d,w,r in PALM], skin, 'hands', .87, .27, 42, 41)
        palm['lod'] = 475
        for digit, name, index in zip(fingers(side), NAMES, range(5)):
            ys = np.linspace(digit[0][2]-1, digit[-1][2], 32)
            t = np.linspace(0, 1, len(ys))
            xy = spline([(y,x,d) for x,d,y in digit], ys)
            curve = np.c_[xy,ys]
            rr = (3.76-.29*index+.63*(index==4))*(1-.24*t)
            rr += .38*np.exp(-((t-.36)/.094)**2) + .28*np.exp(-((t-.68)/.067)**2)
            rr *= np.sqrt(np.clip((1.002-t)/.13,.022,1))
            finger = tube(name, curve, rr, skin, 'hands', 13)
            finger['lod'] = 280
            tip = curve[-6]+[.28*side,-rr[-6]*.89,.88]
            ball(name+' natural nail', tip, (rr[-6]*.72,.66,2.23), nails, 'hands', 16)
            u = np.linspace(-.6,.65,12)
            for ring in (10,20):
                points = curve[ring]+np.c_[u*rr[ring],(1-.51*u*u)*rr[ring],.51*u*u]
                tube(name+' flexor crease', points, .107, seam, 'hands', 5)
