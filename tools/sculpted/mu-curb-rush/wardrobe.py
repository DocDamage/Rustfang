"""Fit the drafted jersey, shorts and sleeves and sculpt Rush's accessories."""

import json
from math import pi, cos, sin

import numpy as np

from mesh import TAU, ball, guide, material, net, paint, polygon, section, shell, spline, surface, tube


def fingers(side):
    landmarks = [
        [(105,23,457),(103,24,472),(105,25,486),(108,29,494)],
        [(112,20,460),(111,22,479),(114,25,491),(117,28,497)],
        [(118,16,460),(118,18,476),(120,22,488),(122,25,493)],
        [(123,12,455),(124,14,469),(125,18,478),(125,22,484)],
        [(106,26,436),(99,31,448),(94,34,459),(93,37,467)],
    ]
    return [[(side*x,d,y) for x,d,y in path] for path in landmarks]


def digits(x,y,left,top,width,height):
    px = (x-left)/width
    py = (y-top)/height
    outer = [(0,.16),(.095,0),(.398,0),(.49,.16),(.49,.84),(.39,1),(.09,1),(0,.84)]
    inside = (px>.158)&(px<.328)&(py>.192)&(py<.808)
    seven = [(.555,0),(1,0),(1,.146),(.82,.506),(.785,1),(.613,1),(.654,.521),(.819,.195),(.555,.195)]
    return (polygon(px,py,outer)&~inside)|polygon(px,py,seven)


def from_cut(data, name, side):
    block = data['blocks'][name]
    labels = block['panels'][:2] if side == -1 else block['panels'][2:]
    cuts = [np.asarray(data['pattern']['panels'][label]['vertices'])[1:-1] for label in labels]
    y, x, d, shape, arc = np.asarray(block['cuts']).T
    w = sum(cut[:,0] for cut in cuts)/(2*data['cm']*block['halves']*arc)
    measured = block['hem']-sum(cut[:,1]-cut[-1,1] for cut in cuts)/(2*data['cm'])
    assert np.allclose(measured,y)
    return np.c_[measured,x,d,w,w*shape], block['power']


