"""Fit Tizzy's trouser pattern and model cut knit, terry bands and canvas high-tops."""

import json

import numpy as np

from anatomy import arm_point, chest_point
from mesh import TAU, ball, guide, material, net, paint, section, shell, surface, tube


def fitted(data,name):
    item = data['fit'][name]
    draft = data['pattern']['panels'][item['names'][0]]
    arc = np.asarray(draft['vertices'][1:-1])[:,0]/data['cm']
    y,x,d,ratio,width = np.asarray(item['records']).T
    w = arc/width/(1 if item['upper'] else 2)
    return np.stack([y,x,d,w,w*ratio],axis=-1), item['exponent']


def cut(name,grid,show,mat,part,relax=0):
    height,width = show.shape
    inds = np.arange(height*width).reshape(height,width)
    row = inds[:-1]
    row2 = inds[1:]
    valid = show[:-1]&show[1:]&np.roll(show[:-1],-1,axis=1)&np.roll(show[1:],-1,axis=1)
    faces = np.stack((row,np.roll(row,-1,axis=1),np.roll(row2,-1,axis=1),row2),axis=-1)[valid]
    if relax:
        edges = np.stack((faces,np.roll(faces,-1,axis=1)),axis=-1).reshape(-1,2)
        edges,counts = np.unique(np.sort(edges,axis=1),axis=0,return_counts=True)
        start,stop = edges[counts==1].T
        index = np.r_[start,stop]
        adjacent = np.r_[stop,start]
        points = grid.reshape(-1,3).copy()
        weights = np.bincount(index,minlength=len(points))
        boundary = weights==2
        for _ in range(relax):
            total = np.zeros_like(points)
            np.add.at(total,index,points[adjacent])
            points[boundary] = .56*points[boundary]+.22*total[boundary]
        grid = points.reshape(grid.shape)
    return surface(name,grid,faces.tolist(),mat,part)


