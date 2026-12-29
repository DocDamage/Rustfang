"""Build Alba's individual Blender sculpt from her four-view plate and GarmentCode cuts."""
from pathlib import Path
import json
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from mesh import AROUND, armature, ellipsoid, grid, material, paint, panel, piece, pigment, ring, smooth_profile, stitch
from portrait import make_portrait, sun
from rig import FINGERS, hand_points, ramp
from studio import studio

ROOT = Path('art/pedestrians/MU-SOL-ALBA').resolve()
OUT = ROOT / 'realism'
OUT.mkdir(parents=True, exist_ok=True)
draft = json.loads((ROOT/'pattern/uniform.json').read_text())
fit = draft['fit']
pattern = draft['pattern']
assert len(pattern['panels']) == 13 and pattern['stitches']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = np.random.default_rng(6417)

skin = material('Alba warm bronze complexion', 'a86c43', .54, finish=191, coat=.07)
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value = .095
nails = material('Warm natural nail bed', 'c58c6b', .46, finish=191, coat=.16)
gold = material('Chased old gold', 'd2a557', .36, .78, coat=.17)
gold_bright = material('Polished gold edges', 'eec670', .32, .71, coat=.20)
bronze = material('Gold patina and recessed chasing', '936434', .53, .64)
thread = material('Gold silk couching thread', 'cba052', .59, .27, coat=.10)
coral = material('Cinnabar silk', 'b53122', .52, .035, coat=.14)
coral.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = .56
deep_coral = material('Cinnabar silk reverse', '9e3023', .52, .03, coat=.14)
teal = material('Deep jade palazzo brocade', '173c37', .76, coat=.05)
teal_weave = material('Jade twill belt', '163633', .68, .01, coat=.06)
teal_seam = material('Double-stitched jade seam', '244942', .76)
teal_dark = material('Welt facing', '102723', .81)
sole = material('Russet sandal outsole', '493025', .69)
suede = material('Gold leather sandal', 'b48345', .43, .43, 114, .17)
metal_embroideries = [material('Silk bullion fill '+str(i), tone, .63, .14, 114, .11) for i,tone in enumerate(
    ('935023','ac5826','bd662b','c8722d','b87c2b','bb883a'))]


def dye(obj, mat, p, kind):
    x, d, y = np.moveaxis(p, -1, 0)
    if kind == 'denim':
        value = .85+.09*np.sin(.43*x+.66*d)+.031*np.sin(.15*y-.60*d)
        value += .10*np.sin(1.38*x+.31*y+1.34*d)+.058*rng.normal(size=x.shape)
    elif kind in ('silk', 'silk-panel'):
        value = .96+.099*np.sin(.31*x+.36*d)*np.cos(.083*y)+.054*np.cos(.23*d-.31*y)
        value += .035*np.sin(1.33*x+.64*d)+.042*rng.normal(size=x.shape)
    else:
        value = 1+.041*np.sin(.59*x+.13*y)+.021*rng.normal(size=x.shape)
    paint(obj, pigment(mat)*np.maximum(value, .45)[..., None], kind)


def seam(label, group, rail, radius, finish):
    return stitch(label, group, np.vstack([rail, rail[:1]]), radius, finish, 8)


