"""Fit the GarmentCode panels and gold embroidery to Indigo's stage silhouette."""
import json
from math import pi

import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

from mesh import TAU, ball, guide, linear, material, net, paint, section, shell, spline, surface, tube


def fingers(side):
    return [np.asarray([(side*x,d,y) for x,d,y in path]) for path in (
        [(129,19,489),(127,23,502),(123,26,514),(121,30,520)],
        [(134,13,493),(132,17,508),(129,20,520),(126,25,529)],
        [(140,7,491),(139,10,505),(136,14,517),(133,18,525)],
        [(145,2,486),(146,6,498),(143,9,508),(140,13,515)],
        [(126,15,473),(121,19,482),(116,24,490),(115,29,498)],
    )]


def velvet(name, color):
    mat = material(name,color,.76,.02)
    nodes = mat.node_tree.nodes
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Sheen Weight'].default_value = .15
    bsdf.inputs['Sheen Roughness'].default_value = .54
    bsdf.inputs['Sheen Tint'].default_value = (.06,.032,.13,1)
    grain = nodes.new('ShaderNodeTexNoise')
    grain.inputs['Scale'].default_value = 940
    grain.inputs['Detail'].default_value = 2.5
    coords = nodes.new('ShaderNodeTexCoord')
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .36
    bump.inputs['Distance'].default_value = .00038
    mat.node_tree.links.new(coords.outputs['Object'],grain.inputs['Vector'])
    mat.node_tree.links.new(grain.outputs['Fac'],bump.inputs['Height'])
    mat.node_tree.links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
    return mat


def nap(mesh, grid, pigment, swatch, *, wrap):
    x,d,y = np.moveaxis(grid,-1,0)
    value = (.99+.16*np.sin(.15*x+.108*y+.08*d)+.12*np.cos(.29*x-.13*y-.11*d)
        +.06*np.sin(.72*y+.39*d+.53*x)+.033*np.sin(5.31*x+4.94*y))
    paint(mesh,value[...,None]*np.asarray(pigment.diffuse_color[:3]),*swatch,wrap=wrap)
    mesh['surfaceProfile'] = 'velvet nap'


def close(points):
    return np.r_[points,points[:1]]


def polygon_path(outline, samples=14):
    return np.vstack([np.linspace(a,b,samples,endpoint=False) for a,b in zip(outline,np.roll(outline,-1,axis=0))]
                     +[outline[0:1]])


def applique(name, outline, projection, fabric):
    """Lay a contoured patch on the sewn panel without bridging its curvature."""
    polygon = [Vector(tuple(p)) for p in outline]
    vertices, faces = [], []
    sections = 9
    for triangle in tessellate_polygon([polygon]):
        a,b,c = [outline[i] for i in triangle]
        lookup = {}
        for i in range(sections+1):
            for j in range(sections-i+1):
                lookup[i,j] = len(vertices)
                vertices.append(a+(b-a)*i/sections+(c-a)*j/sections)
        for i in range(sections):
            for j in range(sections-i):
                faces.append((lookup[i,j],lookup[i+1,j],lookup[i,j+1]))
                if i+j<sections-1:
                    faces.append((lookup[i+1,j],lookup[i+1,j+1],lookup[i,j+1]))
    return surface(name,projection(vertices),faces,fabric,'coat')


def braid(name, points, radius, thread, part, *, closed=False):
    tube(name,points,radius,thread,part,sides=7,twist=len(points)*.45,closed=closed,ridge=.20)


def cuffs(s, sleeve, satin, thread, gold):
    a = np.arange(112)[None,:]*TAU/112
    y = np.linspace(454,474,22)[:,None]
    t = (y-454)/20
    lobes = (1.1+3.0*np.sin(pi*t)**1.4)*(np.cos(a*12)+.28*np.sin(21*a+1.1*t))
    x = s*(136+(17.8+lobes)*np.sin(a))
    d = 4+(17.4+lobes)*np.cos(a)
    grid = np.stack(np.broadcast_arrays(x,d,y+1.4*t*np.cos(12*a)),axis=-1)
    net('Blouse | knife-pleated wrist ruffle',grid,satin,'arm',caps=False)
    for row in (2,-2):
        braid('Ruffle | cuff seam',close(grid[row]),.66,thread,'arm',closed=True)
    for y0 in (427,440,452):
        x0,d0,_ = section(sleeve,y0,1.21,.8,1.1)
        ball('Sleeve | engraved gold cuff button',(s*(x0+.8),d0+.9,y0),np.array([2.4,3.2,3.35]),gold,'arm')