def torn_tank(data, yellow, yarn):
    rows, power = fitted(data,'Torn tank')
    yoke, yoke_power = fitted(data,'Leopard yoke')
    a = np.arange(233)[None,:]*TAU/233
    y = np.linspace(141,397,238)[:,None]
    tau = np.angle(np.exp(1j*a))
    rear = abs(tau)>np.pi/2
    position = np.where(rear,np.angle(-np.exp(1j*a)),tau)
    outer = abs(position)
    front_scoop = 150+87*np.exp(-(outer/.62)**2.9)
    rear_scoop = 145+39*np.exp(-(outer/.61)**2.2)
    arm_opening = 144+123*np.exp(-(abs(abs(tau)-np.pi/2)/.52)**2.6)

    def hanging(yy,aa,offset=0):
        flutter = 1.45*np.sin(aa*11+yy*.093)+.8*np.sin(aa*7-yy*.11)
        skin = chest_point(np.clip(yy,133,383.8),aa,2.3)
        cloth = section(rows, yy, aa, power,.93)
        outer = np.stack([np.sin(aa)+0*yy,np.cos(aa)+0*yy,0*aa+0*yy],axis=-1)
        overlap = np.maximum(0,np.sum((skin-cloth)*outer,axis=-1))
        trouser = section(yoke,np.clip(yy,347,426),aa,yoke_power,.43)
        clearance = np.maximum(0,np.sum((trouser-cloth)*outer,axis=-1)+3.17)
        waisted = np.clip((yy-340)/10,0,1)
        ease = np.maximum(overlap,clearance*waisted)
        return cloth+outer*(ease+1.57+flutter+offset)[...,None]

    show = y>np.maximum(arm_opening,np.where(rear,rear_scoop,front_scoop))
    edge = 377+7*np.cos(a*5+.44)+8*np.sin(a*3-1.4)+2.55*np.sin(a*24)
    show &= y<edge
    holes = [
        (False,-.12,249,.57,8,-9), (False,.26,268,.72,11,-25),
        (False,-.29,294,.77,12,-33), (False,.22,324,.91,18,-37),
        (False,.24,353,.58,10,2), (False,-.73,360,.57,9,8),
        (False,.85,288,.18,13,0), (False,-.86,270,.19,12,0),
        (False,-1.17,310,.23,17,18), (False,1.16,336,.23,16,-22),
        (False,.95,369,.31,9,14), (False,-.77,210,.11,10,13),
        (False,.79,197,.10,8,-16), (True,0,245,.68,13,11),
        (True,-.33,268,.40,14,24), (True,.56,294,.37,20,-32),
        (True,-.36,314,.68,17,20), (True,.24,343,.65,14,-13),
        (True,-.29,365,.71,8,11), (True,.91,316,.105,16,9),
        (True,-.83,338,.134,14,-17), (True,-1.2,280,.15,10,0),
    ]
    for back,center,high,width,length,tilt in holes:
        x = (position-center)/width
        z = (y-high-(position-center)*tilt)/length
        opening = x*x+(z+.23*(1-x*x))**2
        fray = 1+.071*np.cos(18*position+y*.28)+.051*np.sin(y*.71+13*position)
        show &= (rear!=back)|(opening>fray)
    grid = hanging(y,a)
    top = cut('Slashed golden cotton tank',grid,show,yellow,'torso',relax=6)
    top.modifiers.new('Jersey thickness','SOLIDIFY').thickness=.00079
    top['surfaceProfile'] = 'knit'
    cloth = np.asarray(yellow.diffuse_color[:3])
    wave = .042*np.sin(a*167+y*.14)+.038*np.sin(y*4.25+a*27)+.13*np.sin(a*16+y*.063)*np.cos(a*10-y*.13)
    paint(top,cloth*(1+wave[...,None]),12,713)
    rng = np.random.default_rng(5365)
    for back,center,high,width,length,tilt in holes:
        for j in range(11):
            theta = rng.uniform(0,TAU)
            u = np.cos(theta)
            start = center+width*u
            z = high+length*(np.sin(theta)-.23*(1-u*u))+tilt*(start-center)
            x0 = start+(np.pi if back else 0)
            ds = rng.uniform(.008,.038)*np.sign(np.cos(theta))
            dz = rng.uniform(1.3,5.5)*np.sign(np.sin(theta))
            p = hanging(z,x0,.4)
            q = hanging(z-.6*dz,x0-.61*ds,.51)
            r = hanging(z-dz,x0-ds,1.6)
            tube('Frayed tear filament',guide([p,q,r],8),np.linspace(.26,.024,8),yarn,'torso',5)
    for idx in range(68):
        t = idx/68*TAU
        high = 377+7*np.cos(t*5+.44)+8*np.sin(t*3-1.4)+2.55*np.sin(t*24)
        q = rng.uniform(2.0,9.1)
        points = [hanging(high-1.1,t,.4), hanging(high+q*.46,t+.018,.57), hanging(high+q,t+.034,.55)]
        tube('Hanging cotton hem fringe',guide(points,10),np.linspace(.35,.025,10),yarn,'torso',5)
    for idx,(center,high,width,tilt) in enumerate([(-.12,249,.57,-9),(.26,270,.67,-25),(-.33,296,.73,-33),(.22,330,.84,-37)]):
        t = np.linspace(-1,1,34)
        angle = center+width*t
        base = high+tilt*(angle-center)
        tube('Surviving knit bridge',hanging(base+(3.+idx*.76)*(1-t*t),angle,.71),.39,yarn,'torso',7)


def leopard(grid,pink):
    x,d,y = np.moveaxis(grid,-1,0)
    p = np.stack([x/11.8 + d*.019,d/11.4,(y+.1*x)/12.0],axis=-1)
    cell = np.floor(p)
    fill = np.zeros_like(x)
    rim = np.zeros_like(x)
    for i in (-1,0,1):
        for j in (-1,0,1):
            for k in (-1,0,1):
                n = cell + [i,j,k]
                h = n @ [26.621,49.141,121.471]
                jitter = np.mod(np.sin(h[...,None]+[0,4.5,6.15])*31801.79,1)
                sample = p-n-.24-.53*jitter
                phase = np.arctan2(sample[...,2],sample[...,0]+sample[...,1]*.61)
                rad = (.31+.12*jitter[...,0])*(1+.13*np.cos(phase*3+h)+.08*np.cos(phase*5-2*h))
                dist = np.linalg.norm(sample*[1.07,.85,1.03],axis=-1)
                broken = np.clip(.75+1.17*np.cos(phase*.9+h*6.64)+.74*np.sin(phase*2.2+h),.14,1)
                shell_distance = (dist-rad)/.124
                rim = np.maximum(rim,broken*np.exp(-shell_distance**4))
                fill = np.maximum(fill,np.clip((rad-dist)*9,0,1)*.43)
    grain = .049*np.sin(x*4.2+d*1.5+y*4.9)+.036*np.sin(y*5.1+x*8.5)
    tone = np.asarray(pink.diffuse_color[:3])*(1+grain[...,None])
    tone *= (1-fill*.63)[...,None]
    return tone*(1-rim[...,None]) + rim[...,None]*[.023,.008,.016]


