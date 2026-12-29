"""Fit Ash's leatherwork and assemble stitched trim, badges, chains and boots."""

import json

import numpy as np

from anatomy import arm_point
from mesh import TAU, ball, frame, guide, material, net, paint, section, shell, spline, tube
from portrait import bump


def fitted(data, name):
    item = data['fit'][name]
    draft = data['pattern']['panels'][item['names'][0]]
    length = np.array(draft['vertices'][1:-1])[:,0]/data['cm']
    y,x,d,ratio,arc = np.array(item['records']).T
    w = length/arc
    return np.stack([y,x,d,w,w*ratio],axis=-1), item['exponent']


def emboss(obj, grid, mat, swatch, rng, profile, wraps=True):
    xx, dd, yy = np.moveaxis(grid,-1,0)
    grain = .13*np.sin(.17*xx-.19*dd+.12*yy)*np.cos(.24*yy+.2*dd)
    grain += .055*np.sin(1.8*xx+2.3*yy+3.9*dd)+rng.normal(0,.093,xx.shape)
    colour = np.array(mat.diffuse_color[:3])*(1+grain[...,None])
    colour += np.maximum(0,np.cos(.063*yy+.17*xx)*np.cos(.102*dd+.086*yy)-.76)[...,None]*[.049,.037,.032]
    paint(obj, colour, *swatch, wrap=wraps)
    obj['surfaceProfile'] = profile


def path_in_plane(cx, cz, y, width, height, roundness=.14, steps=40):
    a = np.linspace(0,TAU,steps)
    x = cx+.5*width*np.sign(np.cos(a))*abs(np.cos(a))**roundness
    h = y+.5*height*np.sign(np.sin(a))*abs(np.sin(a))**roundness
    return np.c_[x,np.full_like(x,cz),h]


def ribbon(name, path, width, cloth, part, thickness=.0018, outward=(0,1,0)):
    path = np.asarray(path)
    tangent = np.gradient(path,axis=0)
    across = np.cross(np.broadcast_to(outward,path.shape),tangent)
    across /= np.linalg.norm(across,axis=1)[:,None]
    width = np.broadcast_to(width,(len(path),))
    sweep = np.linspace(-.5,.5,8)
    points = path[:,None]+width[:,None,None]*across[:,None]*sweep[None,:,None]
    points += .41*np.cos(sweep*3)[None,:,None]*np.asarray(outward)
    obj = net(name, points, cloth, part, wrap=False)
    backing = obj.modifiers.new('Turned edge thickness','SOLIDIFY')
    backing.thickness = thickness
    return points[:,0], points[:,-1]


def band(name, shape, y, width, material, line, part):
    t = np.arange(56)*TAU/56
    belt = net(name, np.array([shape(y+dy,t,2.7) for dy in np.linspace(-width/2,width/2,7)]),
               material,part,caps=False)
    belt.modifiers.new('Grain and backing','SOLIDIFY').thickness = .0027
    a = np.linspace(0,TAU,57)
    for dy in (-.41*width,.41*width):
        tube('Rolled belt edge',shape(y+dy,a,3.4),.53,line,part,7)


