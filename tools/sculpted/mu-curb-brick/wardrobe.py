"""Fit Brick's GarmentCode panels to his frame and finish the workwear."""

import json
from math import pi

import numpy as np

import anatomy
from mesh import TAU, ball, guide, linear, material, net, paint, section, shell, spline, surface, tube
from portrait import bump


def draft(data, name):
    pattern = data['pattern']['panels']
    block = data['blocks'][name]
    width = np.asarray(pattern[block['panels'][0]]['vertices'][1:-1], float)[:, 0]
    if 'top' in block:
        vertices = pattern[block['panels'][0]]['vertices'][1:-1]
        height = block['top'] - np.asarray(vertices)[:, 1]/data['cm']
        return np.stack([height, width/data['cm']], axis=1)
    y, x, depth, ratio, arc = np.asarray(block['dimensions']).T
    width /= (data['cm']*arc*block['quarters'])
    return np.stack([y,x,depth,width,width*ratio],axis=1), block['power']


def loft(rows, y, a, power, relief=0, side=1, rise=0):
    x, depth, wide, deep = np.moveaxis(spline(rows,y),-1,0)
    out, front = np.sin(a), np.cos(a)
    folds = relief*(.54*np.sin(a*8+.087*y)+.23*np.sin(a*15-.041*y))
    folds += relief*(.36*np.cos(a*5-.096*y)+.24*np.cos(a*12+.025*y))
    wide = wide+folds+rise
    deep = deep+folds*.77+rise
    return np.stack(np.broadcast_arrays(side*(x+wide*np.sign(out)*abs(out)**power),
                                         depth+deep*np.sign(front)*abs(front)**power,
                                         y+folds*.42), axis=-1)


def pigment(obj, col, grid, at, rng, profile, wrap=True, fade=None):
    x, d, y = np.moveaxis(grid,-1,0)
    thread = (np.cos(x*2.37+y*.93)*np.cos(y*2.03-x*.84)
              +.6*np.sin(d*2.10+y*.78))
    scuff = (.062*np.sin(x*.32+y*.13)*np.cos(d*.28-y*.22)
             +.048*np.cos(x*.13-y*.02)*np.sin(d*.17+y*.051)
             +.06*np.sin(x*.95+y*.41)*np.cos(d*.53+y*.28))
    oil = .101*np.exp(-.56*(np.cos(y*.043+x*.108)+np.sin(d*.092-x*.17)-1.4)**2)
    colour = np.array(col.diffuse_color[:3])
    rgb = (1+scuff-oil+thread*.061+rng.normal(0,.07,x.shape))[...,None]*colour
    if fade is not None:
        rgb += fade[...,None]*linear(np.array([.15,.139,.123]))
    # Chalk smears and small chips embedded in the twill.
    dust = np.maximum(0,np.cos(.63*x+.31*y)*np.sin(.87*d-.62*y)-.73)
    dust *= np.maximum(0,np.sin(x*.113+d*.17+y*.083)+.21)
    if profile == 'denim':
        rgb += dust[...,None]*[.191,.131,.086]
    paint(obj,rgb,*at,wrap=wrap)
    obj['surfaceProfile'] = profile


def strip(name, path, width, material, part, outward, thickness=.002):
    p = np.asarray(path)
    tangent = np.gradient(p,axis=0)
    across = np.cross(np.broadcast_to(outward,p.shape),tangent)
    across /= np.linalg.norm(across,axis=1)[:,None]
    r = np.broadcast_to(width, (len(p),))
    grid = p[:,None]+across[:,None]*r[:,None,None]*np.linspace(-1,1,11)[None,:,None]*.5
    obj = net(name,grid,material,part,wrap=False)
    obj.modifiers.new('Rolled textile edge','SOLIDIFY').thickness=thickness
    return grid[:,0],grid[:,-1]