def trousers(data,pink,piping):
    hip,hp = fitted(data,'Leopard yoke')
    leg,lp = fitted(data,'Leopard leg')
    a = np.arange(206)[None,:]*TAU/206
    y = np.linspace(347,752,291)[:,None]
    t = np.clip((y-423)/50,0,1)
    t = t*t*(3-2*t)
    q = np.clip((y-423)/50,0,1)
    q = q*q*(3-2*q)
    hip_angle = np.where(a<np.pi,a,TAU-a)
    pinched = section(hip,np.clip(y,347,474),hip_angle,hp,0)
    pinched[...,0] *= np.where(a<=np.pi,1,0)
    leggings = section(leg,np.clip(y,395,758),a,lp,0)
    outer = a<=np.pi
    mix = np.where(outer,t,q)
    grid = (1-mix[...,None])*pinched + mix[...,None]*leggings
    grid[...,2] = y
    crease = (1.32*np.sin(8*a-.22*y)+1.17*np.sin(7*a+.123*y))*np.exp(-((y-574)/30)**2)
    crease += (1.25*np.sin(5*a+y*.37)) * np.exp(-((y-706)/23)**2)
    grid += crease[...,None]*np.stack(np.broadcast_arrays(np.sin(a),np.cos(a),0*y),axis=-1)
    show = np.broadcast_to((a<=np.pi) | (y>=421.4),grid.shape[:2])
    for side in (-1,1):
        g = grid*[side,1,1]
        obj = cut('Stretch leopard trousers',g,show,pink,'legs')
        obj['surfaceProfile'] = 'knit'
        paint(obj,leopard(g,pink),530 if side<0 else 759,132)
        angle = np.argmin(abs(a[0]-np.pi/2))
        seam = g[1:-2:3,angle]+[side*.31,.05,0]
        tube('Flat outside pink stitch',seam,.26,piping,'legs',6)

    waist = shell('Folded leopard waistband',np.array(hip)[:2]+[[0,0,0,1.1,.88],[0,0,0,1.1,.88]],
                  pink,'torso',hp,.43,180,21)
    a = np.arange(180)[None,:]*TAU/180
    y = np.linspace(347,365,21)[:,None]
    sample = section(hip,y,a,hp,.43)
    waist['surfaceProfile'] = 'knit'
    paint(waist,leopard(sample,pink),530,445)


def ribbon(name,points,width,mat,part):
    p = guide(points,46)
    tangent = np.gradient(p,axis=0)
    across = np.cross(tangent,[0,1,0])
    across /= np.maximum(1.e-6,np.linalg.norm(across,axis=1))[:,None]
    t = np.linspace(0,1,len(p))
    width = np.interp(t,np.linspace(0,1,len(width)),width)
    u = np.linspace(-.5,.5,11)
    gathered = .73*np.cos(u[None,:]*12+t[:,None]*8)*np.sin(t*np.pi)[:,None]
    grid = p[:,None]+width[:,None,None]*u[None,:,None]*across[:,None]+gathered[...,None]*[0,1,0]
    obj = net(name,grid,mat,part,wrap=False)
    obj.modifiers.new('Folded cloth thickness','SOLIDIFY').thickness=.0009
    return grid