def hands(side, skin, gold):
    s = side
    shell('Palm | tapered wrist, thenar and knuckles',[
        (468,s*136,4,10,9),(477,s*135,6,11,9.2),(487,s*136,8,11,7.1),(493,s*135,10,8.5,6.3),
    ],skin,'hands',power=.76,sides=51)
    nails = material(f'Skin | natural tawny nail {side}', 'b87b69', .43, coat=.13)
    for k,(label,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(s))):
        xyz = guide(path,37)
        u = np.linspace(0,1,len(xyz))
        r = (4.8 if label=='Thumb' else 3.9-.28*k)*(1-.33*u)
        r += .40*np.exp(-((u-.35)/.085)**2)+.22*np.exp(-((u-.68)/.086)**2)
        r *= np.minimum(1,np.sqrt(np.maximum(.014,(1-u)*10)))
        tube(label+' | flexor and tapered fingertip',xyz,r,skin,'hands',sides=15)
        at = .91*xyz[-3]+.09*xyz[-1]
        ball(label+' | nail',(at[0]+s*(r[-3]*.77),at[1],at[2]),
             np.array([.59,1.48,2.91 if k<4 else 2.6]),nails,'hands',sides=18)
        if k<3:
            center = .45*path[0]+.55*path[1]
            p,q = np.asarray(path[1]-path[0], dtype=float),np.array([0.,0.,1.])
            p /= np.linalg.norm(p)
            axis = np.cross(p,q)
            axis = axis/np.linalg.norm(axis)
            binormal = np.cross(p/np.linalg.norm(p),axis)
            a = np.linspace(0,TAU,45)
            ring = center+(r[5]+.52)*(np.cos(a)[:,None]*axis+np.sin(a)[:,None]*binormal)
            tube(label+' | gold signet band',ring,.72,gold,'hands',sides=7,closed=True)
            gem = center+np.array([s*(r[5]+.8),0,-.45])
            ball(label+' | chased signet',gem,np.array([.94,2.33,2.85]),gold,'hands',sides=18)


def blouse(rows, satin, dark, thread):
    shell('Blouse | saffron silk princess panels',rows,satin,'coat',power=.91,sides=76)
    collar = [(170,0,-8,25,30),(180,0,-8,27,33),(189,0,-5,29,34),(202,0,0,29,38)]
    shell('Blouse | bias-cut collar',collar,dark,'neck',sides=72,folds=.55)
    for side in (1,-1):
        knot = guide([(side*21,19,176),(side*17,28,188),(side*8,38,199),(0,43,207)])
        tube('Blouse | draped neck ties',knot,np.linspace(3.6,5.8,len(knot)),satin,'coat',sides=15)
    ball('Blouse | gathered jabot knot',(0,45.5,209),np.array([7.3,6.3,12]),satin,'coat',sides=37)
    for side in (-1,1):
        for layer in range(2):
            t = np.linspace(0,1,54)[:,None]
            v = np.linspace(-1,1,53)[None,:]
            w = 4.2+(15+5*layer)*np.sin(t*pi*.67)
            x = side*(.7+(11.3+2*layer)*t)+w*v
            y = 208+(.92+.18*side)*(102-24*layer)*t + (8.1*np.cos(v*pi)+layer*4.4)*t**1.9
            d = 47+(21+4*layer)*np.sin(t*pi*.67)+7*layer*t+(.77+4.1*t)*np.cos(13*v+7*t)
            grid = np.stack(np.broadcast_arrays(x,d,y),axis=-1)
            fold = net('Blouse | cascade of satin flounces',grid,satin if layer else dark,'coat',wrap=False)
            solid = fold.modifiers.new('Silk hem thickness','SOLIDIFY')
            solid.thickness = .0013
            braid('Blouse | rolled flounce hem',grid[-1],.58,thread,'coat')