def covered_skin():
    neck = [(123,0,-7,16,18), (137,0,-10,20.8,23.8), (151,0,-11,24.5,25.8),
            (161,0,-11,34,29), (169,0,-13,50,33.7), (177,0,-15,79,37),
            (188,0,-13,91,42), (208,0,-11,81.6,46.5), (230,0,-10,67,48),
            (263,0,-11,56.7,40.2), (278,0,-11,55,39)]
    p = ring(neck, 90, 109)
    x, d, y = np.moveaxis(p,-1,0)
    front = ramp(d, 5, 31)
    p[...,1] += front*(3.1*np.exp(-((abs(x)-43)/24)**2-((y-(177-.17*abs(x)))/6)**2)
                -1.8*np.exp(-(x/11.2)**2-((y-178)/5.9)**2)
                +1.7*np.exp(-((abs(x)-11)/6.3)**2-((y-151)/18)**2))
    body = grid('Neck and upper chest', 'torso', p, skin, True, True)
    dye(body, skin, p, 'skin')
    for side in (-1, 1):
        offset = 4 if side < 0 else 0
        arm = [(168,79,-10,6,12), (179,84,-10.5,17,21.8), (191,90,-12,22,26),
               (211,92,-10,21,24.3), (236,93,-8,19.1,22.1), (260,93,-6,17.5,21),
               (283,92,-8,14.4,19.2), (305,94,-8,14,17.2), (325,99,-6,15.7,16.8),
               (349,104,-1,14.5,16.1), (373,111,2,12.4,13.1), (394,118,4,10.4,10.3),
               (411,122,6,10.4,9.7), (427,124,6.5,12.9,10.1), (443,125.3,6,13,8.5),
               (451,125.8,6,9,7.3)]
        rows = [(y, x+offset, d, w, r) for y,x,d,w,r in arm]
        palm, p = piece('Bare arm', 'arm', rows, skin, 111, 78, sign=side)
        dye(palm, skin, p, 'skin')
        for j, digit in enumerate(FINGERS):
            landmarks = np.asarray(hand_points(side,digit))
            t = np.linspace(0, 1, 25)
            points = smooth_profile(np.c_[np.linspace(0,1,len(landmarks)),landmarks],t)[:, :, 0].T
            width = np.interp(t,[0,.17,.43,.60,.80,.92,1], [4.3,4,3.1,3.4,2.7,2.28,.78])*(1-.045*j)
            stitch('Alba articulated '+digit, digit, points, width, skin, 13)
            tip = points[-4]+[side*1.25,1.25,0]
            ellipsoid('Natural nail '+digit, digit, tip, (1.55,1.14,2.35), nails, 13)

        cuff_rows = [(386,116,3.5,14.2,14.4), (389,117,4,16.6,15.7), (394,118,4,15.8,14.7),
                     (397,119,4.4,14.5,13.9), (404,120,4.8,15.2,14.3), (409,121,5.7,16.3,15.1),
                     (414,122,6.6,16.6,15.3), (418,123,6.9,14.7,14.2)]
        cuff_rows = [(y,x+offset,d,w,r) for y,x,d,w,r in cuff_rows]
        _, p = piece('Cuff', 'arm', cuff_rows, gold, 35, 85, sign=side)
        for j in (3,13,27,32):
            seam('Cuff chased raised edge', 'arm', p[j], .68, gold_bright)
        for a0 in np.linspace(0, AROUND, 13, endpoint=False):
            t = np.linspace(0, AROUND, 22)
            a = a0+.13*np.sin(t)
            stitch('Cuff stamped oval', 'arm', np.c_[side*(119.9+offset+16*np.sin(a)), 4.9+15*np.cos(a),
                   401+4.3*np.cos(t)], .61, bronze, 6)