def sewn(path, thread, stitch, part, radius=.56):
    path = np.asarray(path)
    running = np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
    if running[-1] < 2:
        return
    tube('Topstitch seam',path,radius*.58,thread,part,7)
    n = int(running[-1]/5.4)
    laid = np.linspace(.9,running[-1]-.7,2*n+2)
    points = np.stack([np.interp(laid,running,path[:,axis]) for axis in range(3)],axis=1)
    faces, vertices = [], []
    for i in range(0,len(points)-1,2):
        a,b = points[i:i+2]
        forward = b-a
        if np.linalg.norm(forward)<.01:
            continue
        across = np.cross(forward,np.eye(3)[np.argmin(abs(forward))])
        across *= radius*.61/np.linalg.norm(across)
        top = np.cross(across,forward)
        top *= radius*.58/np.linalg.norm(top)
        anchor = len(vertices)
        vertices.extend([a-across,a+top,a+across,b-across,b+top,b+across])
        faces.extend([tuple(anchor+k for k in face) for face in [(0,1,4,3),(1,2,5,4),(2,0,3,5)]])
    if faces:
        surface('Lockstitch embroidery',vertices,faces,stitch,part)


def rectangle_edges(grid):
    return np.concatenate([grid[0],grid[1:,-1],grid[-1,-2::-1],grid[-2::-1,0]])


