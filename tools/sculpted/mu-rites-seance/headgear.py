"""Sculpt the hood, breathing assembly, optical lenses and headphone hardware."""

from math import cos, pi, sin

import bpy
import numpy as np

from mesh import TAU, ball, guide, material, net, paint, shell, spline, tube
from pigment import fabric, pigment
from wardrobe import facing, rim, signpow, stitching


def basis(axis):
    n = np.asarray(axis, dtype=float)
    n /= np.linalg.norm(n)
    a = np.cross(n, [0,0,1])
    a /= np.linalg.norm(a)
    return n, a, np.cross(a,n)


def lathe(name, center, axis, profile, material, part='head', sides=70, squish=1):
    n, a, b = basis(axis)
    angle = np.arange(sides)[None,:]*TAU/sides
    depth, radius = np.asarray(profile, dtype=float).T[:,:,None,None]
    grid = center+depth*n+radius*(np.cos(angle)[...,None]*a+np.sin(angle)[...,None]*b*squish)
    return net(name, grid, material, part), grid


def detail_point(center, axis, depth, radius, angle):
    n, a, b = basis(axis)
    return np.asarray(center)+depth*n+radius*(cos(angle)*a+sin(angle)*b)


def hood(canvas, seam, thread, lining):
    # Crest, face opening and slack under the lower edge of the headphones.
    rows = [(27, 3, -1, 11, .02), (32, 22, -5, 31, .10), (42, 35, -8, 43, .22),
            (54, 44, -9, 51, .49), (67, 47, -8, 61, .81), (86, 49, -10, 66, .98),
            (100, 50, -12, 62, .99), (115, 47, -13, 59, .96),
            (128, 51, -14, 56, .83), (141, 57, -11, 53, .68), (153, 56, -8, 49, .72)]
    y = np.linspace(27,153,126)[:,None]
    u = np.linspace(0,1,202)[None,:]
    w,d,r,opening = np.moveaxis(spline(rows,y),-1,0)
    a = opening+(TAU-2*opening)*u
    fold = (.8*np.sin(11*a+.076*y)+.66*np.cos(7*a-.095*y)+
            6.7*np.exp(-((y-128+.18*r*np.cos(2*a))/8.2)**2)*np.sin(2.05*a+.5))
    d0 = d+(r+fold)*signpow(np.cos(a), .86)
    x = (w+.64*fold)*signpow(np.sin(a),.9)
    heights = y+.41*fold+4.2*np.exp(-((y-146)/13)**2)*np.cos(a)
    grid = np.stack([x,d0,heights],-1)
    obj = facing('Two-piece pointed canvas hood', grid, canvas, 'hood', ['Hood left', 'Hood right'], .0039)
    fabric(obj, grid, canvas, (802, 148), 805, wrap=False)
    crown = [(31,0,-2,5,15),(36,0,-1,19,30),(42,0,-2,26,44),
             (49,0,-2,31,47),(59,0,-3,35,48),(66,0,-3,34,46)]
    shell('Shaped canvas forehead lining',crown,seam,'head',.91,.3,42)
    neck = [(108,0,-10,29,38),(123,0,-6,31,39),(136,0,-1,41,42),(149,0,0,46,45),(164,0,0,44,43)]
    shell('Collar and black hood lining', neck, lining, 'neck', .91, 1.92, 47)
    for side in (0,-1):
        path = grid[:,side]
        tube('Turned hood face edge',path,1.65,seam,'hood',9)
        stitching('Hood opening double seam', path+[.7 if side==0 else -.7,.8,0], thread,'hood',radius=.33)
    for t in (99,103):
        stitching('Hood crown to center back seam',grid[7:,t]+[0,-.62,0],thread,'hood',radius=.38)
    rim('Folded hood bottom edge', grid[-1], seam, 'hood', .58)


