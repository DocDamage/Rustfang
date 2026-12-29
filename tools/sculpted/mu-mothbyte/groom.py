"""Center-parted scalp, twisted double buns, woven ties and dyed face-framing locks."""
import numpy as np

from anatomy import HEAD, front, surface
from mesh import TAU, ellipsoid, net, path, pipe, ring_set


def scalp(angle,t):
    center = 169.23
    a = abs((angle+np.pi)%TAU-np.pi)
    hairline = np.interp(a,[0,.16,.36,.65,.98,1.26,1.49,1.71,1.98,2.36,np.pi],
                         [center,169.50,169.30,167.95,164.94,162.67,162.11,157.7,156.13,154.8,154.4])
    z = hairline+(172.62-hairline)*t
    q = surface(angle,z,.37+.42*np.sin(np.pi*t*.87))
    q[...,2] += .25+.48*t
    return q


def build(m):
    rng = np.random.default_rng(1148)
    a = np.linspace(-np.pi,np.pi,142,endpoint=False)[None,:]
    t = np.linspace(0,1,61)[:,None]
    net('Center-parted scalp with tapered nape',scalp(a,t),m['hair'],'hair',caps=True)
    q = scalp(np.zeros(31),np.linspace(.043,.985,31))
    q[:,1] += .047
    pipe('Front center part',q,.012+.027*np.sin(np.pi*np.linspace(0,1,len(q)))**.69,m['lid'],'hair',sides=6)
    q = scalp(np.full(37,np.pi),np.linspace(.02,.94,37))
    q[:,1] -= .05
    pipe('Rear center part',q,.032+.031*np.sin(np.pi*np.linspace(0,1,len(q))),m['lid'],'hair',sides=6)
    for side in (1,-1):
        # The comb lines converge on each side of the head behind the hair ties.
        for i in range(51):
            u = np.linspace(0,1,32)
            start = .063+(i/50)*3.02
            angle = side*(start+(1.265-start)*(.46*u+.55*u*u))
            t = .013+.82*u+.025*np.sin(4*u+1.7*i)
            q = scalp(angle,t.clip(0,1))
            q[:,0] += .042*side
            q[:,1] += .026*np.cos(angle)
            q[:,2] += .013
            radius = .024+.027*np.sin(np.pi*u)**.61
            pipe('Comb line',q,radius,m['hairlight' if i%5==2 else 'hair'],'hair',sides=5)
        bun(side,m,rng)
        forelock(side,m)


def bun(side,m,rng):
    center = np.array((side*7.25,-2.94,171.93 if side==1 else 171.65))
    ellipsoid('Space bun underwrap',center,(3.23,3.28,2.96),m['hair'],'hair',29)
    axis = np.array((side*.59,-.18,.788))
    binormal = np.array((.29*side,.956,0))
    across = np.cross(binormal,axis)
    # Spaced nested coils leave a visibly twisted, looped surface around the crown.
    for section in range(15):
        u = np.linspace(0,1,68)
        offset = rng.uniform(-.23,.23)
        a = section*.67+TAU*(.89+.033*section+offset*.09)*u+.15*np.sin(4.7*u+section)
        r = 1.35+(2.63+offset)*np.sin(np.pi*u)**.70+.16*np.cos(5.9*u+section)
        q = (center+axis*(2.34*u-1.29+.19*np.cos(3*a)+.35*np.cos(a+section))[:,None]
             +across*np.cos(a)[:,None]*r[:,None]+binormal*np.sin(a)[:,None]*(.97*r)[:,None])
        gauge = .165+.28*np.sin(np.pi*u)**.88+.071*np.cos(section-13*u)
        pipe('Twisted space bun wrap',q,gauge,m['hairlight' if section in (3,7) else 'hair'],'hair',sides=9)
        for i in range(7):
            phase = i*TAU/7+.16*np.sin(20*u+i)
            stripe = q+(gauge*np.cos(phase))[:,None]*axis*.93
            stripe += (gauge*np.sin(phase))[:,None]*(np.cos(a)[:,None]*across+np.sin(a)[:,None]*binormal)*1.045
            pipe('Comb line | bun fiber',stripe,.009+.023*np.sin(np.pi*u),m['hairlight' if i%3==0 else 'hair'],'hair',sides=4)
    ties = [(side*5.15,-2.57,169.51),(side*5.43,-2.62,169.82)]
    ring_set('Twin velvet mint hair tie',ties,[across]*2,[binormal]*2,
             [3.0,3.16],[3.31,3.43],.20,m['mint'],'hair',sides=44,tube=9)
    for index in range(27):
        phase = index*2.399+rng.uniform(-.08,.08)
        u = np.linspace(0,1,38)
        turn = phase+(1.68+.53*np.sin(index))*u
        r = 3.02+(2.12+.73*np.cos(index))*np.sin(np.pi*u*.80)**1.03
        q = center+(1.38-3.41*u+.49*np.sin(index))[:,None]*axis
        q += r[:,None]*(np.cos(turn)[:,None]*across+np.sin(turn)[:,None]*binormal)
        q[:,2] -= (1.6+.49*np.cos(index))*u*u
        pipe('Fine flyaway | soft bun halo',q,.013+.099*(1-u)**1.09,m['hairlight' if index%3==1 else 'hair'],'hair',sides=5)


def forelock(side,m):
    z = 169.44
    q = path([
        (side*.91,front(.91,z)+.36,z),(side*2.91,6.76,168.97),(side*4.85,6.34,166.4),
        (side*5.85,5.47,163.74),(side*6.50,4.53,160.06),(side*7.26,4.58,157.6),
        (side*9.42,4.9,154.57),(side*10.1,5.55,152.1),(side*8.33,5.82,148.56),
        (side*8.29,6.0,146.00),(side*9.13,6.55,143.95 if side==1 else 145.17),
    ],100)
    u = np.linspace(0,1,len(q))
    spread = np.interp(u,[0,.13,.40,.70,.89,1],[.18,.42,.35,.28,.17,.008])
    pipe('Teal money piece | shaped S curl',q,spread*.76,m['teal'],'hair',sides=11)
    for i in range(14):
        fiber = q.copy()
        shift = (i-6.5)/7
        fiber[:,0] += side*spread*(shift+.25*np.sin(13*u+i)*u)
        fiber[:,1] += spread*np.sqrt(1-shift**2)*(.8+.14*np.sin(7*u+i))
        fiber[:,2] += np.sin(i+8*u)*spread*.22
        pipe('Mint ribbon fiber',fiber,.003+spread*(.064 if i%2 else .096),
             m['wisplight' if i%5 else 'mint'],'hair',sides=5)
    for i in range(7):
        t = u[9:]
        filament = q[9:].copy()
        drift = np.sin(np.pi*t)**1.16*np.sin(3+t*5.8+i*2.41)
        filament[:,0] += side*(.30+i*.084)*drift
        filament[:,1] += .22+.29*drift
        filament[:,2] += (.12+.04*i)*drift
        pipe('Fine flyaway | teal filament',filament,.006+.026*np.sin(np.pi*t)**.82,
             m['wisplight' if i%2 else 'teal'],'hair',sides=4)