def wristwear(rose,cream,teal,bandana):
    a = np.arange(88)[None,:]*TAU/88
    for side in (-1,1):
        for top,bottom,mat in [(379,388,cream),(387,401,rose),(400,414,cream),(413,427,teal)]:
            y = np.linspace(top,bottom,15)[:,None]
            y = y+2.2*np.sin(a+.35)+1.25*np.cos(a*2-.9)
            bump = 1.71+1.27*np.sin(np.linspace(0,np.pi,15))[:,None]+.32*np.sin(a*32)
            net('Striped terry wristband',arm_point(y,a,side,bump),mat,'arm',caps=False)
    for height,offset in zip((242,245,248.5),(.1,-.55,.9)):
        y = height + 4*np.sin(a-.15+offset) + 1.22*np.sin(2*a+offset)
        rows = np.linspace(-2.4,2.4,7)[:,None]
        net('Rolled pink bandana knot wrap',arm_point(y+rows,a,-1,1.6+.55*np.cos(rows)),bandana,'arm',caps=False)
    ball('Bandana knot',(-137,13,241.7),(6.1,5.6,5.9),bandana,'arm',20)
    for points,w in [([(-134,18,238),(-148,16,246),(-153,12,266),(-161,5,284),(-170,7,314)],[8,13,15,11,0.4]),
                     ([(-136,16,241),(-143,22,238),(-143,26,250),(-158,24,263),(-163,16,279)],[5.2,9,13,9,.5])]:
        ribbon('Tied printed bandana tail',points,w,bandana,'arm')


SOLE = [(812,96,13,27,61),(816,96,14,28,63),(821,96,14,28.8,64.5),
        (828,96,14,28.2,64),(832,96,14,27.9,63),(835,96,14,27,61)]
UPPER = [(726,96,-5,18.9,20),(733,96,-6,20.1,20.5),(746,96,-5,20.5,21.6),
         (760,96,-5,20.8,23.5),(778,96,0,22,28.2),(791,96,7,23.4,40.5),
         (799,96,12,25,52),(808,96,13.5,26.5,60),(818,96,13.5,27,62.7)]


def shoes(cream,canvas,rubber,thread,teal,eyelet):
    def shape(y,a,side,lift=0):
        p = section(UPPER,y,a,.74,.38)
        p += np.stack(np.broadcast_arrays((lift)*np.sin(a),lift*np.cos(a),0*y+0*a),axis=-1)
        p[...,0] *= side
        return p

    for side in (-1,1):
        s = np.arange(88)[None,:]*TAU/88
        y = np.linspace(726,818,77)[:,None]
        grid = shape(y,s,side)
        net('Cream canvas high-top upper',grid,canvas,'boots')
        sole = [(h,side*x,d,w,r) for h,x,d,w,r in SOLE]
        shell('Molded rubber sneaker outsole',sole,rubber,'boots',.76,0,65,25)
        a = np.linspace(0,TAU,89)
        for height in (818,822,828,832):
            mat = cream if height!=832 else thread
            tube('Rubber foxing line',section(sole,height,a,.76,.01),.48,mat,'boots',7,closed=True)
        for height in (735,748,768):
            layer = np.linspace(-3.4,3.4,7)[:,None]
            cut_a = np.arange(96)[None,:]*TAU/96
            offset = .7*np.cos(layer*.52)+.55
            rows = height+layer+2.6*np.cos(cut_a+.17)
            net('Padded leather ankle overlay',shape(rows,cut_a,side,offset),cream,'boots',caps=False)
            tube('Topstitched collar',shape(height+3.3+2.6*np.cos(a+.17),a,side,1.06),.24,thread,'boots',6,closed=True)

        for k in (-1,1):
            levels = np.linspace(742,800,38)
            alpha = k*np.interp(levels,[742,768,790,800],[.63,.58,.47,.34])
            tube('Lacing panel edge',shape(levels,alpha,side,1.33),3.1,cream,'boots',8)
            tube('Double needle lacing stitch',shape(levels,alpha+k*.105,side,1.29),.28,thread,'boots',6)
            levels = np.linspace(753,797,7)
            for j,height in enumerate(levels):
                w = .69-.053*j
                c = shape(height,k*w,side,1.7)
                ball('Aged steel eyelet',c,(1.86,1.4,1.7),eyelet,'boots',14)
                top = np.clip(height-7,741,800)
                t = np.linspace(0,1,25)
                h = top+t*(height-top)
                angle = -k*(w+.05)+(2*w+.05)*k*t
                tube('Overlapping turquoise lace',shape(h,angle,side,1.68+1.83*np.sin(t*np.pi)),.95,teal,'boots',8)

        for sideways in (-1,1):
            center = sideways*1.42
            phase = np.arange(10)*TAU/10-np.pi*.5
            radius = np.where(np.arange(10)%2==0,1,.43)
            z = 783+12.9*np.sin(phase)*radius
            ang = center+.372*np.cos(phase)*radius
            point = shape(z,ang,side,1.5)
            midpoint = shape(783,center,side,1.51)
            deco = [midpoint,*point]
            surface('Teal leather star applique',deco,[(0,1+j,1+(j+1)%10) for j in range(10)],teal,'boots')
            star = np.array([*point,point[0]])
            tube('Applique edge stitch',star,.19,thread,'boots',5,closed=True)
        a = np.linspace(-1.6,1.6,44)
        tube('Ivory rubber toecap stitch',shape(808+.9*np.cos(a),a,side,1.31),1.03,cream,'boots',8)
        for k in (-1,1):
            t = np.linspace(0,TAU,34)
            h = 753-6.2*(np.sin(t)+.22*k*np.sin(2*t))
            a = .27*k+.36*k*np.cos(t)
            tube('Teal lace knot and bow',shape(h,a,side,4.1+1.08*np.sin(t)),.86,teal,'boots',8,closed=True)
            h = np.linspace(752,773,30)
            a = k*(.16+.12*np.sin(np.linspace(0,4,30)))
            tube('Teal agleted lace end',shape(h,a,side,4.01),.72,teal,'boots',8)