def build(path, skin):
    cut = json.loads(path.read_text())
    rng = np.random.default_rng(1408)
    gold = material('Rush | electric gold trim', 'df9f0f', .68)
    blue = material('Rush | royal blue mesh jersey', '182d88', .77)
    cream = material('Rush | warm white cotton', 'e5dac9', .81)
    dark = material('Rush | white cotton relief shadow', 'b4aa99', .82)
    worn = material('Rush | worn black denim', '393636', .87)
    pocket = material('Rush | worn pocket canvas', '3d3835', .80)
    facing = material('Rush | denim pocket facing', '2d2926', .83)
    stitch = material('Rush | tobacco stitching', 'a88453', .83)
    ivory = material('Rush | ivory embroidery and laces', 'e4daca', .79)
    metal = material('Rush | bright nickel hardware', 'c0b7a9', .27, .80)
    chain_gold = material('Rush | pale gold curb chain', 'd4b577', .25, .82)
    brass = material('Rush | brass cargo snaps', 'b98f4a', .39, .66)
    black = material('Rush | black rubber and webbing', '222221', .79)
    rubber = material('Rush | cream vulcanized foxing', 'd1c3ad', .85)
    sole = material('Rush | dirty rubber outsole', '857364', .88)
    canvas = material('Rush | amber canvas high tops', 'd89a19', .80)
    bevel = material('Rush | ochre canvas panels', 'ac6817', .78)
    nail = material('Rush | nail plate', 'b88671', .6)
    skin_rgb=np.asarray(skin.diffuse_color[:3])
    blue_rgb=np.asarray(blue.diffuse_color[:3])
    cream_rgb=np.asarray(cream.diffuse_color[:3])
    gold_rgb=np.asarray(gold.diffuse_color[:3])

    def tshirt(t,a):
        rows,power = from_cut(cut,'T-shirt',-1)
        theta=abs(np.arctan2(np.sin(a),np.cos(a)))
        top=np.interp(theta,[0,.41,.63,.82,1.12,1.56,2,2.52,pi],[161,155,148,153,171,181,171,152,147])
        y=top+(429-top)*t
        wave=1.7*np.sin(a*7+.044*y)+.8*np.cos(a*11-.051*y)
        grid=section(rows,y,a,power)
        keep = 1.3+7.4*np.clip((y-203)/35,0,1)
        grid += np.stack(np.broadcast_arrays((wave-keep)*np.sin(a),(wave-keep)*np.cos(a),.19*wave),-1)
        return grid

    a=(np.arange(160)*TAU/160)[None,:]
    t=np.linspace(0,1,113)[:,None]
    shirt=tshirt(t,a)
    net('Cotton undershirt',shirt,cream,'torso',caps=False)
    tube('Crewneck rib binding',np.r_[shirt[1],shirt[1,:1]],1.57,cream,'torso')
    tube('Crewneck inner seam',np.r_[shirt[0],shirt[0,:1]],.45,dark,'torso')

    def jersey(t,a):
        rows,power=from_cut(cut,'Jersey',-1)
        theta=abs(np.arctan2(np.sin(a),np.cos(a)))
        top=np.interp(theta,[0,.19,.4,.57,.73,.89,1.14,1.42,1.6,1.82,2.05,2.27,2.49,2.70,pi],
                      [202,193,172,151,150,152,169,207,236,229,189,154,147,153,170])
        y=top+(443-top)*t
        wave=1.17*np.sin(a*7+.045*y)+.88*np.cos(a*13-.04*y)
        wave+=2.48*np.cos(6*a-.49)*np.exp(-((y-390+13*np.sin(a))/47)**2)
        wave+=1.30*np.sin(9*a)*np.exp(-((y-254+12*np.cos(a))/32)**2)
        grid=section(rows,y,a,power)
        ease=1.55+6.5*np.clip((y-370)/67,0,1)
        grid+=np.stack(np.broadcast_arrays((wave+ease)*np.sin(a),(wave+ease)*np.cos(a),.31*wave),-1)
        # A dropped V clears the base T-shirt, while the wide bars sit on the shoulder.
        grid[:,:,1]+=1.32*np.cos(a)*(1-t)
        return grid

    a=(np.arange(351)*TAU/351)[None,:]
    t=np.linspace(0,1,306)[:,None]
    mesh=jersey(t,a)
    obj=net('Jersey',mesh,blue,'torso',caps=False)
    x,d,y=np.moveaxis(mesh,-1,0)
    front=np.cos(a)>0
    gold_bolt=[(4,236),(-12,281),(47,264),(-54,373),(-21,306),(-53,318)]
    rear_bolt=[(65,292),(-23,366),(15,353),(-28,424),(70,349),(47,344)]
    front_print = (digits(x,y,12,208,42,40)|polygon(x,y,gold_bolt))&front
    back_print = digits(-x,y,-44,209,100,96)&~front
    back_bolt = polygon(-x,y,rear_bolt)&~front
    side_distance=abs(np.arcsin(np.cos(a)))
    side_band=side_distance<.093+ .044*np.exp(-((y-247)/54)**2)
    trims=(t<.027)|(t>.967)|side_band
    inner=(t>.027)&(t<.036)|(t>.957)&(t<.967)
    color=np.broadcast_to(blue_rgb,(*x.shape,3)).copy()
    color[front_print|back_print|inner]=cream_rgb
    color[back_bolt|trims]=gold_rgb
    holes=(np.maximum(0,np.sin(y*3.23+np.sin(a*3)*2))*
           np.maximum(0,np.cos(x*2.81+np.rint(y*.58)*pi*.89)))**1.35
    grain=.99-.59*holes+.115*np.cos(a*207-y*1.56)*np.sin(y*.57)+rng.normal(0,.032,x.shape)
    color*=grain[...,None]
    paint(obj,color,10,420)
    obj['surfaceProfile']='sports mesh'
    tube('Gold jersey opening',np.r_[mesh[0],mesh[0,:1]],.92,gold,'torso')
    tube('Jersey hem cord',np.r_[mesh[-1],mesh[-1,:1]],1.12,gold,'torso')
    patch_points=jersey(np.linspace(.895,.933,4)[:,None],np.linspace(.58,.82,8)[None,:])
    patch_points[:,:,1]+=1.2
    net('Woven size patch',patch_points,black,'torso',wrap=False)
    tube('Patch gold overlock',np.r_[patch_points[0],patch_points[1:,-1],patch_points[-1,-2::-1],patch_points[-2::-1,0]],
         .42,stitch,'torso',7)

    for side in (-1,1):
        sleeve,power=from_cut(cut,'Sleeve',side)
        a=np.arange(142)[None,:]*TAU/142
        t=np.linspace(0,1,126)[:,None]
        y=sleeve[0,0]+(sleeve[-1,0]-sleeve[0,0])*t
        grid=section(sleeve,y,a,power,folds=2.3)
        grid[:,:,0]*=side
        grid[:,:,2]-=8.2*np.sin(a)*t**2
        obj=net('Short T-shirt sleeve',grid,cream,'arm',caps=False)
        swatch=695 if side==-1 else 853
        wav=1+.046*np.sin(89*a+.64*y)+.035*np.sin(.92*y-22*a)+rng.normal(0,.022,grid.shape[:2])
        paint(obj,wav[...,None]*cream_rgb,swatch,172)
        obj['surfaceProfile']='cotton'
        tube('Cotton sleeve turned hem',np.r_[grid[-2],grid[-2,:1]],1.02,cream,'arm')
        tube('Cotton sleeve seam',np.r_[grid[-5],grid[-5,:1]],.39,dark,'arm')

        arm=[(246,101,-4,20.7,22),(274,105,-3,20.2,22),(303,106,.4,20.7,22.2),(323,107,3,18.5,18),
             (345,109,6.5,17.1,17.4),(371,111,10,14.5,15),(397,111.3,11,12.6,12),
             (418,110,11.8,10.9,11.6),(428,109.5,12.4,10.5,11.3)]
        a=np.arange(78)[None,:]*TAU/78
        h=np.linspace(246,428,106)[:,None]
        grid=section(arm,h,a,.86)
        flex=np.exp(-((h-302)/42)**2)*np.cos(a-.8)*1.81
        tendon=np.exp(-((h-365)/53)**2)*np.maximum(0,np.cos(3.1*a+.054*h))**5
        grid[:,:,1]+=flex+1.13*tendon
        grid[:,:,0]*=side
        muscle=net('Arm and flexor tendons',grid,skin,'arm')
        swatch=502 if side==-1 else 599
        ton=1+.08*tendon+.044*flex+rng.normal(0,.023,tendon.shape)
        paint(muscle,ton[...,None]*skin_rgb,swatch,305)

        wrist=[(370,111,10,15.1,15.7),(376,111,10,17.2,17.5),(392,111,10.9,16.1,15.8),
               (405,110.5,11.3,14.1,15.3),(417,110.5,11.9,13.6,14),(423,109.7,12.3,12.9,13.5)]
        h=np.linspace(372,423,46)[:,None]
        grid=section(wrist,h,a,.82)
        band=.61*np.sin((h-372)*.825+a+ .27*np.sin(a*3))+.44*np.sin((h-376)*1.7-a)
        grid[:,:,0]=(grid[:,:,0]+band*np.sin(a))*side
        grid[:,:,1]+=band*np.cos(a)
        obj=net('Spiral athletic wrist wrap',grid,cream,'arm')
        paint(obj,(1+.075*band+rng.normal(0,.028,band.shape))[...,None]*cream_rgb,
              710 if side==-1 else 810,314)
        for row in (4,11,19,28,36,43):
            tube('Wrist wrap overlap',np.r_[grid[row],grid[row,:1]],.29,dark,'arm',7)

        palm=[(414,110.5,12.1,10.9,11.55),(430,111.4,14.4,11.3,11.0),
              (447,113.6,15.9,12.1,9.0),(456,114.4,17.7,11.6,7.1),(463,114.2,18.6,9.16,5.6)]
        shell('Palm',[(y,side*x,d,w,f) for y,x,d,w,f in palm],skin,'hands',power=.78,sides=44)
        for i,(label,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(side))):
            strand=guide(path,36)
            t=np.linspace(0,1,36)
            width=np.interp(t,[0,.24,.38,.61,.78,.92,1],[4.2,4,3.91,3.53,3.36,2.76,.65])
            width*=.8 if i==3 else 1.19 if i==4 else 1
            tube(label,strand,width,skin,'hands',14,.40)
            x,d,y=strand[-5]
            ball(label+' nail',(x+side*.26,d-2.5,y+.05),(1.79,.56,2.71),nail,'hands',14)

    def denim(side,y,a):
        rows,power=from_cut(cut,'Cargos',side)
        x,d,w,f=np.moveaxis(spline(rows,y),-1,0)
        t=np.clip((y-476)/52,0,1)
        t=t*t*(3-2*t)
        wave=(2.3*np.cos(a*7+y*.04)+1.15*np.sin(a*13-y*.045))*(.59+.41*t)
        wave+=3.7*np.exp(-((y-485+18*np.sin(a))/35)**2)*np.sin(a*5+.4)
        wave+=2.6*np.exp(-((y-638-10*np.sin(a))/16)**2)*np.cos(a*8+.4)
        sine=np.sign(np.sin(a))*abs(np.sin(a))**power
        cosine=np.sign(np.cos(a))*abs(np.cos(a))**power
        lower=x+(w+wave)*sine
        upper=(x+w+wave)*np.maximum(0,sine)
        px=side*((1-t)*upper+t*lower)
        return np.stack(np.broadcast_arrays(px,d+(f+.71*wave)*cosine,y+.28*wave),-1)

    for side in (-1,1):
        y=np.linspace(405,659,241)[:,None]
        a=np.arange(247)[None,:]*TAU/247
        grid=denim(side,y,a)
        obj=net('Cargos',grid,worn,'legs',caps=False)
        wave=1+.13*np.sin(a*14+.05*y)*np.cos(a*8-.11*y)+.095*np.sin(1.89*y+177*a)+rng.normal(0,.07,grid.shape[:2])
        wave+=.25*np.exp(-((y-637)/10)**2)+.19*np.exp(-((y-486+13*np.sin(a))/28)**2)
        paint(obj,wave[...,None]*np.asarray(worn.diffuse_color[:3]),400 if side==-1 else 674,475)
        obj['surfaceProfile']='denim'
        hem=denim(side,np.array([644.,647.,655.,661.])[:,None],a)+np.stack(
            np.broadcast_arrays(side*1.45*np.sin(a),1.29*np.cos(a),0*a),-1)
        net('Double-fold cargo hem',hem,pocket,'legs',caps=False)
        for line in (0,2):
            tube('Cargo hem lock stitch',np.r_[hem[line],hem[line,:1]],.45,stitch,'legs',8)
        for ang in (.68,.72,1.53,1.59,2.46,2.5):
            seam=denim(side,np.linspace(435,651,145)[:,None],np.array([[ang]]))[:,0]
            seam[:,0]+=side*.82*sin(ang)
            seam[:,1]+=.82*cos(ang)
            tube('Contrast cargo topstitch',seam,.48,stitch,'legs',7)

        # Broad expanding pocket centred on the outer seam, folding over on both sides.
        def pocket_face(ys, aa, lift):
            grid=denim(side,ys,aa)
            margin = np.sin(pi*np.clip((ys-502)/109,0,1))
            bias=lift*(.66+.34*margin)
            grid[:,:,0]+=side*bias*np.sin(aa)
            grid[:,:,1]+=bias*np.cos(aa)
            return grid

        a=np.linspace(.93,2.26,58)[None,:]
        h=np.linspace(510,603,67)[:,None]
        phys=pocket_face(h,a,7.0)
        base=pocket_face(h,a,1.7)
        net('Denim bellows pocket',phys,pocket,'legs',wrap=False)
        for av in (0,-1):
            net('Bellows pocket gusset',np.stack((phys[:,av],base[:,av])),facing,'legs',wrap=False)
        net('Pocket bottom fold',np.stack((phys[-1],base[-1])),facing,'legs',wrap=False)
        tube('Pocket double lock stitch',np.r_[phys[:-2,2],phys[-3,2:-2],phys[-3:1:-1,-3]],.62,stitch,'legs',8)
        flap=pocket_face(np.linspace(502,539,27)[:,None],np.linspace(.84,2.32,55)[None,:],9.5)
        flap[-5:,:,2]+=3*np.sin(np.linspace(0,pi,55))[None,:]
        net('Button cargo flap',flap,facing,'legs',wrap=False)
        tube('Flap edge stitch',np.r_[flap[1],flap[1:-1,-2],flap[-2,-2:1:-1],flap[-2:0:-1,1]],.55,stitch,'legs',8)
        for angle in (1.035,2.135):
            q=pocket_face(np.array([[530.]]),np.array([[angle]]),10.35)[0,0]
            ball('Brass cargo snap',q,(1.6,1.75,2.8),brass,'legs',16)

        calf=[(616,59,-1,34,32),(641,62,-2,27.9,31),(664,63,-1,26.2,28.9),
              (687,64,-1,24.8,25.4),(713,66,-5,20.8,21),(739,66,-5,17.2,19.2),
              (764,68,-8,15.7,19.3),(788,69,-8.5,16.2,18)]
        a=np.arange(73)[None,:]*TAU/73
        h=np.linspace(621,787,96)[:,None]
        grid=section(calf,h,a,.87)
        grid[:,:,0]*=side
        calf_obj=net('Calf anatomy',grid,skin,'legs')
        ton=1+.12*np.exp(-((h-684)/34)**2)*np.cos(a*2-.5)+rng.normal(0,.025,grid.shape[:2])
        paint(calf_obj,ton[...,None]*skin_rgb,710 if side==-1 else 812,375)
        sock=section([(714,66,-5,22.5,23.8),(730,66,-6,21.5,23.0),(745,67,-7,19.7,24.3),
                      (763,68,-8,18.7,22.7),(785,69,-8,18.4,22.3)],np.linspace(715,785,86)[:,None],a,.85)
        sock[:,:,0]*=side
        obj=net('Ribbed athletic sock',sock,cream,'boots')
        sy=sock[:,:,2]
        pigment=np.broadcast_to(cream_rgb,(*sy.shape,3)).copy()
        pigment[(sy>722)&(sy<728)]=gold_rgb
        pigment[(sy>731)&(sy<736)]=blue_rgb
        pigment*= (1-.10*np.maximum(0,np.cos(a*29))**2+rng.normal(0,.028,sy.shape))[...,None]
        paint(obj,pigment,681 if side==-1 else 780,765)
        sneaker(side,canvas,bevel,black,ivory,metal,rubber,sole)

    # Woven lanyard hangs from Rush's left hip in the front reference.
    rows, columns=13,2
    t=np.linspace(0,1,rows*5+1)[:,None]
    across=np.linspace(-1,1,17)[None,:]
    y=437+138*t
    x=57+11*t+3.5*np.sin(t*pi)+9.1*across
    d=44+7.8*np.cos(t*pi*.8)+4.0*np.sin(t*TAU)+1.135*across*np.sin(t*7.2)
    grid=np.stack(np.broadcast_arrays(x,d,y),-1)
    obj=net('Left-hip checker webbing',grid,ivory,'strap',wrap=False)
    check=(np.minimum(columns-1,np.floor((across+1)*columns/2))+
           np.minimum(rows-1,np.floor(t*rows)))%2
    tone=1+.017*np.sin(across*41+t*403)+rng.normal(0,.017,check.shape)
    swatch=np.where(check[...,None]==1,np.asarray(black.diffuse_color[:3]),cream_rgb)*tone[...,None]
    paint(obj,swatch,923,399,False)
    for c in (0,-1):
        tube('Checker webbing edge',grid[:,c],.59,black,'strap',8)
    tube('Checker turned end',grid[-1,:],.78,ivory,'strap',8)

    angle=np.linspace(0,TAU,52)
    for n,(length,width,arc,y0) in enumerate([(39,2.8,68,129),(47,2.9,92,132)]):
        for i,t in enumerate(np.linspace(-pi,pi,length,endpoint=False)):
            x=(33+n*2.9)*sin(t)
            c=cos(t)
            d=-7+(58+n*4.9)*np.sign(c)*abs(c)**.42
            y=y0+(37+n*10)*max(0,cos(t))+.13*arc*abs(sin(t))
            tangent=np.array([(33+n*2.9)*c,-(58+n*4.9)*.42*max(.03,abs(c))**-.58*sin(t),
                              -(37+n*10)*sin(t) if cos(t)>0 else 0])
            tangent/=np.linalg.norm(tangent)
            w=np.array([0.,0.,1.]) if i%2==0 else np.array([sin(t),cos(t),.35])
            w-=tangent*w.dot(tangent)
            w/=np.linalg.norm(w)
            coords=np.array([x,d,y])+3.95*np.cos(angle)[:,None]*tangent+width*np.sin(angle)[:,None]*w
            tube('Interlocked curb chain link',coords,1.17,chain_gold if n==0 else metal,'neck',8)
    plate=np.array([[-5,56,179],[0,57,177],[5,56,180],[4,57,187],[-1,58,191],[-4.6,57,187]])
    surface('Pendant',plate,[(0,1,2,3,4,5)],metal,'neck')
    tube('Pendant rim',np.r_[plate,plate[:1]],.78,metal,'neck',8)