def build(pattern_path,skin):
    data = json.loads(pattern_path.read_text())
    vest = material('Ash | worn lambskin', '352d2c', .76, coat=.022)
    lapel_mat = material('Ash | bound leather piping', '453732', .69, coat=.023)
    shirt = material('Ash | dark ribbed underlayer', '242020', .88)
    trousers = material('Ash | brown black hide', '38302e', .75)
    boot = material('Ash | greasy black footwear', '3b302c', .52, coat=.091)
    rubber = material('Ash | dark rubber heels', '272225', .87)
    buckle_mat = material('Ash | worn nickel steel', 'a59784', .34, .77)
    bright = material('Ash | chain highlights', 'a9a49a', .35, .77)
    pewter = material('Ash | oxidized chain', '756b62', .42, .73)
    dark = material('Ash | recessed eyelets', '252124', .65, .35)
    strap = material('Ash | black harness leather', '332729', .59, coat=.1)
    maroon = material('Ash | garnet belt leather', '672830', .61, coat=.05)
    braid = material('Ash | aged warm grey stitching', '807167', .76)
    seam = material('Ash | dull leather stitching', '60554d', .81)
    embroidery = material('Ash | unbleached embroidered thread', 'c0ad93', .84)
    red_thread = material('Ash | garnet embroidered accents', '752e3a', .85)
    sash = material('Ash | frayed wine-dyed cotton', '5e192a', .91)
    rng = np.random.default_rng(4337)
    for mat,scale,magnitude in [(vest,420,.00052),(lapel_mat,530,.00039),(trousers,408,.00043),
                                (boot,416,.00051),(sash,580,.00032),(shirt,862,.00064)]:
        bump(mat,scale,magnitude,.38,(1.3,1.2,.9))

    nrows, vf = fitted(data,'Panelled waistcoat')
    yoke_rows, yp = fitted(data,'Trouser yoke')
    legs, lp = fitted(data,'Slim trouser leg')

    def ease(y, ys, vals):
        return np.interp(y,ys,vals)

    def leather(y,a,lift=0):
        pull = 1.65*np.sin(.106*y+7*a)+.89*np.sin(.141*y-5*a)
        return section(nrows,y,a,vf,.38)+np.stack(np.broadcast_arrays(
            (pull+lift)*np.sin(a),(pull+lift)*np.cos(a),.32*pull+0*a),axis=-1)

    def edge(y, back=False):
        if back:
            return ease(y,[169,179,191,206,234,253,273,393],
                        [2.42,1.88,1.63,1.87,1.96,1.74,np.pi/2,np.pi/2])
        return ease(y,[169,179,191,207,228,249,270,393],
                    [.95,1.23,1.50,1.22,1.15,1.32,np.pi/2,np.pi/2])

    def cut(y):
        return ease(y,[169,180,196,214,230,248,269,393],[.87,.63,.44,.36,.28,.16,.016,.016])

    t = np.linspace(0,1,103)[:,None]
    a = np.arange(94)[None,:]*TAU/94
    opening = 171+48*np.maximum(np.cos(a),0)**6
    base = section([(169,0,-8,29,34.5),(177,0,-7,48,41),(191,0,-6,77,51),
                    (209,0,-4,91,56),(236,0,0,91,54.8),(260,0,-1,88,53.5),
                    (322,0,-1,77,46.5),(393,0,-3,83,51)],opening+t*(393-opening),a,.90,.14)
    under = net('Sewn sleeveless undershirt',base,shirt,'torso',caps=False)
    under['surfaceProfile'] = 'knit'

    for side in (-1,1):
        y = np.linspace(169,393,138)[:,None]
        t = np.linspace(0,1,99)[None,:]
        for back in (False,True):
            a = side*(edge(y,True)+(np.pi-edge(y,True))*t if back else cut(y)+(edge(y)-cut(y))*t)
            grid = leather(y,a)
            body = net('Fitted rear vest panel' if back else 'Fitted front vest panel',grid,vest,'torso',wrap=False)
            body.modifiers.new('Paired garment backing','SOLIDIFY').thickness = .00165
            emboss(body,grid,vest,(551+(110 if side>0 else 0),170+(145 if back else 0)),
                   rng,'leather',False)
            boundary = np.concatenate([grid[0],grid[1:,-1],grid[-1,-2::-1],grid[-2:0:-1,0],grid[0,:1]])
            tube('Vest sewn facing',boundary,.69,seam,'torso',7)
            if not back:
                panel_y = np.linspace(176,264,38)
                inner = side*cut(panel_y)
                shoulder = leather(panel_y,inner+.048*side,2.16)
                edge_a, edge_b = ribbon('Folded lapel',shoulder,np.interp(panel_y,[176,204,234,264],[11,21,14,4]),
                                         lapel_mat,'torso')
                tube('Lapel saddle stitch',edge_a,.56,braid,'torso',6)
                tube('Lapel edge binding',edge_b,.69,strap,'torso',7)
                tube('Vest princess seam',leather(panel_y+115,side*.64,1.74),.62,seam,'torso',6)
        path_y = np.linspace(189,381,40)
        harness = leather(path_y,side*np.interp(path_y,[189,221,250,290,345,381],[.72,.63,.52,.47,.45,.44]),3.3)
        edges = ribbon('Long chest harness',harness,15.5,strap,'torso',thickness=.0032)
        for path in edges:
            tube('Harness topstitch',path,.49,braid,'torso',7)

    def metal_fastener(name,x,d,y,width,height,part,rotate=0):
        path = path_in_plane(x,d,y,width,height)
        if rotate:
            horizontal,vertical = (path[:,0]-x).copy(),(path[:,2]-y).copy()
            path[:,0] = x+horizontal*np.cos(rotate)-vertical*np.sin(rotate)
            path[:,2] = y+vertical*np.cos(rotate)+horizontal*np.sin(rotate)
        tube(name,path,1.26 if width<22 else 1.61,buckle_mat,part,8)
        pin = np.array([[-width*.53,0,0], [width*.43,.7,0]])
        pin[:,0] *= np.cos(rotate)
        pin[:,2] = pin[:,0]*np.tan(rotate)
        tube('Buckle tongue',pin+[x,d+.47,y],.82,pewter,part,8)

    for y in (272,303,334,363):
        width=np.interp(y,[270,365],[46,34])
        path_x=np.linspace(-width,width,33)
        a=np.arcsin(path_x/np.interp(y,nrows[:,0],nrows[:,3]))
        point=leather(y,a,6.4)
        point[:,2] += .00155*point[:,0]**2
        edges=ribbon('Waistcoat cross straps',point,12.1,strap,'torso',thickness=.0029)
        for path in edges:
            tube('Cross strap stitch',path,.46,braid,'torso',6)
        q=point[len(point)//2]
        metal_fastener('Horizontal harness clasp',*q,14.6,11.1,'torso')
        for s in (-1,1):
            i=4 if s<0 else -5
            ball('Harness fastener',point[i]+[0,1.05,0],(1.8,1.2,1.8),pewter,'torso',11)
    for side in (-1,1):
        q=leather(228,side*.64,6.2)
        metal_fastener('Baldric adjustment buckle',*q,22.2,11.3,'torso',side*.27)
        for y in (205,248,285,321,354):
            q=leather(y,side*np.interp(y,[190,230,380],[.70,.59,.47]),5.0)
            ball('Baldric rivet',q,(1.62,1.19,1.62),buckle_mat,'torso',11)

    # Neck chains rest clear of the chest and end at a small tracery pendant.
    for depth,bottom in [(2.6,203),(4.5,222),(5.2,237)]:
        a=np.linspace(-1,1,47)
        path=np.c_[31*a,24+34*(1-a*a)+depth,bottom-(bottom-175)*abs(a)**1.55]
        tube('Fine neck chain',path,.72,pewter,'neck',8)
    pendant = (0,63.2,232)
    tube('Pointed oval pendant bezel',path_in_plane(*pendant,13,17,roundness=.95),.91,buckle_mat,'torso',8)
    for x in (-2.7,0,2.7):
        tube('Pendant tracery',guide([(x*.70,64.0,239),(x,64.1,232),(x*.60,64,225)],12),.50,bright,'torso',6)

    def rear(x,y,raise_=0):
        w = spline(nrows,y)[...,2]
        return leather(y,np.pi-np.arcsin(np.clip(x/w,-.94,.94)),raise_+1.7)

    # The stitched rose window follows the curvature of the leather back.
    center_y=250
    a=np.linspace(0,TAU,110)
    for w,h,r,mat in [(69.5,67.2,1.21,embroidery),(65.8,63.3,.71,braid),
                       (14.3,14.4,.93,embroidery),(8.6,8.7,.73,braid)]:
        tube('Rose window embroidered border',rear(w*np.sin(a),center_y+h*np.cos(a),2),r,mat,'torso',7)
    for petal in range(8):
        tip=petal*TAU/8
        t=np.linspace(0,1,45)
        radial=13+52*np.sin(t*np.pi)**.84
        phase=tip+np.sin(t*TAU)*(.24+.12*np.sin(t*np.pi))
        path=rear(radial*np.sin(phase),center_y+radial*np.cos(phase),2.2)
        tube('Raised rose petal embroidery',path,1.17,embroidery,'torso',7)
        t=np.linspace(.13,.87,27)
        radial=19+35*np.sin(t*np.pi)**.86
        path=rear(radial*np.sin(tip+.111*np.sin(t*TAU)),center_y+radial*np.cos(tip+.111*np.sin(t*TAU)),1.8)
        tube('Garnet inset embroidery',path,.86,red_thread,'torso',7)
        angle=tip+np.pi/8
        for radius in (31,48,59):
            x=radius*np.sin(angle)
            y=center_y+radius*np.cos(angle)
            ball('Rose window stitch knot',rear(x,y,2.5),(1.35,.78,1.35),braid,'torso',10)
    for side in (-1,1):
        edge_points=guide([(side*50,0,295),(side*31,0,312),(side*15,0,328),(side*6,0,348),(0,0,379)],43)
        tube('Rose window gothic spur',rear(edge_points[:,0],edge_points[:,2],2),.93,embroidery,'torso',7)
        edge_points=guide([(side*2,0,368),(side*9,0,351),(side*12,0,338),(side*19,0,327)],28)
        tube('Rose window branch stitch',rear(edge_points[:,0],edge_points[:,2],1.45),.72,braid,'torso',6)
    knots = np.linspace(321,381,21)
    for y in knots:
        tube('Decorative stem stitches',rear(np.array([-2.7,2.7]),np.array([y,y+2]),1.85),
             .55,braid,'torso',6)

    def hips(y,a,lift=0):
        p=section(yoke_rows,y,a,yp,1.55)
        return p+lift*np.stack(np.broadcast_arrays(np.sin(a),np.cos(a),0*a+0*y),axis=-1)

    a=np.arange(188)[None,:]*TAU/188
    yy=np.linspace(382,450,93)[:,None]
    grid=hips(yy,a)
    pants=net('Pant seat and fly',grid,trousers,'torso',caps=False)
    emboss(pants,grid,trousers,(10,654),rng,'leather')
    yy=np.linspace(413,481,24)
    fly=hips(yy,0,1.2)
    fly[:,0]+=4.1*np.sin(np.pi*(yy-413)/68)
    fly[:,1]*=1-.34*np.clip((yy-451)/42,0,1)
    tube('Button fly stitching',fly,.71,seam,'torso',7)

    band('Double-layer black waist belt',hips,404,22,strap,braid,'torso')
    band('Garnet keeper belt',hips,385,11,maroon,seam,'torso')
    metal_fastener('Wide front lock buckle',0,63.4,405,27,25,'torso')
    for a_ in np.linspace(-2.92,2.92,16):
        q=hips(404,a_,3.8)
        ball('Belt punched eyelet',q,(1.62,1.19,1.58),buckle_mat,'torso',11)
        ball('Dark eyelet bore',hips(404,a_,4.67),(1.02,.88,.98),dark,'torso',10)
    for side in (-1,1):
        y=np.linspace(421,458,31)
        pocket=hips(y,side*np.linspace(.78,1.05,31),3.15)
        tube('Front coin and hip pocket opening',pocket,.85,braid,'torso',7)
        rear_welt=hips(np.linspace(431,437,30),np.pi-side*np.linspace(.3,1.03,30),3.30)
        tube('Rear welt pocket stitching',rear_welt,.83,braid,'torso',7)
        for x,y,d in [(23,417,58),(91,438,25),(29,417,-60),(87,443,-30)]:
            tube('Chain corner snap ring',path_in_plane(side*x,d,y,7.0,10.1,roundness=.85),
                 1.01,buckle_mat,'torso',7)
        y=np.linspace(412,724,101)
        a=np.linspace(-1,1,31)
        x=side*(82+24*np.sin((y-412)*np.pi/450))
        d=-11-17*np.sin((y-412)*.009)+7*np.sin((y-408)*.028)
        width=np.interp(y,[412,482,558,674,725],[9.3,11.4,7.8,5.4,2.6])
        grid=np.stack([x[:,None]+side*(width[:,None]*a+.97*np.sin(y[:,None]*.16+a*6)),
                       d[:,None]+3.4*np.cos(a*5+y[:,None]*.074),
                       y[:,None]+np.maximum(0,(y[:,None]-688)/36)*11*np.cos(4*a)],axis=-1)
        trim=net('Tailored scarlet waist hanging',grid,sash,'sash',wrap=False)
        emboss(trim,grid,sash,(460 if side<0 else 514,693),rng,'knit',False)
        trim.modifiers.new('Frayed wool thickness','SOLIDIFY').thickness=.00087
        for a_ in (1,6,12,18,23,29):
            q=grid[-1,a_]
            tube('Frayed garnet hanging fibers',guide([q,q+[.56,-.5,4.3],q+[1.1,-1.2,9.0]],8),
                 np.linspace(.47,.07,8),sash,'sash',5)

        # Link geometry alternates its plane and independently shades worn and oxidized faces.
        for rearward in (False,True):
            zsign=-1 if rearward else 1
            for chain_index in range(2 if not rearward else 1):
                p=guide([(side*(23 if not rearward else 29),zsign*60,420),
                         (side*(48+9*chain_index),zsign*66,453+28*chain_index),
                         (side*(75+10*chain_index),zsign*52,465+49*chain_index),
                         (side*93,zsign*26,440)],18+4*chain_index)
                up,w=frame(p)
                tangent=np.gradient(p,axis=0)
                tangent/=np.linalg.norm(tangent,axis=1)[:,None]
                a=np.linspace(0,TAU,15)
                for j,q in enumerate(p):
                    direction=up[j] if j%2 else w[j]
                    span=5.1 if chain_index else 4.4
                    links=q+span*np.cos(a)[:,None]*tangent[j]+2.88*np.sin(a)[:,None]*direction
                    tube('Oval pewter waist chain links',links,.68 if chain_index else .58,
                         bright if j%4 else pewter,'chain',6)
    boots(legs, lp, hips, boot, rubber, maroon, strap, braid, pewter, buckle_mat,
          metal_fastener, emboss, rng, trousers)

    for side in (-1,1):
        def cuff(y,a,raise_=0):
            return arm_point(y,a,side,raise_)
        for y,width in [(456,15),(477,16)]+([(292,14)] if side>0 else []):
            band('Studded arm band',cuff,y,width,strap,braid,'arm')
            for a in np.arange(13)*TAU/13:
                point=cuff(y,a,3.57)
                ball('Cuff domed rivets',point,(1.56,1.57,1.56),buckle_mat,'arm',10)


def boots(rows, power, hips, leather, rubber, red, black, seam, pewter, steel, buckle, emboss, rng, trousers):
    uppers = [(752,79,-5,30,32),(776,81,-7,30,32),(800,81,-7,28,30),
              (820,82,-8,27,28),(845,83,-6,25,26),(866,85,-3,24,26),
              (886,87,2,25,32),(901,87,9,27,39),(919,89,23,29,54),
              (936,89,31,32,62),(950,90,30,32,64),(957,90,29,32,65)]
    sole = [(946,90,29,31,64),(951,90,28,32,66),(958,90,28,32,67),(963,90,27,31,66)]
    heel = [(939,87,-20,28,24),(946,87,-21,28,24),(955,88,-21,28,24),
            (968.7,88,-20,27,24)]
    for side in (-1,1):
        def leg(y,a,lift=0):
            p=section(rows,y,a,power,.34)
            bend=0
            for k,(center,weight,width) in enumerate([(581,.82,5.5),(629,1.36,4.3),(652,2.20,5.8),
                                                      (673,1.86,5.1),(706,1.12,4.5),(739,1.12,4.5)]):
                crease=y-center-9*np.sin(a+1.58*k+.47*side)-3.6*np.sin(a*2.3)
                amplitude=weight*(.36+.64*np.cos(a*.5+.67*k)**2)
                bend+=amplitude*(np.exp(-(crease/width)**2)-.53*np.exp(-((crease+4.4)/(width*.53))**2))
            p[...,0]=(p[...,0]+(lift+bend)*np.sin(a))*side
            p[...,1]+=(lift+bend)*np.cos(a)
            return p

        def boot(y,a,lift=0):
            p=section(uppers,y,a,.85,1.05)
            fold=np.exp(-((y-867)/67)**2)*np.exp(-((a+np.pi)%TAU-np.pi)**2/2.3)
            wave=.42*np.sin(y*.24+2.4*a)+.38*np.sin(y*.35-6*a)
            p[...,0]=side*(p[...,0]+lift*np.sin(a))
            p[...,1]+=lift*np.cos(a)+2.5*fold*wave
            return p

        a=np.arange(188)[None,:]*TAU/188
        y=np.linspace(450,rows[-1,0],190)[:,None]
        grid=leg(y,a)
        boundary=hips(450,side*a[0])
        # Split the closed yoke into two cuffs at a shared U-shaped inseam.
        inner=a[0]>np.pi
        boundary[inner,0]=0
        d0=hips(450,0)[1]
        d1=hips(450,np.pi)[1]
        boundary[inner,1]=(d0+d1)*.5+(d0-d1)*.5*np.cos(a[0,inner])
        boundary[inner,2]=450+39*np.sin(a[0,inner]-np.pi)**.65
        weight=1-np.clip((y-450)/72,0,1)**1.2
        garment=grid+(boundary[None,:,:]-grid[0:1])*weight[...,None]
        garment[...,2]=grid[...,2]+(boundary[None,:,2]-grid[0:1,:,2])*weight
        pant=net('Fitted leather trouser leg',garment,trousers,'legs',caps=False)
        emboss(pant,garment,trousers,(10 if side<0 else 208,755),rng,'leather')
        ys=np.linspace(444,769,82)
        for a_ in (.94,1.51,3.85):
            tube('Thigh and shin double needle seam',leg(ys,a_,1.03),.68,seam,'legs',7)
        for y,h,slope in [(556,16.8,-.22)] + ([(590,14.5,-.17)] if side<0 else []):
            def diagonal(yy,a,lift=0):
                return leg(yy+slope*26*np.sin(a),a,lift)
            band('Red leather thigh strap',diagonal,y,h,red,seam,'legs')
            at=diagonal(y,.45,4.1)
            buckle('Thigh buckle',*at,15,13.2,'legs',side*.22)
            for a in np.linspace(-1.22,.05,5):
                at=diagonal(y,a,3.8)
                ball('Thigh eyelet',at,(1.34,1.04,1.37),steel,'legs',10)

        yy=np.linspace(752,957,130)[:,None]
        a=np.arange(154)[None,:]*TAU/154
        grid=boot(yy,a)
        upper=net('Tall fitted boot and rounded toe',grid,leather,'boots')
        emboss(upper,grid,leather,(505 if side<0 else 670,383),rng,'leather')
        for pieces,label in [(sole,'Stitched low profile boot sole'),(heel,'Separate cuban heel')]:
            h=np.linspace(pieces[0][0],pieces[-1][0],18)[:,None]
            angle=np.arange(60)[None,:]*TAU/60
            points=section(pieces,h,angle,.71,.12)
            points[...,0]*=side
            if label.startswith('Stitched'):
                points[...,2]-=4.25*np.maximum(np.cos(angle),0)**5
            net(label,points,rubber,'boots')
        for y,height in [(752.5,16),(805,16),(846,14),(880,13.5),(913,15.5)]:
            band('Boot wrap strap',boot,y,height,red if y<760 else black,seam,'boots')
            at=boot(y,.36 if y<862 else .61,4.3)
            buckle('Nickel boot strap buckle',*at,17.2,13.4,'boots',side*(.09 if y<866 else -.32))
            for a in np.linspace(-.73,-.16,3):
                p=boot(y,a,3.9)
                ball('Boot strap eyelet',p,(1.28,1,1.32),pewter,'boots',10)
        yy=np.linspace(758,937,67)
        tube('Boot leather quarters seam',boot(yy,2.83,1.07),.71,seam,'boots',7)
        tube('Boot enclosed front seam',boot(yy,.18,1.21),.69,seam,'boots',7)
        a=np.linspace(-1.3,1.3,67)
        tube('Boot toe cap stitch',boot(932+8.4*np.sin(a*.72)**2,a,1.47),.55,seam,'boots',6)
        a=np.linspace(0,TAU,82)
        p=boot(949,a,1.12)
        tube('Welt edge cord',p,.83,seam,'boots',6)