def build(pattern_path,skin):
    data = json.loads(pattern_path.read_text())
    mustard = material('Brick | workshop mustard knit', 'bc861e', .82)
    binding = material('Brick | mustard binding', 'a7751c', .84)
    denim = material('Brick | indigo twill', '333d54', .89)
    blue = material('Brick | overdye indigo', '3d475e', .89)
    navy = material('Brick | indigo seam shadow', '242b3b', .90)
    patch = material('Brick | abraded knee reinforcement', '645847', .94)
    thread = material('Brick | tobacco topstitch', '88704f', .87)
    bright_thread = material('Brick | worn saddle thread', 'b49560', .82)
    logo = material('Brick | ochre lightning appliqué', 'dc9d22', .77)
    brass = material('Brick | antique brass hardware', 'a48c62', .38, .76)
    steel = material('Brick | dark tool steel', '4c4a40', .42, .73)
    leather = material('Brick | worn black leather', '302820', .78)
    boot_hide = material('Brick | oil-black leather', '322c29', .68)
    gum = material('Brick | dirty rubber outsole', '373026', .89)
    welting = material('Brick | ochre boot welting', '9b7334', .87)
    cord = material('Brick | waxed mustard laces', 'c29944', .76)
    pouch = material('Brick | yellow belt pouch leather', 'c79227', .79)
    dark_pouch = material('Brick | pouch edge and wear', '77571f', .86)
    towel = material('Brick | shop towel', 'bbb2a0', .9)
    for mat, frequency, depth, strength, stretch in [
        (denim,650,.0008,.36,(1.02,1.7,.9)), (blue,650,.00078,.38,(1.02,1.7,.9)),
        (mustard,721,.00054,.36,(1.1,1.62,.84)),(leather,335,.0008,.33,(1,1,1)),
        (boot_hide,413,.0006,.35,(1,1,1)),(pouch,460,.00059,.32,(1,1,1)),
        (patch,482,.00094,.42,(1.02,1.7,.9)), (logo,750,.00066,.44,(1.8,1.2,.52))
    ]:
        bump(mat,frequency,depth,strength,stretch)
    rng = np.random.default_rng(7045)

    anatomy.build(skin)
    tank_rows,tank_pow = draft(data,'Mustard knit')
    def tank(a, y, lift=0):
        return loft(tank_rows,y,a,tank_pow,1.15, rise=lift)

    a = np.arange(220)[None,:]*TAU/220
    def top_edge(a):
        edge = 127+36*np.maximum(np.cos(a),0)**5
        edge += 14*np.maximum(-np.cos(a),0)**9
        edge += 95*abs(np.sin(a))**12
        return edge
    y0 = top_edge(a)
    u = np.linspace(0,1,136)[:,None]
    grid = tank(a,y0+(354-y0)*u)
    obj=net('Mustard racerback',grid,mustard,'body',caps=False)
    pigment(obj,mustard,grid,(8,401),rng,'knit')
    collar_angle=np.linspace(0,TAU,170)
    tube('Knit neckline and armhole binding',tank(collar_angle,top_edge(collar_angle),.7),1.53,binding,'body',10)
    sewn(tank(collar_angle,top_edge(collar_angle)+2.3,.63),binding,thread,'body',.42)

    seat_rows,seat_pow = draft(data,'Overall seat')
    def seat(a,y,lift=0):
        return loft(seat_rows,y,a,seat_pow,1.45,rise=lift)
    y = np.linspace(332,413,82)[:,None]
    grid=seat(a,y)
    obj=net('Overall hip yoke',grid,denim,'body',caps=False)
    pigment(obj,denim,grid,(242,403),rng,'denim')

    front = draft(data,'Front bib')
    back = draft(data,'Back bib')

    def chest(x,y,which=1,lift=0):
        rows,power = tank_rows,tank_pow
        position = np.asarray(x)/spline(rows,np.clip(y,rows[0][0],rows[-1][0]))[...,2]
        theta = np.arcsin(np.clip(abs(position)**(1/power),0,.9998))
        a = np.where(which==1,np.sign(x)*theta,pi-np.sign(x)*theta)
        result = tank(a,y,lift)
        result[...,0] = x
        result[...,1] += which*2.2*np.cos(x*.027)*np.exp(-((y-270)/105)**2)
        return result

    def bib_point(xx, yy, side, lift=0):
        return chest(xx, yy, side, 4.2+lift)

    for side, rows, name, atlas in [(1,front,'Front overall bib',(8,548)),
                                    (-1,back,'Rear overall bib',(8,676))]:
        y = np.linspace(rows[0][0],rows[-1][0],119)[:,None]
        f = np.linspace(-1,1,190)[None,:]
        x = spline(rows,y)[...,0]*f
        grid=bib_point(x,y,side)
        obj=net(name,grid,denim,'body',wrap=False)
        obj.modifiers.new('Bib cloth thickness','SOLIDIFY').thickness=.00165
        pigment(obj,denim,grid,atlas,rng,'denim',wrap=False,fade=.43*(1-f*f)+.09*np.cos(y*.15))
        for fraction in (.935,.975):
            y0=np.linspace(rows[0][0]+2.7,rows[-1][0]-2.0,90);wide=spline(rows,y0)[:,0]*fraction
            sewn(bib_point(wide,y0,side,.7),thread,bright_thread,'body',.62)
            sewn(bib_point(-wide,y0,side,.7),thread,bright_thread,'body',.62)
        sewn(bib_point(np.linspace(-rows[0][1], rows[0][1],55),rows[0][0]+2,side,.7),
             thread,bright_thread,'body',.64)

    for side in (-1,1):
        def strap(x,y,z):
            return (side*x,y,z)
        path = guide([strap(49,84,214),strap(53,83,184),strap(56,71,163),strap(64,61,147),
                      strap(68,40,135),strap(67,11,134),strap(63,-23,132),strap(60,-46,140),
                      strap(51,-62,155),strap(44,-76,173),strap(34,-83,201)],88)
        # The strap turns across the shoulder, so its reference normal follows the garment.
        radial = np.stack([np.zeros(len(path)), path[:,1]/71, (path[:,2]-190)/63],axis=1)
        a,b = strip('Denim suspenders',path,np.linspace(21,26,len(path)),blue,'body',radial,.0026)
        for edge in [a,b]:
            close = .13*(path-edge)+edge
            sewn(close+radial*.61,thread,bright_thread,'body',.54)
        for i, (yy,dd,xx) in enumerate([(183,84,53),(167,75,56),(169,-79,44)]):
            coordinates = [(xx-13,dd,yy-7),(xx+13,dd,yy-7),(xx+13,dd+2,yy+7),
                           (xx-13,dd+2,yy+7),(xx-13,dd,yy-7)]
            tube('Suspender ladder buckle',guide([strap(*q) for q in [(x,d,y) for x,d,y in coordinates]],33),
                 1.76,brass,'body',9)
            tube('Buckle crossbar',np.array([[side*(xx-12),dd+1,yy],[side*(xx+12),dd+1,yy]]),1.4,steel,'body')
            if i==0:
                t=np.linspace(0,TAU,32)
                tube('Cast suspender clasp',np.stack([side*(xx+8*np.sin(t)),dd+4+2*np.cos(t),203+7*np.cos(t)],
                                                    axis=1),1.6,brass,'body',10)
        ball('Bib strap button',bib_point(side*48,211,1,3),(4.1,1.9,4.2),brass,'body')

    def cut_shape(cx, width, y, ht, lift, base, name, mat, part='body', atlas=None):
        u = np.linspace(-1,1,52)[None,:]
        v = np.linspace(0,1,41)[:,None]
        y = y+ht*v-3.6*(abs(u)*v)**7
        x = cx+(.5*width-4.4*v**3)*u
        grid = base(x,y,lift+2.1*(1-u*u)*np.sin(v*pi))
        obj=net(name,grid,mat,part,wrap=False)
        obj.modifiers.new('Pocket edge thickness','SOLIDIFY').thickness=.0025
        if atlas:
            pigment(obj,mat,grid,atlas,rng,'denim',wrap=False,fade=.59*(1-u*u)+.03*v)
        sewn(rectangle_edges(grid)+[0,np.sign(grid[...,1].mean())*.61,0],thread,bright_thread,part,.57)
        return obj

    cut_shape(4.8,106,234,82,2.1,lambda x,y,lift: bib_point(x,y,1,lift),
              'Chest patch pocket',blue,atlas=(260,532))
    center_seam = bib_point(np.full(72,4.8),np.linspace(236,313,72),1,5.7)
    sewn(center_seam,thread,bright_thread,'body',.72)
    for x in (-44,52):
        ball('Bib pocket rivet',bib_point(x,235,1,4.2),(3.15,1.08,2.67),brass,'body',14)

    def lightning(vertices,which):
        triangles = [(0,1,2),(0,2,3),(0,3,4),(0,4,5)]
        old = np.asarray(vertices)
        pts, faces = [], []
        def on(q):
            return bib_point(q[0],q[1],which,6.9 if which>0 else 1.7)
        for ids in triangles:
            a,b,c = old[list(ids)]
            steps=9
            at = {}
            for i in range(steps+1):
                for j in range(steps+1-i):
                    at[i,j]=len(pts)
                    pts.append(on(a+(b-a)*i/steps+(c-a)*j/steps))
            for (i,j), k in at.items():
                if i+j<steps:
                    faces.append((k,at[i+1,j],at[i,j+1]))
                if i+j<steps-1:
                    faces.append((at[i+1,j],at[i+1,j+1],at[i,j+1]))
        obj=surface('Embroidered lightning bolt',pts,faces,logo,'body')
        obj.modifiers.new('Raised thread appliqué','SOLIDIFY').thickness=.00105
        border=np.stack([on(p) for p in np.vstack([old,old[0]])])
        sewn(border+[0,.22*which,0],logo,bright_thread,'body',.53)

    lightning([(-14,308),(12,272),(-9,277),(40,239),(20,266),(39,264)],1)
    lightning([(-38,310),(-4,252),(-32,263),(31,198),(12,241),(43,230)],-1)
    angles=np.arange(118)[None,:]*TAU/118
    y=np.linspace(333,359,12)[:,None]
    grid=seat(angles,y,3.4)
    obj=net('Black denim waist belt',grid,navy,'body',caps=False)
    obj.modifiers.new('Belt thickness','SOLIDIFY').thickness=.0033
    for yy in (337,354):
        sewn(seat(np.linspace(0,TAU,125),yy,4.35),thread,bright_thread,'body',.72)
    for at in (.57,-.57,1.40,-1.40,2.53,-2.53,pi):
        yy=np.linspace(332.5,367,26)
        points=seat(at,yy,6+2*np.sin(np.linspace(0,pi,len(yy))))
        a,b=strip('Reinforced belt loop',points,9.5,blue,'body',[np.sin(at),np.cos(at),0],.0026)
        for edge in (a,b):
            sewn(edge+[np.sin(at)*.45,np.cos(at)*.45,0],thread,bright_thread,'body',.51)
    for x in (-7.8,7.8):
        tube('Belt buckle rails',guide([(x,95,339),(x,96,343),(x,96,354),(x,94,358)],24),
             1.6,brass,'body')
    tube('Belt buckle rail',np.array([[-8,95,339],[8,95,339]]),1.55,brass,'body')
    tube('Belt buckle rail',np.array([[-8,95,358],[8,95,358]]),1.55,brass,'body')
    tube('Belt buckle tongue',np.array([[-4,98,348],[8,97,348]]),.96,steel,'body')

    legs,leg_power = draft(data,'Overall leg')
    def drape(y,a,side,lift=0):
        ankle=np.clip((y-645)/150,0,1)*np.clip((822-y)/31,0,1)
        knee=np.exp(-((y-622)/53)**2)
        hips=np.exp(-((y-460)/38)**2)
        relief=1.3+3.4*knee+6.0*ankle+1.5*hips
        ease=8.4*np.exp(-((y-591)/149)**4)+3.4*np.exp(-((y-724)/87)**2)
        leg_points=loft(legs,y,a,leg_power,relief,side,lift+ease)
        folds=6.1*ankle*np.sin((y-655)*.181+.55*np.cos(2*a))
        leg_points[...,0] += side*folds*np.sin(a)
        leg_points[...,1] += folds*np.cos(a)
        # Each upper leg occupies its side of the seat until the crotch opens.
        # Contract its inner wall while growing the room in the thigh below it.
        seat_blend=np.clip((y-413)/50,0,1)
        seat_blend=seat_blend*seat_blend*(3-2*seat_blend)
        _,hip_depth,hip_width,hip_radius=np.moveaxis(spline(seat_rows,np.clip(y,332,470)),-1,0)
        outline=.5+.5*np.sin(a)
        span=hip_radius*np.maximum(0,1-outline**(2/seat_pow))**(.5*seat_pow)
        front=np.where(np.cos(a)>=0,1,-1)
        depth=hip_depth+span*front
        shell_x=side*hip_width*outline
        seat_points=np.stack(np.broadcast_arrays(shell_x,depth,y),axis=-1)
        return leg_points*seat_blend[...,None]+seat_points*(1-seat_blend[...,None])
    for side in (-1,1):
        h=np.linspace(411,810,266)[:,None]
        a=np.arange(216)[None,:]*TAU/216
        grid=drape(h,a,side)
        obj=net('Pleated overall leg',grid,denim,'legs')
        fade=.36+.69*np.exp(-((h-606)/86)**2)*np.maximum(np.cos(a),0)
        fade+=.25*np.sin(h*.059+a*4.8)*np.exp(-((h-746)/81)**2)
        pigment(obj,denim,grid,(468 if side<0 else 694,401),rng,'denim',fade=fade)
        h=np.linspace(423,807,124)
        for at in (pi/2-.045,pi/2+.044,-pi/2+.05):
            sewn(drape(h,at,side,1.1),thread,bright_thread,'legs',.57)
        cuff_h=np.linspace(781,809,17)[:,None]
        cuff=drape(cuff_h,np.arange(82)[None,:]*TAU/82,side,2.4)
        obj=net('Rolled denim cuff',cuff,blue,'legs',caps=False)
        obj.modifiers.new('Cuff backing','SOLIDIFY').thickness=.00165
        for yy in (783,805):
            sewn(drape(yy,np.linspace(0,TAU,96),side,3.45),thread,bright_thread,'legs',.72)
        def around_leg(cx,y,lift=0):
            return drape(y,cx,side,lift)
        def knee_base(x,y,lift):
            return around_leg(x/66,y,lift)
        knee_obj=cut_shape(.0,77,581,64,2.8,knee_base,'Knee reinforcement',patch,'legs')
        def cargo_base(x,y,lift):
            return around_leg(pi/2+x/66,y,lift)
        cut_shape(0,65,497,104,5.2,cargo_base,'Bellows cargo pocket',denim,'legs')
        cut_shape(0,68,496,32,8.3,cargo_base,'Cargo flap',blue,'legs')
        ball('Cargo snap',cargo_base(7,519,12.0),(3.4,3.2,3.7),brass,'legs',16)

        def rear_pocket(x,y,lift):
            angle=pi-np.arcsin(np.clip(x/spline(seat_rows,y)[...,2],-.99,.99))
            return seat(angle,y,lift)
        cut_shape(side*52,63,373,53,3.2,rear_pocket,'Rear patch pocket',blue)
        cut_shape(side*52,65,371,25,5.3,rear_pocket,'Rear welt flap',navy)
        for i in (-1,1):
            ball('Rear pocket snap',rear_pocket(side*52+i*23,390,7.2),(3.2,1.5,3.08),brass,'body',14)
    for x in (1.8,5.0):
        h=np.linspace(361,416,55)
        sewn(seat(x/104,h,1.85),thread,bright_thread,'body',.58)
    fly_a=.17+.18*np.sin(np.linspace(.04,2.1,60))
    sewn(seat(fly_a,np.linspace(360,415,60),2.1),thread,bright_thread,'body',.68)

    for side in (-1,1):
        wrist_y=np.linspace(382,417,24)[:,None]
        a=np.arange(74)[None,:]*TAU/74
        grid=anatomy.arm_grid(wrist_y,a,side,2.35)
        obj=net('Wrist cuff leather',grid,leather,'arm',caps=False)
        obj.modifiers.new('Wrist cuff thickness','SOLIDIFY').thickness=.0025
        a=np.linspace(0,TAU,73)
        for yy in (384,390,410,415):
            points=anatomy.arm_grid(yy,a,side,3.3 if yy in (390,410) else 2.75)
            tube('Wrist welt',points,1.04,leather,'arm')
            if yy in (384,415):
                sewn(points,thread,bright_thread,'arm',.47)
        for aa in (-1.3,-.85,-.42,.04,.5,1.0,1.46,2.1,-2.17,3.02):
            p=anatomy.arm_grid(400,aa,side,3.9)
            ball('Wrist cuff rivet',p,(2.66,2.66,2.91),brass,'arm',15)
        path=anatomy.arm_grid(np.array([390,390,410,410,390]),np.array([.06,.65,.65,.06,.06]),side,5.75)
        tube('Wrist cuff buckle',guide(path,35),1.18,steel,'arm',9)

    tool_pouch(pouch,dark_pouch,brass,steel,leather,cord,thread,bright_thread)
    shop_towel(towel,rng)
    boots(boot_hide,gum,welting,cord,brass,thread,bright_thread)

