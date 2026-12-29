"""GarmentCode-fitted storm coat, cargo trousers and industrial footwear."""

import json
from math import pi

import bpy
import numpy as np
from mathutils import Vector

from anatomy import arm, chest
from mesh import SCALE, TAU, ball, guide, material, micro_relief, net, section, shell, spline, tube, world


def pad(name, center, size, mat, part, edge=1.15):
    """Filleted rectangular hardware, in the same coordinates as the cut panels."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=world(*center))
    ob = bpy.context.object
    ob.name = name
    ob.scale = tuple(np.asarray(size)*SCALE)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    ob['part'] = part
    bevel = ob.modifiers.new('Rounded manufactured edges', 'BEVEL')
    bevel.width, bevel.segments = edge*SCALE, 3
    normals = ob.modifiers.new('Weighted hard-surface normals', 'WEIGHTED_NORMAL')
    normals.keep_sharp = True
    for vertex in ob.data.vertices:
        vertex.co += ob.location
    ob.location = (0,0,0)
    return ob


def path(name, points, radius, mat, part, length=45):
    return tube(name, guide(points, length), radius, mat, part, 9)


def buckle(name, center, width, height, metal, part):
    x,d,y = center
    a = np.linspace(0, TAU, 58)
    outline = np.c_[x + width*np.sign(np.cos(a))*abs(np.cos(a))**.37,
                    d+0*a, y+height*np.sign(np.sin(a))*abs(np.sin(a))**.41]
    tube(name,outline,1.38,metal,part,11,closed=True)
    path(name+' prong', [(x-width*.27,d+1,y+height),(x+width*.04,d+1.1,y-height*.46)], .70, metal, part, 10)


def cloth(name, grid, mat, part, lod, wrap=False):
    item = net(name,grid,mat,part,wrap=wrap,caps=False)
    item['lod'] = lod
    return item


def build(reference):
    draft = json.loads(reference.read_text(encoding='utf-8'))
    fit = draft['fit']
    assert len(draft['pattern']['panels']) == 16 and draft['pattern']['stitches']
    twill = material('Fog | brushed graphite cargo twill','3b3937',.86)
    seams = material('Fog | welded graphite binding','302f2d',.67)
    under = material('Fog | close-rib charcoal knit','272627',.87)
    knit_high = material('Fog | charcoal rib highlights','383636',.77)
    leather = material('Fog | matte black grain leather','302d2b',.68,coat=.08)
    black = material('Fog | dense molded outsole','242321',.82)
    silver = material('Fog | weathered nickel hardware','9e9890',.35,.76)
    silver_dark = material('Fog | darkened brushed turbine alloy','504e49',.29,.77)
    silver_mid = material('Fog | worn buffed steel plate','72706a',.32,.72)
    orange = material('Fog | safety orange seam tape','ee6b24',.49,.02,.13,finish=62)
    fleck = material('Fog | pale folded storm shell stitches','b8a594',.67,finish=62)
    polymer = material('Fog | transparent smoke polyurethane','665e58',.34,.05,.39,finish=61)
    crinkled = material('Fog | reflected weld ridges','91857a',.31,.12,.46,finish=61)
    for mat, strength, roughness, scale, height in [(polymer,.46,.28,185,.00076),(crinkled,.28,.31,310,.0007)]:
        shader = mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Alpha'].default_value = strength
        shader.inputs['Roughness'].default_value = roughness
        mat.diffuse_color = (*mat.diffuse_color[:3], strength)
        micro_relief(mat,scale,height,.27)
    for mat, scale, lift in [(twill,720,.00031),(under,935,.00022),(leather,585,.00027),
                             (orange,800,.0001),(silver_dark,490,.00014),(black,608,.00028)]:
        micro_relief(mat,scale,lift,.4)

    # The black knit supplies the visible silhouette beneath the open film.
    a = np.arange(222)[None,:]*TAU/222
    y = np.linspace(134,397,136)[:,None]
    shape = chest(y,a,4.4)
    ribs = .93*np.sin(75*a + .17*np.sin(y*.119))
    shape[...,0] += ribs*np.sin(a)
    shape[...,1] += ribs*np.cos(a)
    item = cloth('Black vertical rib turtleneck',shape,under,'torso',4100,True)
    item['surfaceProfile'] = 'knit'
    collar_rows = [(132,0,-10,22.2,22.6),(136,0,-10,23.8,24),(145,0,-11,24.1,25.5),
                   (156,0,-11,28.6,27.6),(170,0,-12,35,31)]
    y = np.linspace(132,170,47)[:,None]
    cv = section(collar_rows,y,a,.92)
    ribs = 1.16*np.cos(58*a)
    cv[...,0] += ribs*np.sin(a)
    cv[...,1] += ribs*np.cos(a)
    cloth('Turtleneck turned neck binding',cv,knit_high,'neck',1370,True)

    shell_rows = fit['shell']
    # Front pattern is cut above the thigh and flows around the sides. Unequal
    # tail edges and a rear inverted pleat come straight from the saved draft.
    u = np.linspace(0,1,82)[None,:]
    t = np.linspace(0,1,138)[:,None]
    row_u = [0,.17,.36,.55,.71,.86,1]

    def panel_shape(side, t, u, lift=0):
        hem = fit['hem']['left' if side>0 else 'right']
        bottom = spline(list(zip(row_u, hem)),u)[...,0]
        top = 143 + 13*np.sin(np.pi*u)*np.exp(-((u-.33)/.36)**2)
        y = top+t*(bottom-top)
        open_angle = np.interp(y, [140,173,210,267,351,434,520,773], [.66,.62,.51,.38,.39,.43,.56,.62])
        a = open_angle+u*(np.pi-open_angle-.052*np.clip((y-400)/300,0,1))
        pts = section(shell_rows, y, a, .91)
        fold_strength = np.interp(y,[140,206,282,398,523,756],[1,3.8,4.9,3.6,4.9,8.3])
        fold = fold_strength*(.51*np.sin(19*a+.021*y+.75*np.sin(y*.049))
                             +.30*np.cos(31*a-.024*y)+.14*np.cos(52*a+y*.071))
        fall = np.clip((y-400)/340,0,1)
        fold += 3.3*fall*np.cos(14*a-1.63*fall)*np.sin(np.pi*u)
        pts[...,0] = side*(pts[...,0]+(fold+lift)*np.sin(a))
        pts[...,1] += (fold+lift)*np.cos(a)
        return pts

    for side in (-1,1):
        points = panel_shape(side, t, u)
        coat = cloth('Smoke storm shell split body', points, polymer, 'coat', 10500)
        coat['surfaceProfile'] = 'film'
        orange_facing = panel_shape(side, t, np.linspace(0,.024,10)[None,:], 1.03)
        cloth('Orange facing on open storm coat', orange_facing, orange,'coat', 940)
        hem = panel_shape(side, np.linspace(.984,1,8)[:,None], u, .95)
        cloth('Orange tape wraps uneven hem', hem, orange, 'coat', 780)
        for start, width in [(.35,.016),(.77,.014)]:
            weld = panel_shape(side,t,np.linspace(start,start+width,7)[None,:],.61)
            cloth('Raised longitudinal heat-weld seam', weld, crinkled,'coat',350)
        w = np.linspace(0,1,78)[None,:]
        bias = .42 + (.105 if side>0 else .062)*np.cos(w*np.pi) + .035*np.sin(w*TAU)
        piping = panel_shape(side,bias+np.linspace(-.009,.009,8)[:,None],w,.91)
        cloth('Diagonal reflective orange storm webbing', piping,orange,'coat',670)
        tail = panel_shape(side, np.linspace(.747,.758,6)[:,None]+.04*np.sin(u*np.pi), u, .8)
        cloth('Welded fold above fishtail hem', tail, crinkled, 'coat',420)
        for f in range(5,74,9):
            row = piping[len(piping)//2,f]
            ball('Burnished dot on orange safety tape', row+[0,.38*(1-2*(f>44)),0],
                 (1.05,.52,1.1),silver,'coat',12)

    # Stiffened, tall collar stands off the turtleneck and wraps the nape.
    a = np.linspace(.68, TAU-.68, 156)[None,:]
    h = np.linspace(0,1,36)[:,None]
    width = 56+12*h + 16*h*np.maximum(0,np.cos(a))
    rad = 40+18*h
    front = np.exp(-((abs(np.angle(np.exp(1j*a)))-.68)/.44)**2)
    y = 166 - 40*h + (16*h*front + 7*np.sin(a)**2)
    crease = 2.1*np.sin(a*13+h*9)*np.sin(np.pi*h)
    collar = np.stack([(width+crease)*np.sin(a), -10+(rad+crease)*np.cos(a), y+0*a],-1)
    cloth('Raised smoke storm collar', collar,polymer,'torso',2730)
    tube('Orange high storm collar lip', collar[-1],2.38,orange,'torso',11)
    cloth('Opaque bonded backing of collar lip',collar[-5:],seams,'torso',390)
    for side in (-1,1):
        lace = np.linspace(0,1,46)[:,None]
        edge = np.linspace(-1,1,26)[None,:]
        centers = guide([(side*51,35,145),(side*44,52,173),(side*37,56,190),(side*39,51,216),
                         (side*45,43,245),(side*30,51,273),(side*24,54,301)],46)
        lapel = centers[:,None]+np.stack([side*edge*(3+16*np.sin(np.pi*lace)**.73),
                                        2.7*np.cos(edge*np.pi*.53)*np.sin(np.pi*lace),
                                        side*4.0*edge*np.sin(np.pi*lace)],-1)
        cloth('Storm collar folded lapel',lapel,polymer,'torso',1120)
        tube('Orange folded lapel edge',lapel[:,-1],2.0,orange,'torso',10)
        for ix in (3,35):
            ball('Collar snap button', lapel[ix,18]+[0,1,0],(2.45,1.02,2.44),silver,'torso',16)

    for side in (-1,1):
        rows = fit['sleeve']
        angle = np.arange(124)[None,:]*TAU/124
        y = np.linspace(rows[0][0],rows[-1][0],121)[:,None]
        undershirt_y = np.linspace(166,249,47)[:,None]
        knit = arm(undershirt_y,angle,side,1.45)
        knit[...,0] += side*.42*np.sin(angle)*np.cos(angle*55)
        knit[...,1] += .42*np.cos(angle)*np.cos(angle*55)
        cloth('Knit sleeve under the shoulder shell',knit,under,'arm',1620,True)

        def sleeve_points(y, a, extra=0):
            points = section(rows,y,a,.94)
            taper = np.clip((y-172)/38,0,1)*np.clip((435-y)/23,0,1)
            rumple = taper*(2.65*np.sin(a*7+y*.082) + 1.75*np.cos(a*11-y*.049) +
                             1.54*np.sin(a*4-y*.186+1.39*np.sin(a*3)))+extra
            points[...,0] = side*(points[...,0]+rumple*np.sin(a))
            points[...,1] += rumple*np.cos(a)
            points[...,2] += 3.1*np.cos(a)*taper
            return points

        sleeve = cloth('Billowed translucent raglan sleeve', sleeve_points(y,angle),polymer,'arm',4750,True)
        sleeve['surfaceProfile'] = 'film'
        for level, width in [(253,9),(399,8),(424,8)]:
            sweep = level + (7 if level < 260 else 2.8)*np.sin(angle)
            tape = sleeve_points(sweep+np.linspace(-width/2,width/2,9)[:,None],angle,1.0)
            cloth('Orange double-weld sleeve band',tape,orange,'arm',835,True)
            weld = sleeve_points(sweep+width*.36,angle,1.27)[0]
            tube('Tack edge on sleeve band',weld,.35,fleck,'arm',6,closed=True)
        lower = [(411,side*109,15,16,20),(425,side*108,18,15,18),(439,side*108,18,13,15)]
        y = np.linspace(411,439,30)[:,None]
        cuffs = section(lower,y,angle,.88)
        cuffs[...,0] += .76*np.cos(angle*38)*np.sin(angle)
        cuffs[...,1] += .76*np.cos(angle*38)*np.cos(angle)
        cloth('Ribbed knit storm cuff',cuffs,under,'arm',950,True)
        buckle('Sleeve nickel slider',(side*119,33,405),5.8,4.2,silver,'arm')

    build_pants(fit['trouser'],twill,seams,leather,silver,orange)
    build_boots(leather,black,silver,orange,seams)
    turbine(leather,silver,silver_dark,silver_mid,orange)


def build_pants(rows, twill, seams, leather, metal, orange):
    seat = [(350,0,-13,67,41),(369,0,-14,74,47),(389,0,-15,79,48),
            (413,0,-14,84,49),(436,0,-13,84,47),(461,0,-12,81,43)]
    a = np.arange(120)[None,:]*TAU/120
    y = np.linspace(350,453,78)[:,None]
    seat_shape = section(seat,y,a,.88,1.3)
    seat_shape[...,2] -= 27*np.clip((y-411)/42,0,1)**1.68*(1-abs(np.sin(a)))
    cloth('Articulated cargo trouser waist',seat_shape,twill,'legs',4212,True)
    belt = section(seat,np.linspace(358,377,11)[:,None],a,.88)
    belt[...,0] += 4.5*np.sin(a)
    belt[...,1] += 7.6*np.cos(a)
    cloth('Wide black leather belt',belt,leather,'torso',930,True)
    buckle('Squared centre waist buckle',(3,43,366),10,7.3,metal,'torso')
    for side in (-1,1):
        path('Belt keeper loop',[(side*32,35,356),(side*34,38,365),(side*35,36,378)],1.61,seams,'torso',20)
    path('Diagonal black chest harness',[(69,22,188),(63,31,203),(44,45,231),(27,50,258),(9,49,291),
                                        (-14,42,317),(-36,33,345),(-45,32,377)],7.25,leather,'torso',90)
    for x,y in [(34,241),(21,263)]:
        buckle('Nickel harness adjustment',(x,55.4,y),5.7,4.8,metal,'torso')
    path('Long belt web tail', [(-55,36,374),(-53,42,429),(-51,39,497),(-48,30,540)],4.2,leather,'legs',45)
    path('Orange belt insert', [(-55,40,386),(-53,46,429),(-51,43,497),(-48,34,527)],1.91,orange,'legs',45)

    for side in (-1,1):
        def leg(y, a, lift=0):
            points = section(rows,y,a,.89)
            knee = np.exp(-((y-568)/59)**2)
            stack = np.exp(-((y-727)/63)**2)
            rumple = ((.96+1.7*knee)*np.sin(6*a+y*.075) + (1.25+3.3*stack)*np.cos(3*a-.139*y+.48*np.sin(a*4))
                      + 1.22*np.sin(8*a+.086*y)*np.cos(.042*y) + lift)
            points[...,0] = side*(points[...,0]+rumple*np.sin(a))
            points[...,1] += rumple*np.cos(a)
            points[...,2] += 1.7*stack*np.sin(6*a+.10*y)
            return points

        y = np.linspace(rows[0][0], rows[-1][0], 141)[:,None]
        angle = np.arange(96)[None,:]*TAU/96
        cloth('Folded cargo trouser leg',leg(y,angle),twill,'legs',8400,True)
        for aa in (.96,3.83):
            seam_line = leg(y,np.full((1,1),aa),.62)[:,0]
            tube('Double stitched cargo outseam',seam_line,.58,seams,'legs',7)
        # Two curved front pockets with gusset, welt and top flap.
        for top, bottom, lo, hi in [(482,569,.08,.91),(509,590,1.01,1.79)]:
            prow = np.linspace(top,bottom,34)[:,None]
            pa = np.linspace(lo,hi,34)[None,:]
            pouch = leg(prow,pa,3.1+1.81*np.sin((prow-top)*pi/(bottom-top))*np.sin((pa-lo)*pi/(hi-lo)))
            cloth('Raised twill cargo pouch',pouch,twill,'legs',950)
            for edge in (pouch[:,0],pouch[:,-1],pouch[-1]):
                tube('Cargo pocket perimeter',edge,.60,seams,'legs',8)
            flap_a = np.linspace(lo-.037,hi+.037,38)[None,:]
            flap_y = top - 5 + np.linspace(0,18,14)[:,None] + 3*np.cos(pa.mean()-flap_a)
            flap = leg(flap_y,flap_a,5.4)
            cloth('Top flap of cargo pocket',flap,seams,'legs',440)
            tube('Twinstitched cargo pocket welt',flap[-1],.55,leather,'legs',7)
            snap = flap[len(flap)//2,len(flap[0])//2]
            ball('Twill flap snap',snap+(0,.76,0),(1.43,.75,1.43),metal,'legs',15)
        bias = np.linspace(-.48,1.85,71)[None,:]
        band_y = (631 if side>0 else 640)+22*np.sin(1.3*bias-.5)
        band = leg(band_y+np.linspace(-3.5,3.5,8)[:,None],bias,2.65)
        cloth('Oblique thigh belt',band,leather,'legs',480)
        anchor = band[len(band)//2,25]
        buckle('Angled trouser belt slider',anchor+(0,1.4,0),4.9,3.6,metal,'legs')


def build_boots(leather,black,metal,orange,seams):
    toe_cap = material('Fog | scuffed gunmetal toe plate','756c64',.54,.41)
    micro_relief(toe_cap,680,.00017,.34)
    for side in (-1,1):
        cx = side*58
        rows = [(745,cx,-7,20.4,21.2),(777,cx,-7,22.3,22.5),(802,cx,-4,23.75,23.6),
                (819,cx,4,25.1,29.4),(832,cx,11,28.2,40),(844,cx,17,31.7,48),
                (852,cx,17,32.7,49.2),(858,cx,17,33,48.5)]
        item = shell('Laced molded leather boot',rows,leather,'boots',.63,.99,86,82)
        item['lod'] = 3200
        sole = [(851,cx,17,32.9,49.8),(855,cx,17,35.8,52),(863,cx,17,39,55),
                (871,cx,17,37.7,54.7),(874.3,cx,17,36.7,53)]
        item = shell('Soft edge thick rubber outsole',sole,black,'boots',.55,.15,92,39)
        item['lod'] = 1800
        line = section(sole,np.full((1,1),855.7),np.arange(102)[None,:]*TAU/102,.55)[0]
        tube('Black sole rand',line,1.43,seams,'boots',8,closed=True)
        angle = np.linspace(-1.2,1.2,91)[None,:]
        toe = section(rows,np.linspace(835,852,36)[:,None],angle,.61)
        toe[...,0] += .84*np.sin(angle)
        toe[...,1] += 1.22*np.cos(angle)
        cloth('Brushed steel scuffed toe guard',toe,toe_cap,'boots',1350)
        tube('Top seam in toe steel',toe[0],.59,metal,'boots',8)
        for i,a in enumerate(np.arange(16)*TAU/16):
            p = section(sole,np.array(866),np.array(a),.55)
            lug = pad('Separately molded outsole lug',p+(0,0,4.5),
                      (9.3 if i%2 else 12.7,11.9,9),black,'boots',1.49)
            lug['lod'] = 34
        cap = [(749,cx,-8,22.5,23),(756,cx,-8,24.9,23),(775,cx,-7,23.9,24.2)]
        boot_cuff = shell('Boot ankle reinforcement',cap,seams,'boots',.74,.39,52,22)
        boot_cuff['lod'] = 660
        path('Boot pull heel loop', [(cx,-29.5,783),(cx,-32.5,764),(cx,-32.7,752),
                                    (cx,-36,753),(cx,-36.4,768),(cx,-34.6,782)],2.26,leather,'boots',34)
        for i, y in enumerate(np.linspace(769,836,7)):
            depth = np.interp(y,[769,801,824,836],[18.3,22.7,33,46.7])
            spread = np.interp(y,[769,809,836],[15.5,12.9,14.7])
            for s in (-1,1):
                ball('Orange lacing steel eyelet', (cx+s*spread,depth+.3,y), (2.55,1.1,2.45),metal,'boots',15)
            if i == 6:
                continue
            p = [(cx-spread,depth+1,y), (cx-3,depth+3.5,y+6), (cx+spread,depth+3,y+10.8)]
            path('Orange crossing boot lace',p,1.25,orange,'boots',20)
            path('Orange crossing boot lace',[(2*cx-x,d+.26,y) for x,d,y in p],1.25,orange,'boots',20)
        for s in (-1,1):
            path('Tied orange laces',[(cx,20.5,769),(cx+s*8,23,763),(cx+s*17,23.7,765),
                                      (cx+s*11,24.1,772),(cx,22,768),(cx+s*18,17,785)],1.02,orange,'boots',40)
        buckle('Boot lace-top buckle',(cx,22,753),7.2,5.1,metal,'boots')


def turbine(leather, metal, steel, steel_mid, orange):
    """Shallow back-mounted turbine over a load-distributing web harness."""
    center = (0, -61, 277)
    bx, bd, by = center
    a = np.linspace(0, TAU, 154)

    def ring(name, r, d, thickness, mat, a=a):
        points = np.c_[bx+r*np.cos(a),bd+d+0*a,by+r*np.sin(a)]
        return tube(name,points,thickness,mat,'turbine',14,closed=np.ptp(a)>6.27)

    ball('Back mount turbine lower housing', (bx,bd-2,by), (65,17.7,65),leather,'turbine',56)['lod'] = 2100
    ring('Turbine protective outer steel lip', 63.8,-14.0,4.97,steel_mid)
    ring('Rolled rim bevel',59.1,-18.1,2.0,metal)
    ring('Recessed rim around curved impeller',55,-19,1.8,steel)
    ring('Safety orange arc on fan',63.2,-15.8,4.23,orange,np.linspace(-.92,-2.67,66))
    ring('Safety orange arc on fan',63.2,-15.8,4.23,orange,np.linspace(.26,1.10,46))
    ring('Safety orange arc on fan',63.2,-15.8,4.23,orange,np.linspace(2.16,2.64,40))
    ball('Dark stator plate', (bx,bd-17,by), (54,6,54),steel,'turbine',48)['lod'] = 1020
    for k in range(15):
        radius = np.linspace(13,54,28)[:,None]
        f = np.linspace(0,1,15)[None,:]
        u = (radius-13)/41
        theta = k*TAU/15 + .52*u**1.38 + (.044+.128*np.sin(pi*(.08+.85*u)))*f
        d = bd-21 - 5.1*f + 1.06*np.sin(pi*u) + 2.4*u*f
        blade = np.stack([radius*np.cos(theta),d,by+radius*np.sin(theta)],-1)
        cloth('Curved sweep cast turbine vane',blade,steel_mid if k%4==0 else steel,'turbine',241)
        tube('Burnished turbine leading edge',blade[:,-1],.63,steel_mid,'turbine',7)
    ball('Turned metal impeller cap', (bx,bd-25,by), (13.9,6.8,13.9),metal,'turbine',32)
    for r, d in ((4.3,-32),(7.6,-31.8),(10.9,-30.5)):
        ring('Concentric tool mark on turbine hub',r,d,.56,steel_mid)
    for i in range(12):
        a0 = (i+.38)*TAU/12
        ball('Socket head turbine bolt',(64*np.cos(a0),bd-18.7,by+64*np.sin(a0)),(1.55,1.0,1.54),metal,'turbine',14)
    for side in (-1,1):
        path('Turbine harness side web', [(side*41,-40,170),(side*47,-55,195),(side*51,-60,234),
                                          (side*45,-64,291),(side*32,-66,342)],5.63,leather,'torso',57)
    path('Back hanging stabilizer strap',[(0,-76,335),(0,-69,357),(0,-72,410),(0,-74,463),(0,-77,508)],
         4.9,leather,'coat',45)
    path('Orange inlay on back stabilizer',[(0,-80,358),(0,-77,399),(0,-79,444)],2.1,orange,'coat',44)
    for y,d in [(351,-79),(454,-80)]:
        buckle('Turbine harness buckle',(0,d,y),6,5.0,metal,'coat')