def silks():
    a = np.linspace(0, AROUND, 146, endpoint=False)[None,:]
    t = np.linspace(0,1,67)[:,None]
    neckline = 194-28*np.sin(a)+6*np.maximum(0,-np.cos(a))+2.0*np.sin(2*a)
    y = neckline+(282-neckline)*t
    x, d, w, r = np.moveaxis(smooth_profile(fit['bodice'],y.ravel())[:, :, 0].T.reshape(y.shape+(4,)),-1,0)
    pleat = (1.88+.50*np.sin(4*a))*np.sin(19*a+.83*np.sin(t*5))*(.60+.4*(1-t)**2)
    pleat += 2.1*np.cos(9*a+.98*np.sin(t*8))*np.sin(np.pi*t)**.72
    pleat -= 3.5*ramp(y,266,281)
    p = np.stack([x+(w+pleat)*np.sin(a), d+(r+pleat)*np.cos(a), y+.52*pleat*np.sin(np.pi*t)],-1)
    bodice = grid('Asymmetric silk bodice', 'bodice', p, coral, True)
    dye(bodice, coral, p, 'silk')
    seam('Gold cord along the one shoulder neckline', 'bodice', p[0], 1.36, thread)
    bodice['GarmentCode panels'] = 'Single shoulder bodice front; Single shoulder bodice back'

    for layer, cut in enumerate(reversed(fit['ruffles'])):
        a = np.linspace(-cut['span']/2, cut['span']/2, 137)[None,:]
        t = np.linspace(0,1,41)[:,None]
        start = np.clip((np.cos(a)+.08), 0, 1)**.61
        # The flounce tapers into each sewn bodice end. Its free outside edge
        # spans the shoulder cap and moves with the upper arm.
        t = t*(.56+.44*ramp(start,.20,.9))
        wave = cut['gather']*(.69*np.cos(10*a+layer*.81)+.23*np.sin(16*a))
        w = 8+cut['radius']*.48*t+wave*t**1.57
        drape_across = ramp(np.sin(a), .15, .98)
        x = 61+(27+cut['radius']*.53*t)*np.cos(a)+wave*t**1.3*np.cos(a) - 10*t*(1-start)
        x -= (14-3*layer)*t**.88*drape_across
        x += 8.5*np.sin(np.pi*t)**.76*start
        d = -11+(25+w)*np.sin(a)+2.3*np.cos(7*a)*t+4.8*t*drape_across
        y = 161+layer*(-1.3)+15*(1-start)+cut['drop']*t*(.46+.19*(1-start))
        y += (1.04*wave+11*(1-start)-7.5*drape_across)*t+3.4*np.sin(np.pi*t)*np.cos(a)
        p = np.stack([x,d,y],-1)
        face = grid('Ruffle face', 'ruffle', p, coral)
        dye(face, coral, p, 'silk-panel')
        face['GarmentCode panel'] = 'Shoulder flounce '+str(2-layer)
        grid('Silk ruffle shaded reverse', 'ruffle', p[::-1]+[0,0,.45], deep_coral)
        stitch('Couched gold flounce hem', 'ruffle', p[-1], 1.22, thread, 9)
        stitch('Flounce seam thread', 'ruffle', p[0], .86, thread, 7)

        # The continuation across the breast is sewn to the neckline. It
        # stays on the bodice when the upper arm lifts the sleeve cap.
        u = np.linspace(0,1,125)[None,:]
        t = np.linspace(0,1,36)[:,None]
        scallop = np.sin(6.7*np.pi*u+.62*layer)*(4.6+layer*.85)
        x = 86-84*u + t*(6-23*u)+3.9*t*np.sin(6*np.pi*u+.77*layer)
        y = 165+36*u+5*u*u-1.5*layer+t*((23-7*layer)+(30-7*layer)*np.sin(np.pi*u)**.85+scallop)
        base_d = -8+55*np.sqrt(np.maximum(.19,1-(abs(x)/91)**2))
        wave = (7.4*np.sin(7.2*np.pi*u+.65*layer)+8.2)*np.sin(np.pi*t*.78)**.88
        d = base_d+5+(14-5*layer)*t+wave+layer*(2+17*ramp(t,.06,.65))
        p = np.stack([x,d,y],-1)
        panel_face = grid('Ruffle face', 'chest-flounce', p, coral)
        dye(panel_face, coral, p, 'silk-panel')
        panel_face['GarmentCode panel'] = 'Neckline continuation '+str(2-layer)
        grid('Chest flounce reverse', 'chest-flounce', p[::-1]-[0,.42,0], deep_coral)
        stitch('Couched gold chest flounce hem', 'chest-flounce', p[-1], 1.15, thread, 9)

    belt_fit = [(y,x,d,w+2.6,r+2.0) for y,x,d,w,r in fit['belt']]
    cuff, p = piece('Sewn deep jade waistband', 'belt', belt_fit, teal_weave, 26, 130)
    cuff['GarmentCode panels'] = 'Fitted double welt front; Fitted double welt back'
    dye(cuff, teal_weave, p, 'twill')
    for j in (1,9,21,25):
        seam('Raised dark belt binding', 'belt', p[j]*[1.012,1.021,1], .81, teal_dark)
    for j in (2,22):
        seam('Ochre belt stitching', 'belt', p[j]*[1.016,1.024,1], .44, thread)
    sun('Waist medallion', 'belt', 0, 40.4, 301.3, 21.5, 16, gold, bronze)
    panel('Jade rear belt keeper', 'belt', [(-4,-59,293),(4,-59,293),(4,-59,317),(-4,-59,317)],
          3.4, teal_seam)

    cut = fit['sash']
    t = np.linspace(0,1,78)[:,None]
    u = np.linspace(0,1,117)[None,:]
    a = .32 + 2.27*u + .72*t*(.66-u)
    fall = cut['fall']*(.38+.62*np.sin(np.pi*u)**1.18)
    wave = cut['gather']*np.sin(6.25*np.pi*u+3.6*t)*(t**.83)
    radius = 66+(20+.098*cut['width'])*np.sin(t*np.pi*.54)+wave
    x = -radius*np.sin(a)
    d = -13+(48+41*t+wave)*np.cos(a)
    y = cut['top']+6+t*fall+11*t**2*np.cos(6*np.pi*u)-9*t*np.sin(np.pi*u)**.72
    p = np.stack([x,d,y],-1)
    drape = grid('Hip waterfall', 'sash', p, coral)
    dye(drape, coral, p, 'silk-panel')
    drape['GarmentCode panel'] = 'Gathered spiral hip drape'
    grid('Hip drape shaded underside', 'sash', p[::-1]+[.37,0,0], deep_coral)
    for rail in (p[-1], p[:,0], p[:,-1]):
        stitch('Bullion cord on waterfall hem', 'sash', rail, 1.12, thread, 8)