def tool_pouch(pouch, dark, brass, steel, leather, cord, thread, stitch):
    def pouch_panel(name, rows, mat):
        return shell(name,rows,mat,'body',.40,0,42,24)
    pouch_panel('Tool pouch body',[(370,87,70,22,10),(390,90,72,24,12),(417,94,70,23,14),
                                   (437,95,68,21,11),(446,94,65,16,9)],pouch)
    pouch_panel('Overfold tool pouch flap',[(366,86,73,20,11),(375,88,77,24,13),
                                             (392,90,81,22,12),(407,92,79,20,9)],pouch)
    outer=guide([(67,83,372),(66,92,382),(71,94,400),(82,93,407),(100,89,404),
                 (113,80,399),(112,78,379),(103,79,368),(67,83,372)],76)
    tube('Tool pouch edge binding',outer,1.29,dark,'body')
    sewn(outer+[.1,1.0,-1.1],thread,stitch,'body',.67)
    for x,d,y in [(76,93,400),(103,89,398)]:
        ball('Tool pouch flap snap',(x,d,y),(3.15,1.75,3.19),steel,'body',18)
        ball('Tool pouch curled stud',(x,d+1.2,y),(1.17,.68,1.15),brass,'body',12)
    for x,d in [(70,62),(115,66)]:
        tube('Pouch corner seam',guide([(x,d,405),(x+3,d+4,424),(x+5,d+1,440)],25),
             1.29,dark,'body')
    tube('Utility belt hanging shackle',guide([(-43,89,353),(-41,92,364),(-44,95,386),
                                               (-42,96,394),(-35,96,398),(-28,94,396),
                                               (-28,94,377),(-34,92,372),(-35,90,365)],50),
         1.75,brass,'body',9)
    tube('Utility shackle gate',np.array([[-36,96,382],[-31,96,395]]),1.6,steel,'body')
    for x,y,tilt in [(-19,361,.09),(28,349,-.14)]:
        path=guide([(x,85,y+25),(x-2,91,y+8),(x+3,93,y-8),(x+3+tilt*40,95,y-24)],28)
        tube('Steel tool shaft',path,1.65,steel,'body',9)
        tube('Tool grip',path[-13:]+[0,.7,0],np.linspace(3.1,3.9,13),leather,'body',11)
        for step in (-4.2,.5,3.9):
            ball('Tool handle band',path[-6]+[tilt*step,0,step],(3.7,3.7,.63),cord,'body',12)


