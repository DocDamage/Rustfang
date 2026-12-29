"""Fit Raven's patterns and make her embroidered stage hardware and hands."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, section, shell, spline, tube


def fingers(side):
    return [np.array([(side*x, d, y) for x, d, y in path]) for path in [
        [(125.9,29.1,457),(126,31,474),(122.6,32.6,481.9),(120.2,34.4,487.3)],
        [(131.3,20.4,459),(130.8,24.4,477),(127.9,28.0,490.5),(124.3,30.3,497.3)],
        [(134.9,12,459.5),(134.0,15.7,474.5),(130.7,20.9,486.4),(127.7,23.3,492)],
        [(136.0,4.1,456),(136.4,7.2,468.5),(133.6,12.1,476.6),(130.9,14.8,483.0)],
        [(119.2,22,439.0),(118.2,30.7,449.8),(116.75,37.1,458.8),(117.7,39.2,467.7)],
    ]]


def panel_names(block, side):
    return ', '.join(name for name in block['panels'] if name.startswith(side))


def build(pattern, skin, gold):
    rng = np.random.default_rng(517)
    blocks = json.loads(pattern.read_text())['blocks']
    hide = material('Jacket | creased black lambskin', '211e20', .55, .04, .05)
    facing = material('Jacket | rolled lapel and cuff leather', '2a2324', .54, .06, .06)
    seam = material('Jacket | charcoal whip stitch', '68534d', .65)
    velvet = material('Jacket | dark wine lining', '35202a', .66)
    lamé = material('Bustier | orchid foil fabric', '7e3769', .40, .14, .12)
    lamé_trim = material('Bustier | plum binding', '60324f', .48, .12)
    snake = material('Trousers | purple embossed snakeskin', '65364f', .64, .025, .045)
    snake_seam = material('Trousers | purple topstitch', '5e364f', .62)
    boots = material('Boots | saddle-black leather', '252022', .54, .05, .06)
    stacked = material('Boots | stacked leather heel', '241b1b', .68)
    toe = material('Boots | brass toe guard', 'b68145', .48, .76, .05)
    gilt_thread = material('Epaulette | dark gold embroidery', '886033', .61, .27)
    braid = material('Epaulette | woven metallic bullion', 'c09253', .47, .42)
    filament = material('Epaulette | bright bullion wire', 'd9a85c', .46, .52)
    nail = material('Skin | dark cherry lacquer', '603846', .39, coat=.17)
    crease = material('Skin | fine warm folds', 'a46754', .58)
    for mat in (hide,facing,snake,boots):
        mat.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.30
    skin_rgb = np.asarray(skin.diffuse_color[:3])

    chest_rows = [
        (113, 0, 0, 17, 25), (132, 0, -2, 19.1, 29.5), (147, 0, -6, 20.1, 29.8),
        (164, 0, -9, 27, 31), (177, 0, -11, 43, 39), (197, 0, -12, 61, 46),
        (217, 0, -10, 63, 47), (246, 0, -9, 62, 45), (273, 0, -12, 54, 40),
        (300, 0, -10, 52, 38), (324, 0, -11, 55, 39), (347, 0, -13, 65, 45),
    ]

    def torso(y, a, lift=0):
        q = section(chest_rows,y,a,.92)
        x = q[...,0]
        f = np.maximum(np.cos(a),0)**.64
        shape = lambda x0,y0,w,h: f*np.exp(-((abs(x)-x0)/w)**2-((y-y0)/h)**2)
        bosom = shape(24,245,18,25)
        clavicle = f*np.exp(-((y-166-.29*abs(x))/4.48)**2-((abs(x)-34)/29)**2)
        belly = shape(0,299,19,25)
        q[...,1] += 14.9*bosom+1.6*clavicle+2.36*shape(11.3,156,3.6,20)
        q[...,1] += 1.75*belly-2.3*shape(0,198,5.5,16)-.96*shape(0,293,2.0,32)
        q[...,1] -= 2.21*shape(0,307,2.0,2.3)
        q[...,0] += lift*np.sin(a)
        q[...,1] += lift*np.cos(a)
        return q

    h = np.linspace(113,347,143)[:,None]
    a = np.arange(154)[None,:]*TAU/154
    body = torso(h,a)
    chest = net('Neck and chest',body,skin,'neck')
    warmth=.89+.103*np.clip((h-150)/133,0,1)
    color=skin_rgb*(warmth+.072*np.maximum(np.cos(a),0)-.051*np.sin(h*.042)+rng.normal(0,.015,body.shape[:2]))[...,None]
    color+=np.exp(-((h-135)/22)**2)[...,None]*[.021,.007,-.012]
    color*=1+(.018*np.sin(body[...,0]*2.67+h*3.97)*np.cos(h*.89-a*20.9))[...,None]
    paint(chest,color,433,294)
    center=torso(307,0)
    ball('Navel',center+[0,.20,-.2],(1.17,.27,.59),crease,'body',16)

    jacket = blocks['jacket']
    jacket_rows = np.asarray(jacket['rows'])
    opening = lambda y: np.interp(y,jacket_rows[:,0],jacket['opening'])

    def jacket_point(y,a,lift=0):
        q = section(jacket_rows,y,a,.91,1.15)
        # Radial pinch folds run from the armpits to the tucked back waist.
        k = np.exp(-((y-249)/22)**2)
        pull = (1.65*np.sin(a*19+y*.22)+.88*np.sin(a*26-y*.41))*k+lift
        q[...,0] += pull*np.sin(a)
        q[...,1] += pull*np.cos(a)
        turn = np.clip(1-(y-150)/31,0,1)*np.maximum(0,np.cos(a))**2
        q[...,0] *= 1-.075*turn
        q[...,1] -= 2.6*turn
        return q

    h = np.linspace(150,319,132)[:,None]
    a = opening(h)+np.linspace(0,1,139)[None,:]*(TAU-2*opening(h))
    bodice = net('Open cropped lambskin jacket',jacket_point(h,a),hide,'body',wrap=False)
    bodice['GarmentCode panels'] = ', '.join(jacket['panels'])
    bodice['surfaceProfile']='leather'
    dark = np.asarray(hide.diffuse_color[:3])
    tint = (1+.147*np.sin(a*17+h*.22)+.072*np.cos(a*33-h*.42)+rng.normal(0,.043,a.shape))[...,None]*dark
    paint(bodice,tint,598,181,wrap=False)
    for h, radius, mat in [(318,2.0,facing),(309,.78,seam),(313,1.2,facing)]:
        a=np.linspace(opening(h),TAU-opening(h),126)
        tube('Bound cropped hem',jacket_point(h,a,1.01),radius,mat,'body',8)
    for side,label in ((1,'Left'),(-1,'Right')):
        h = np.linspace(152,318,102)
        a = side*opening(h)
        tube('Turned open jacket edge',jacket_point(h,a,1.23),1.69,facing,'body',9)
        tube('Fine facing topstitch',jacket_point(h,a+side*.066,1.86),.41,seam,'body',7)
        tube('Jacket nickel zipper tape',jacket_point(h[33:],a[33:]+side*.111,2.23),.62,gilt_thread,'body',7)
        for y in np.arange(232,307,3.4):
            ball('Brass zipper tooth',jacket_point(y,side*(opening(y)+.11),2.6),(.7,.59,.52),gold,'body',10)
        for y in (305,314):
            for angle in (.69,.93,1.15):
                ball('Domed jacket hem stud',jacket_point(y,side*angle,2.16),(1.61,1.13,1.69),gold,'body',13)

        p = np.linspace(0,1,91)[:,None]
        t = np.linspace(0,1,54)[None,:]
        y = 148+105*p
        near = np.interp(p[:,0],[0,.17,.46,.60,.69,1],[.42,.49,.68,.72,.78,.56])[:,None]
        far = np.interp(p[:,0],[0,.18,.42,.53,.62,.78,1],[.57,.91,.91,.95,1.18,.90,.60])[:,None]
        a = side*(near+(far-near)*t)
        fold = (2.9+2.51*np.sin(pi*t))*np.sin(pi*p)**.76
        lapel = jacket_point(y,a,fold)
        lapel[...,1] += 2.63*(1-t)*np.sin(pi*p)
        q = net('Notched folded black lapel',lapel,facing,'body',wrap=False)
        q['GarmentCode panel']=f'{label} notched lapel'
        for index in (0,-1):
            tube('Lapel rounded piping',lapel[:,index]+[0,.50,0],.79,facing,'body',8)
            tube('Lapel gold inherited stitches',lapel[:,index]+[side*(.59 if index==0 else -.68),1.09,0],.29,seam,'body',7)
        for i in (13,25,37,49,61,72):
            ball('Lapel brass studs',lapel[i,39]+[0,1.36,0],(1.49,1.14,1.54),gold,'body',11)

        sleeve = np.asarray(blocks['sleeve']['rows'],dtype=float)
        sleeve[:,1] *= side
        h = np.linspace(169,342,105)[:,None]
        a = np.arange(102)[None,:]*TAU/102

        def sleeve_point(y,a,lift=0):
            q = section(sleeve,y,a,.91,1.04)
            elbow = np.exp(-((y-314)/39)**2)
            wrinkles = elbow*(1.37*np.sin(y*.26+5.1*a)+.68*np.cos(y*.49-8.2*a))
            q[...,0] += (wrinkles+lift)*np.sin(a)
            q[...,1] += (wrinkles+lift)*np.cos(a)
            return q
        arm=net('Pushed-up jacket sleeve',sleeve_point(h,a),hide,'arm')
        arm['GarmentCode panels']=panel_names(blocks['sleeve'],label)
        arm['surfaceProfile']='leather'
        tint=dark*(1+.10*np.sin(a*10+h*.15)+.087*np.cos(a*23-h*.36)+rng.normal(0,.041,(105,102)))[...,None]
        paint(arm,tint,756 if side==1 else 876,181)
        y = np.linspace(332,344,24)[:,None]
        cuff = net('Wide rolled jacket cuff',sleeve_point(y,a,1.32),facing,'arm')
        for yy, mat, sz in [(333,seam,.46),(342,velvet,1.64),(336,facing,1.03)]:
            phi = np.linspace(0,TAU,73)
            tube('Cuff leather binding',sleeve_point(yy,phi,1.77),sz,mat,'arm',8)
        for angle in np.linspace(-1.39,1.39,7):
            ball('Cuff brass stud',sleeve_point(337,angle,2.93),(1.53,1.31,1.49),gold,'arm',11)

        f=np.linspace(0,1,88)[:,None]
        angle=np.arange(108)[None,:]*TAU/108
        qx=side*(85+f*30*np.sin(angle))
        qy=178+f*7*np.sin(angle)-5.9*np.sqrt(np.maximum(0,1-f*f))
        qd=-9+f*25*np.cos(angle)
        board=np.stack((qx,qd+0*qx,qy+0*qd),-1)
        net('Gold brocade epaulette',board,gilt_thread,'shoulder',caps=False)
        for j,i in enumerate((13,30,49,66,79,86)):
            ring=np.vstack((board[i],board[i,:1]))
            ring[:,2]-=.47
            tube('Shoulder metallic braid',ring,1.03 if j>2 else .73,braid,'shoulder',8,twist=12*pi)
            tube('Shoulder gold cord',ring+[0,.28,-.99],.48,filament,'shoulder',6,twist=19*pi)
        ball('Filigree shoulder button',(side*85,-10,171.8),(4.3,4.3,2.3),gold,'shoulder',22)
        for j, angle in enumerate(np.arange(52)*TAU/52):
            # Two staggered fringes follow the bead line on the epaulette.
            for row in (0,1):
                if row and j%2:
                    continue
                t=np.linspace(0,1,27)
                kh=65+19*np.maximum(0,np.sin(angle))**.6+rng.uniform(-7.5,8)
                root=85+(29-row*4)*np.sin(angle+.023*row)
                d0=-9+(25-row*2.8)*np.cos(angle+.023*row)
                y=182+(kh-10*row)*t+4.6*np.sin(angle)
                drape=sleeve_point(y,angle*side,4.0+1.16*np.sin(pi*t)-1.28*row)
                mix=np.minimum(1,4.8*t)
                x=side*root*(1-mix)+drape[:,0]*mix+1.34*np.sin(6.4*t+j*.92)*t
                d=d0*(1-mix)+drape[:,1]*mix+1.14*np.sin(6.2*t+j*.74)*t
                path=np.c_[x,d,y]
                tube('Twisted gold fringe',path,(.74-.21*row)*(.76+.24*np.sin(pi*t)**.65),
                     braid,'fringe',9,twist=32*pi,ridge=.26)
                tube('Fringe bright filament',path+[0,.49,-.13],.24,filament,'fringe',5,twist=21*pi)
                ball('Fringe weighted end',path[-1],(.81,.77,1.43),gilt_thread,'fringe',10)

        h = np.linspace(210,287,93)[:,None]
        t = np.linspace(0,1,105)[None,:]
        center = np.interp(h[:,0],[210,225,244,259,274,286,287],[.62,.51,.39,.24,.41,.39,.40])[:,None]
        width = np.interp(h[:,0],[210,220,232,248,265,276,286,287],[.014,.10,.23,.34,.38,.40,.38,.36])[:,None]
        a = side*(center+width*(2*t-1))
        folds = (1.21+.48*np.sin(h*.22))*np.sin(t*12+h*.14)*np.sin(pi*t)**.70
        cup = torso(h,a,1.4+folds+.51*np.sin(pi*(h-210)/77))
        # Resolve the thin center junction into a single narrow knot.
        cup[:,0,0] = side*np.minimum(abs(cup[:,0,0]),np.interp(h[:,0],[210,250,267,287],[31,8,.7,6]))
        panel = net('Purple lamé bustier cup',cup,lamé,'body',wrap=False)
        panel['GarmentCode panel']=f'{label} lamé bustier'
        panel['surfaceProfile']='velvet'
        color=np.asarray(lamé.diffuse_color[:3])*(1+.27*np.cos(17*t+h*.165)+
                  .10*np.sin(25*t-h*.26)+.06*rng.normal(0,1,cup.shape[:2]))[...,None]
        paint(panel,color,599 if side==1 else 724,330,wrap=False)
        for edge in (cup[:,0],cup[:,-1],cup[-1]):
            tube('Purple bustier bound edge',edge+[0,.61,0],.75,lamé_trim,'body',8)

        rows=[(320,side*113,0,17,18),(340,side*116,2,17,18.3),(365,side*121,5,13.5,16.5),
              (391,side*125,7,11.8,13.1),(414,side*129,10.5,10.4,10),(431,side*131,13,11,11.3)]
        fore = shell('Forearm',rows,skin,'arm',.87,.28,48,58)
        for y,width in [(400,5.4),(414,4.5),(425,4.0)]:
            phi = np.linspace(0,TAU,58)
            cuff_rows=np.array([[y-width,*spline(rows,y-width)],[y+width,*spline(rows,y+width)]])
            cuff_rows[:,3:] += 1.85
            shell('Studded leather bracelet',cuff_rows,boots,'arm',.89,.25,46,10)
            for off in (-width+.7,width-.7):
                tube('Bracelet edge',section(cuff_rows,y+off,phi,.89,.25),.76,braid,'arm',7)
            for angle in np.arange(11)*TAU/11:
                q=section(cuff_rows,y,angle,.89,.25)+[.8*np.sin(angle),.8*np.cos(angle),0]
                ball('Bracelet brass stud',q,(1.7,1.5,1.72),gold,'arm',11)
        palm_rows=[(416,side*129,11,9.3,10),(430,side*131,13.1,11.3,12.2),
                   (443,side*129.1,15.5,11.1,16.1),(454,side*130.5,16.5,8.9,15.4),
                   (460,side*130.6,16.3,5.5,9.3)]
        shell('Palm',palm_rows,skin,'hands',.83,.14,54,42)
        for digit, points, fat in zip(('Index','Middle','Ring','Little','Thumb'),fingers(side),(3.80,3.83,3.42,3.04,4.72)):
            joints=guide(points,39)
            t=np.linspace(0,1,len(joints))
            curve=fat*np.interp(t,[0,.16,.37,.47,.62,.75,.85,.94,1],[1,.99,.89,.96,.76,.81,.64,.61,.18])
            tube(digit+' phalanges',joints,curve,skin,'hands',11)
            rim = joints[-4]+[side*fat*.45,.15,-.22]
            ball(digit+' nail',rim,(.78,fat*.50,fat*.59),nail,'hands',12)
            for i in (14,25):
                point=joints[i]+[0,fat*.84,-.15]
                path=np.array([point+[-fat*.62,-.48,0],point+[0,.20,.27],point+[fat*.67,-.66,0]])
                tube(digit+' crease',guide(path,12),.11,crease,'hands',5)

    ball('Bustier gathered center',(0,44.5,266),(5,3,4.4),lamé_trim,'body',22)
    for length, down in [(27,14),(34,27),(38,40),(39,48)]:
        t = np.linspace(-1,1,57)
        y = 169+down*np.cos(t*pi/2)**.86
        x = length*t
        z = []
        for px,py in zip(x,y):
            w=spline(chest_rows,py)[2]
            a=np.arcsin(np.clip(px/w,-.95,.95))
            z.append(torso(py,a,2.42)[1])
        positions=np.c_[x,z,y]
        chain('Draped necklace link',positions,2.27 if down<30 else 1.81, gold,'neck', count=25 if down<30 else 32)
    a=np.linspace(0,TAU,45)
    tube('Pendant gilt oval',np.c_[3.7*np.sin(a),41.2+.45*np.cos(a),221+5.6*np.cos(a)],.58,gold,'neck',8)
    ball('Pendant garnet',(0,42.4,221),(2.13,1.4,3.51),lamé_trim,'neck',20)

    belt_rows=[(316,0,-10,60,42),(319,0,-10,61,44),(334,0,-11,63,47),(346,0,-12,69,47)]
    shell('Black buckle belt',belt_rows,boots,'pelvis',.93,.46,102,41)
    for y in (320,343):
        phi = np.linspace(0,TAU,129)
        tube('Raised belt edge stitching',section(belt_rows,y,phi,.93,.46)+np.c_[np.sin(phi),np.cos(phi),0*phi],
             .62,seam,'pelvis',7)
    for index,a in enumerate(np.arange(32)*TAU/32):
        if min(a,TAU-a)<.32:
            continue
        p=section(belt_rows,331,a,.93,.46)+[.83*np.sin(a),.83*np.cos(a),0]
        ball('Belt brass rivet',p,(1.65,1.52,1.77),gold,'pelvis',11)
    a=np.linspace(0,TAU,113)
    oval=np.c_[18.1*np.sin(a),39+1.2*np.sin(a)**2,332+12.9*np.cos(a)]
    tube('Oval gold belt buckle',oval,2.47,gold,'pelvis',11,twist=16*pi, ridge=.10)
    tube('Belt buckle textured inner rim',oval*[.81,1,.80]+[0,.72,66.4],.76,braid,'pelvis',8)
    tube('Buckle pin',guide([(-11,41,332),(0,42,330),(12,41,331)],25),.95,gold,'pelvis',8)

    fit_legs(blocks,snake,snake_seam,boots,stacked,toe,gold,braid,seam,velvet,rng)


def chain(name, positions, size, mat, part, count):
    up, outward = frame(positions)
    t = np.linspace(0,TAU,18)
    for j,i in enumerate(np.linspace(0,len(positions)-1,count).astype(int)):
        p = positions[i]
        a = up[i]
        b = outward[i]
        tangent = np.cross(a,b)
        rad = .58*a+.72*b if j%2 else -.57*a+.81*b
        loop = p+size*(.56*np.cos(t)[:,None]*rad+1.12*np.sin(t)[:,None]*tangent)
        tube(name,loop,.24*size,mat,part,7)


def fit_legs(blocks,snake,seam,boots,stacked,toe,gold,braid,sew,velvet,rng):
    pelvis=[(339,0,-11,64,45),(357,0,-12,76,50),(383,0,-13,89,58),
            (411,0,-12,90,57),(432,0,-8,84,51),(456,0,-6,80,45)]
    for side,label in ((1,'Left'),(-1,'Right')):
        rows=np.asarray(blocks['trousers']['rows'],dtype=float)
        rows[:,1]*=side

        def crotch(a):
            return 418-7*np.cos(a)+35*np.maximum(0,-np.sin(a))**1.12

        def pants(y,a,lift=0):
            local=side*a
            split=crotch(local)
            seat=section(pelvis,np.minimum(y,456),local,.94)
            seat[...,0]=side*np.maximum(0,seat[...,0])
            seam=section(pelvis,split,local,.94)
            seam[...,0]=side*np.maximum(0,seam[...,0])
            leg=section(rows,y,a,.87,1.03)
            t=np.clip((y-split)/47,0,1)
            blend=(3-2*t)*t*t
            q=np.where((y<split)[...,None],seat,seam+(leg-seam)*blend[...,None])
            flex=2.14*np.exp(-((y-588)/42)**2)*np.sin(y*.36-a*3.17)+.66*np.cos(y*.73+a*7.6)
            q[...,0]+=(lift+.55*flex)*np.sin(a)
            q[...,1]+=(lift+flex)*np.cos(a)
            q[...,2]=y+.15*flex
            return q

        a=np.arange(246)[None,:]*TAU/246
        t=np.linspace(0,1,312)[:,None]
        y=339+(710-339)*t
        grid=pants(y,a*side)
        # A half-waist transitions into the full leg. Faces close only below the rise.
        mesh=net('Fitted snakeskin trouser leg',grid,snake,'legs')
        mesh['GarmentCode panels']=panel_names(blocks['trousers'],label)
        mesh['surfaceProfile']='snakeskin'
        h=np.broadcast_to(y,grid.shape[:2])
        angle=np.broadcast_to(a,grid.shape[:2])
        u=angle+side*.065*np.sin(h*.063+angle*4.9)
        v=h+4*np.sin(angle*5+h*.105)
        diagonal=.74*np.cos(7*u+v*.095)+.61*np.cos(5*u-v*.117)
        rosette=.76+.27*np.tanh((diagonal-.39)*5.9)+.13*np.exp(-((diagonal-.34)/.18)**2)
        row=(h+1.92*np.sin(9*angle+.024*h))/4.16
        u=u*27/TAU
        cell=np.floor(row)
        px=np.mod(u+.5*cell,1)-.5
        py=np.mod(row,1)-.5
        bulge=np.clip(1-((2.0*abs(px))**3.15+(.95*2*abs(py+.13*px*px))**2.15),0,1)**.73
        scales=.56+.8*bulge-.16*np.clip((.17-bulge)*6.5,0,1)
        mauve=np.array([.126,.042,.085])
        color=mauve*(rosette*scales+.094*np.sin(u*71.6+17.4*cell)+.043*rng.normal(0,1,h.shape))[...,None]
        color+=np.maximum(0,bulge-.73)[...,None]*[.044,.022,.044]
        paint(mesh,color,8 if side==1 else 271,694)
        for a0 in (side*pi/2,-side*pi/2):
            y=np.linspace(351 if a0*side>0 else 453,699,131)
            tube('Felled snakeskin seam',pants(y,a0,1.02),.49,seam,'legs',7)
            tube('Fine double topstitch',pants(y,a0+.062,.88),.25,sew,'legs',6)
        for a0 in (0,pi):
            y=np.linspace(344,423 if a0==0 else 416,67)
            tube('Front trouser fly seam' if a0==0 else 'Back rise seam',pants(y,a0,.77),.46,seam,'pelvis',7)
        for j in range(2):
            t=np.linspace(0,1,93)
            phi=side*((.36+j*.099)+(2.39-j*.22)*t)
            y=346+36*t+(46+27*j)*np.sin(pi*t)**.94
            orbit=pants(y,phi,3.84)
            chain('Hip curb chain link',orbit,2.41 if j==0 else 2.57,gold,'legs',33+j*7)
            ball('Hip chain clasp',orbit[0],(3.44,2.78,3.5),gold,'pelvis',17)

        boot_rows=np.asarray(blocks['boot shaft']['rows'],dtype=float)
        boot_rows[:,1]*=side
        a=np.arange(121)[None,:]*TAU/121
        top=677+43*abs(np.cos(a))**3.72+2.5*np.sin(2*a)
        t=np.linspace(0,1,128)[:,None]
        y=top+(800-top)*t
        shaft=section(boot_rows,y,a,.88,1.29)
        buckle_folds = np.exp(-((y-762)/27)**2)*(1.08*np.sin(y*.34+4*a)+.52*np.cos(y*.58-a*9.0))
        shaft[...,0]+=buckle_folds*np.sin(a)
        shaft[...,1]+=buckle_folds*np.cos(a)
        boot=net('Western boot shaft',shaft,boots,'boots',caps=False)
        boot['GarmentCode panels']=panel_names(blocks['boot shaft'],label)
        boot['surfaceProfile']='leather'
        bcolor=(1+.16*np.sin(y*.26+8.6*a)+.075*rng.normal(0,1,y.shape))[...,None]*np.asarray(boots.diffuse_color[:3])
        paint(boot,bcolor,537 if side==1 else 680,690)
        rim=np.vstack((shaft[0],shaft[0,:1]))
        tube('Piped western scallop',rim,1.51,toe,'boots',10)
        tube('Inner boot welt',rim+[0,-.47,1.68],.76,velvet,'boots',8)
        for j in (-1,1):
            a0=j*side*pi/2
            py=np.linspace(697,780,92)
            angle=a0+.23*np.sin((py-698)/9)+.11*np.sin((py-695)/3.71)*np.sin(pi*(py-697)/83)
            ribbon=.035+.19*np.maximum(0,np.sin(pi*(py-697)/83))**1.33
            face=[]
            for u in np.linspace(-1,1,18):
                aa=angle+u*ribbon
                p=section(boot_rows,py,aa,.88,1.29)
                p+=np.c_[1.53*np.sin(aa),1.53*np.cos(aa),0*py]
                face.append(p)
            face=np.array(face)
            net('Gold embroidered serpentine boot wing',face,toe,'boots',wrap=False)
            for trim in (face[0],face[-1]):
                tube('Gold wing couching',trim,.42,braid,'boots',7)
        z=np.linspace(-51,61,92)[:,None]
        outline=[(-51,5,801,804),(-45,14,787,809),(-34,19,774,817),(-20,19,767,825),
                 (-8,18,776,831),(8,20,792,849),(22,21,819,857),(36,23,833,859),
                 (49,20,837,859),(58,14,840,857),(61,.8,846,855)]
        half,upper,lower=np.moveaxis(spline(outline,z),-1,0)
        a=np.arange(88)[None,:]*TAU/88
        d=np.broadcast_to(z,(len(z),a.shape[1]))
        x=side*(105+.064*(d+14))+half*np.sign(np.sin(a))*abs(np.sin(a))**.87
        y=(upper+lower)/2+(lower-upper)/2*np.sign(np.cos(a))*abs(np.cos(a))**.78
        shoe=np.stack((x,d,y),-1)
        vamp=net('Heeled western boot vamp',shoe,boots,'boots')
        vamp['GarmentCode panel']=f'{label} western boot vamp'
        t=np.linspace(0,1,44)[:,None]
        a=np.linspace(pi*.25,pi*1.75,73)[None,:]
        d0=40+9*np.cos(a*1.43)
        d=d0+(61-d0)*t
        half,upper,lower=np.moveaxis(spline(outline,d),-1,0)
        shoe_plate=np.stack((side*(105+.064*(d+14))+(half+.62)*np.sign(np.sin(a))*abs(np.sin(a))**.87,
            d+.37,(upper+lower)/2+(lower-upper+1.45)/2*np.sign(np.cos(a))*abs(np.cos(a))**.78),-1)
        net('Brass toe cap',shoe_plate,toe,'boots',wrap=False)
        tube('Toe cap engraved edge',shoe_plate[0],.79,gold,'boots',8)

        a=np.arange(81)[None,:]*TAU/81
        h=np.linspace(794,864,61)[:,None]
        widths=spline([(794,17,-35,15),(805,15,-33,14),(824,12,-33,10),
                       (852,10,-38,8.2),(864,10,-39,8)],h)
        w,d,r=np.moveaxis(widths,-1,0)
        heel=np.stack((side*(103+.031*(h-793))+w*np.sign(np.sin(a))*abs(np.sin(a))**.48,
              d+r*np.sign(np.cos(a))*abs(np.cos(a))**.43,h+0*a),-1)
        net('Tapered stacked heel',heel,stacked,'boots')
        for cut in (817,836,856):
            row=heel[np.argmin(abs(h[:,0]-cut))]
            tube('Heel leather stack layer',np.vstack((row,row[:1])),.39,sew,'boots',6)

