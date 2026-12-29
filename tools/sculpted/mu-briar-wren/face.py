"""Model Wren's bone structure, eyelids and expression from her turnaround."""
from math import pi

import numpy as np

from geometry import cubic, ellipsoid, grid, loft, material, rgb, tube


PROFILE = [
    [1.536,0,.037,.015,.033],[1.548,0,.026,.036,.058],
    [1.562,0,.012,.052,.072],[1.585,0,.001,.061,.084],
    [1.609,0,-.011,.064,.091],[1.633,0,-.013,.066,.093],
    [1.657,0,-.014,.066,.091],[1.681,0,-.025,.063,.079],
    [1.707,0,-.033,.049,.064],[1.726,0,-.035,.023,.038],
    [1.732,0,-.035,.001,.009],
]
NECK = [
    [1.312,0,-.015,.135,.083],[1.390,0,-.019,.123,.064],
    [1.437,0,-.021,.079,.054],[1.469,0,-.019,.050,.047],
    [1.500,0,-.016,.046,.047],[1.541,0,-.017,.049,.049],
    [1.591,0,-.017,.051,.042],
]


def face(z, a):
    z, a = np.broadcast_arrays(z,a)
    _, d, width, radius = np.moveaxis(cubic(PROFILE,z),-1,0)
    x = width*np.sin(a)
    front = np.clip(np.cos(a),0,1)
    def landmark(h,xx,rh,rx):
        return np.exp(-((z-h)/rh)**2 - ((abs(x)-xx)/rx)**2)
    depth = d+radius*np.cos(a)
    depth += front*(
        .013*landmark(1.613,.046,.020,.020)             # Zygomatic ridge
        -.008*landmark(1.583,.045,.016,.016)           # Submalar hollow
        -.013*landmark(1.636,.030,.008,.021)           # Eye socket
        +.006*landmark(1.652,.030,.011,.025)           # Brow ridge
        +.008*landmark(1.638,.000,.022,.010)           # Nasal bridge
        +.014*landmark(1.615,.000,.024,.011)           # Dorsum
        +.019*landmark(1.608,.000,.010,.013)           # Tip
        +.009*landmark(1.602,.013,.007,.007)           # Ala
        +.008*landmark(1.584,.003,.014,.021)           # Muzzle
        +.003*landmark(1.549,.001,.012,.021))          # Chin
    return np.stack([x,depth,z],-1)


def front_depth(x,z):
    width = cubic(PROFILE,z)[...,2]
    return face(z,np.arcsin(np.clip(x/width,-1,1)))[...,1]