def palazzo_surface(side, height, angle):
    y, a = np.broadcast_arrays(height, angle)
    shape = smooth_profile(fit['palazzo'], y.ravel())[:, :, 0].reshape((4,)+y.shape)
    cx, d, w, r = shape
    pleat = (1.2+2.28*ramp(y,398,807))*(.53*np.sin(7*a+.004*y)+.29*np.sin(10*a-.012*y)+.19*np.cos(14*a+.012*y))
    x = cx+(w+pleat)*np.sin(a)
    depth = d+(r+pleat)*np.cos(a)
    # Each pattern pair continues from its half of the seat into the circular trouser leg.
    waist = smooth_profile(fit['seat'], np.clip(y,309,435).ravel())[:, :, 0].reshape((4,)+y.shape)
    # The upper two panels share center-front and center-back seam endpoints.
    angle_half = np.clip((a+np.pi*.5)*.5, 0, np.pi)
    wx = waist[2]*np.sin(angle_half)
    wd = waist[1]+waist[3]*np.cos(angle_half)
    split = ramp(y, 397, 468)
    x = wx*(1-split)+x*split
    depth = wd*(1-split)+depth*split
    return np.stack([side*x,depth,y+.66*pleat], -1)


def embroidery(side, center, aperture=1, size=1):
    def chart(theta, y, lift=1.0):
        p = palazzo_surface(side, y, theta)
        p[...,0] += side*np.sin(theta)*lift
        p[...,1] += np.cos(theta)*lift
        return p

    for ray, delta in enumerate(np.linspace(-1.01, 1.01, 11)):
        t = np.linspace(0,1,28)[:,None]
        u = np.linspace(-1,1,13)[None,:]
        top = 776-size*(222-182*(abs(delta)/1.01)**1.65)
        angle = center+aperture*(delta*(.53+.76*t)+(.027+.072*np.sin(np.pi*t)**.71)*(1-.8*t)*u)
        y = 762-38*np.cos(delta)+t*(top-(762-38*np.cos(delta)))
        y = y+4.1*np.sin(np.pi*t)*u*np.sign(delta)
        p = chart(angle, y, .55+1.28*(1-u*u)*np.sin(np.pi*t)**.68)
        grid('Sun embroidery ray', 'pants', p if side>0 else p[::-1], metal_embroideries[ray%4+1])
        for rail in (p[:,0],p[:,-1]):
            stitch('Bullion stitched ray outline', 'pants', rail, .58, thread, 6)
    a = np.linspace(-np.pi/2,np.pi/2,80)[None,:]
    t = np.linspace(0,1,22)[:,None]
    theta = center+.69*aperture*t*np.sin(a)
    y = 779-65*t*np.cos(a)
    p = chart(theta, y, 1.15+2.16*(1-t*t))
    grid('Raised half sun appliqué', 'pants', p if side>0 else p[::-1], metal_embroideries[-1])
    stitch('Half sun stamped edge', 'pants', p[-1], 1.18, thread, 8)
    stitch('Half sun recessed row', 'pants', p[-4], .65, metal_embroideries[1], 7)
    stitch('Half sun horizontal welt', 'pants', np.vstack((p[::-1,0],p[1:,-1])), 1.14, thread, 8)