def breathing_mask(m):
    rows = [(47, 18, 41, 5), (53, 27, 47, 9), (66, 34, 52, 10), (80, 34, 51, 11),
            (90, 30, 55, 11), (102, 28, 55, 11), (117, 23, 55, 10), (131, 13, 45, 8),
            (139, 4, 43, 2)]
    h = np.linspace(47,139,108)[:,None]
    u = np.linspace(-1,1,106)[None,:]
    width, depth, curve = np.moveaxis(spline(rows,h),-1,0)
    nose = 9*np.exp(-((h-86)/14)**2-(u/.31)**2)+3.1*np.exp(-((h-59)/16)**2-(u/.36)**2)
    cheek = 1.8*np.exp(-((abs(u)-.62)/.15)**2-((h-96)/23)**2)
    d = depth+curve*(1-abs(u)**1.8)+nose+cheek
    y = h+2.5*u**2*np.cos(h*.059)
    grid = np.stack([width*u,d,y],-1)
    mask = facing('Molded leather full-face respirator', grid, m['mask'], 'head', ['Leather respirator shell'], .0056)
    fabric(mask, grid, m['mask'], (678, 426), 961, 'leather', wrap=False)
    for side in (0,-1):
        path = grid[:,side]
        tube('Mask turned leather rim',path,1.65,m['black'],'head',10)
        stitching('Respirator double stitch', grid[:,5 if side==0 else -6]+[0,.65,0],
                  m['stitch'],'head',radius=.3)

    center, axis = (0, 60, 110), (0, 1, .235)
    lathe('Tripartite mouth filter seat', center, axis,
          [(-8, 18.5), (-4, 20), (0, 18.1), (5, 17.3), (13, 17.65), (15, 16.7)], m['black'])
    lathe('Turned bronze filter canister',center,axis,
          [(1,16.8),(3,18.1),(4.1,18.1),(4.8,17),(12,16.85),(13,17.65),(15.5,17.65),
           (17.1,16.6),(17.75,14.25),(15.65,13.1),(13.7,13.1)], m['brass'])
    lathe('Charcoal intake grille backing',center,axis,[(12.6,14),(13.3,13.8),(14,1)],m['black'])
    for r, depth in [(13.4,16.8),(9.45,16.9),(5.55,17.1),(1.75,17.35)]:
        path = [detail_point(center,axis,depth,r,a) for a in np.linspace(0,TAU,61)]
        tube('Bronze concentric intake grille',path,.56,m['gold'],'head',7,closed=True)
    for k in range(11):
        a = TAU*k/11
        for j in range(3):
            dr = (2.2, 6.0, 9.9, 13.3)
            path = [detail_point(center,axis,17.13,dr[j],a+.08*j),
                    detail_point(center,axis,16.88,dr[j+1],a-.061*j)]
            tube('Intake radial vane',path,.61,m['brass'],'head',7)
        q = detail_point(center,axis,17.4,15.2,a+.12)
        ball('Vent bezel rivet',q,(.66,.43,.66),m['gold'],'head',10)
    for k in range(40):
        a = TAU*k/40
        path = [detail_point(center,axis,5.1,17.4,a), detail_point(center,axis,11.85,17.4,a)]
        tube('Cast filter knurl',path,.51,m['bronze'],'head',6)
    for side in (-1,1):
        path=guide([(side*10,63,95),(side*20,61,99),(side*27,56,108),(side*21,55,126)],35)
        tube('Mask upper reinforcement',path,1.5,m['bronze'],'head',9)


def glass(m, side):
    center, axis = (side*17.7, 55.2, 73.4 if side>0 else 72.5), (side*.212, 1, -.09)
    lathe('Goggle leather mounting cup',center,axis,
          [(-8,15.4),(-4,15.5),(1,15.2),(5,14.5),(8,14.0)],m['black'],squish=1.04)
    lathe('Recessed bronze eyepiece',center,axis,
          [(1,14.3),(2.3,14.8),(4.4,14.6),(6.5,13.65),(8.5,13.3),
           (9,12.4),(8.55,11.7),(5.7,11.55)],m['brass'])
    lathe('Burnished eyepiece lip',center,axis,
          [(7.95,13.02),(8.45,13.11),(9.18,12.48),(9.21,11.79),(8.66,11.58)],m['gold'])
    for k in range(16):
        a = TAU*k/16
        path = [detail_point(center,axis,2.85,14.92,a),detail_point(center,axis,5.5,14.14,a)]
        tube('Eyepiece knurl',path,.47,m['bronze'],'head',6)
    r = np.linspace(.025,11.74,43)
    profiles = np.c_[8.12+2.32*np.sqrt(1-(r/12.1)**2),r]
    obj,_ = lathe('Luminescent acid-green optical glass',center,axis,profiles,m['glass'],sides=88)
    a = np.arange(88)[None,:]*TAU/88
    radius = r[:,None]/11.74
    low = pigment('233e08')
    green = pigment('83ba16')
    pale = pigment('dcff87')
    falloff = np.clip((1-radius**1.8)*.84+.16*np.cos(5*a+radius*11),0,1)
    falloff *= .75+.25*np.sin(a+.4)**2
    rgb = low+(green-low)*falloff[...,None]
    highlight = np.exp(-((radius-.59)/.10)**2-((np.sin(a)-.82)/.19)**2)
    highlight = np.broadcast_to(highlight,(len(r),88))*(np.cos(a)<.55)
    filament = .29*np.exp(-((radius-.46)/.22)**2)*(.45+.55*np.cos(5*a+.27)**2)
    rgb += (pale-rgb)*(.66*highlight+.75*filament)[...,None]
    paint(obj,rgb,456 if side>0 else 562,430)
    obj['emissiveLens'] = True
    for d,r0,colour in [(8.51,10.9,m['olive']), (8.78,10.55,m['bronze'])]:
        path=[detail_point(center,axis,d,r0,a0) for a0 in np.linspace(0,TAU,59)]
        tube('Lens retaining lip',path,.30,colour,'head',7,closed=True)


