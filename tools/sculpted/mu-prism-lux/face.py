"""Lux's face, compact double buns, cobalt fringe and silver earrings."""
from math import pi
from pathlib import Path

import bpy
import numpy as np

from geometry import (cubic, ellipsoid, grid, material, rgb, tube)


def sculpt(source):
    skin = material('Warm tan complexion', 'b47a56', .54, kind=190, grain=.035)
    shader = skin.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Subsurface Weight'].default_value = .065
    shader.inputs['Subsurface Radius'].default_value = (.98,.32,.18)
    shader.inputs['Subsurface Scale'].default_value = .045
    inner = material('Ear folds', '8e5341',.61,kind=190)
    crease = material('Nose and mouth crease', '764335',.65,kind=190)
    lips = material('Rose glaze', 'a74e52',.40,kind=190)
    upper_lip = material('Upper rose glaze','8f4045',.46,kind=190)
    sclera = material('Warm eye white','d2b9a3',.34,kind=254,coat=.22)
    iris = material('Amber iris','a06736',.29,kind=254,coat=.35)
    iris_edge = material('Iris limbal ring','4e3223',.29,kind=254,coat=.4)
    dark = material('Pupil and eye liner','241619',.31,kind=254)
    brow = material('Espresso brow','332324',.67,kind=126)
    glow = material('Eye glint','fff4df',.21,kind=254)
    silver = material('Sterling earrings','bfc5cc',.27,.78,coat=.22)
    roots = material('Black hair at roots','1d191c',.67,kind=126,grain=.04,coat=.05)
    hair = [material(f'Black lock {i}', color,.55+i*.025,kind=126,grain=.032,coat=.07)
            for i,color in enumerate(['262125','383034','201c21','2c262a'])]
    blue = [material(f'Cobalt fringe {i}', color,.52,kind=126,grain=.021,coat=.10)
            for i,color in enumerate(['152349','293e7a','3459a2','223364'])]
    head_shape = [[1.454,0,.035,.007,.017],[1.464,0,.037,.028,.030],
                  [1.484,0,.025,.052,.056],[1.504,0,.010,.064,.074],
                  [1.528,0,-.002,.073,.082],[1.551,0,-.003,.077,.087],
                  [1.576,0,-.008,.074,.089],[1.600,0,-.010,.071,.089],
                  [1.630,0,-.017,.066,.082],[1.650,0,-.023,.047,.060],
                  [1.671,0,-.026,.009,.020]]

    def face(z, a):
        z, a = np.broadcast_arrays(z,a)
        _, d, w, r = np.moveaxis(cubic(head_shape,z),-1,0)
        x = w*np.sin(a)
        front = np.maximum(0,np.cos(a))
        def sculpted(ax, h, wx, hz):
            return np.exp(-((abs(x)-ax)/wx)**2-((z-h)/hz)**2)
        depth = d+r*np.cos(a)
        depth += front*(.015*sculpted(.050,1.540,.022,.022)
                        -.014*sculpted(.029,1.574,.020,.009)
                        +.005*sculpted(.031,1.594,.025,.010)
                        +.010*sculpted(0,1.554,.010,.031)
                        +.020*sculpted(0,1.531,.012,.012)
                        +.006*sculpted(.013,1.525,.007,.007)
                        -.004*sculpted(.015,1.519,.005,.003)
                        +.004*sculpted(0,1.508,.021,.005)
                        +.008*sculpted(0,1.498,.023,.006)
                        -.005*sculpted(0,1.485,.024,.005)
                        +.005*sculpted(0,1.475,.017,.008))
        return np.stack([x,depth,z],-1)

    def front_depth(x,z):
        width = cubic(head_shape,z)[...,2]
        return face(z,np.arcsin(np.clip(x/width,-1,1)))[...,1]

    z = np.linspace(head_shape[0][0],head_shape[-1][0],146)[:,None]
    a = np.linspace(-pi,pi,256,endpoint=False)[None,:]
    points = face(z,a)
    head = grid('Lux facial sculpt',points,skin,'head',wrap=True,caps=True)
    # Paint from corresponding front-view skin samples. A controlled falloff limits
    # transfer to the front of the face and excludes the fringe, ears and silhouette.
    photo = bpy.data.images.load(str(Path(source).resolve()))
    iw, ih = photo.size
    data = np.empty(iw*ih*4,'f')
    photo.pixels.foreach_get(data)
    data = data.reshape(ih,iw,4)[::-1,:,:3]
    x, _, h = np.moveaxis(points,-1,0)
    px = (246+x/.001999)*iw/1774
    py = (869-h/.001999)*ih/887
    lx, ly = px.astype(int), py.astype(int)
    mapped = sum(data[ly+j,lx+i]*((1-abs(px-lx-i))*(1-abs(py-ly-j)))[...,None]
                 for i in (0,1) for j in (0,1))
    mapped = np.where(mapped < .04,mapped/12.92,((mapped+.055)/1.055)**2.4)
    base = rgb('b47a56')
    mapped = np.clip(mapped,base*.57,base*1.60)
    mix = .65*np.clip((np.cos(a)-.48)*2.9,0,1)*np.clip((1.612-h)/.024,0,1)
    mix *= np.clip((h-1.469)/.018,0,1)
    rng = np.random.default_rng(531)
    colors = base+(mapped-base)*mix[...,None]+rng.normal(0,.0018,x.shape)[...,None]
    rgba = np.c_[np.clip(colors.reshape(-1,3),0,1),np.ones(x.size)]
    attr = head.data.color_attributes.new('Lux complexion','FLOAT_COLOR','POINT')
    attr.data.foreach_set('color',rgba.astype('f').ravel())
    pigment = skin.copy()
    pigment.name = 'Lux photographed complexion'
    head.data.materials[0] = pigment
    node = pigment.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Lux complexion'
    pigment.node_tree.links.new(node.outputs['Color'],pigment.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    head['paint_dimensions'] = [x.shape[1],x.shape[0]]

    for s in (-1,1):
        ellipsoid('Helix',(s*.073,-.005,1.545),(.013,.023,.029),skin,'head',twist=s*.18)
        t = np.linspace(0,2*pi,44)
        tube('Helix skin ridge',np.c_[s*(.076+.004*np.sin(t)),.001+.015*np.sin(t),
                                     1.546+.020*np.cos(t)],.0031,skin,'head',9)
        ellipsoid('Ear bowl',(s*.081,.009,1.546),(.004,.008,.013),inner,'head')
        ellipsoid('Tragus',(s*.073,.018,1.542),(.005,.004,.008),skin,'head')
        tube('Lobe hoop',np.c_[s*(.077+.004*np.sin(t)),.008+.005*np.sin(t),
                               1.507+.010*np.cos(t)],.00155,silver,'head',9)
        u = np.linspace(0,1,40)
        x = s*(.014+.036*u)
        height = 1.574+.0018*u
        top = height+.0061*np.sin(pi*u)**.87
        bottom = height-.0048*np.sin(pi*u)**.91
        v = np.linspace(0,1,10)[:,None]
        y = bottom+v*(top-bottom)
        protrusion = (.0013+.0046*np.sin(pi*u)**.78*np.sin(pi*v)**.77)
        grid('Eye opening',np.stack([x+0*v,front_depth(x,y)+protrusion,y],-1),
             sclera,'head',reverse=s<0)
        pupil_x,pupil_h = s*.0308,1.5759
        d = front_depth(pupil_x,pupil_h)+.0053
        ellipsoid('Limbal outline',(pupil_x,d,pupil_h),(.0096,.0026,.0052),iris_edge,'head')
        ellipsoid('Amber iris',(pupil_x,d+.00156,pupil_h),(.0083,.0019,.0048),iris,'head')
        ellipsoid('Pupil',(pupil_x,d+.0032,pupil_h),(.00425,.001,.00395),dark,'head',20)
        ellipsoid('Catchlight',(pupil_x-.0019,d+.00402,pupil_h+.0021),(.00099,.00034,.00091),glow,'head',12)
        tube('Upper lid',np.c_[x,front_depth(x,top)+.0023,top],
             .00055+.00053*np.sin(pi*u)**.7,dark,'head',7)
        tube('Lower lid',np.c_[x,front_depth(x,bottom)+.0017,bottom],
             .00053+.00085*np.sin(pi*u),skin,'head',7)
        ax = s*(.009+.048*u)
        ay = 1.590+.0073*np.sin(pi*u*.93)+.002*u
        tube('Tapered eyebrow',np.c_[ax,front_depth(ax,ay)+.0016,ay],
             .0004+.00183*np.sin(pi*u)**.68,brow,'head',9)
        ellipsoid('Nostril',(s*.012,front_depth(.012,1.522)-.001,1.522),
                  (.0032,.0013,.0012),crease,'head',16,12,twist=s*.18)
    m = np.linspace(-1,1,47)
    x = .026*m
    y = 1.501+.0028*abs(m)**1.8-.0005*np.exp(-(m/.2)**2)
    for top, mat in [(True,upper_lip),(False,lips)]:
        span = .0041+.0038*np.exp(-((abs(m)-.28)/.23)**2) if top else -.0075
        v = np.linspace(0,1,9)[:,None]
        h = y+v*span*np.maximum(0,1-abs(m)**1.7)
        d = front_depth(x,h)+.0018+.0018*np.sin(pi*v)*(1-abs(m))
        grid('Cupid bow' if top else 'Lower lip',np.stack([x+0*v,d,h],-1),mat,'head',reverse=not top)
    tube('Mouth line',np.c_[x,front_depth(x,y)+.0018,y],.00031+.00035*(1-abs(m)),crease,'head',7)

    # Pulled-back crown, with a forehead opening and a lowered nape.
    a = np.arange(112)[None,:]*2*pi/112
    t = np.linspace(.007,1,40)[:,None]
    end = 1.574+.049*np.maximum(0,np.cos(a))-.076*np.maximum(0,-np.cos(a))**1.6
    h = 1.676+t*(end-1.676)
    cap = face(h,a)
    volume = np.sin(t*pi*.52)
    x = cap[...,0]+volume*(.0040+.0009*np.sin(6*a+8*t))*np.sin(a)
    d = cap[...,1]+volume*(.0070+.0011*np.cos(5*a-5*t))*np.cos(a)
    grid('Parted dark crown',np.stack([x,d,h],-1),roots,'head',wrap=True,caps=True,reverse=True)
    ellipsoid('Hair volume under part',(0,-.026,1.617),(.079,.086,.061),
              roots,'head',52,27)
    for s in (-1,1):
        center = np.array([s*.091,-.065,1.663])
        ellipsoid('Gathered space bun',center,(.051,.049,.052),roots,'head',42,26,twist=s*.22)
        for i in range(28):
            theta = np.linspace(0,2*pi,63)
            a = theta+.17*i
            phi = -1.10+i*.080+.17*np.sin(a*1.95+.32*i)
            wire = np.c_[.050*np.cos(phi)*np.sin(a)+.004*np.sin(a*2),
                         .048*np.cos(phi)*np.cos(a)+.005*np.sin(a+phi),
                         .051*np.sin(phi)+.004*np.cos(a*3)]
            wire[:,2] += s*wire[:,0]*.25
            tube('Bun twist',center+wire,.00215+.00057*np.cos(a*2+.83*i),
                 hair[(i*3)%len(hair)],'head',8)
        for i in range(28):
            u = np.linspace(0,1,32)
            f = i/27
            path = [(0,s*(.007+.047*f),-.023+.068*f,1.678-.025*f),
                    (.32,s*(.037+.038*f),-.016+.070*f,1.671-.066*f),
                    (.64,s*(.073+.008*f),-.055+.072*f,1.657-.115*f),
                    (1,s*(.087-.027*f),-.065-.025*f,1.665-.085*f)]
            tube('Pulled strands',cubic(path,u),
                 (.00095+.00039*np.sin(i))*(.30+.70*np.sin(pi*u)**.56),hair[i%4],'head',6)
        for j in range(7):
            t = np.linspace(0,1,33)
            q = np.c_[s*(.070+j*.0015+.009*np.sin(1.3*pi*t)+.005*t),
                      .030+j*.001-.020*t-.009*np.sin(t*pi*2+j*.21),
                      1.606-(.076+j*.003)*t+.007*np.cos(pi*t+j)]
            tube('Ear wisp',q,.00085*(1-.93*t*t),hair[j%4],'head',7)
    # Each flattened section overlaps its neighbors and tapers at a staggered blunt fringe.
    u = np.linspace(0,1,32)
    a = np.arange(10)[None,:]*2*pi/10
    for i, x in enumerate(np.linspace(-.062,.062,35)):
        side = abs(x)/.062
        tip = 1.605+.0025*np.sin(1.41*i)-.0080*side**1.7
        strands = cubic([
            [0,x*.54,.043-.008*side,1.668-.010*side],
            [.28,x*.69,.068-.010*side,1.649-.010*side],
            [.62,x*.92,.086-.024*side,1.621-.008*side],
            [1,x,.089-.028*side,tip]],u)
        w = (.0031+.0024*np.sin(pi*u)**.45)*(1-.67*u**10)
        p = strands[:,None,:]+np.stack([w[:,None]*np.cos(a),
                                       .56*w[:,None]*np.sin(a),
                                       np.zeros((len(u),len(a[0])))],-1)
        grid('Blue fringe lock',p,blue[(i+i//7)%len(blue)],'head',wrap=True,caps=True)
    return skin
