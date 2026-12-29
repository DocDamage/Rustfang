"""Fit the GarmentCode panels and make Morga's engraved plate armor."""

import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, tube


def fingers(side):
    shapes = [
        [(145,13,489),(143.7,16.1,499),(142.7,21,509),(144.2,24.1,515)],
        [(150.7,10,490),(150.3,12.7,503),(149.9,16.7,518),(149.4,21,527)],
        [(156.2,7,489),(156.6,10,503),(155.3,15.2,516),(153.6,19.2,524)],
        [(161,4.7,486),(161.7,7.5,497),(160.5,11.8,508),(158,16.1,516)],
        [(143.4,9.8,469),(137.5,15.4,478),(135.6,22.8,486),(137.2,27.6,494)],
    ]
    return [[(side*x,d,y) for x,d,y in row] for row in shapes]


def build(pattern, skin, bronze, garnet):
    cut = json.loads(pattern.read_text())['blocks']
    rng = np.random.default_rng(141)
    velvet = material('Velvet | oxblood pile', '571022', .72)
    velvet_shader = velvet.node_tree.nodes.get('Principled BSDF').inputs
    velvet_shader['Sheen Weight'].default_value = .26
    velvet_shader['Sheen Tint'].default_value = (.44,.06,.085,1)
    lining = material('Velvet | dark carmine facing', '360a16', .75)
    leather = material('Leather | blackened calfskin', '302724', .67, coat=.035)
    sole = material('Leather | charcoal boot outsole', '241d1c', .79)
    iron = material('Armor | blackened etched steel', '554743', .47, .74)
    silver = material('Armor | rubbed highlights', '9b8b7c', .38, .79)
    trim = material('Thread | antique silver bullion', 'ae917b', .66, .2)
    dark_trim = material('Thread | deep bronze couching', '765446', .65, .14)
    nail = material('Nail | soft flesh enamel', 'b78477', .5)

    def velvet_paint(obj,shape,x,y):
        angle = np.linspace(0,1,shape[1])[None,:]
        length = np.linspace(0,1,shape[0])[:,None]
        pile = 1+.135*np.sin(69*angle+9*length)+.07*np.cos(133*angle-88*length)
        pile += .10*np.cos(306*length+63*angle)*np.sin(193*angle-33*length)
        pile = pile + rng.normal(0,.093,shape)
        obj['surfaceProfile'] = 'velvet'
        paint(obj,pile[...,None]*np.asarray(velvet.diffuse_color[:3]),x,y,wrap=False)

    def line(name, points, radius, mat, part, length=35):
        return tube(name,guide(points,length),radius,mat,part,8)

    def trim_edge(name,path,part):
        tube(name,path,1.06,dark_trim,part,8)
        tube(name+' fine outer wire',path+[0,.27,0],.48,trim,part,7)

    def plate(name, outline, part, scale=.91, lift=(0,8,0)):
        outline = np.asarray(outline)
        center = outline.mean(axis=0)+lift
        frames = np.asarray([center+(outline-center)*t for t in [.025,.35,.73,1]])
        frames[2,:,1] += 1.4
        obj = net(name,frames,iron,part,caps=False)
        path = np.r_[outline,outline[:1]]
        tube(name+' rim',path,1.35,bronze,part,8)
        tube(name+' inset etching',center+(path-center)*scale,.55,silver,part,7)
        for point in outline[::2]:
            p = .88*point+.12*center+[0,.7,0]
            ball(name+' pin',p,(.94,.62,.95),bronze,part,9)
        return obj

    jacket_rows = cut['velvet bodice']['rows']
    corset_rows = cut['corset']['rows']
    a = np.linspace(.47,TAU-.47,176)[None,:]
    progress = np.linspace(0,1,134)[:,None]
    front_angle = abs(np.arctan2(np.sin(a),np.cos(a)))
    neckline = np.interp(front_angle,[.47,.61,.83,1.15,2.05,pi],[193,153,158,166,151,147])
    grid = section(jacket_rows,neckline+progress*(370-neckline),a,.98,1.5)
    obj = net('Velvet coat fitted body',grid,velvet,'torso',wrap=False)
    obj['GarmentCode panels'] = ', '.join(cut['velvet bodice']['panels'])
    velvet_paint(obj,grid.shape[:2],502,170)

    angle = np.linspace(-pi,pi,161,endpoint=False)[None,:]
    v = np.linspace(0,1,100)[:,None]
    upper = np.interp(abs(angle),[0,.18,.38,.72,1.2,1.65,pi],[240,225,208,207,215,217,210])
    y = upper+v*(370-upper)
    cv = section(corset_rows,y,angle,.95,1.2)
    x,d,h = np.moveaxis(cv,-1,0)
    cup = np.exp(-((abs(x)-35)/19)**2-((h-231)/19)**2)*np.maximum(0,np.cos(angle))
    d += 9.6*cup*abs(np.sin(angle))**.45
    corset = net('Boned leather corset',cv,leather,'torso',caps=False)
    corset['GarmentCode panels'] = ', '.join(cut['corset']['panels'])
    trim_edge('Corset welt',np.r_[cv[0],cv[0,:1]],'torso')
    for side in (-1,1):
        for a0 in (.18,.42,.7,1.04):
            col = np.argmin(abs(angle.ravel()-side*a0))
            line('Corset boning and stitch',cv[13::4,col]+[0,1.5,0],.70,trim,'torso',31)
        for index in range(4):
            yy = 252+index*19.6
            p = section(corset_rows,np.asarray([yy]),np.asarray([0]))[0]
            line('Cast stomach clasp',[(side*13,p[1]-.15,yy-2),(side*6,p[1]+2.7,yy),
                 (0,p[1]+3,yy+.8)],1.36,bronze,'torso',14)
            ball('Corset clasp pin',(side*11.2,p[1]+1.7,yy),(1.65,.91,1.37),silver,'torso',10)

        collar = [(side*21,18,158),(side*24,13,143),(side*33,-1,141),
                  (side*42,-32,153),(side*38,-47,170),(side*21,-53,176)]
        collar_grid = np.asarray([np.asarray(collar),np.asarray(collar)+[side*7,-3,20]])
        net('Standing velvet collar',collar_grid,lining,'torso',wrap=False)
        trim_edge('Collar piping',guide(collar,50),'torso')
        lapel=[(side*27,22,153),(side*48,32,176),(side*65,38,208),(side*62,43,247),
               (side*49,42,286),(side*36,41,319),(side*30,44,343),(side*34,45,361)]
        u = guide(lapel,66)
        width = (4.7+4*np.sin(np.linspace(0,pi,len(u))))[:,None]
        net('Folded coat lapel',np.stack((u-width*[side,0,0],u,u+width*[side,-.47,-.2]),axis=1),
            velvet,'torso',wrap=False)
        trim_edge('Lapel bullion piping',u+[0,1,0],'torso')

    belt_rows = [(328,0,-9,70,51),(331,0,-9,73,53),(348,0,-9,76,55),(355,0,-9,77,55)]
    shell('Riding coat waist belt',belt_rows,leather,'torso',.88,sides=96)
    for h in (330,351):
        rim = section(belt_rows,h,np.linspace(0,TAU,125),.88)+[0,.7,0]
        trim_edge('Scrolled waist belt edge',rim,'torso')
    buckle = [(0,49,327),(10,49,333),(10,49,346),(0,49,351),(-10,49,346),(-10,49,333),(0,49,327)]
    trim_edge('Octagonal waist buckle',np.asarray(buckle),'torso')
    ball('Waist buckle dark inlay',(0,48,340),(8.8,2.4,10),iron,'torso',18)
    line('Waist buckle tongue',[(0,52,331),(4,52,339),(0,52,346)],.95,bronze,'torso',16)
    for side in (-1,1):
        line('Waist filigree',[(side*15,48,342),(side*28,47,333),(side*44,42,341),
             (side*56,31,333),(side*66,19,340)],.73,trim,'torso',41)

    build_coat(cut['coat gore'],velvet,lining,trim,dark_trim,velvet_paint)
    shell('Leather trouser waist and seat',[(342,0,-8,67,47),(359,0,-9,79,53),(378,0,-7,87,57),
          (396,0,-8,91,56),(415,0,-12,79,43),(424,0,-11,52,29)],leather,'torso',.84,sides=72)
    plate('Pointed riding coat waist plate',[(-41,46,349),(-33,54,366),(-22,58,379),(-10,60,386),
          (0,59,416),(10,60,386),(22,58,379),(33,54,366),(41,46,349),(0,57,360)],'torso',.90)
    for side in (-1,1):
        line('Waist plate branches',[(side*34,52,355),(side*19,58,370),(side*12,65,380),(0,62,397)],
             .87,silver,'torso',30)

    for side in (-1,1):
        arm_rows = [(y,side*x,d,w*(.84 if y>349 else 1),r*(.82 if y>349 else 1))
                    for y,x,d,w,r in cut['gathered sleeve']['rows']]
        el = np.linspace(arm_rows[0][0],arm_rows[-1][0],152)[:,None]
        theta = np.linspace(-pi,pi,113,endpoint=False)[None,:]
        sleeve = section(arm_rows,el,theta,.89,2.5)
        sleeve[...,1] += (1.18*np.sin(el*.34+theta*1.3)+1.32*np.sin(el*.167-theta*2.1))*np.cos(theta)
        obj = net('Velvet gathered sleeve',sleeve,velvet,'arm')
        obj['GarmentCode panels'] = ', '.join(p for p in cut['gathered sleeve']['panels']
                                               if p.startswith('Left' if side==1 else 'Right'))
        velvet_paint(obj,sleeve.shape[:2],694 if side == 1 else 820,170)

        for i,(dx,dy,spread) in enumerate(((0,0,1),(3,28,.91),(5,53,.78))):
            outline = [(side*(x*spread+dx+81*(1-spread)),d+4,y+dy) for x,d,y in
                       [(63,33,171),(78,34,157),(101,27,154),(119,13,146),(113,28,167),
                        (126,11,174),(122,35,181),(117,47,192),(102,51,198),(90,47,204),(74,39,195)]]
            plate('Layered pointed pauldron',outline,'shoulder')
            line('Pauldrons | engraved rib',[(side*(84+dx),37,158+dy),
                 (side*(93+dx),49,177+dy),(side*(104+dx),54,191+dy)],.79,trim,'shoulder',24)
            # Turn the same silhouette around the rear edge of the shoulder.
            plate('Rear pauldron',[(x,-d*.62-36,h+2) for x,d,h in reversed(outline)],'shoulder',lift=(0,-7,0))
            side_outline=[(side*(x+dx+6+1.2*i),d,h+dy) for x,d,h in [(102,-51,168),(121,-35,156),
                (122,-25,152),(124,-12,160),(119,12,158),(119,31,163),(115,37,179),
                (117,20,187),(126,-5,199),(122,-23,190),(117,-41,185),(107,-51,188)]]
            plate('Wraparound pauldron',side_outline,'shoulder',lift=(side*8,0,0))
            for front in (1,-1):
                depth = (47 if front == 1 else -64)
                line('Engraved armor thorn',[((x+dx)*side,depth+front*d,y+dy) for x,d,y in
                    [(79,-2,181),(87,1,181),(97,3,174),(102,4,170),(110,-3,166)]],.59,silver,'shoulder',23)
                line('Engraved armor branching arc',[((x+dx)*side,depth+front*d,y+dy) for x,d,y in
                    [(81,-4,184),(92,2,190),(101,3,189),(108,2,184),(114,-4,178)]],.53,trim,'shoulder',29)
        rose_at((side*77,41,200),10,bronze,garnet,'shoulder')

        gauntlet_rows = [(349,side*130,2,26,30),(372,side*135,5,24,26),
                         (408,side*142,7,18,22),(447,side*147,8,17,20),(462,side*149,9,17,20)]
        shell('Engraved vambrace',gauntlet_rows,iron,'arm',.81,sides=44)
        plate('Pointed vambrace face',[(side*x,d,y) for x,d,y in [(107,25,366),(119,25,349),(137,26,338),
              (144,25,365),(159,24,381),(151,32,394),(160,28,433),(159,25,457),(134,27,455),
              (134,35,425),(119,31,394)]],'arm')
        line('Vambrace midrib',[(side*137,31,344),(side*140,40,376),
             (side*144,40,409),(side*150,33,446)],1.1,silver,'arm',31)
        for y in (442,457):
            rim = section(gauntlet_rows,y,np.linspace(0,TAU,60),.83)
            trim_edge('Wrist strap welt',rim,'arm')
        palm_rows=[(454,side*149,7.3,10,12),(468,side*151,9.5,11,12),
                   (482,side*152,10,12.3,12),(490,side*154,10,10.5,10),(495,side*153,10,7,7)]
        shell('Palm',palm_rows,skin,'hands',.77,sides=42)
        for i,(name,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(side))):
            finger = guide(path,33)
            width = np.interp(np.linspace(0,1,len(finger)),[0,.25,.43,.68,.88,.97,1],
                              [3.4,3.25,2.8,2.58,2.59,1.75,.42])*(1.22 if name=='Thumb' else .91 if i==3 else 1)
            tube(name+' finger',finger,width,skin,'hands',12)
            x,d,y = finger[-4]
            ball(name+' nail',(x,d+width[-4]*.71,y),(1.38,.36,2),nail,'hands',11)

        legs = [(y,side*x,d,w*(.88 if y<423 else 1),r*(.90 if y<424 else 1))
                for y,x,d,w,r in cut['leather leg']['rows']]
        p = shell('Leather trousers',legs,leather,'legs',.89,1.28,sides=58,levels=111)
        p['GarmentCode panels'] = ', '.join(q for q in cut['leather leg']['panels']
                                            if q.startswith('Left' if side==1 else 'Right'))
        for motif_y in (478,524,575):
            xy = [(side*x,d,motif_y+y) for x,d,y in [(35,39,23),(39,43,8),(47,45,3),(51,48,-15),
                  (55,44,1),(64,40,8),(62,38,17)]]
            line('Trouser briar stitch',xy,.53,dark_trim,'legs',32)
            line('Trouser vine stitch',[(side*50,48,motif_y-16),(side*52,48,motif_y+1),
                  (side*49,46,motif_y+16),(side*53,39,motif_y+34)],.79,trim,'legs',30)
        boot_rows=[(640,side*62,1,29,33),(690,side*66,-2,31,31),(735,side*68,-4,29,31),
                   (786,side*69,-7,25,29),(839,side*71,-7,22.7,27),(877,side*72,-5,23,28),
                   (905,side*74,5,26,36),(927,side*76,17,30,51),(958,side*78,20,34.5,61)]
        shell('Full grain high boot',boot_rows,leather,'boots',.78,1.13,sides=72,levels=121)
        outsole = [(951,side*78,20,32,58),(957,side*78,20,35,61),(964,side*78,20,36,62),
                   (972,side*78,20,35.5,61),(975,side*78,20,32.5,58.5)]
        shell('Lugged outsole',outsole,sole,'boots',.77,sides=69)
        trim_edge('Double boot welt',section(outsole,959,np.linspace(0,TAU,90),.77),'boots')
        for i in range(25):
            pos = section(outsole,968,np.asarray(TAU*i/25),.77)
            ball('Outsole lug',pos,(2.3,2.9,3.6),sole,'boots',9)
        for i,y in enumerate((733,772,814,857,888,913)):
            ring = section(boot_rows,y+np.sin(np.linspace(0,TAU,81))*2,np.linspace(0,TAU,81),.78)
            tube('Boot strap',ring,2.33,iron if i==5 else leather,'boots',9)
            tube('Strap silver edging',ring+[0,.69,-1.55],.64,bronze,'boots',8)
            px,pd,_ = ring[5 if side>0 else -6]
            trim_edge('Square boot buckle',np.asarray([(px-6,pd+3,y-3),(px+6,pd+3,y-3),
                         (px+6,pd+3,y+4),(px-6,pd+3,y+4),(px-6,pd+3,y-3)]),'boots')
        for y in (932,939,946):
            points=section(boot_rows,y,np.linspace(-.92,.9,28),.78)+[0,1,0]
            tube('Toe cap chased groove',points,.84,bronze,'boots',8)
        plate('Gothic knee guard',[(side*x,d,y) for x,d,y in [(30,29,649),(41,33,652),(56,38,632),(63,42,621),
             (73,36,640),(96,24,650),(88,36,666),(89,37,699),(74,41,688),(63,46,710),
             (49,38,689),(33,28,701),(37,33,669)]],'legs')
        line('Knee lancet ridge',[(side*63,46,633),(side*63,50,654),(side*63,55,674),
             (side*63,50,698)],1.06,silver,'legs',29)

    # The collar clasp echoes the rose cut into the back of the coat.
    for side in (-1,1):
        path = guide([(side*24,14,153),(side*20,26,164),(side*12,38,171),(0,44,176)],65)
        braid_chain(path,2.86,bronze,'neck',8)
    rose_at((0,45,178),7.6,bronze,garnet,'neck')
    line('Necklace lancet',[(0,46,177),(-4.6,47,187),(0,49,202),
         (4.6,47,188),(0,46,177)],.88,bronze,'neck',37)


