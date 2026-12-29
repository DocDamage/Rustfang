"""Sculpt Indigo's facial planes, orbital geometry and tight natural coils."""
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, frame, guide, linear, material, net, paint, shell, spline, surface, tube


SKULL = [
    (33,4,-8,15), (39,23,-8,29), (50,33,-9,38), (64,37,-10,43),
    (80,37,-9,45), (97,36,-9,43), (109,37.4,-10,44), (119,37.2,-12,46),
    (133,34.9,-13,44), (146,31.5,-13,41), (156,26.2,-13,42), (163,17.9,-11,41),
    (167,8.5,-8,34), (168.8,1.1,-9,23),
]
EYE = 18.1
EYE_HEIGHT = 103.3
COIL_STEPS = 19
COIL_SIDES = 4


def smooth(low, high, x):
    t = np.clip((x-low)/(high-low), 0, 1)
    return t*t*(3-2*t)


def planes(x, y, cosine):
    u = np.abs(x)
    facing = np.maximum(cosine, 0)**.76
    _, middle, depth = np.moveaxis(spline(SKULL, y), -1, 0)

    def zone(cx, cy, rx, ry):
        return facing*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    d = middle+depth*cosine
    d += 3.4*zone(18,91,13,6)-3.6*zone(18,103,13,5.5)
    d += 6.2*zone(26,118,13,10)+1.4*zone(24,126,11,8)
    d -= 2.9*zone(25,139,8,8)
    d += 10.8*zone(0,107,6.2,14)+15.7*zone(0,119,5.5,6)
    d += 9.4*zone(7.2,121.5,3.5,4)-2.9*zone(5.6,122.7,2.2,1.3)
    d += 3.3*zone(1.7,130,2.1,5.0)+4.0*zone(0,151,13,13)
    seam = 139.0-.0036*u*u+.37*np.cos(u*.45)
    bow = .79*np.exp(-((u-4.0)/2.9)**2)-.43*np.exp(-(u/1.7)**2)
    lips = facing*np.exp(-(u/15.8)**6)
    d += lips*(3.9*np.exp(-((y-seam+3.0+bow)/2.7)**2)
               + 4.5*np.exp(-((y-seam-3.45)/3.2)**2))
    d -= 1.68*lips*np.exp(-((y-seam)/.47)**2)
    return d


def front(x, y):
    width = spline(SKULL, y)[..., 0]
    return planes(x, y, np.sqrt(1-np.clip(x/width, -.999, .999)**2))


def lids(x):
    u = (np.abs(x)-EYE)/10.7
    shape = np.maximum(0, 1-u*u)**.68
    axis = EYE_HEIGHT-.60*u
    return axis-2.97*shape, axis+2.28*shape


def sample(picture, x, y):
    u = np.clip(586.5+x/.178, 0, picture.shape[1]-1.001)
    v = np.clip(568+(y-EYE_HEIGHT)/.202, 0, picture.shape[0]-1.001)
    a, b = u.astype(int), v.astype(int)
    u, v = (u-a)[...,None], (v-b)[...,None]
    return (picture[b,a]*(1-u)+picture[b,a+1]*u)*(1-v)+(picture[b+1,a]*(1-u)+picture[b+1,a+1]*u)*v