def build(path):
    data = json.loads(path.read_text())
    yellow = material('Tizzy | sunflower cotton jersey','dea315',.85)
    yarn = material('Tizzy | sun-worn cotton fibers','ecc243',.86)
    pink = material('Tizzy | vivid pink leopard stretch weave','bd2454',.67)
    piping = material('Tizzy | pink garment stitching','793047',.72)
    rose = material('Tizzy | pink terry strips','c82656',.88)
    cream = material('Tizzy | warm cream collar leather','ded1b8',.61)
    canvas = material('Tizzy | aged ivory canvas','caba9e',.77)
    teal = material('Tizzy | peacock blue sneaker accents','2c8389',.66)
    rubber = material('Tizzy | weathered gum-rubber foxing','c2ad89',.71)
    thread = material('Tizzy | worn tan topstitching','9c896d',.75)
    bandana = material('Tizzy | magenta cotton bandana','bb2453',.82)
    eyelet = material('Tizzy | worn steel eyelet','a89274',.52,.58)
    silver = material('Tizzy | narrow oxidized silver necklace','a89f8f',.32,.79)
    torn_tank(data,yellow,yarn)
    trousers(data,pink,piping)
    wristwear(rose,cream,teal,bandana)
    shoes(cream,canvas,rubber,thread,teal,eyelet)

    t = np.linspace(-1,1,47)
    chain = chest_point(175-39*t*t, .92*t,3.4)
    chain[:,1] += 2.25
    for i in range(len(chain)-1):
        theta = np.linspace(0,TAU,14)
        p = chain[i]
        span = chain[i+1]-p
        span /= np.linalg.norm(span)
        perp = np.cross(span,[0,1,0]) if i%2 else np.cross(span,[0,0,1])
        perp /= np.linalg.norm(perp)
        link = p + 1.72*np.cos(theta)[:,None]*span + 1.06*np.sin(theta)[:,None]*perp
        tube('Silver necklace chain link',link,.32,silver,'torso',7,closed=True)
    pendant = chest_point(187,0,2.2)
    tube('Silver pendant',guide([pendant+[-1.7,0,-5.8],pendant+[0,.7,-2.1],pendant+[1.7,1.2,.2],
                                 pendant+[0,1.6,3.6],pendant+[-1.65,1.2,.16],pendant+[0,.7,-2.1]]),.59,silver,'torso',9)