def shop_towel(towel,rng):
    p=np.linspace(0,1,107)[:,None]
    u=np.linspace(0,1,122)[None,:]
    wide=22+31*np.sin(np.pi*p*.91)
    x=-82+(u-.5)*wide-10*p+5.4*np.sin(p*8+u*3)*p
    y=356+(182+20*np.sin(u*pi)-23*u)*p+10*p**3*np.cos(u*TAU+.8)
    ripple=np.sin(u*19+2.8*p)*(2.3+7*p)+2.45*np.sin(u*13+p*15)
    d=69+7*np.sin(u*pi)+13*p+ripple-13*p**4
    grid=np.stack(np.broadcast_arrays(x,d,y),axis=-1)
    obj=net('Checked cotton shop towel',grid,towel,'towel',wrap=False)
    obj.modifiers.new('Towel hem and backing','SOLIDIFY').thickness=.00155
    stripe=(p>=.67)&(p<=.88)
    check=((np.floor((p-.67)*12/.46)+np.floor(u*7))%2==0)&stripe
    grain=.11*np.cos(x*.86)*np.cos(y*.81)+rng.uniform(-.22,.04,x.shape)
    grain-= .19*np.maximum(0,np.sin(p*11+u*14))*np.clip(p*.6+.2,0,.9)
    stain= .18*np.sin(x*.22+y*.077)*np.cos(y*.13-d*.19)
    base=np.array(towel.diffuse_color[:3])
    tint=base*(1+grain+stain)[...,None]
    tint-=check[...,None]*base*.77
    paint(obj,tint,8,813, wrap=False)
    obj['surfaceProfile']='knit'
    hem=material('Brick | towel selvage','9f9380',.91)
    tube('Cotton edge seam',rectangle_edges(grid),.53,hem,'towel',7)