def rose_at(center,radius,metal,stone,part):
    t = np.linspace(0,TAU,65)
    tube('Rose medallion boundary',np.asarray(center)+np.c_[radius*np.cos(t),0*t,radius*np.sin(t)],
         radius*.105,metal,part,8)
    wave = np.cos(4*t)*radius*.86
    tube('Rose medallion traceries',np.asarray(center)+np.c_[wave*np.cos(t),.7+0*t,wave*np.sin(t)],
         radius*.055,metal,part,7)
    ball('Garnet cabochon',np.asarray(center)+[0,1.3,0],(radius*.24,1.73,radius*.24),stone,part,16)


def braid_chain(path, radius, bronze, part, links):
    a = np.linspace(0,TAU,15)
    for k,t in enumerate(np.linspace(0,len(path)-1,links)):
        j = min(len(path)-2,int(t))
        p = path[j]*(1-(t-j))+path[j+1]*(t-j)
        along = path[j+1]-path[j]
        along /= np.linalg.norm(along)
        across = np.cross(along,[0,1,0])
        across /= np.linalg.norm(across)
        across = across*np.cos(k*pi/2+.24)+np.cross(along,across)*np.sin(k*pi/2+.24)
        loop = p+radius*(np.cos(a)[:,None]*along+np.sin(a)[:,None]*across*.52)
        tube('Alternating forged chain link',loop,radius*.168,bronze,part,6)