def face(picture, skin):
    y = np.linspace(33,168.8,403)[:,None]
    a = np.arange(488)[None,:]*TAU/488
    cosine = np.cos(a)
    x = spline(SKULL,y)[...,0]*np.sin(a)
    h = y+0*x
    d = planes(x,h,cosine)
    d += .029*np.cos(9*x-12*h)*np.sin(10*h)*smooth(50,65,h)*smooth(167,155,h)
    top, bottom = lids(x)
    open_eye = (h>top) & (h<bottom) & (cosine>.50)
    height, width = x.shape
    faces = []
    for i in range(height-1):
        for j in range(width):
            k = (j+1)%width
            if not (open_eye[i,j] and open_eye[i,k] and open_eye[i+1,j] and open_eye[i+1,k]):
                faces.append((i*width+j,i*width+k,(i+1)*width+k,(i+1)*width+j))
    faces += [tuple(range(width)),tuple(range((height-1)*width,height*width))]
    face = surface('Indigo | skull and sculpted facial planes',np.stack((x,d,h),-1),faces,skin,'head')
    ambient = np.asarray(skin.diffuse_color[:3])
    photo = np.clip(linear(sample(picture,x,h))*.80,0,1)
    side = ambient*(.74+.24*cosine+.045*np.sin(h*.19+x*.15))[...,None]
    mix = smooth(.17,.70,cosine)*smooth(44,68,h)*smooth(169,164,h)
    color = (1-mix[...,None])*side+mix[...,None]*photo
    paint(face,color,8,155)
    face['surfaceProfile'] = 'skin pores'


def eyes(picture):
    sclera = material('Eye | wet sclera and umber iris', 'c6a796', .23, coat=.22)
    lash = material('Brow | individual curved lashes', '26151e', .64)
    lid = material('Skin | lower lid waterline', '9b5844', .38)
    eyeshadow = material('Skin | mulberry lid pigment', '613651', .72)
    for side in (1,-1):
        u = np.linspace(-1,1,98)[None,:]
        v = np.linspace(0,1,30)[:,None]
        x = side*(EYE+10.81*u)
        top,bottom = lids(x)
        y = top+v*(bottom-top)
        x,y = np.broadcast_arrays(x,y)
        globe = front(x,y) + .40 + 2.29*(np.maximum(0,1-u*u)**.62 * np.sin(pi*v)**.76)
        globe += 1.40*np.exp(-((np.abs(x)-EYE)/3.2)**2-((y-EYE_HEIGHT)/3.9)**2)
        eye = net('Sclera and iris',np.stack([x,globe,y],-1),sclera,'head',wrap=False)
        ox = -.43 if side == 1 else -.93
        eye_color = linear(sample(picture,x+ox,y+(.07 if side==1 else .35)))*.78
        paint(eye,eye_color,526 if side==1 else 634,155,wrap=False)
        x = side*np.linspace(EYE-10.7,EYE+10.7,64)
        top,bottom = lids(x)
        t = np.linspace(-1,1,len(x))
        for y,mat,width in ((top,lash,.31),(bottom,lid,.16)):
            tube('Eyelid | rim',np.c_[x,front(x,y)+.53,y],.11+width*(1-t*t),mat,'head',sides=6)
        crease = top-2.22*np.maximum(0,1-t*t)**.76
        tube('Eyelid | outer fold',np.c_[x,front(x,crease)+.13,crease],
             .078+.10*(1-t*t),eyeshadow,'head',sides=5)
        for k in range(14):
            u = -.55+k*.106
            x0 = side*(EYE+10.6*u)
            y0,_ = lids(x0)
            d = front(x0,y0)+.55
            span = .9+1.05*(k/13)
            tube('Eyelash',guide([(x0,d,y0),(x0+side*.55*span,d+.45,y0-.62),
                (x0+side*1.28*span,d+.85,y0-1.28*span)],7),
                np.linspace(.115,.025,7),lash,'head',sides=4)


