"""Lay out Mile Marker's sewn panels, insignia and small sculpted fittings."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, surface, tube


def fingers(side):
    return [
        np.asarray([(side*x,d,y) for x,d,y in path]) for path in (
            [(132,23,465),(129,27,478),(124,30,489),(121,33,494)],
            [(137,16.7,469),(136,19,484),(132,23,497),(128,27,506)],
            [(145,10.8,468),(143,13,484),(139,16,496),(135,21,502)],
            [(150,4.1,463),(150,8,478),(146,11,486),(143,16,492)],
            [(128,18.5,445),(123,23.4,455),(118,30,464),(117,35.8,474)],
        )
    ]


def textile(name, rgb, roughness, scale, distance):
    mat=material(name,rgb,roughness)
    nodes=mat.node_tree.nodes
    noise=nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=2.8
    coordinates=nodes.new('ShaderNodeTexCoord')
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.25
    bump.inputs['Distance'].default_value=distance
    mat.node_tree.links.new(coordinates.outputs['Object'],noise.inputs['Vector'])
    mat.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    mat.node_tree.links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    return mat


def weave(obj, grid, hue, seed, atlas, profile, scale=1, artwork=None):
    x,d,y=np.moveaxis(grid,-1,0)
    rng=np.random.default_rng(seed)
    base=np.asarray(hue)
    yarn=(.11*np.sin(2.8*y+2.7*x-1.5*d)
          +.054*np.sin(3.7*y-3.2*x+.64*d)+rng.normal(0,.069,x.shape))*scale
    worn=.12*np.sin(.115*y+.09*x-.09*d)+.07*np.cos(.23*y+.17*x+.23*d)
    colour=(1+yarn+worn)[...,None]*base
    if artwork:
        colour=artwork(x,d,y,colour,1+yarn+worn)
    paint(obj,colour,*atlas,wrap=profile not in ('open wool','denim twill'))
    obj['surfaceProfile']=profile


def closed(points):
    return np.concatenate([points,points[:1]])


SHIELD=np.array([[-.48,-.32],[-.36,-.50],[-.12,-.44],[0,-.47],[.12,-.44],[.36,-.50],
                 [.48,-.32],[.39,-.20],[.42,.02],[.40,.21],[.30,.34],[.08,.44],[0,.51],
                 [-.11,.44],[-.30,.34],[-.40,.21],[-.42,.02],[-.39,-.20]])
DIGITS=[
    [(-.06,.12),(.04,.04),(.04,-.24),(-.04,-.28),(-.24,-.28),(-.30,-.21),
     (-.30,-.085),(-.21,-.035),(.04,-.042)],
    [(.20,-.18),(.31,-.28),(.31,.12)],
    [(.21,.12),(.41,.12)],
]


def stitchwork(x,y,points,radius):
    distances=np.full_like(x,np.inf)
    points=np.asarray(points)
    for a,b in zip(points[:-1],points[1:]):
        vx,vy=b-a
        weight=np.clip(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy),0,1)
        distances=np.minimum(distances,np.hypot(x-a[0]-weight*vx,y-a[1]-weight*vy))
    return np.clip((radius+.005-distances)/.01,0,1)


def insignia(name, styles, project, side, thread, shade, panel=None):
    if panel:
        points = project(SHIELD, side, .7)
        surface(name+' felt field',points,[tuple(range(len(points)))],panel,styles)
        tube(name+' satin piping',project(closed(SHIELD),side,1.0),thread[0],thread[1],styles,sides=9,closed=True)
        tube(name+' top bar',project(np.array([[-.45,-.31],[.45,-.31]]),side,1.01),
             thread[0]*.75,thread[1],styles,sides=8)
    for stroke in DIGITS:
        tube(name+' 91 chenille',project(np.asarray(stroke),side,1.25),shade[0],shade[1],styles,sides=9)


def chain(name, control, radius, count, gold, part):
    path = guide(control,count)
    derivative=np.gradient(path,axis=0)
    derivative/=np.linalg.norm(derivative,axis=1)[:,None]
    angles = np.arange(16)*TAU/16
    for i, (center, axis) in enumerate(zip(path,derivative)):
        side=np.cross(axis,[0,1,0])
        side/=np.linalg.norm(side)
        alt=np.cross(axis,side)
        tilt=(.51 if i%2==0 else -1.01)
        second=side*np.cos(tilt)+alt*np.sin(tilt)
        link = center+radius*(np.cos(angles)[:,None]*axis+
                              .61*np.sin(angles)[:,None]*second)
        tube(name,np.concatenate((link,link[:1])),radius*.245,gold,part,sides=8,closed=True)


def build(path, skin, gold):
    blocks=json.loads(path.read_text())['blocks']
    wool=textile('Varsity | bottle green wool melton','263128',.84,340,.00145)
    rib=textile('Varsity | bottle green ribbed knit','263a2c',.86,400,.00155)
    hide=textile('Sleeve | warm bone grained leather','c3aa83',.70,550,.00071)
    ivory=textile('Hoodie | natural loopback fleece','c7af8b',.87,440,.00153)
    ivory_trim=textile('Hoodie | ribbed hem and binding','a58d6e',.85,500,.00142)
    cream=material('Trim | old cream yarn','ddba77',.83)
    wheat=material('Trim | varsity yellow embroidery','dfa639',.71)
    amber=material('Trim | shaded old gold thread','a77123',.77)
    thread=material('Denim | brass topstitch','9a6a3c',.88)
    denim=textile('Denim | indigo black warp','343443',.84,560,.00131)
    cuff=textile('Denim | exposed reverse warp','8a7c69',.87,560,.00152)
    boot=textile('Boot | golden wheat nubuck','a56e30',.74,570,.00101)
    dark=material('Boot | brown hard rubber','463027',.81)
    tread=material('Boot | heel welt and treads','3b241b',.82)
    laces=material('Boot | olive gold work laces','b88a43',.78)
    collar=material('Boot | dark padded collar','705134',.88)

    cap_rows=[(8,-7,1.2,4.0),(11,-7,18,27),(18,-7,32,43),(31,-7,40.5,51),
              (43,-8,43.6,53),(54,-8,44,53.4)]
    hat=textile('Beanie | charcoal green watch-cap knit','26372d',.9,580,.001)
    a=np.arange(180)[None,:]*TAU/180
    y=np.linspace(8,54,90)[:,None]
    center, width, depth = np.moveaxis(spline(cap_rows,y),-1,0)
    ribbing=.62*np.cos(a*38+.024*y)+.24*np.cos(a*76+.04*y)
    main=np.stack([(width+ribbing)*np.sin(a),(depth+ribbing)*np.cos(a)+center
                   -2.9*np.maximum(0,-np.cos(a))*np.sin(pi*(y-8)/91),
                   y+3.88*(1-np.cos(a))*np.minimum(1,(y-8)/31)],-1)
    net('Beanie | tapered knitted crown',main,hat,'head')
    y=np.linspace(37.8,53.6,28)[:,None]
    radius=.57*np.cos(42*a)+.21*np.cos(84*a)
    radius=radius+.41*np.sin((y-37.8)/15.8*pi)
    folded=np.stack(np.broadcast_arrays((45.3+radius)*np.sin(a),(55.6+radius)*np.cos(a)-8,
                     y+5.15*(1-np.cos(a))+.23*np.sin(a*42)),-1)
    net('Beanie | folded ribbing',folded,hat,'head')
    ball('Beanie woven emblem ground',(0,47.7,46),np.array([10.8,1.25,8.2]),wool,'head')
    def knit_badge(p,_side,lift):
        x=p[:,0]*17
        return np.c_[x,49.1-.010*x*x+lift*.40,46+p[:,1]*15.7]
    insignia('Beanie shield','head',knit_badge,1,(.62,cream),(.70,cream),None)
    tube('Beanie shield perimeter',knit_badge(closed(SHIELD),1,.35),.7,wheat,'head',closed=True)

    jacket=blocks['varsity']
    rows=jacket['rows']
    openings=list(zip([row[0] for row in rows],jacket['opening']))
    def blazer(y,a):
        q=section(rows,y,a,.77)
        x,d,h=np.moveaxis(q,-1,0)
        fold=(1.25*np.cos(9*a+.036*y)+.73*np.sin(14*a+.092*y))
        fold*=np.minimum(1,(y-150)/24)
        d+=fold*np.cos(a)+1.32*np.sin(.24*y+.08*x)*np.exp(-((y-385)/47)**2)*np.cos(a)
        return np.stack([x+fold*np.sin(a),d,h],-1)
    ty=np.linspace(150,420,244)[:,None]
    t=np.linspace(0,1,464)[None,:]
    opening=spline(openings,ty)[...,0]
    ta=opening+t*(TAU-2*opening)
    torso=blazer(ty,ta)
    obj=net('Varsity | opening, chest, back and waist',torso,wool,'torso',wrap=False)
    obj['GarmentCode']='; '.join(jacket['panels'])
    state=np.array([[-76,215],[-44,211],[-44,230],[-64,236],[-71,242],[-74,239],[-78,242],[-79,238],[-75,232],[-76,215]])
    wheat_rgb=np.asarray(wheat.diffuse_color[:3])
    cream_rgb=np.asarray(cream.diffuse_color[:3])
    golden=np.asarray(amber.diffuse_color[:3])
    highway=[
        [(-.37,.19),(-.16,.173),(.12,.109),(.33,.106)],
        [(-.37,.215),(-.16,.199),(.12,.135),(.33,.132)],
        [(-.22,.36),(-.16,.295),(-.01,.25),(.02,.206),(-.08,.184)],
        [(-.12,.42),(-.06,.352),(.12,.282),(.14,.22),(.06,.172)],
        [(-.25,.185),(-.25,.257)], [(-.12,.168),(-.12,.23)],
        [(.11,.13),(.11,.22)], [(.24,.116),(.24,.197)],
    ]
    def stitched_badges(x,d,y,colour,grain):
        u,v=-x/146,(y-272)/168
        back=np.maximum(stitchwork(u,v,closed(SHIELD),.019),
                        stitchwork(u,v,[(-.44,-.315),(.44,-.315)],.011))
        route=np.maximum.reduce([stitchwork(u,v,line,.0085) for line in highway])
        large_digit=np.maximum.reduce([stitchwork(u,v,stroke,.039) for stroke in DIGITS])
        digit=np.maximum.reduce([stitchwork((x-60)/58,(y-224)/73,stroke,.035) for stroke in DIGITS])
        state_mask=stitchwork(x/100,y/100,state/100,.009)
        back*=d<0
        route*=d<0
        large_digit*=d<0
        digit*=d>0
        state_mask*=d>0
        for mask,tone in ((back,golden),(route,wheat_rgb),(large_digit,wheat_rgb),(digit,wheat_rgb),(state_mask,cream_rgb)):
            mask=mask[...,None]
            colour=colour*(1-mask)+mask*grain[...,None]*tone
        return colour
    weave(obj,torso,wool.diffuse_color[:3],12,(545,176),'open wool',artwork=stitched_badges)

    hood=blocks['loopback hoodie']
    y=np.linspace(141,415,216)[:,None]
    ang=np.arange(236)[None,:]*TAU/236
    under=section(hood['rows'],y,ang,.85)
    under[...,1]+=1.18*np.cos(7*ang+.13*y)
    under[...,2]-=7*np.exp(-((y-145)/16)**2)*(1-np.cos(ang))*.52
    obj=net('Hoodie | loopback fleece body',under,ivory,'torso')
    weave(obj,under,ivory.diffuse_color[:3],56,(545,684),'fleece')
    obj['GarmentCode']='; '.join(hood['panels'])
    y=np.linspace(397,416,27)[:,None]
    hem=section(hood['rows'],y,ang,.85)
    hem[...,1]+=.84+.41*np.cos(ang*89)
    net('Hoodie | lower rib welt',hem,ivory_trim,'torso')

    # The hood is folded back around the nape. Both halves meet along the centre-back seam.
    hood_angle=np.linspace(-2.19,2.19,128)[None,:]
    cross=np.linspace(0,pi,40)[:,None]
    length=np.cos(hood_angle)
    width=45+21*np.sin(cross)+2.6*np.cos(6*hood_angle+.7*cross)
    depth=46+24*np.sin(cross)
    h=123+18*(1-length)+50*np.sin(cross)*np.cos(hood_angle*.39)+3.3*np.cos(3*hood_angle+.52*cross)
    hoodie_grid=np.stack([width*np.sin(hood_angle),-depth*length-8+7*np.cos(cross),
                          h+0*width],-1)
    obj=net('Hoodie | folded back three piece hood',hoodie_grid,ivory,'neck',wrap=False)
    obj['GarmentCode']='Left and Right three-piece hood'
    for i in (0,39):
        tube('Hoodie | bound rolled edge',hoodie_grid[i],1.47,
             ivory_trim,'neck',sides=8)
    tube('Hoodie | centre-back coverstitch',hoodie_grid[:,64]+[0,-.55,0],.7,ivory_trim,'neck')
    for side in (-1,1):
        h=np.linspace(149,248,38)
        x=side*(10+5*np.sin((h-142)*.034))
        d=section(hood['rows'],h,np.zeros(len(h)),.85)[:,1]+4.7
        tube('Hoodie | cotton lacing cord',np.c_[x,d,h],1.23,cream,'torso',sides=8)
        ball('Hoodie | drawstring eyelet',(x[0],d[0]+.4,h[0]),np.array([2.45,1.04,2.45]),gold,'torso')

    def project(x,y,s=1,amount=0):
        x,y=np.broadcast_arrays(x,y)
        width=spline(rows,y)[...,2]
        q=np.arcsin(np.clip(np.sign(x)*abs(x/width)**(1/.77),-.994,.994))
        a=q if s>0 else pi-q
        along=blazer(y,a)
        return np.stack([x,along[...,1]+s*amount,y],-1)

    for side in (1,-1):
        open_y=np.linspace(154,420,96)
        a=side*spline(openings,open_y)[...,0]
        edge=blazer(open_y,a)
        tube('Varsity | turned button placket',edge,2.35,rib,'torso',sides=10)
        tube('Varsity | edge topstitch',edge+[side*1.65,1.65,0],.43,ivory_trim,'torso',sides=7)
        for height in (184,225,272,314,358,397,413):
            x,d,y=blazer(height,side*spline(openings,height)[0])+[side*2.8,3.0,0]
            ball('Varsity | domed brass snap',(x,d,y),np.array([3.45,1.92,3.45]),gold,'torso',sides=22)
            ball('Varsity | punched snap center',(x,d+1.88,y),np.array([1.22,.50,1.22]),amber,'torso')
        p=np.linspace(0,1,41)
        x=side*(61+18*p)
        y=301+60*p
        tube('Varsity | diagonal leather pocket welt',project(x,y,amount=4.0),4.0,hide,'torso',sides=10)
        tube('Varsity | diagonal welt understitch',project(x+side*4.8,y-1,amount=4.3),.88,cream,'torso',sides=7)
    for y in (400.5,410.2):
        a=np.linspace(.33,TAU-.33,170)
        tube('Varsity | gold striped waist knit',blazer(y,a)+np.c_[np.sin(a)*1.9,np.cos(a)*1.9,a*0],
             2.17,cream,'torso',sides=9)
    a=np.linspace(.35,TAU-.35,170)
    tube('Varsity | thick waist knit binding',blazer(419.4,a),2.90,rib,'torso',sides=9)

    sleeve=blocks['set-in sleeve']
    sr=sleeve['rows']
    for side,i in ((1,0),(-1,1)):
        angles=np.arange(214)[None,:]*TAU/214
        y=np.linspace(170,435,213)[:,None]
        elbow=np.exp(-((y-360)/46)**2)
        puckers=3.85*elbow*np.sin(.253*y+2.9*np.sin(angles*2)+np.cos(angles*5))
        puckers+=2.35*np.sin(.35*y+3*np.cos(angles))*np.exp(-((y-397)/33)**2)
        sleeve_grid=section(sr,y,angles,.91,folds=1.3)
        sleeve_grid[...,0]+=puckers*np.sin(angles)
        sleeve_grid[...,1]+=puckers*np.cos(angles)
        sleeve_grid[...,0]*=side
        obj=net('Varsity | supple set-in leather sleeve',sleeve_grid,hide,'arm')
        obj['GarmentCode']='; '.join(sleeve['panels'][i*2:i*2+2])
        weave(obj,sleeve_grid,hide.diffuse_color[:3],22+i,(545+i*236,442),'leather',.49)
        for y0,y1,mat in [(277,311,rib),(285,299,wheat),(404,435,rib),(409,413,cream),(422,427,cream)]:
            yy=np.linspace(y0,y1,18)[:,None]
            grid=section(sr,yy,angles,.91,folds=1.3)
            size=(2.8 if mat==rib else 3.5)+np.cos(angles*64)*.28
            grid[...,0]+=size*np.sin(angles)
            grid[...,1]+=size*np.cos(angles)
            grid[...,0]*=side
            net('Varsity | sleeve stripe or cuff rib',grid,mat,'arm')
        seam=section(sr,np.linspace(210,423,112),np.linspace(1.65,1.77,112),.91,folds=1.3)
        seam[:,0]=(seam[:,0]+1.09)*side
        tube('Varsity | leather sleeve seam',seam,.6,ivory_trim,'arm',sides=7)

    for side in (-1,1):
        y=np.linspace(4.2,35,23)
        x=60+side*(4+19*(1-((y-6)/30)**2))
        tube('Varsity | laurel embroidery',project(x,y+227,1,2.1),.67,amber,'torso')
        for p in np.linspace(.12,.92,7):
            yy=7+25*p
            xx=60+side*(4+19*(1-((yy-6)/30)**2))
            leaf=np.array([[xx,yy+227],[xx+side*4.8,yy+222],[xx+side*6.7,yy+220],
                           [xx+side*4.7,yy+225]])
            surface('Varsity | laurel leaf',project(*leaf.T,1,2.55),[(0,1,2,3)],wheat,'torso')

    chain('Neck | alternating curb links',[(-22,28,144),(-25,47,159),(-21,54,175),(-15,59,199),
           (0,60,232),(15,59,199),(21,54,175),(25,47,159),(22,28,144)],2.8,53,gold,'neck')
    ball('Medallion | struck gold disc',(0,61.3,257),np.array([23.5,4.2,24.5]),gold,'torso',sides=64)
    face=material('Medallion | antiqued interior relief','956532',.43,.69)
    ball('Medallion | recessed relief field',(0,65,257),np.array([20.3,1.45,21.1]),face,'torso',sides=64)
    theta=np.linspace(0,TAU,100)
    tube('Medallion | milled perimeter',np.c_[22.8*np.cos(theta),np.full(len(theta),66.1),
         257+23.8*np.sin(theta)],1.03,gold,'torso',closed=True)
    for stroke in [[(-16,264),(-4,258),(17,254)],[(-17,268),(0,262),(17,257)],
                   [(-9,272),(-5,266),(6,262)],[(3,272),(8,266),(12,264)],
                   [(-12,249),(-12,244),(1,241)],[(4,250),(4,244),(12,244)]]:
        p=guide(stroke,25)
        tube('Medallion | cast overpass',np.c_[p[:,0],np.full(len(p),67),p[:,1]],.79,gold,'torso',sides=7)

    trousers=blocks['relaxed denim']
    dr=trousers['rows']
    hip_rows=[(410,0,-7,89,54),(420,0,-7,94,57),(454,0,-8,99,58),
              (478,0,-8,100,55),(503,0,-6,100,53),(526,0,-5,108,51)]
    for side in (-1,1):
        toggle=1 if side==1 else 0
        aa=np.linspace(-pi/2,3*pi/2,238)[None,:]
        yy=np.linspace(412,812,280)[:,None]
        def pant(y,a):
            grid=section(dr,y,a,.87,folds=1.0)
            knee=(3.94*np.sin(.105*y+4*np.cos(a+.7))*np.exp(-((y-661)/80)**2)
                  + 2.5*np.sin(.184*y-2.4*np.sin(a))*np.exp(-((y-614)/46)**2))
            hem=(3.9*np.sin(.149*y+3.9*np.cos(a-.7))*np.exp(-((y-757)/63)**2)
                 +2.12*np.cos(.117*y+3*a+.36*side)*np.exp(-((y-733)/69)**2))
            pockets=.73*np.sin(.18*y+4*a)
            tight=np.clip((y-765)/21,0,1)
            hem=hem*(1-tight)-3.8*tight
            grid[...,0]=(grid[...,0]+(knee+hem+pockets)*np.sin(a))*side
            grid[...,1]+=(knee+hem+pockets)*np.cos(a)
            upper=(a+pi/2)*.5
            bib=section(hip_rows,np.minimum(y,526),upper,.80)
            bib[...,0]*=side
            bib[...,2]=y
            blend=np.clip((y-485)/41,0,1)
            blend=blend*blend*(3-2*blend)
            return bib*(1-blend[...,None])+grid*blend[...,None]
        leg=pant(yy,aa)
        obj=net('Denim | relaxed leg',leg,denim,'legs',wrap=False)
        obj['GarmentCode']='; '.join(trousers['panels'][toggle*2:toggle*2+2])
        weave(obj,leg,denim.diffuse_color[:3],119+toggle,(8+270*toggle,628),'denim twill',1.16)
        for a in (1.38,-1.51):
            hh=np.linspace(431,809,124)
            seam=pant(hh,np.full_like(hh,a))
            seam[:,0]+=np.sign(a)*side*.70
            tube('Denim | dressed side seam',seam,.63,thread,'legs',sides=7)
        bottom=np.linspace(782,815,39)[:,None]
        fold=section(dr,np.minimum(bottom,812),aa,.87,folds=.78)
        fold[...,0]=side*(fold[...,0]+np.sin(aa)*3.15)
        fold[...,1]+=np.cos(aa)*3.15
        fold[...,2]=bottom
        net('Denim | turned selvedge cuff',fold,cuff,'legs')
        for n in (2,35):
            seam=fold[n].copy()
            seam[:,0]+=side*np.sin(aa.ravel())*.6
            seam[:,1]+=np.cos(aa.ravel())*.6
            tube('Denim | cuff selvedge stitch',np.r_[seam,seam[:1]],.67,thread,'legs',closed=True)
        waist_y=np.linspace(432,461,27)
        tube('Denim | front scoop pocket',pant(waist_y,np.linspace(.38,1.30,27))+[0,2.,0],.89,thread,'legs')
        pocket=np.array([[-21,439],[24,439],[22,481],[-1,492],[-21,481],[-21,439]])
        loop=guide(pocket,108)
        pocket_angle=3*pi/2-2*np.arcsin(np.clip(((53+loop[:,0])/100)**1.25,.01,.93))
        patch=pant(loop[:,1],pocket_angle)
        patch[:,1]-=1.05
        tube('Denim | sewn rear patch pocket',patch,.89,thread,'legs',sides=8,closed=True)
        ball('Denim | copper pocket rivet',(side*30,48,429),np.array([2.05,1.10,2.05]),gold,'pelvis')

        br=blocks['boot quarter']['rows']
        br=[[y,side*x,d,w,h] for y,x,d,w,h in br]
        boot_y=np.linspace(783,857,58)[:,None]
        boot_a=np.arange(128)[None,:]*TAU/128
        leather=section(br,boot_y,boot_a,.79)
        obj=net('Boot | full grain nubuck vamp and shaft',leather,boot,'boots')
        weave(obj,leather,boot.diffuse_color[:3],32+toggle,(545+143*toggle,103),'leather',.87)
        obj['GarmentCode']='Boot quarter and stitched toe vamp'
        shell('Boot | padded ankle opening',[(785,side*84,-6,33.6,34),(798,side*84,-6,32.8,35.1)],
              collar,'boots',power=.84,sides=64)
        shell('Boot | welt and molded sole',[(848,side*84,14,37.7,57.5),(851,side*84,15,39,60),
              (859,side*84,15,39.3,60.5),(870,side*84,14,37.8,58.8)],dark,'boots',
              power=.75,sides=84,levels=22)
        az=np.linspace(0,TAU,140)
        tube('Boot | stitched leather welt',section([(850,side*84,14,39.3,60.5),(852,side*84,14,39.5,60.6)],
             851,az,.75),1.18,laces,'boots',sides=8,closed=True)
        for a in np.arange(28)*TAU/28:
            p=section([(858,side*84,14,39.1,59),(868,side*84,14,38.9,59)],864,a,.72)
            ball('Boot | sole lug',p,np.array([3.9,3.4,4.1]),tread,'boots',sides=14)
        for level in range(5):
            y=803+level*7
            d=float(section(br,y,0,.79)[1])+2.5
            x=side*84
            w=13+level*.64
            for s in (-1,1):
                p=(x+s*w,d-2.4,y)
                ball('Boot | reinforced bronze eyelet',p,np.array([2.25,.85,2.21]),gold,'boots',sides=15)
                if level<4:
                    points=[p,(x,d+3.4,y+3.6),(x-s*(w+.64),d+2.7,y+7)]
                    tube('Boot | crossed braided lace',guide(points,20),1.11,laces,'boots',sides=8)
        az=np.linspace(-1.57,1.57,65)
        toecap=section(br,845-10*np.cos(az)**2,az,.79)
        toecap[:,1]+=.91
        tube('Boot | mudguard lockstitch',toecap,.72,laces,'boots',sides=7)
        sculpt_hand(side,skin)

    chain('Denim | wallet curb chain',[(-40,50,421),(-55,55,449),(-70,57,481),
           (-87,53,509),(-101,38,526),(-105,19,510),(-106,15,486)],
          3.0,44,gold,'pelvis')


def sculpt_hand(side, skin):
    seam=material('Skin | palm flex creases','6c3e25',.73)
    nail=material('Skin | warm natural nail plate','ae7762',.48,coat=.13)
    rows=[(429,side*141,4,17.3,17.5),(444,side*141,5,17,15.4),
          (455,side*140,7,16.4,14.0),(467,side*140,9.5,12.8,12),
          (472,side*139,10,8.5,9.4)]
    palm=shell('Palm',rows,skin,'hands',power=.84,sides=70,levels=68)
    palm['Anatomy']='Thenar and palm with individual phalanges'
    tube('Palm flex crease',guide([(side*127,19,450),(side*133,22,454),(side*142,22,456),
         (side*145,19,460)],28),.51,seam,'crease',sides=7)
    for name, path in zip(('Index','Middle','Ring','Little','Thumb'),fingers(side)):
        skeleton=guide(path,35)
        radius=spline([(0,6.1),(.28,5.2),(.58,4.7),(.82,4.1),(.94,3.3),(1,.73)],np.linspace(0,1,35))[:,0]
        tube(name,skeleton,radius,skin,'hands',sides=18)
        tip=skeleton[-7]+[side*2.9,-1.1,0]
        ball(name+' nail',tip,np.array([.87,3.1,3.55]),nail,'hands',sides=18)