def sneaker(side, canvas, bevel, black, ivory, metal, rubber, sole):
    """Voluminous laced high tops with inset bolt panels, wrapped soles and toe bumpers."""
    a=np.arange(106)[None,:]*TAU/106
    box=[(751,68,-10,11,14),(758,68,-8,20,23),(772,68,-9,23,24),
         (789,69,-8,24,28),(802,72,.5,25.4,36),(812,74,6,27.6,44.5),
         (822,75.6,9,31.15,50.6),(834,76.5,9.5,32,52.5)]
    h=np.linspace(755,834,96)[:,None]
    grid=section(box,h,a,.73)
    grid[:,:,0]*=side
    obj=net('Canvas high-top upper',grid,canvas,'boots',caps=False)
    _,d,y=np.moveaxis(grid,-1,0)
    bolt=[(-26,781),(-2,799),(-1,795),(30,818),(1,810),(7,804),(-30,792)]
    strike=polygon(d,y,bolt)
    color=np.where(strike[...,None],np.asarray(black.diffuse_color[:3]),np.asarray(canvas.diffuse_color[:3]))
    worn=1-.1*np.cos(d*.73+y*.26)*np.sin(y*.63)-.14*np.maximum(0,np.sin(.222*d+.17*y))**5
    paint(obj,color*worn[...,None],408 if side==-1 else 535,765)
    obj['surfaceProfile']='cotton'
    tube('Padded ankle opening',np.r_[grid[1],grid[1,:1]],1.39,black,'boots',9)
    tube('Bound ankle seam',np.r_[grid[12],grid[12,:1]],.49,bevel,'boots',8)
    soles=[(827,76.1,10,31.9,52.5),(831,76.4,10.3,33.2,54),(841,77.2,9.74,33.9,54.6),
           (845,77.2,9.6,33.7,54.5),(849.4,77.1,9.3,32.2,52.6)]
    for name,levels,mat in [('Vulcanized rubber sole',np.linspace(827,846,19),rubber),
                            ('Serrated tread',np.linspace(845,849.7,9),sole)]:
        s=section(soles,levels[:,None],a,.73,folds=.27)
        s[:,:,0]*=side
        net(name,s,mat,'boots',caps=False)
        tube('Foxing tape seam',np.r_[s[-3],s[-3,:1]],.42,bevel,'boots',7)
    t=np.linspace(0,1,49)[:,None]
    a=np.linspace(-.9,.9,52)[None,:]
    h=813+16*t+7.3*abs(np.sin(a))**1.4
    bumper=section(box,np.minimum(h,833.99),a,.73)
    bumper[:,:,0]*=side
    bumper[:,:,1]+=.9*np.cos(a)
    net('Rubber toe cap',bumper,ivory,'boots',wrap=False)
    tube('Toe bumper seam',bumper[0],.70,black,'boots',8)
    for label,tint,aw in [('Eyestay',canvas,.48),('Shoe tongue',bevel,.31)]:
        a=np.linspace(-aw,aw,47)[None,:]
        h=np.linspace(751.9,819,68)[:,None]
        band=section(box,h,a,.77)
        band[:,:,0]*=side
        band[:,:,1]+=3.2 if label=='Eyestay' else 4.3
        net(label,band,tint,'boots',wrap=False)
    for i,y in enumerate(np.linspace(768,815,8)):
        progress=i/7
        eye_base = section(box,np.array([[y,y]]),np.array([[-.398,.398]]),.73)[0]
        eyes=eye_base*[side,1,1]+[0,3.5,0]
        for eye in eyes:
            ball('Nickel eyelet',eye,(2.04,.93,1.93),metal,'boots',14)
            ball('Eyelet hole',eye+[0,.75,0],(.97,.64,.94),black,'boots',10)
        if i<7:
            lower=section(box,np.array([[y+6.71,y+6.71]]),np.array([[-.397,.397]]),.73)[0]
            lower=lower*[side,1,1]+[0,3.6,0]
            for l in (0,1):
                mid=(eyes[l]+lower[1-l])*.5+[0,2.7+.62*l,0]
                tube('Cross-laced cotton',guide([eyes[l],mid,lower[1-l]],18),1.23,ivory,'boots',8)
        else:
            tube('Toe lace bar',guide([eyes[0],(eyes[0]+eyes[1])/2+[0,2.1,0],eyes[1]],22),1.28,ivory,'boots',9)
        if i==0:
            x,d,y=np.mean(eyes,0)+[0,2.0,-.33]
            for s in (-1,1):
                loop=guide([(x,d,y),(x+s*7,d+2,y-4),(x+s*10,d+3,y-3),
                            (x+s*8,d+3,y+2),(x,d,y)],26)
                tube('Lace bow',loop,.91,ivory,'boots',8)
                tail=guide([(x,d,y),(x+s*6,d+3,y+5),(x+s*9,d+2,y+12)],17)
                tube('Free lace end',tail,.80,ivory,'boots',8)

    def panel(h,a,lift):
        coords=section(box,np.array([[h]]),np.array([[a]]),.73)[0,0]
        coords[0]=side*(coords[0]+lift*sin(a))
        coords[1]+=lift*cos(a)
        return coords

    rear=[(772,2.8),(790,2.79),(805,2.91),(822,2.37),(826,2.45),(817,2.87)]
    tube('Contracted heel seam',guide([panel(y,a,1.0) for y,a in rear],57),.57,bevel,'boots',8)
    tongue=[panel(y,a,4.63) for y,a in [(756,-.22),(755,.26),(765,.30),(766,-.29)]]
    surface('Woven high top tongue badge',tongue,[(0,1,2,3)],black,'boots')