def neck_and_jewelry(skin, gold):
    shell('Indigo | neck and clavicles', [
        (132,0,-14,20,28),(146,0,-12,22,29),(159,0,-10,24,31),
        (173,0,-8,25,30),(187,0,-9,28,30),(202,0,-9,40,36),(215,0,-9,57,42),
    ],skin,'neck',sides=74)
    warm = material('Skin | ear rim', '995638', .60)
    shadow = material('Skin | auricle', '6a3027', .62)
    for side in (1,-1):
        ball('Ear | pinna',(side*35.8,-1,122),np.array([5.2,7.4,13.0]),skin,'head',sides=32)
        ball('Ear | concha',(side*38.1,4.1,121.9),np.array([2.7,3.8,6]),shadow,'head')
        t = np.linspace(0,TAU,53)
        tube('Ear | helix',np.c_[side*(38+.75*np.sin(t)),1.4+5.0*np.cos(t),121.3+10.9*np.sin(t)],
            1.06+.23*np.sin(t)**2,warm,'head',sides=7,closed=True)
        ball('Ear | lobe',(side*36.1,6.2,134.2),np.array([4.0,4.5,4.1]),skin,'head')
        ball('Quill earring | gold stud',(side*36.9,10.2,135.9),np.array([2.8,2.2,3.1]),gold,'head')
        tube('Quill earring | suspension loop',np.c_[side*36.9+1.2*np.cos(t),10.6+0*t,141+1.79*np.sin(t)],
              .32,gold,'head',sides=6,closed=True)
        # An open nib with an inset recess and a raised bevel on both faces.
        cx = side*36.9
        outline = np.array([(0,144), (5,156), (8.1,166.4), (3,176), (0,188.5),
                            (-3,176),(-8.1,166.4),(-5,156)])
        hole = np.array([(1.75*np.sin(i*TAU/8),166.5-2.25*np.cos(i*TAU/8)) for i in range(8)])
        outer = np.c_[cx+outline[:,0],10.3+outline[:,0]*side*.19,outline[:,1]]
        inner = np.c_[cx+hole[:,0],11.5+hole[:,0]*side*.19,hole[:,1]]
        surface('Quill earring | pierced nib',np.r_[outer,inner],[(i,(i+1)%8,8+(i+1)%8,8+i)
                for i in range(8)],gold,'head')
        tube('Quill earring | embossed rim',np.r_[outer,outer[:1]],.47,gold,'head',closed=True)
        tube('Quill earring | split tine',guide([(cx,11.9,168.7),(cx,11.2,175),(cx,10.65,187.5)]),
              .39,gold,'head',sides=6)


def hair_surface(t, angle, pile=True):
    distance = np.abs((angle+pi)%TAU-pi)
    outside = smooth(.22,1.35,distance)
    end_y = 57+125*smooth(.13,1.34,distance)
    y = 12+(end_y-12)*t
    radius = np.sqrt(np.maximum(.0003,1-((y-98)/86)**2))
    # At the forehead the last coils return toward the scalp and the temple.
    fit = 1-.39*smooth(.57,1,t)*(1-outside)
    fade = np.sin(pi*t*.92)**.37
    tuft = fade*(1.8*np.sin(25*angle+.22*y)*np.sin(.16*y-9*angle)
           +1.8*np.sin(14*angle-.15*y)*np.cos(.20*y+12*angle)
           +1.22*np.cos(51*angle+.53*y)*np.cos(.47*y-27*angle)) if pile else 0
    # Push the side volume behind the cheek while the close curl line follows the temple.
    x = (101*radius*fit+tuft)*np.sin(angle)
    depth = (84*radius*fit+tuft)*np.cos(angle)-27-14*smooth(.33,.81,distance)*(1-outside)*smooth(.50,.8,t)
    y += fade*np.sin(19*angle-.143*y)*(1.2 if pile else .2)
    return np.stack(np.broadcast_arrays(x,depth,y),axis=-1)