def coat(rows, open_rows, fabric, thread, shade, gold):
    def edge(y):
        return np.clip(spline(list(zip([r[0] for r in rows],open_rows)),y)[...,0],.25,.81)

    def panels(y, a, lift=0):
        base = section(rows,y,a,.93,0)
        x,d,h = np.moveaxis(base,-1,0)
        flare = np.clip((y-350)/313,0,1)
        crimp = flare*(3.6*np.sin(9*a+.006*y)+1.8*np.cos(13*a-.008*y))
        sheer = .96*np.sin(5*a+.037*y)+.47*np.cos(7*a-.087*y)
        h = h+flare*(3.8*np.sin(5*a-.28)+1.7*np.cos(7*a))
        return np.stack([x+(crimp+sheer+lift)*np.sin(a),d+(crimp+sheer+lift)*np.cos(a),h],-1)

    def project(points, back=False, lift=1.0):
        x,y = np.asarray(points).T
        width = spline(rows,y)[...,2]
        theta = np.arcsin(np.clip(np.sign(x)*np.abs(x/width)**(1/.93),-.981,.981))
        return panels(y,pi-theta if back else theta,lift)

    y = np.linspace(rows[0][0],rows[-1][0],254)[:,None]
    count = np.linspace(0,1,347)[None,:]
    a = edge(y)+(TAU-2*edge(y))*count
    grid = panels(y,a)
    coat = net('Coat | fitted velvet shell and open tails',grid,fabric,'coat',wrap=False)
    nap(coat,grid,fabric,(8,581),wrap=False)
    thickness = coat.modifiers.new('Lined cut edges','SOLIDIFY')
    thickness.thickness = .0019
    for column in (0,-1):
        braid('Coat | bullion front piping',grid[:,column]+[0,.66,0],.90,thread,'coat')
    braid('Coat | bound velvet hem',grid[-1],1.01,thread,'coat')
    for side in (1,-1):
        notches = np.asarray([(20,178),(57,202),(45,210),(71,218),(52,263),(23,323),(18,281),(22,240),(17,215)])
        notches[:,0] *= side
        applique('Coat | sharp velvet lapel',notches,lambda p: project(p,lift=2.5),fabric)
        for blend, radius, color in ((1.0,.90,thread),(.87,.50,shade)):
            inset = notches.mean(0)+(notches-notches.mean(0))*blend
            braid('Coat | pierced peak lapel braid',project(polygon_path(inset),lift=3.38),radius,color,'coat',closed=True)
        pocket = np.asarray([(45,392),(69,399),(77,417),(47,410)])
        pocket[:,0] *= side
        for ratio,dye,radius in ((1,thread,.79),(.83,shade,.49)):
            pts = pocket.mean(0)+(pocket-pocket.mean(0))*ratio
            braid('Coat | angled gilt welt',project(polygon_path(pts),lift=2.15),radius,dye,'coat',closed=True)
        for k,y0 in enumerate((350,386,431,476)):
            p = project([(side*(24+3*k),y0)],lift=1.5)[0]
            ball('Coat | struck double-breasted button',p,np.array([3.3,2.3,3.8]),gold,'coat',sides=20)

        # Deco fan stitches sit on the coat panels and share their deformation.
        for back in (False,True):
            bounds = [(48,651),(43,593),(55,607),(71,622),(88,635),(106,649)]
            if back:
                bounds = [(76,653),(90,600),(106,580),(119,618),(126,651)]
            origin = np.array((bounds[0][0]*side,656))
            for x0,y0 in bounds[1:]:
                end = np.array([side*x0,y0])
                way = .51*origin+.49*end+np.array([side*1.6,-3.8])
                braid('Coat | deco fan embroidery',project(guide([origin,way,end],30),back,1.64),
                      .72,thread,'coat')
            braid('Coat | deco fan border',project(guide([(side*x,y) for x,y in bounds[1:]],80),back,1.66),
                  .71,thread,'coat')

    # Hand-placed goldwork follows the back panel's actual curved surface.
    for side in (1,-1):
        for k in range(5):
            tips = [(11,190),(45,200),(70,222),(82,252),(87,278)]
            x,y0 = tips[k]
            points = [(0,472),(side*(7+3*k),383),(side*(13+6*k),283+11*k),
                      (side*(x-7),y0+12),(side*x,y0)]
            braid('Coat | back art-deco channels',project(guide(points,61),True,1.22),.62,shade,'coat')
        for k in range(3):
            points = [(0,556+12*k),(side*(15+5*k),484+12*k),(side*(35+10*k),414+12*k),
                      (side*(64+5*k),382+13*k)]
            braid('Coat | gilded lower ray',project(guide(points,40),True,1.26),.76,thread,'coat')
    shaft = [(0,515),(-4,469),(-13,418),(-17,359),(-9,305),(13,258),(43,225),(63,210)]
    spine = np.asarray(shaft)
    y = np.linspace(210,457,98)[:,None]
    u = np.linspace(-1,1,40)[None,:]
    width = 28*np.sin((y-210)/247*pi)**1.15
    mid = np.interp(y,spine[::-1,1],spine[::-1,0])+2+7*np.sin((y-210)*pi/247)
    nx = mid+width*u
    ny = y+9*np.abs(u)**.8*np.sin((y-210)*pi/247)
    laid = project(np.c_[nx.ravel(),ny.ravel()],True,1.62).reshape(*nx.shape,3)
    net('Quill | gold feather groundwork',laid,shade,'coat',wrap=False)
    braid('Quill | gold feather outer edge',np.vstack((laid[:,0],laid[-1,1:],laid[-2::-1,-1],laid[0,-2::-1])),
          .78,thread,'coat',closed=True)
    braid('Quill | stem in raised gold cord',project(guide(shaft,112),True,2.64),1.37,thread,'coat')
    # Two runs of curving barbs, with stacked bullion thread inside each.
    for side in (-1,1):
        for k in range(17):
            y0 = 455-k*13.6
            base = np.interp(y0,spine[::-1,1],spine[::-1,0])
            rise = 19 + (9 if side==1 else 0) + 8*np.sin(pi*k/17)
            ty = max(210.7,y0-rise)
            outline_at = np.interp(ty,ny[:,0],nx[:,0 if side<0 else -1])
            end = np.array([outline_at,ty])
            for j in range(4):
                leaf = [(base,y0+j*.8),(base+7+side*(6+j),y0-rise*.42),
                        (end[0]-side*(5+j*1.4),end[1]+6+j*1.55),end]
                p = project(guide(leaf,23),True,2.27)
                braid('Quill | satin-stitched feather barb',p,np.sin(np.linspace(.24,3.01,len(p)))*.82+.23,
                      thread if j%3 else shade,'coat')
    nib = [(0,483),(-6,503),(-8,525),(-3,542),(0,563),(3,542),(8,525),(6,503)]
    pts = project(nib,True,1.72)
    surface('Quill | embroidered pen nib',pts,[tuple(range(len(pts)))],thread,'coat')
    braid('Quill | nib outline',project(close(pts[:,[0,2]]),True,2.2),.95,shade,'coat',closed=True)
    slit = project(guide([(0,524),(0,560)]),True,2.72)
    tube('Quill | nib tines',slit,.72,fabric,'coat',sides=6)