def build_coat(cut, velvet, lining, trim, dark_trim, velvet_paint):
    t = np.linspace(0,1,173)[:,None]
    arc = np.linspace(0,1,137)[None,:]
    rows = cut['rows']
    limit = cut['angles']

    def hem(u):
        flank = 40*np.cos((u-.10)*5.45*pi)**2-10*np.sin(u*pi*2)
        return 844+flank+17*(1-u)

    def coat(v,u,side,lift=0):
        y = 329+v*(hem(u)-329)
        front_open = .32+.48*np.clip((y-349)/241,0,1)
        angle = front_open+(limit[-1]-front_open)*u-.043*v**2
        x,d,w,r = np.moveaxis(spline(rows,y),-1,0)
        ripples = np.sin(24*angle+.027*y)*3.9 + np.cos(39*angle-.018*y)*1.55
        hips = np.exp(-((y-409)/66)**2)
        w += 11*hips+16*v**1.45+ripples*v
        rear_ease = 24*v**1.7*np.clip((u-.48)/.49,0,1)
        r += 11.5*hips+ripples*v+13*v**2+rear_ease
        x = side*(w*np.sin(angle)+2*v+lift*np.sin(angle))
        d += (r+lift)*np.cos(angle)
        return np.stack(np.broadcast_arrays(x,d,y),-1)

    def sew(path,side,name='Cathedral couched stitch',strength=.70):
        p=np.asarray(path)
        q = coat(p[:,1],p[:,0],side,1.7)
        tube(name,q,strength,trim,'coat',7)

    for side in (-1,1):
        body = coat(t,arc,side)
        obj = net('Cathedral velvet coat skirt',body,velvet,'coat',wrap=False)
        obj['GarmentCode panels'] = ', '.join(p for p in cut['panels'] if p.startswith('Left' if side==1 else 'Right'))
        velvet_paint(obj,body.shape[:2],10 if side>0 else 160,455)
        net('Carmine coat skirt lining',coat(t,arc,side,-2.0),lining,'coat',wrap=False)
        for u in (.0,.014,.306,.318,.644,.654,.984,1):
            sew(np.c_[u+0*t[:,0],t[:,0]],side,'Long silver gore seam',1.11 if u in (0,1) else .61)
        for v in (.976,1):
            sew(np.c_[arc[0],v+0*arc[0]],side,'Scalloped hem edge',1.05)
        for u in (.155,.49,.803):
            # Three lancets per side, nested arcs and branching mullions.
            p = np.linspace(-1,1,73)
            for dx, top, base in ((.134,.57,.967),(.118,.600,.954),(.092,.662,.927)):
                v = top+(base-top)*abs(p)**.67
                sew(np.c_[u+dx*p,v],side)
            for dx in (-.052,0,.052):
                for dd in (-.005,.005):
                    verts = guide([(u+dx+dd,.935),(u+dx+dd,.775),(u+dx*.43,.702),(u,.664)],55)
                    sew(verts,side,strength=.54)
                star = np.linspace(0,TAU,54)
                leaf = .022*np.cos(star)
                sew(np.c_[u+dx+leaf,.803+.039*np.sin(star)],side,strength=.48)
            curls = np.linspace(-1,1,55)
            sew(np.c_[u+.137*curls,.942-.081*(1-curls**2)],side,strength=.82)

        # Rear halves share a circular rose. The opening through its axis lets the coat split in stride.
        angle = np.linspace(-pi/2,pi/2,123)

        def rose(x,height):
            u = .999-np.asarray(x)*.215
            y = 588+np.asarray(height)*66
            return np.c_[u,(y-329)/(hem(u)-329)]

        for size in (1,.923,.17,.09):
            sew(rose(size*np.cos(angle),size*np.sin(angle)),side,'Cathedral rose boundary',.97)
        petal = np.linspace(0,TAU,81)
        for sector in np.linspace(-3*pi/8,3*pi/8,4):
            rad = .51+.355*np.cos(petal)
            ang = sector+.287*np.sin(petal)
            sew(rose(rad*np.cos(ang),rad*np.sin(ang)),side,'Cathedral rose petal',.83)
        for gap in (-pi/4,0,pi/4):
            radial = np.linspace(.15,.92,21)
            sew(rose(radial*np.cos(gap),radial*np.sin(gap)),side,'Cathedral rose mullion',.53)
        for u0,v0,u1,v1 in ((.025,.045,.37,.125),(.03,.051,.425,.25),(.968,.021,.61,.141)):
            k = np.linspace(0,1,81)
            p = coat(v0+(v1-v0)*k+.072*np.sin(pi*k),u0+(u1-u0)*k,side,4.7)
            braid_chain(p,3.35,dark_trim,'coat',27)