def coils():
    rng = np.random.default_rng(5401802)
    base = material('Hair | dark natural coil mass','1a1010',.89)
    nodes = base.node_tree.nodes
    nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .20
    coords = nodes.new('ShaderNodeTexCoord')
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 2070
    noise.inputs['Detail'].default_value = 3.3
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value = .00115
    bump.inputs['Strength'].default_value = .63
    base.node_tree.links.new(coords.outputs['Object'],noise.inputs['Vector'])
    base.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    base.node_tree.links.new(bump.outputs['Normal'],nodes['Principled BSDF'].inputs['Normal'])
    points = hair_surface(np.linspace(.002,1,162)[:,None],np.arange(196)[None,:]*TAU/196)
    cap = net('Afro | compact crown and natural hairline',points,base,'head',caps=False)
    x,d,y = np.moveaxis(points,-1,0)
    shade = .73+.17*np.sin(.56*y+.35*x)*np.cos(.29*d-.43*y)+rng.uniform(0,.36,x.shape)
    paint(cap,shade[...,None]*np.asarray(base.diffuse_color[:3]),8,848)
    cap['surfaceProfile'] = 'coiled hair'
    boundary = points[-1]
    a = np.arange(len(boundary))*TAU/len(boundary)
    anchor = np.c_[34*np.sin(a),38*np.cos(a)-13,52+91*smooth(.12,1.31,np.abs((a+pi)%TAU-pi))]
    lining = np.linspace(0,1,30)[:,None,None]*anchor + np.linspace(1,0,30)[:,None,None]*boundary
    net('Afro | recessed root line',lining,base,'head',caps=False)
    colors = [material('Hair | tight curl '+str(i),color,.73) for i,color in enumerate(
        ('181011','211514','281916','392521','483029'))]
    cloud = [[] for color in colors]
    starts = [(TAU*(i+rng.uniform())/118,(j+rng.uniform())/44)
              for j in range(44) for i in range(118)]
    for a,t in starts:
        p = hair_surface(t,a)
        tang = hair_surface(t,a+.01,False)-hair_surface(t,a-.01,False)
        along = hair_surface(min(1,t+.01),a,False)-hair_surface(max(.002,t-.01),a,False)
        normal = np.cross(tang,along)
        normal *= -1 if np.dot(normal,p-[0,-27,97]) < 0 else 1
        normal /= np.linalg.norm(normal)
        tang /= np.linalg.norm(tang)
        along = np.cross(normal,tang)
        theta = np.linspace(0,rng.uniform(1.22,2.05)*TAU,COIL_STEPS)+rng.uniform(0,TAU)
        tilt = rng.uniform(-.45,.48)
        strand_radius = rng.uniform(1.22,3.08)*(1.05 if t<.89 else .79)
        push = np.linspace(-.98,rng.uniform(2.55,6.28),len(theta))
        spring = np.linspace(.83,1.18,len(theta))*strand_radius
        path = p + np.outer(push,normal+tilt*along) + np.outer(np.cos(theta)*spring,tang)+np.outer(np.sin(theta)*spring,along)
        axis,cross = frame(path)
        wire = rng.uniform(.33,.70)*(1-.32*np.linspace(0,1,len(theta))**2)
        rings = np.arange(COIL_SIDES)*TAU/COIL_SIDES
        vertices = path[:,None] + wire[:,None,None]*(np.cos(rings)[None,:,None]*axis[:,None]
                                                 + np.sin(rings)[None,:,None]*cross[:,None])
        cloud[rng.choice(len(colors),p=[.34,.29,.23,.10,.04])].append(vertices)
    for i,(material_, strands) in enumerate(zip(colors,cloud)):
        shape = np.concatenate(strands,axis=0)
        faces = []
        for start in range(0,len(shape)*COIL_SIDES,COIL_STEPS*COIL_SIDES):
            faces.extend((start+r*COIL_SIDES+c,start+r*COIL_SIDES+(c+1)%COIL_SIDES,
                         start+(r+1)*COIL_SIDES+(c+1)%COIL_SIDES,start+(r+1)*COIL_SIDES+c)
                         for r in range(COIL_STEPS-1) for c in range(COIL_SIDES))
        surface(f'Afro | rounded microcoils {i+1}',shape,faces,material_,'head')


def build(folder, skin, gold):
    picture = oiio.ImageBuf(str(folder/'albedo-portrait.png')).get_pixels(oiio.FLOAT)[...,:3]
    face(picture,skin)
    eyes(picture)
    neck_and_jewelry(skin,gold)
    coils()