def sculpt():
    skin = material('Warm olive complexion','b47d58',.56,kind=190,grain=.024)
    shader = skin.node_tree.nodes['Principled BSDF']
    shader.inputs['Subsurface Weight'].default_value = .069
    shader.inputs['Subsurface Radius'].default_value = (.96,.35,.20)
    shader.inputs['Subsurface Scale'].default_value = .027
    ear = material('Warm inner pinna','985b45',.61,kind=190)
    seam = material('Nose and lip occlusion','66382f',.74,kind=190)
    lid_mat = material('Warm lash line','422b24',.59,kind=126)
    brow_mat = material('Black brown brows','35261e',.68,kind=126,grain=.016)
    sclera = material('Warm ivory sclera','bdab9a',.40,kind=254,coat=.16)
    limbal = material('Chocolate limbal ring','34241d',.33,kind=254)
    amber = material('Warm brown iris','533627',.30,kind=254,coat=.29)
    pupil = material('Dark pupil','170f0d',.23,kind=254)
    glint = material('Corneal glint','ede1ce',.20,kind=254)
    lips = [material('Natural tawny upper lip','995b51',.46,kind=190),
            material('Natural tawny lower lip','ad6c5e',.45,kind=190)]
    silver = material('Oxidized sterling drop','a0a7a7',.35,metal=.72)
    turquoise = material('Blue turquoise chip cabochon','3f7f84',.43,grain=.12,coat=.18)

    z = np.linspace(PROFILE[0][0],PROFILE[-1][0],148)[:,None]
    a = np.linspace(-pi,pi,252,endpoint=False)[None,:]
    points = face(z,a)
    head = grid('Wren facial sculpt',points,skin,'head',wrap=True,caps=True)
    x,_,h = np.moveaxis(points,-1,0)
    rng = np.random.default_rng(183)
    complexion = rgb('b47d58')
    color = np.broadcast_to(complexion,(*x.shape,3)).copy()
    front = np.clip(np.cos(a),0,1)
    cheek = np.exp(-((abs(x)-.042)/.015)**2-((h-1.605)/.015)**2)*front
    warmth = (cheek+.50*np.exp(-(x/.020)**2-((h-1.605)/.016)**2)*front)[...,None]
    color += warmth * [.036,-.008,-.007]
    eye_shadow = np.exp(-((abs(x)-.033)/.022)**2-((h-1.645)/.0085)**2)*front
    color -= eye_shadow[...,None]*[.023,.017,.014]
    chin = np.exp(-((abs(x)-.008)/.042)**2-((h-1.546)/.013)**2)*front
    color -= chin[...,None]*[.012,.008,.004]
    color += rng.normal(0,.0014,x.shape)[...,None]
    for _ in range(85):
        fx, fz = rng.uniform(-.053,.053),rng.normal(1.608,.006)
        width = rng.uniform(.00035,.00090)
        pigment = np.exp(-((x-fx)/width)**2-((h-fz)/width)**2)*front**8
        color -= pigment[...,None]*[.017,.013,.010]
    layer = head.data.color_attributes.new('Wren complexion','FLOAT_COLOR','POINT')
    layer.data.foreach_set('color',np.c_[np.maximum(0,color.reshape(-1,3)),np.ones(x.size)].astype('f').ravel())
    painted = skin.copy()
    painted.name = 'Warm olive complexion and freckles'
    node = painted.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name = layer.name
    painted.node_tree.links.new(node.outputs['Color'],painted.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    head.data.materials[0] = painted
    head['paint_dimensions'] = [x.shape[1],x.shape[0]]
    loft('Neck and clavicles',NECK,skin,'chest',detail=(56,67))

    for s in (-1,1):
        ellipsoid('Pinna helix',(s*.065,-.009,1.597),(.013,.021,.025),skin,'head',twist=s*.09)
        t = np.linspace(0,2*pi,34)
        tube('Helix crest',np.c_[s*(.069+.003*np.sin(t)),.002+.012*np.sin(t),1.597+.020*np.cos(t)],
             .0021,skin,'head',8)
        ellipsoid('Pinna concha',(s*.072,.005,1.594),(.005,.008,.012),ear,'head')
        ellipsoid('Tragus',(s*.068,.014,1.591),(.004,.004,.006),skin,'head',20,12)
        ellipsoid('Earring stud',(s*.069,.011,1.577),(.0027,.0022,.0027),silver,'head',14,12)
        tube('Earring chain',np.array([[s*.070,.012,1.575],[s*.071,.014,1.566],[s*.072,.015,1.562]]),
             .00115,silver,'head',7)
        ellipsoid('Teardrop silver frame',(s*.073,.016,1.548),(.0080,.0038,.017),silver,'head',28,20)
        ellipsoid('Teardrop turquoise',(s*.073,.019,1.548),(.0056,.0028,.013),turquoise,'head',24,18)
        for i in range(10):
            f = i/9
            ellipsoid('Earring bezel bead',(s*(.073+.0063*np.sin(2*pi*f)),.019,1.548+.015*np.cos(2*pi*f)),
                      (.001,.001,.001),silver,'head',10,8)

        u = np.linspace(0,1,39)
        x = s*(.014+.035*u)
        h = 1.637+.0009*u-.0009*np.sin(pi*u)
        upper = h+.0049*np.sin(pi*u)**.80
        lower = h-.0035*np.sin(pi*u)**.80
        v = np.linspace(0,1,12)[:,None]
        z = lower + v*(upper-lower)
        d = front_depth(x,z)+.0012+.0038*np.sin(pi*v)**.75*np.sin(pi*u)**.69
        grid('Almond sclera',np.stack([x+0*v,d,z],-1),sclera,'head',reverse=s>0)
        x0, z0 = s*.0328,1.6376
        d0 = front_depth(x0,z0)+.0044
        ellipsoid('Limbal ring',(x0,d0,z0),(.0073,.0017,.00435),limbal,'head')
        ellipsoid('Brown iris',(x0,d0+.0011,z0),(.0067,.0013,.0040),amber,'head')
        ellipsoid('Pupil',(x0,d0+.0019,z0),(.0033,.00069,.0033),pupil,'head',24,14)
        ellipsoid('Corneal glint',(x0-.0015,d0+.0024,z0+.0017),(.00080,.00043,.00070),glint,'head',16,14)
        tube('Upper lash line',np.c_[x,front_depth(x,upper)+.0019,upper],
             .00031+.00060*np.sin(pi*u)**.70,lid_mat,'head',8)
        tube('Lower waterline',np.c_[x,front_depth(x,lower)+.0015,lower],
             .00043+.00060*np.sin(pi*u),skin,'head',8)
        zcrease = upper+.0048*np.sin(pi*u)**.52+.001
        tube('Upper lid fold',np.c_[x,front_depth(x,zcrease)+.0008,zcrease],
             .00036+.00040*np.sin(pi*u),ear,'head',7)
        brow_x = s*(.010+.048*u)
        brow_z = 1.652+.0084*np.sin(pi*u*.91)-.003*u
        tube('Tapered arched brow',np.c_[brow_x,front_depth(brow_x,brow_z)+.001,brow_z],
             .00030+.00176*np.sin(pi*u)**.62*(1-.42*u),brow_mat,'head',9)
        for j in range(20):
            u0 = j/21+.03
            xx = s*(.010+.048*u0)
            zz = 1.652+.0084*np.sin(pi*u0*.91)-.003*u0
            cable = np.array([[xx,zz-.0011],[xx+s*.0018,zz+.0014*(1-u0)]])
            tube('Eyebrow hair',np.c_[cable[:,0],front_depth(cable[:,0],cable[:,1])+.00178,cable[:,1]],
                 .00025-.00009*u0,lid_mat,'head',5)
        ellipsoid('Nostril opening',(s*.012,front_depth(.012,1.601)-.00055,1.601),
                  (.0025,.00145,.00103),seam,'head',22,14,twist=s*.29)

    u = np.linspace(-1,1,48)
    x = .026*u
    h = 1.580 + .0014*abs(u)**1.9 - .00045*np.exp(-(u/.17)**2)+.00048*u
    for upper, mat in zip((True,False),lips):
        span = .0048+.0028*np.exp(-((abs(u)-.31)/.22)**2) if upper else -.0068
        v = np.linspace(0,1,10)[:,None]
        z = h+v*span*np.maximum(0,1-abs(u)**1.44)
        d = front_depth(x,z)+.00086+.00189*np.sin(pi*v)*np.cos(u*pi/2)
        grid('Upper lip with cupid bow' if upper else 'Lower vermilion',np.stack([x+0*v,d,z],-1),
             mat,'head',reverse=upper)
    tube('Closed mouth line',np.c_[x,front_depth(x,h)+.001,h],
         .00031+.00033*(1-abs(u)),seam,'head',8)
    return skin
