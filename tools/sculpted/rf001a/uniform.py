"""Fit RF001A's sewn uniform and individually model its duty equipment."""
import json
from math import pi

import numpy as np
import OpenImageIO as oiio

from mesh import TAU, ball, guide, linear, material, net, paint, section, shell, spline, surface, tube
from portrait import smooth
from rig import fingers


def rgb(color):
    return linear(np.array(list(bytes.fromhex(color)))/255)


def weave(color,q,rng):
    x,d,y=np.moveaxis(q,-1,0)
    yarn=1+.086*np.cos(4.2*x-3.3*d+.45*y)+.061*np.sin(.66*x+2.23*d+4.75*y)
    wash=.10*np.cos(.121*y+.067*x)*np.sin(.14*d)+.044*np.cos(.62*x+.34*d+.38*y)
    return (yarn+wash+rng.normal(0,.052,x.shape))[...,None]*rgb(color)


def close(points):
    return np.vstack([points,points[:1]])


def raised_box(name,point,dimensions,mat,part,angle=0,rounding=1.5):
    w,d,h=dimensions
    x,z,y=point
    raw=np.array([[-w,-d,-h],[w,-d,-h],[w,d,-h],[-w,d,-h],[-w,-d,h],[w,-d,h],[w,d,h],[-w,d,h]])/2
    raw[:,:2]=raw[:,:2]@np.array([[np.cos(angle),np.sin(angle)],[-np.sin(angle),np.cos(angle)]])
    faces=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
    obj=surface(name,raw+[x,z,y],faces,mat,part)
    mod=obj.modifiers.new('Rounded stitched casing','BEVEL');mod.width=rounding*.002047;mod.segments=3
    mod=obj.modifiers.new('Recovered panel normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return obj


def uniform_shirt(block,m,rng):
    rows=block['rows']
    h=np.linspace(rows[0][0],rows[-1][0],250)[:,None]
    t=np.linspace(0,1,312)[None,:]
    cut=np.interp(h,np.array(rows)[:,0],block['opening'])
    a=cut+t*(TAU-2*cut)
    q=section(rows,h,a,.94,1.19)
    x,d,y=np.moveaxis(q,-1,0)
    d+=1.52*np.sin(8*a+.13*y)*smooth(233,348,y)
    shirt=net('Patrol shirt | woven navy shell',q,m['navy'],'torso',wrap=False)
    paint(shirt,weave('333a50',q,rng),490,291,wrap=False)
    shirt['GarmentCode panels']=', '.join(block['panels'])
    shirt['surfaceProfile']='navy uniform twill'
    for s in (1,-1):
        seam=section(rows,np.linspace(175,350,92),s*np.linspace(.24,.028,92),.94)
        seam[:,1]+=.52
        tube('Patrol shirt | placket and button stand',seam,.58,m['navy_edge'],'torso',sides=7)
        outline=np.array([[8,32,150],[22,28,145],[32,36,154],[39,43,162],[23,53,179],
                          [13,46,166],[8.8,39,158]])
        outline[:,0]*=s
        edge=close(outline)
        center=np.array([s*21,44,160])
        collar=surface('Patrol shirt | turned collar leaf',np.vstack([edge,center]),[(i,i+1,8) for i in range(7)],
                       m['navy_edge'],'torso')
        collar['GarmentCode panel']=('Left' if s>0 else 'Right')+' collar leaf'
        bevel=collar.modifiers.new('Interfaced collar thickness','SOLIDIFY');bevel.thickness=.00180
        tube('Patrol shirt | collar sewn edge',edge,.29,m['navy_thread'],'torso',sides=7,closed=True)
        fold=guide([(s*8,32,150),(s*13,35.5,150),(s*24,34.2,150),(s*32,36.4,154)],41)
        tube('Patrol shirt | folded collar stand',fold,.63,m['navy_edge'],'torso',sides=8)
    for y in (198,225,257,293,325,341):
        d=section(rows,y,0,.94)[1]
        ball('Patrol shirt | navy shank button',(0,d+1.05,y),np.array([2,1,2]),m['snap'],'torso',sides=18)


def arms(block,m,skin,rng,index,s):
    def sleeve(y,t,off=0):
        q=section(block['rows'],y,t,.89,.92)
        q[...,0]=s*(q[...,0]+off*np.sin(t))
        q[...,1]+=off*np.cos(t)
        q[...,2]-=5.2*np.sin(t)*smooth(199,270,y)
        return q

    y=np.linspace(175,270,107)[:,None]
    a=np.arange(117)[None,:]*TAU/117
    q=sleeve(y,a)
    obj=net('Patrol shirt | navy sleeve and folded hem',q,m['navy'],'arm',caps=False)
    paint(obj,weave('333a50',q,rng),821,249+129*index)
    obj['GarmentCode panels']=', '.join(block['panels'][2*index:2*index+2])
    obj['surfaceProfile']='navy uniform twill'
    tube('Patrol shirt | bound sleeve cuff',close(q[-1]),.77,m['navy_edge'],'arm',sides=8,closed=True)
    track=np.linspace(0,TAU,115)
    tube('Patrol shirt | cuff lock stitch',sleeve(np.full_like(track,264),track,.5),.26,m['navy_thread'],'arm',sides=6,closed=True)
    u=np.linspace(-1,1,55)[None,:]; v=np.linspace(0,1,63)[:,None]
    a=.91+(.48-.18*v**2)*u
    y=202+y_variation(v,u)
    shield=sleeve(y,a,1.27)
    colors=np.broadcast_to(rgb('23344d'),shield.shape).copy()
    outline=(abs(u)>.86)|(v<.07)|(v>.94-0.14*abs(u))
    wings=(abs(u)<.38+v*.10)&(abs(v-(.40+.24*abs(u)))<.043)
    arms_cross=(abs(u)<.43)&(abs(v-(.65-.25*abs(u)))<.041)
    badge=outline|wings|arms_cross
    colors=np.where(badge[...,None],rgb('bf9743'),colors)
    obj=net('Patrol shirt | stitched city shield patch',shield,m['navy'],'arm',wrap=False)
    paint(obj,colors,948,246+74*index,wrap=False)
    outline=np.vstack([shield[0],shield[1:,-1],shield[-1,-2::-1],shield[-2::-1,0]])
    tube('Patrol shirt | embroidery edge gold braid',outline,.28,m['metal_gold'],'arm',sides=6,closed=True)

    p=[(245,106,-4,18,24),(265,113,-3,19.5,23),(283,118,-4,18.5,20),
       (308,123,-4,16.9,17.3),(330,128,-3.1,18.8,20.5),(354,135,-1.1,18.1,19.1),
       (380,141,1,15.8,15.5),(408,146,4,13,13.1),(433,148,6.3,11.9,12.0),(447,148,8.8,12.5,11.5)]
    h=np.linspace(p[0][0],p[-1][0],118)[:,None]
    a=np.arange(116)[None,:]*TAU/116
    q=section(p,h,a,.91)
    x,d,y=np.moveaxis(q,-1,0)
    x*=s
    d+=1.3*np.cos(2.9*a+.037*y)*np.exp(-((y-353)/36)**2)
    pigments=np.array(skin.diffuse_color[:3])*(.88+.12*np.cos(a)+.055*np.cos(.16*y+5*a)+rng.normal(0,.034,x.shape))[...,None]
    limb=net('Arm | biceps, elbow and forearm flexors',q,skin,'arm')
    limb['surfaceProfile']='skin pores'
    paint(limb,pigments,748+126*index,555)
    if s>0:
        ring=section(p,np.full(102,431),np.linspace(0,TAU,102),.91)
        tube('Watch | black duty watch band',ring,1.65,m['rubber'],'arm',sides=8,closed=True)
        ball('Watch | knurled bezel',(147,20,431),np.array([7.2,1.65,7.1]),m['metal'],'arm',sides=26)
        ball('Watch | dark dial and glass',(147,21.6,431),np.array([5.46,.68,5.35]),m['carrier'],'arm',sides=24)
        tube('Watch | hands on face',[(147,22.34,427),(147,22.38,431),(151.1,22.33,432.5)],.24,m['metal'],'arm',sides=6)
    palm_rows=[(431,148,6.2,11.9,12),(448,148.6,8.5,12.3,12.3),(465,151.2,10.8,13.1,11.6),
               (477,151.5,13.1,12.4,10.2),(487,152,13.6,9.1,8)]
    q=section(palm_rows,np.linspace(431,487,72)[:,None],np.arange(73)[None,:]*TAU/73,.85,.64)
    q[:,:,0]*=s
    net('Palm | anatomical thumb mound and dorsal planes',q,skin,'hands')
    for digit,curve in zip(('Index','Middle','Ring','Little','Thumb'),fingers(s)):
        p=guide(curve,40)
        t=np.linspace(0,1,len(p))
        thickness=np.interp(t,[0,.18,.49,.73,.92,1],[5.2,4.8,4.2,3.77,3.3,.77])
        thickness*=.85 if digit=='Little' else 1.06 if digit=='Thumb' else 1
        tube(f'{digit} | flexible phalanges',p,thickness,skin,'hands',sides=16)
        ball(f'{digit} | natural nail',p[-5]+[0,-2.7,-.6],np.array([1.85,.51,2.74]),m['nail'],'hands',sides=19)
        for j in (14,26):
            x,d,y=p[j]
            tube(f'{digit} | knuckle fold',guide([(x-1.75,d+2.3,y-.5),(x,d+3.4,y),(x+1.75,d+2.8,y+.5)],18),
                .135,m['skin_seam'],'crease',sides=6)


def y_variation(v,u):
    return 35*v+3.4*v*np.abs(u)**2+1.4*np.sin(pi*u)


def plate_carrier(m,rng):
    rows=[(168,0,-8,43,43),(188,0,-8,58,54),(212,0,-7,66,66),(237,0,-6,71,69),
          (262,0,-7,73,67),(288,0,-7,73,62),(313,0,-7,70,57),(329,0,-7,65,54)]
    h=np.linspace(168,329,119)[:,None]; t=np.linspace(-1,1,120)[None,:]

    def field(sign,u,y,off=0):
        w=spline(rows,y)[...,2]
        radius=spline(rows,y)[...,3]*(1 if sign>0 else .89)
        center=spline(rows,y)[...,1]
        x=w*u
        bulge=2.7*np.exp(-((y-226)/50)**2)*(1-u*u)
        d=center+sign*(radius*(1-.26*u*u)+off+bulge)
        return np.stack(np.broadcast_arrays(x,d,y),-1)

    for i,s in enumerate((1,-1)):
        y=h+9.1*(1-abs(t)**2)*smooth(218,168,h)+12.1*abs(t)**4*smooth(216,177,h)
        y-=7.2*abs(t)**5*smooth(304,329,h)
        q=field(s,t,y,3.4)
        obj=net('Vest | molded ballistic insert carrier',q,m['carrier'],'torso',wrap=False)
        obj['GarmentCode panel']='Carrier front ballistic pocket' if s>0 else 'Carrier back ballistic pocket'
        mod=obj.modifiers.new('Fabric and insert allowance','SOLIDIFY');mod.thickness=.0065
        paint(obj,weave('3a383b',q,rng),490+129*i,555,wrap=False)
        border=np.vstack([q[0],q[1:,-1],q[-1,-2::-1],q[-2::-1,0]])
        tube('Vest | raised folded carrier binding',border,1.00,m['carrier_edge'],'torso',sides=8,closed=True)
        for y0 in range(210 if s<0 else 224,320,16):
            u,v=np.meshgrid(np.linspace(-.91,.91,74),np.linspace(0,1,14))
            q=field(s,u,y0+8.0*v,4.2+.47*np.sin(pi*v))
            net('Vest | stitched flat MOLLE webbing',q,m['webbing'],'torso',wrap=False)
            for jj in (1,-2):
                tube('Vest | MOLLE locked selvage',q[jj]+[0,s*.29,0],.19,m['carrier_edge'],'torso',sides=6)
            for j in range(2,73,10):
                tube('Vest | MOLLE vertical bar tack',q[:,j]+[0,s*.44,0],.22,m['carrier_edge'],'torso',sides=6)
    for s in (1,-1):
        path=guide([(s*67,-57,220),(s*60,-42,184),(s*59,-19,166),(s*57,11,165),
                    (s*57,34,172),(s*55,50,190),(s*53,57,207)],86)
        x,d,y=np.moveaxis(path,-1,0)
        f=np.linspace(-1,1,19)[None,:]
        q=np.stack(np.broadcast_arrays(x[:,None]+8.1*f,d[:,None],y[:,None]-.56*f*f),-1)
        net('Vest | adjustable padded shoulder webbing',q,m['webbing'],'torso',wrap=False)
        for j in (0,-1):
            tube('Vest | shoulder strap top stitching',q[:,j],.34,m['carrier_edge'],'torso',sides=7)
        raised_box('Vest | molded shoulder clip',(s*59,29,172),(19.5,7.4,12.6),m['carrier_edge'],'torso',.07*s,2.13)
        flank=[(235,0,-7,85,65),(253,0,-7,84,64),(277,0,-7,82,62),(301,0,-7,80,57),(312,0,-7,78,56)]
        a=np.linspace(.68,2.62,106)[None,:]*s
        h=np.linspace(231,307,57)[:,None]+4.1*np.cos(a)
        shell=section(flank,h,a,.94)
        net('Vest | continuous padded side carrier wrap',shell,m['carrier'],'torso',wrap=False)
        for j in (1,-2):
            tube('Vest | padded side wrap edge',shell[j]+[s*.41,0,0],.50,m['carrier_edge'],'torso',sides=8)
        for y0 in (247,276):
            t=np.linspace(.64,2.48,94)[None,:]*s
            yy=np.linspace(y0,y0+16.2,37)[:,None]+3.8*np.cos(t)
            q=section(flank,yy,t,.93)
            strap=net('Vest | wide closing flank strap',q,m['webbing'],'torso',wrap=False)
            solid=strap.modifiers.new('Folded two-layer carrier webbing','SOLIDIFY');solid.thickness=.0029
            for k in (1,-2):
                p=q[k]+[1.0*s,0,0]
                tube('Vest | side strap flat-lock seam',p,.37,m['carrier_edge'],'torso',sides=7)
            clasp=section(flank,y0+7.6,.96*s,.93)+[1.2*s,0,0]
            raised_box('Vest | flank strap ladder lock',clasp,(7.7,15,18.7),m['carrier_edge'],'torso',.38*s,2.0)
    for x in (-39,0,39):
        p=field(1,x/72,296,13.7)
        raised_box('Vest | closed utility pouch',p,(34,19,46),m['carrier_edge'],'torso',0,3.8)
        raised_box('Vest | curved pouch cover',p+[0,5.5,-15.2],(35.5,13.5,17),m['carrier'],'torso',0,3.25)
        ball('Vest | brass utility press stud',p+[0,12.4,-11.2],np.array([2.2,.8,2.2]),m['metal_gold'],'torso',sides=18)
    # A centered gold shield and name strip are sculpted as badges rather than printed onto fabric.
    for side in (-1,1):
        p=field(1,side*.48,212,6)
        if side>0:
            a=np.linspace(0,TAU,68)
            x=p[0]+8.8*np.sin(a)*(1-.21*np.cos(a)); y=p[2]+12.0*np.cos(a)
            points=field(1,x/66,y,6.1)
            c=p+[0,1,0]
            surface('Vest | molded brass city shield',np.vstack([points,c]),[(i,i+1,68) for i in range(67)],m['metal_gold'],'torso')
            tube('Vest | shield rolled bright lip',points,.52,m['metal_gold'],'torso',sides=7,closed=True)
            t=np.linspace(0,TAU,41)
            tube('Vest | shield inner engraved crest',np.c_[p[0]+5.5*np.sin(t),p[1]+3.15+0*t,p[2]+6.2*np.cos(t)],.30,
                 m['metal_dark'],'torso',sides=6,closed=True)
            star=np.arange(11)*TAU/10
            r=np.where(np.arange(11)%2==0,4.83,2.12)
            relief=np.c_[p[0]+r*np.sin(star),p[1]+3.45+0*star,p[2]-r*np.cos(star)]
            tube('Vest | raised five-point city insignia',relief,.24,m['metal_gold'],'torso',sides=7,closed=True)
            for offset in (-1,1):
                b=np.linspace(0,1,33)
                path=np.c_[p[0]+offset*(1.4+4.4*b),p[1]+3.11+0*b,p[2]+9.2-2.2*b*b]
                tube('Vest | shield laurel engraving',path,.20,m['metal_dark'],'torso',sides=6)
        else:
            raised_box('Vest | brass name bar',p+[0,0,3],(28,2.5,6.1),m['metal_gold'],'torso',.13,1.32)
    raised_box('Radio | retained shoulder microphone',(57,55,173),(22,14,24),m['rubber'],'torso',-.12,3.2)
    barb=guide([(63,57,166),(64,56,151),(65,55,141)],41)
    tube('Radio | flexible short antenna',barb,1.17,m['rubber'],'torso',sides=9)
    for j in range(5):
        tube('Radio | recessed speaker slots',[(50,62,168+2.8*j),(57,64,168+2.8*j),(65,63,168+2.8*j)],
             .61,m['carrier_edge'],'torso',sides=7)
    t=np.linspace(0,1,395)
    z=62+2.2*np.sin(TAU*23*t)
    c=np.c_[63+3.8*np.sin(t*pi)+2.2*np.cos(TAU*23*t),z+2.5*t,184+140*t]
    tube('Radio | coiled shoulder cable',c,.65,m['rubber'],'torso',sides=8)


def duty_belt(m):
    a=np.linspace(0,TAU,142)[None,:]
    y=np.linspace(350,380,39)[:,None]
    rows=[(350,0,-6,79,52),(360,0,-5,83,54),(373,0,-5,86,56),(380,0,-5,89,57)]
    q=section(rows,y,a,.82)
    belt=net('Duty belt | stiff nylon backbone',q,m['belt'],'pelvis',caps=False)
    belt['GarmentCode panel']='Duty belt nylon backbone'
    for row in (1,-2):
        tube('Duty belt | double-layer edge',close(q[row]),.72,m['carrier_edge'],'pelvis',sides=8,closed=True)
    buckle=np.array([[-12,55,351],[12,55,351],[13,56,355],[13,56,375],[9,56,379],
                     [-9,56,379],[-13,56,375],[-13,56,356],[-12,55,351]])
    tube('Duty belt | brushed brass rectangular buckle',guide(buckle,81),1.70,m['metal_gold'],'pelvis',sides=8,closed=True)
    tube('Duty belt | buckle needle',[(1,56.4,376),(2.1,56.8,365),(3.0,56.5,352)],.92,m['metal_gold'],'pelvis',sides=8)
    for angle,i in ((.48,0),(-.48,1),(1.01,2),(-1.02,3),(1.83,4),(-2.05,5),(2.70,6),(-2.83,7)):
        p=section(rows,365,angle,.82)
        p[:2]+=np.array([np.sin(angle),np.cos(angle)])*(7.6+2.0*(i%2))
        dimensions=(26 if i<4 else 24,18,43 if i<4 else 36)
        raised_box('Duty belt | positional utility case',p+[0,0,13],dimensions,m['carrier'],'pelvis',-angle,3.65)
        front=np.array([np.sin(angle),np.cos(angle),0])
        n=p+5.7*front+np.array([0,0,-.9])
        raised_box('Duty belt | fold-over pouch lid',n,(dimensions[0]+1.5,12.4,18.8),m['carrier_edge'],'pelvis',-angle,3.14)
        ball('Duty belt | brass case snap',n+6.5*front+[0,0,4.5],np.array([1.70,1.35,1.72]),m['metal_gold'],'pelvis',sides=15)
        tangent=np.array([np.cos(angle),-np.sin(angle),0])
        path=np.array([p+11.8*front+dimensions[0]*.38*side*tangent+[0,0,y]
                      for side,y in ((-1,6),(1,6),(1,28),(-1,28),(-1,6))])
        tube('Duty belt | case bartack seam',guide(path,57),.24,m['carrier_edge'],'pelvis',sides=6,closed=True)
        for off in (-1,1):
            p=section(rows,365,angle+off*.105,.82)
            tube('Duty belt | stitched nylon keeper',[(p[0],p[1],350.7),(p[0],p[1]+.61,361.2),
                 (p[0],p[1]+.74,373.6)],.77,m['carrier_edge'],'pelvis',sides=8)


def pants(block,boots,m,rng,i,s):
    rows=block['rows']

    def leg(y,a,off=0):
        q=section(rows,y,a,.88)
        x,d,h=np.moveaxis(q,-1,0)
        falls=(2.3*np.sin(.088*y+4.2*a)+1.58*np.cos(.164*y-6.7*a))*smooth(483,765,y)
        falls+=(2.24*np.cos(.172*y+3.1*a)+1.21*np.sin(.241*y-5.2*a))*smooth(653,768,y)*smooth(796,774,y)
        join=1-smooth(452,511,y)
        x[:]=s*(join*(93.4*np.maximum(0,np.sin(a)))+(1-join)*(x+(falls+off)*np.sin(a)))
        d[:]=join*(-6+55*np.cos(a))+(1-join)*(d+(falls+off)*np.cos(a))
        h[:]=y+24*np.minimum(np.sin(a),0)**2*join+.93*np.cos(6.1*a+.082*y)*smooth(512,771,y)
        return q

    y=np.linspace(452,783,299)[:,None]; a=np.arange(224)[None,:]*TAU/224
    q=leg(y,a)
    obj=net('Patrol trousers | articulated cargo leg',q,m['navy'],'legs',caps=False)
    obj['GarmentCode panels']=', '.join(block['panels'][2*i:2*i+2])
    obj['surfaceProfile']='navy uniform twill'
    paint(obj,weave('30374b',q,rng),8+245*i,534)
    for theta in (1.57,1.61,4.71):
        path=leg(np.linspace(459,780,118),theta,.52)
        tube('Patrol trousers | flat felled leg seam',path,.26,m['navy_thread'],'legs',sides=6)
    for y0 in (780,782):
        a=np.linspace(0,TAU,116)
        tube('Patrol trousers | turn-under boot cuff',leg(np.full_like(a,y0),a,.62),.63,m['navy_edge'],'legs',sides=8,closed=True)

    a,v=np.meshgrid(np.linspace(.52,1.60,59),np.linspace(0,1,68))
    y=453+91*v-4.8*abs((a-1.07)/.55)**4*v
    pocket=leg(y,a,1.65+3.29*np.sin(pi*v)*np.sin(pi*(a-.52)/1.08))
    net('Patrol trousers | bellowed cargo patch pocket',pocket,m['navy'],'legs',wrap=False)
    border=np.vstack([pocket[0],pocket[1:,-1],pocket[-1,-2::-1],pocket[-2::-1,0]])
    tube('Patrol trousers | raised double pocket seam',border,.49,m['navy_edge'],'legs',sides=7,closed=True)
    a,v=np.meshgrid(np.linspace(.48,1.65,59),np.linspace(0,1,31))
    y=448+21*v-2.8*abs((a-1.06)/.57)**5*v
    flap=leg(y,a,3.99+1.1*np.sin(pi*v))
    net('Patrol trousers | envelope closure flap',flap,m['navy_edge'],'legs',wrap=False)
    tube('Patrol trousers | cuffed cargo flap stitching',flap[-2],.24,m['navy_thread'],'legs',sides=7)
    p=leg(np.array([461]),np.array([1.06]),5.9)[0]
    ball('Patrol trousers | matte cargo press stud',p,np.array([1.95,1.52,2.03]),m['snap'],'legs',sides=15)

    row=boots['rows']
    h=np.linspace(row[0][0],row[-1][0],73)[:,None]
    a=np.arange(107)[None,:]*TAU/107
    q=section(row,h,a,.70,.87)
    q[:,:,0]*=s
    obj=net('Duty boot | leather quarters, tongue and safety toe',q,m['boot'],'boots')
    obj['GarmentCode panel']=boots['panels'][2*i]
    obj['surfaceProfile']='grain leather'
    paint(obj,weave('383235',q,np.random.default_rng(51592)),729,692)
    soles=[(852,99,14,33.7,53.1),(856,99,15,35.7,55.2),(861,99,15,36.2,56.2),
           (864,99,15,35.0,55.5),(865,99,15,33.8,54)]
    q=section(soles,np.linspace(852,865,30)[:,None],a,.59)
    q[:,:,0]*=s
    net('Duty boot | oil-resistant lug outsole',q,m['rubber'],'boots')
    for y0 in (852.1,856.6):
        r=section(soles,np.full(107,y0),a[0],.59)
        r[:,0]*=s
        tube('Duty boot | cemented welt seam',close(r),.53,m['boot_edge'],'boots',sides=7,closed=True)
    for t in np.linspace(0,TAU,29,endpoint=False):
        p=section(soles,861.0,t,.59); p[0]*=s
        ball('Duty boot | recessed rubber traction bar',p,np.array([3.2,3.9,3.15]),m['rubber'],'boots',sides=12)
    t=np.linspace(-1,1,68)
    for y0 in (837,839):
        tube('Duty boot | near-black stitched toe-cap line',np.c_[s*(99+30*t),58-25*t*t,y0+4.4*t*t],
             .43,m['boot_edge'],'boots',sides=8)
    def lace_surface(offset,y,lift):
        center,d,w,radius=spline(row,y)
        angle=np.arcsin(np.clip(offset/w,-.99,.99))
        return s*(center+offset),d+radius*np.cos(angle)**.70+lift,y

    y,x=np.meshgrid(np.linspace(779,836,50),np.linspace(-12,12,23),indexing='ij')
    tongue=np.array([lace_surface(offset,yy,1.05+.74*(1-(offset/12)**2))
                     for offset,yy in zip(x.ravel(),y.ravel())]).reshape(x.shape+(3,))
    net('Duty boot | broad shaped lace tongue',tongue,m['boot_edge'],'boots',wrap=False)
    for j in (0,-1):
        tube('Duty boot | tongue double seam',tongue[:,j],.31,m['lace'],'boots',sides=6)
    for j in range(9):
        y=781+5.9*j
        for offset in (-9.1,9.1):
            ball('Duty boot | oxidized round eyelet',lace_surface(offset,y,2.21),np.array([1.70,.68,1.40]),m['metal'],'boots',sides=15)
        if j==8:
            continue
        for direction in (-1,1):
            tube('Duty boot | tightly crossed waxed laces',guide([lace_surface(-9.1*direction,y,2.4),
                 lace_surface(0,y+2.94,2.88),lace_surface(9.1*direction,y+5.9,2.4)],29),.68,m['lace'],'boots',sides=8)


def seat(m,rng):
    rows=[(337,0,-7,72,49),(354,0,-6,78,52),(371,0,-5,85,55),(388,0,-6,92,56),
          (408,0,-6,98,57),(432,0,-6,96,56),(452,0,-6,93.4,55)]
    y=np.linspace(337,452,111)[:,None]
    a=np.arange(223)[None,:]*TAU/223
    q=section(rows,y,a,.94+.06*smooth(432,452,y))
    q[:,:,1]+=1.14*np.cos(10*a+.10*y)*smooth(449,428,y)
    obj=net('Patrol trousers | continuous high seat and concealed fly',q,m['navy'],'pelvis',caps=False)
    paint(obj,weave('30374b',q,rng),490,694)
    obj['surfaceProfile']='navy uniform twill'
    for side in (-1,1):
        t=np.linspace(2.54,3.02,52)*side
        y=392+6.9*np.sin(np.linspace(0,pi,52))
        p=section(rows,y,t,.94)
        p[:,1]-=.78
        tube('Patrol trousers | rear welt pocket leather stitch',p,.39,m['navy_thread'],'pelvis',sides=7)
    p=section(rows,np.linspace(377,450,89),.058,.94)
    p[:,1]+=.61
    tube('Patrol trousers | fly double-needle seam',p,.28,m['navy_thread'],'pelvis',sides=7)


def build(pattern,reference,skin):
    blocks=json.loads(pattern.read_text())['blocks']
    rng=np.random.default_rng(202601)
    m=dict(navy=material('Uniform | deep navy shirt and trouser drill','333a50',.85),
           navy_edge=material('Uniform | indigo folded top edge','3b4457',.76),
           navy_thread=material('Uniform | worn blue thread','4d5263',.84),
           carrier=material('Vest | heavy woven graphite ballistic nylon','353338',.77),
           carrier_edge=material('Vest | compact black webbing edge','424043',.75),
           webbing=material('Vest | MOLLE charcoal strap','3b393c',.80),
           belt=material('Duty belt | laminated nylon backing','353337',.77),
           snap=material('Hardware | black nickel stud and shirt buttons','393638',.49,.26),
           metal=material('Metal | worn lamp steel','68615b',.41,.47),
           metal_gold=material('Metal | worn uniform brass and gold braid','c49d58',.44,.57),
           metal_dark=material('Metal | tarnished brass stamp','876134',.52,.44),
           boot=material('Boot | worn black service leather','383235',.61,coat=.05),
           boot_edge=material('Boot | rubbed folded leather piping','4e4541',.71),
           rubber=material('Duty equipment | dark molded rubber','2a272c',.81),
           lace=material('Boot | round waxed cord','575049',.79),
           nail=material('Skin | plain short nail','b78469',.53,coat=.07),
           skin_seam=material('Skin | narrow finger flex crease','7c4a38',.70))
    uniform_shirt(blocks['patrol shirt'],m,rng)
    plate_carrier(m,rng)
    seat(m,rng)
    duty_belt(m)
    for i,s in enumerate((1,-1)):
        arms(blocks['short sleeve'],m,skin,rng,i,s)
        pants(blocks['patrol cargo leg'],blocks['duty boot quarter'],m,rng,i,s)