def boots(leather,gum,welt,cord,brass,thread,stitch):
    boot = [(780,91,-5,28,32),(793,92,-5,34,36),(806,93,-3,39,40),(819,95,4,40,54),
            (831,97,18,43,68),(844,101,20,45,73),(852,102,20,45,73)]
    sole = [(848,102,19,45,74),(852,102,19,47,75),(859,102,19,47,74),(862,102,19,46,72)]
    def fit(rows,side):
        return [(y,side*x,d,w,r) for y,x,d,w,r in rows]
    for side in (-1,1):
        rows = fit(boot,side)
        shell('Steel-toe boot upper',rows,leather,'boots',.75,1.1,65,40)
        shell('Rubber lug outsole',fit(sole,side),gum,'boots',.69,.48,60,19)
        a=np.linspace(0,TAU,83)
        for yy,mat,r in [(848,welt,1.65),(852,thread,.88)]:
            line=section(rows,yy,a,.76,.2)
            line[:,:2]*=1.013
            tube('Boot welt rand',line,r,mat,'boots',8)
            if yy==848:
                sewn(line+[0,.6,-1.7],thread,stitch,'boots',.54)
        for ii in range(10):
            for flank in (-1,1):
                at=(ii-3)*13.8
                x0=side*(101+flank*(31+2.4*np.sin(ii*.46)))
                shape=np.array([[x0-9,at-4,855],[x0+10,at-4,855],[x0+11,at+5,855],[x0-9,at+5,855],
                                [x0-7,at-4,862],[x0+8,at-4,862],[x0+9,at+4,862],[x0-7,at+4,862]])
                surface('Boot heel and toe tread',shape,[(0,1,2,3),(7,6,5,4),(0,4,5,1),
                                                         (1,5,6,2),(2,6,7,3),(3,7,4,0)],gum,'boots')
        for flank in (-1,1):
            x=side*(92+flank*15)
            path=guide([(x,29,789),(x+side*flank*1.5,33,800),(x+side*flank*4,47,812),
                        (x+side*flank*8,61,821),(x+side*flank*12,71,830)],35)
            tube('Ochre boot eye stay',path,3.1,welt,'boots',9)
            for k in range(6):
                p=path[2+5*k]
                ball('Brass boot eyelet',p+[0,1.84,0],(2.48,1.42,2.52),brass,'boots',12)
            for k in range(6):
                t=np.linspace(0,1,11)
                yy=793+5.49*(k+t)
                x0,d,w,r=spline(boot,yy).T
                xx=flank*(15+5.6*k/6)*(1-2*t)
                front=d+r*np.maximum(.04,1-(abs(xx/w))**(1/.75))**.40
                q=np.c_[side*(x0+xx),front+.8+flank*.94,yy-1.8]
                tube('Crossed boot lacing',q,1.48,cord,'boots',8)
            tube('Boot lower quarter seam',guide([(side*(91+flank*28),-29,823),
                                                 (side*(93+flank*36),-15,832),
                                                 (side*(98+flank*43),25,842),
                                                 (side*(101+flank*39),50,844)],31),
                 1.72,welt,'boots',8)
        toe=section(rows,834,np.linspace(-1.32,1.32,49),.75,.6)
        toe[:,1]+=.87
        sewn(toe,thread,stitch,'boots',.61)