def pants():
    a = np.linspace(-np.pi*.5, np.pi*1.5, 151)[None,:]
    y = np.linspace(309,807,117)[:,None]
    for side in (-1,1):
        p = palazzo_surface(side,y,a)
        obj = grid('Sewn palazzo', 'pants', p if side>0 else p[:,::-1], teal)
        obj['GarmentCode panels'] = ('Left' if side > 0 else 'Right')+' palazzo front and back'
        dye(obj,teal,p if side>0 else p[:,::-1],'denim')
        for theta in (1.52, 4.68):
            stitch('Palazzo double run seam', 'pants', palazzo_surface(side,y[:,0],theta)*[1.006,1.006,1],
                   .52, teal_seam, 7)
        for theta in (0,np.pi):
            embroidery(side, theta, .75)
        embroidery(side, np.pi/2, .54, .9)
        a0 = np.linspace(0,AROUND,251)
        for height, finish, radius in [(805,teal_dark,1.6), (801,teal_seam,.76), (796,thread,.55), (780,thread,.66)]:
            p = palazzo_surface(side,height,a0)
            p[:,0] += side*np.sin(a0)*.68
            p[:,1] += np.cos(a0)*.68
            stitch('Couched horizontal hem frame', 'pants', p, radius, finish, 8)
        for theta in np.linspace(0,AROUND,24,endpoint=False):
            u = np.linspace(0,1,26)
            t = theta+.20*u+.071*np.sin(AROUND*u)
            h = 788+5.5*np.sin(AROUND*u)+2.7*np.sin(2*AROUND*u+.51)
            p = palazzo_surface(side,h,t)
            p[:,0] += side*np.sin(t)*1.48
            p[:,1] += np.cos(t)*1.48
            stitch('Embroidered rococo scroll around hem', 'pants', p,
                   .40+1.04*np.sin(np.pi*u)**.8, thread, 7)


def sandals():
    for side in (-1,1):
        x = side*90
        piece('Ankle wearing a heeled sandal','shoe',[(782,89,-3,10.4,11),(801,89,-4,10.3,10),
              (815,90,-6,10.8,11.2),(823,90,-6,8.8,10.1)],skin,26,26,sign=side)
        sections = [(-30, 10.7, 812.8, 826), (-24, 13.5, 801, 827), (-13,14.6,798,829),
                    (0,14.1,808,832), (14,15.5,818,835), (26,18.6,825,839),
                    (38,21.5,827,841), (49,19.1,830,841), (56,10.6,832,841), (58,1.2,833,840)]
        d = np.linspace(-30,58,46)[:,None]
        angle = np.linspace(0,AROUND,50,endpoint=False)[None,:]
        w, top, bottom = smooth_profile(sections,d[:,0])
        p = np.stack([x+w*np.sin(angle),d+0*angle,(top+bottom)/2-(bottom-top)/2*np.cos(angle)],-1)
        foot = grid('Sandal foot', 'shoe', p, skin, True, True)
        dye(foot,skin,p,'skin')
        for toe in range(5):
            size = 5.15-.46*toe
            ellipsoid('Sandal exposed toe', 'shoe', (x+side*(-12+toe*6.1), 48.5-toe*.71, 836.2),
                      (size,8.7-toe*.86,4.4-toe*.23),skin,18)
            ellipsoid('Sandal toenail', 'shoe', (x+side*(-12+toe*6.1), 54-toe*1.06, 832.8+toe*.26),
                      (size*.61,2.7-toe*.27,1.07),nails,13)
        theta = np.linspace(0,AROUND,90,endpoint=False)
        edge_d = 15+45*np.cos(theta)
        edge_x = x+(17.1+4.4*np.cos(theta))*np.sin(theta)
        edge_y = 829+13*ramp(edge_d,-28,36)
        grid('Bound metallic leather sole', 'shoe', np.array([np.c_[edge_x,edge_d,edge_y],
             np.c_[edge_x,edge_d,edge_y+3.0]]),suede,True,True)
        seam('Dark leather outsole seam', 'shoe', np.c_[edge_x,edge_d,edge_y+2.3],.93,sole)
        block = np.c_[[x-10,x+10,x+10,x-10],[-30,-30,-10,-10],[824,824,827,827]].astype(float)
        block_bottom = block.copy()
        block_bottom[:,0] = x+(block[:,0]-x)*.83
        block_bottom[:,1] -= 1.4
        block_bottom[:,2] = 843
        grid('Squared heel in gold leather', 'shoe', np.array([block,block_bottom]),suede,True,True)
        for strap in range(2):
            t = np.linspace(0,np.pi,31)
            d0 = 31.3+7.1*strap+side*4*np.cos(t)
            strap_path = np.c_[x+20.4*np.cos(t),d0,840.2-17.0*np.sin(t)]
            stitch('Cross foot gold sandal strap', 'shoe', strap_path, 2.7,suede,10)
            stitch('Bound gold strap stitching', 'shoe', strap_path+[0,-1.56,-.64],.43,gold_bright,6)


covered_skin()
silks()
pants()
sandals()
make_portrait(ROOT/'concept/live-action.png', skin, gold_bright, bronze)
rig = armature()
rig['Wardrobe'] = 'Individual GarmentCode fitting with bonded silk edges and laid gold thread.'
rig['Reference'] = 'Alba front, left profile, right profile and back supplied in concept/live-action.png'
studio(scene, OUT)