def trousers(rows, fabric, trim, shade, gold):
    seat = [(339,0,-5,58,46),(360,0,-7,61,49),(389,0,-11,75,54),(415,0,-10,81,57),
            (441,0,-8,81,56),(461,0,-5,75,47),(481,0,-4,67,32)]
    waist = [(342,0,-5,59,47),(346,0,-5,60,47),(362,0,-6,62,48)]
    belt = material('Belt | black indigo glazed hide','16121c',.55,.04,coat=.14)
    shell('Flares | narrow leather waistband',waist,belt,'pelvis',power=.89,sides=75)
    buckle = [(x,45-.022*x*x,y) for x,y in [(-11,345),(11,345),(11,361),(-11,361),(-11,345)]]
    tube('Flares | deco square buckle',buckle,1.28,gold,'pelvis',sides=9,closed=True)
    tube('Flares | belt pin',[(0,45.6,353),(12,44.5,353)],.75,gold,'pelvis')
    for side in (1,-1):
        yy = np.linspace(rows[0][0],rows[-1][0],201)[:,None]
        a = np.arange(165)[None,:]*TAU/165
        def pant(y,a):
            point = section(rows,y,a,.92,1.75)
            x,d,h = np.moveaxis(point,-1,0)
            fold = np.clip((y-550)/360,0,1)*(2.6*np.cos(5*a+.008*y)+1.45*np.sin(8*a-.014*y))
            front_angle = .53
            mapped = np.interp(a,[0,pi/2,pi,4*pi/3,5*pi/3,TAU],
                               [front_angle,pi/2,pi-front_angle,pi,0,front_angle])
            seat_points = section(seat,np.minimum(y,481),mapped,.92,1.28)
            torso_x,torso_depth,_ = np.moveaxis(seat_points,-1,0)
            _, middle, _, depth = np.moveaxis(spline(seat,np.minimum(y,481)),-1,0)
            central = (a>=4*pi/3)&(a<=5*pi/3)
            torso_x = np.where(central,0,torso_x)
            torso_depth = np.where(central,middle+depth*np.interp(a,[4*pi/3,5*pi/3],[-1,1]),torso_depth)
            blend = np.clip((y-415)/68,0,1)
            blend = blend*blend*(3-2*blend)
            x = (1-blend)*torso_x+blend*x
            d = (1-blend)*torso_depth+blend*d
            return np.stack([side*(x+fold*np.sin(a)),d+fold*np.cos(a),
                             h+np.clip((y-859)/63,0,1)*(3.2*np.cos(3*a)-2.2*np.sin(4*a))],-1)
        grid = pant(yy,a)
        ob = net('Flares | wide velvet trouser leg',grid,fabric,'legs')
        nap(ob,grid,fabric,(530,581),wrap=True)
        for offset in (-.085,.095):
            y = np.linspace(431,922,180)
            a = pi/2+offset + .06*np.sin((y-440)/510*pi)
            stripe = pant(y,a)
            stripe[:,0] += side*.87
            braid('Flares | gold outseam ribbon',stripe,1.32,trim,'legs')
        for a0 in (.12,pi-.06):
            y = np.linspace(493,910,102)
            point = pant(y,a0)
            point[:,1] += np.cos(a0)*.60
            tube('Flares | pressed creaseline',point,.41,shade,'legs',sides=6)