def headphones(m):
    q = guide([(-53,-3,81),(-50,-2,61),(-43,-3,44),(-31,-5,28),(-15,-5,21),
               (0,-5,20),(16,-5,22),(32,-5,29),(46,-4,45),(52,-3,63),(54,-2,80)],104)
    tube('Headphone band leather padding',q+[0,0,2.6],3.6,m['black'],'head',14)
    for shift in (-4, 4):
        tube('Oxidized brass headband rail',q+[0,shift,0],1.47,m['brass'],'head',9)
        stitching('Fine engraved headband edge',q+[0,shift+.75,-.7],m['gold'],'head',radius=.32)
    for side in (1,-1):
        center, axis = (side*46,-1,83), (side,0,0)
        lathe('Headphone padded ear seal',center,axis,[(-5,16.3),(-2,19.6),(1,20.6),(4,19.4),(6,17.3)],
              m['black'])
        lathe('Round machined audio cup',center,axis,[(3,18.2),(4.5,20),(7.6,20.1),(10,19),(12.5,18.6),
              (14,17.6),(15.5,15.7),(16,1)],m['brass'])
        for d,r,mat in [(7.5,20.35,m['bronze']),(13.4,18.3,m['gold']),(16,13.1,m['gold']),(16.3,10.1,m['bronze'])]:
            path = [detail_point(center,axis,d,r,a) for a in np.linspace(0,TAU,61)]
            tube('Machined ear cup ridge',path,.59,mat,'head',7,closed=True)
        for k in range(27):
            a = TAU*k/27
            p = detail_point(center,axis,16.13,8.8,a)
            r = detail_point(center,axis,16.3,4.4,a-.28)
            tube('Headphone face radial vent',[p,r],.44,m['black'],'head',6)
        for k in range(6):
            a = TAU*k/6+.15
            q = detail_point(center,axis,16.2,14.6,a)
            ball('Cup fastener',q,(.69,.76,.82),m['gold'],'head',10)
        arm = guide([(side*60,-7,73),(side*61,-10,63),(side*54,-9,49),(side*46,-7,43)],39)
        tube('Headphone cup yoke',arm,2.65,m['brass'],'head',10)
        tube('Headphone cup yoke polished edge',arm+[side*1.87,.15,0],.58,m['gold'],'head',7)


def locks(m):
    for side in (-1,1):
        for k,(x0,y0,length) in enumerate([(26,89,243),(35,66,230),(41,74,253),(44,84,217),
                                            (48,92,199),(51,101,195)]):
            stop = length+(side<0)*10*np.sin(k+.6)
            q = guide([(side*x0,34+2*k,y0),
                       (side*(x0+3),44+1.2*k,108+2.3*k),
                       (side*(x0-2+sin(k+side)*2.7),53+k,139+2*k),
                       (side*(x0-4+2*cos(k*.8)),61+k,177+k),
                       (side*(x0-3+2*sin(k+side)),64+k*.44,stop)],104)
            t = np.linspace(0,1,len(q))
            w = (4.35-.31*k)*(.92+.15*np.sin(t*12+k))*np.interp(t,[0,.85,1],[1,1,.42])
            tube('Coiled brown loc',q,w,m['hair'] if k%3 else m['hairWarm'],'mane',12,twist=49)
            # Fine smaller helices let the body keep a natural silhouette in profile.
            from mesh import frame
            a,b=frame(q)
            for phase in (0,2*pi/3,4*pi/3):
                swirl = q+(w*.94)[:,None]*(np.cos(phase+141*t)[:,None]*a+np.sin(phase+141*t)[:,None]*b)
                tube('Fine loc fibers',swirl,np.linspace(.58,.29,len(t)),m['hairWarm'],'mane',6)
            if k<5:
                for index in (int(56+k*3),int(78+k*2)):
                    sample = slice(index,index+7)
                    tube('Brass loc cuff',q[sample],w[sample]+.57,m['brass'],'mane',13,twist=1.3)
                    for t0 in (index+1,index+5):
                        tube('Cuff knurled ridge',q[t0:t0+2],w[t0:t0+2]+.74,m['gold'],'mane',12)
    q = guide([(0,53,130),(1.5,57,148),(1,65,181),(0,66,198),(1,64,204)],60)
    tube('Braided respirator power lead',q,3.2,m['bronze'],'mane',11,twist=32)
    for k in range(4,50,3):
        tube('Spiral power lead grip',q[k:k+2],3.55,m['brass'],'mane',12)


def build(m):
    hood(m['canvas'],m['seam'],m['stitch'],m['black'])
    breathing_mask(m)
    for side in (1,-1):
        glass(m,side)
    headphones(m)
    locks(m)