def platforms(s, gold, metal, sole):
    rows = [(902,s*81,-2,19,22),(913,s*82,1,20,27),(923,s*82,12,24,35),
            (934,s*82,20,28,44),(944,s*82,20,30,45)]
    shell('Platform | gold leather loafer upper',rows,gold,'boots',sides=58,power=.81)
    rows = [(939,s*82,20,30,44),(947,s*82,22,31,46),(956,s*82,22,31,45),(960,s*82,22,30,44)]
    shell('Platform | polished stacked platform',rows,metal,'boots',sides=64,power=.84)
    rows = [(958,s*82,22,30,45),(960,s*82,22,30,44)]
    shell('Platform | inset rubber tread',rows,sole,'boots',sides=60,power=.82)
    a = np.linspace(0,TAU,107)
    hem = section([(940,s*82,20,30,44),(950,s*82,22,31,46)],944,a,.83)
    tube('Platform | braided welting',hem,.75,metal,'boots',closed=True)
    for at in (42,49):
        p = guide([(s*(82-17),at-4,935),(s*(82-8),at+.5,932),(s*82,at+2,931),
                   (s*(82+8),at+.5,932),(s*(82+17),at-4,935)],22)
        tube('Platform | burnished vamp band',p,.98,metal,'boots',sides=7)


def build(pattern, skin, gold):
    blocks = json.loads(pattern.read_text())['blocks']
    jacket = velvet('Coat | blue-violet velvet pile','1b1432')
    leg = velvet('Flares | soft indigo velvet','201734')
    sleeve_mat = velvet('Sleeve | indigo silk velvet','1d1637')
    thread = material('Embroidery | bright golden silk','e3a841',.51,.31)
    shade = material('Embroidery | dark ochre silk','ae6d22',.67,.15)
    satin = material('Blouse | warm amber satin','d78918',.43,coat=.18)
    darker_satin = material('Blouse | shaded amber silk','a55307',.52,coat=.12)
    creases = material('Flares | pressed velvet','413655',.78)
    skin_sole = material('Platform | black heel compound','211617',.82)
    brass = material('Platform | brushed brass sole','b77727',.43,.62)
    leather = material('Platform | gilded leather','aa641c',.49,.42,coat=.20)
    coat(blocks['velvet coat']['rows'],blocks['velvet coat']['opening'],jacket,thread,shade,gold)
    blouse(blocks['satin blouse']['rows'],satin,darker_satin,thread)
    sleeve = blocks['set-in sleeve']['rows']
    for s in (1,-1):
        y = np.linspace(sleeve[0][0],sleeve[-1][0],111)[:,None]
        a = np.arange(113)[None,:]*TAU/113
        grid = section(sleeve,y,a,.88,1.24)
        grid[:,:,0] *= s
        ob = net('Coat | shaped set-in sleeve',grid,sleeve_mat,'arm')
        nap(ob,grid,sleeve_mat,(717,581),wrap=True)
        arm_top = section(sleeve,214,a[0],.88,1.24)
        arm_top[:,0] *= s
        tube('Coat | set-in shoulder topstitch',close(arm_top),.46,sleeve_mat,'arm',sides=6,closed=True)
        cuffs(s,sleeve,satin,thread,gold)
        hands(s,skin,gold)
        platforms(s,leather,brass,skin_sole)
    trousers(blocks['flared trouser']['rows'],leg,thread,creases,gold)
