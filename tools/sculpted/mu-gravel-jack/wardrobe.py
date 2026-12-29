"""Fit the race shirt, tattoos, cargo denim and leather work boots to Jack's own form."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, linear, material, net, paint, section, shell, spline, surface, tube
from portrait import read, sample, smooth


ARMS=[(185,90,-9,19,28),(209,102,-9,26,33),(240,112,-7,29,33),
      (267,120,-4,28,30),(288,125,-3,26,27),(308,130,-2,23,24),
      (329,134,-.6,24,27),(352,138,.4,24,26),(373,140,1,20,22),
      (397,141,2,17,18),(419,142,3.2,14,15),(440,143,4.2,15,15.1)]


def fingers(side):
    return [np.asarray([(side*x,d,y) for x,d,y in path]) for path in (
        [(139,25,461),(137,27,476),(134,30,486),(132,32,493)],
        [(146,20,465),(145,22,481),(142,25,494),(139,29,501)],
        [(152,14,463),(151,15,480),(150,19,491),(146,23,496)],
        [(156,7,459),(155,9,472),(154,12,482),(151,16,488)],
        [(134,20,444),(129,25,453),(126,30,463),(128,35,470)],
    )]


def rgb(hex_colour):
    return linear(np.array(list(bytes.fromhex(hex_colour)))/255)


def textured(name,hex_colour,rough,stretch,displacement,metal=0):
    mat=material(name,hex_colour,rough,metal)
    tree=mat.node_tree
    coord=tree.nodes.new('ShaderNodeTexCoord')
    scale=tree.nodes.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=stretch
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=1.0
    noise.inputs['Detail'].default_value=2.6
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=displacement
    bump.inputs['Strength'].default_value=.29
    for src,dst in [(coord.outputs['Object'],scale.inputs[0]),(scale.outputs[0],noise.inputs['Vector']),
                    (noise.outputs['Fac'],bump.inputs['Height']),
                    (bump.outputs[0],tree.nodes.get('Principled BSDF').inputs['Normal'])]:
        tree.links.new(src,dst)
    return mat


def rust(x,d,y,rng):
    raw=(.23*np.sin(.048*y+.084*x-.057*d)*np.cos(.073*y-.064*x+.093*d)
      +.155*np.cos(.221*y+.127*x+.11*d)*np.sin(.142*y-.171*x+.064*d)
      +.087*np.sin(.489*y+.419*x-.33*d)*np.cos(.31*y-.29*x+.29*d)
      +.058*np.cos(.89*y+.91*x+.74*d)+rng.normal(0,.027,x.shape))
    return smooth(.11,.34,raw)


def racing_shirt(block, image, mats,rng):
    rows=block['rows']; start,end=rows[0][0],rows[-1][0]
    h=np.linspace(start,end,410)[:,None]; f=np.linspace(0,1,470)[None,:]
    cuts=np.interp(h,np.array(rows)[:,0],block['opening'])
    a=cuts+f*(TAU-2*cuts)

    def cloth(y,theta):
        p=section(rows,y,theta,.96,2.25)
        x,d,h=np.moveaxis(p,-1,0)
        d+=2.1*np.cos(11*theta+.135*h)*np.sin(.023*h+.6)*smooth(231,373,h)
        h+=2.15*np.exp(-((h-432)/23)**2)*np.sin(3.2*theta)
        return p

    points=cloth(h,a)
    x,d,y=np.moveaxis(points,-1,0)
    co=np.cos(a)
    ash,cream,orange=map(rgb,('34302b','c6a983','be4a19'))
    trim=smooth(199,188,y)*smooth(148,160,y)*smooth(48,65,abs(x))
    front_charge=smooth(.50,.61,co)
    rear_charge=smooth(-.32,-.58,co)
    front_panel=front_charge*smooth(69,66,abs(x)-.032*(y-250))
    rear_panel=rear_charge*smooth(41,46,abs(x)-.20*(430-y))
    field=np.broadcast_to(ash,x.shape+(3,)).copy()
    m=np.maximum(front_panel,rear_panel)[...,None]
    field=field*(1-m)+cream*m
    rear_stripe=rear_charge*(smooth(18.9,17.9,abs(x))-smooth(2.55,1.75,abs(x)))
    front_stripe=front_charge*(smooth(58,57.4,abs(x)-.028*(y-230))-smooth(51.4,50.8,abs(x)-.028*(y-230)))
    stripe=np.maximum(np.maximum(rear_stripe,front_stripe),trim)[...,None]
    field=field*(1-stripe)+orange*stripe
    pipe=(rear_charge*(smooth(21.1,20.1,abs(x))-smooth(18.5,17.5,abs(x)))).clip(0,1)[...,None]
    field=field*(1-pipe)+cream*pipe
    art=(rear_charge*smooth(80,62,abs(x))*smooth(173,186,y)*smooth(370,349,y))[...,None]
    # The artwork is the printed boar and flag field directly visible on the supplied rear elevation.
    printed=linear(sample(image,1506-x*.96,y+1.9))*1.14
    field=field*(1-art)+printed*art
    shoulder_line=front_charge*np.exp(-((y-197-.26*abs(x))/1.11)**2)*smooth(25,35,abs(x))
    field=field*(1-shoulder_line[...,None])+.71*cream*shoulder_line[...,None]
    wear=rust(x,d,y,rng)*(.48+.48*smooth(241,431,y))
    stain=.21*smooth(.32,.65,np.sin(.13*x+1.4)*np.cos(.12*y-.06*d))*smooth(283,430,y)
    wear=np.minimum(1,wear+stain)
    yarn=1+.071*np.sin(4.1*x-2.3*d+3.2*y)+.047*np.cos(3.2*y+4.25*d)+rng.normal(0,.053,x.shape)
    field=field*yarn[...,None]*(1-.59*wear[...,None])+wear[...,None]*rgb('56412c')*.185
    shirt=net('Racing shirt | open button front and printed back',points,mats['cream'],'torso',wrap=False)
    shirt['GarmentCode panels']=', '.join(block['panels'])
    shirt['surfaceProfile']='worn shirt twill'
    paint(shirt,field,8,550,wrap=False)

    def front_pt(x,y,off=1.0):
        width=spline(rows,y)[...,2]
        angle=np.arcsin(np.clip(abs(x)/width,0,.999)**(1/.96))*np.sign(x)
        point=cloth(y,angle)
        point[...,0]=x
        point[...,1]+=off
        point[...,2]=y
        return point

    yy=np.linspace(144,432,112)
    hem=cloth(np.broadcast_to(433.8,(142,)), np.linspace(.30,TAU-.30,142))
    tube('Pit shirt | double hem binding',hem,.62,mats['binding'],'torso',sides=8)
    for s in (1,-1):
        angles=s*(np.interp(yy,np.array(rows)[:,0],block['opening'])+.017)
        edge=cloth(yy,angles)
        edge[:,1]+=.54
        tube('Pit shirt | rolled placket edge',edge,.86,mats['binding'],'torso',sides=8)
        twin=cloth(yy,angles+.062*s)
        twin[:,1]+=.36
        tube('Pit shirt | placket top stitch',twin,.19,mats['thread'],'torso',sides=6)
        for yb in (223,258,296,335,376,410):
            angle=s*(np.interp(yb,np.array(rows)[:,0],block['opening'])+.075)
            button=cloth(yb,angle)+[0,1.0,0]
            ball('Pit shirt | aged horn snap',button,np.array([2.15,.86,2.08]),mats['snap'],'torso',sides=18)
            ball('Pit shirt | recessed horn eye',button+[0,.79,0],np.array([.56,.22,.52]),mats['ash'],'torso',sides=12)

        pocket=np.array([(26,231),(72,225),(71,274),(66,286),(45,292),(27,288)])
        outline=front_pt(s*pocket[:,0],pocket[:,1],2.2)
        mid=front_pt(s*np.mean(pocket[:,0]),np.mean(pocket[:,1]),3.2)
        face=surface('Pit shirt | breast patch pocket',np.vstack([outline,mid]),[(i,(i+1)%6,6) for i in range(6)],
                     mats['pocket'],'torso')
        face['GarmentCode panel']=('Left' if s>0 else 'Right')+' breast pocket'
        tube('Pit shirt | raised breast pocket seam',guide([*outline,outline[0]],83),.53,mats['thread'],'torso',sides=7)
        flap=np.array([(24,226),(73,221),(73,236),(50,246),(24,239)])
        lip=front_pt(s*flap[:,0],flap[:,1],3.75)
        center=front_pt(s*48,231,4.4)
        surface('Pit shirt | pentagonal snap flap',np.vstack([lip,center]),[(i,(i+1)%5,5) for i in range(5)],
                mats['binding'],'torso')
        tube('Pit shirt | flap lockstitch',guide([*lip,lip[0]],72),.34,mats['thread'],'torso',sides=7)
        ball('Pit shirt | breast pocket snap',front_pt(s*48,237,5),np.array([2.05,.91,2.07]),mats['snap'],'torso',sides=18)

        collar=np.array([[13,31,145],[26,32,138],[43,39,147],[57,48,167],[34,49.5,176],[25,51,166],[15,44,152]])
        collar[:,0]*=s
        collar_center=np.mean(collar,axis=0)+[0,4,0]
        collar_face=surface('Pit shirt | turned collar blade',np.vstack([collar,collar_center]),
                   [(i,(i+1)%7,7) for i in range(7)],mats['pocket'],'torso')
        collar_face['GarmentCode panel']=('Left' if s>0 else 'Right')+' collar blade'
        bevel=collar_face.modifiers.new('Collar sandwich and interfacing','SOLIDIFY'); bevel.thickness=.0034
        tube('Pit shirt | collar piping',guide([*collar,collar[0]],64),.34,mats['thread'],'torso',sides=7)

    gx,gy=np.meshgrid(np.linspace(30,73,98),np.linspace(199,222,57))
    grid=front_pt(-gx,gy-.10*(gx-30),1.15)
    check=(np.floor((gx-30)/8.5)+np.floor((gy-199)/6.1))%2
    badge=net('Left chest | checked flag applique',grid,mats['ash'],'torso',wrap=False)
    shade=(1+rng.normal(0,.04,gx.shape))[...,None]*(ash+(cream-ash)*check[...,None])
    paint(badge,shade,785,554,wrap=False)
    angle=np.linspace(0,TAU,68)
    px,py=53.4+19.6*np.cos(angle),209.6+10*np.sin(angle)-1.1*np.cos(angle)
    path=front_pt(px,py,1.68)
    center=front_pt(53,209.8,2.24)
    surface('Right chest | oval piston patch',np.vstack([path,center]),
            [(i,i+1,68) for i in range(67)],mats['pocket'],'torso')
    tube('Right chest | orange oval chain stitch',path,.74,mats['orange'],'torso',sides=8,closed=True)
    for flip in (1,-1):
        pin=np.array([[45,215],[61,204],[60,207],[64,205],[62,201]])
        pin[:,0]=53+flip*(pin[:,0]-53)
        tube('Right chest | embroidered crossed piston',front_pt(*pin.T,2.48),.92,mats['ash'],'torso',sides=7)


def undershirt(block,mats):
    rows=block['rows']
    h=np.linspace(rows[0][0],rows[-1][0],115)[:,None]
    a=np.arange(116)[None,:]*TAU/116
    p=section(rows,h,a,.94,1.55)
    p[:,:,2]+=15*np.maximum(np.cos(a),0)**9*smooth(206,182,h)
    p[:,:,1]+=.29*np.cos(a*86)*np.maximum(np.cos(a),0)
    shell=net('Cotton undershirt | rib knit and rolled scoop',p,mats['tank'],'torso',caps=False)
    shell['GarmentCode panels']=', '.join(block['panels'])
    tube('Cotton undershirt | rib scoop binding',np.r_[p[0],p[0,:1]],1.05,mats['rib'],'torso',sides=8,closed=True)
    for k in range(-19,20):
        j=k%116
        tube('Cotton | warp rib',p[:,j]+[0,.38,0],.127,mats['rib'],'torso',sides=5)


def sleeve_and_arm(block, image, mats, skin, rng, index, sign):
    rows=block['rows']
    y=np.linspace(rows[0][0],rows[-1][0],76)[:,None]
    a=np.arange(96)[None,:]*TAU/96
    q=section(rows,y,a,.98,1.34)
    q[:,:,0]*=sign
    q[:,:,2]-=6.3*np.sin(a)*smooth(224,270,y)
    x,d,h=np.moveaxis(q,-1,0)
    extension=np.sin(a)
    top_factor=smooth(206,190,h+6.1*extension)*smooth(.82,.35,extension)
    stripe=smooth(243,247,h-2.9*extension)*smooth(267,259,h-3.1*extension)
    edging=smooth(258,263,h-3.1*extension)
    ash,orange,cream=map(rgb,('33303a','bf4a1e','b99a75'))
    orange_area=np.maximum(top_factor,stripe)[...,None]
    albedo=ash*(1-orange_area)+orange*orange_area
    albedo=albedo*(1-edging[...,None])+cream*edging[...,None]
    smudge=rust(x,d,h,rng)
    albedo*=((1-.34*smudge)*(1+.077*np.sin(6*x-2*d+4*h)+rng.normal(0,.042,x.shape)))[...,None]
    sleeve=net('Pit shirt | striped dropped set-in short sleeve',q,mats['ash'],'arm',caps=False)
    sleeve['GarmentCode panels']=', '.join(block['panels'][2*index:2*index+2])
    sleeve['surfaceProfile']='worn shirt twill'
    paint(sleeve,albedo,785+109*index,464)
    tube('Pit shirt | cuff rolled facing',np.r_[q[-1],q[-1,:1]],.81,mats['binding'],'arm',sides=7,closed=True)
    tube('Pit shirt | cuff stitching',np.r_[q[-4],q[-4,:1]],.22,mats['thread'],'arm',sides=7,closed=True)

    h=np.linspace(185,440,128)[:,None]; a=np.arange(104)[None,:]*TAU/104
    q=section(ARMS,h,a,.94)
    x,d,y=np.moveaxis(q,-1,0)
    x*=sign
    d+=2.4*np.sin(2*a+.5)*np.exp(-((y-337)/27)**2)+2.1*np.cos(2*a-1)*np.exp(-((y-270)/28)**2)
    d+=.94*np.sin(7*a+.069*y)*np.exp(-((y-388)/57)**2)
    skin_arm=net('Arm | deltoid, brachioradialis and wrist flexors',q,skin,'arm')
    base=np.array(skin.diffuse_color[:3])
    weather=(.93+.13*np.cos(a)+.065*np.sin(.13*y+6.6*a)+rng.normal(0,.035,x.shape))
    pigment=weather[...,None]*base
    old_skin=sample(image,267+sign*132+(x-sign*(118+.169*(y-271)))*.97,y-2.7)
    dark=1-smooth(.35,.60,old_skin.mean(-1))
    reference=linear(old_skin)*.89
    decal=(smooth(-.10,.74,np.cos(a))*smooth(281,302,y)*smooth(424,406,y)*dark)[...,None]
    pigment=pigment*(1-decal)+reference*decal
    back=sample(image,1507-sign*(134+.173*(y-270))-(x-sign*(120+.165*(y-271)))*.83,y-2.7)
    back_ink=(1-smooth(.245,.53,back.mean(-1)))*smooth(291,317,y)*smooth(419,405,y)
    back_mix=(smooth(.05,.70,-np.cos(a))*back_ink)[...,None]
    pigment=pigment*(1-back_mix)+linear(back)*.92*back_mix
    # Repeat fine needlework along the exposed lateral flexor near the wrist.
    u=(np.mod(a+pi,TAU)-pi-1.10)*21
    v=y-335
    tools=np.maximum(np.exp(-((v-1.19*u)/2.1)**4),np.exp(-((v+1.19*u)/2.1)**4))
    tools*=smooth(17,13,abs(u))*smooth(23,19,abs(v))
    wrenches=np.exp(-((abs(u)-12.4)/3.4)**4-((abs(v)-15)/2.7)**4)
    block=(.5+.5*np.sin(3.2*np.pi*(u+.10*v)/11)*np.sin(.37*v)>.64)
    flame=block*smooth(19,12,abs(u+.05*v))*smooth(276,293,y)*smooth(420,390,y)
    ink=np.maximum(np.maximum(tools,wrenches),.75*flame)*.87
    pigment=pigment*(1-ink[...,None])+ink[...,None]*rgb('453c33')
    paint(skin_arm,pigment,785+111*index,318)
    skin_arm['surfaceProfile']='inked skin pores'


def hands(mats,skin,sign):
    palm_rows=[(426,143,4,14.9,15.1),(442,143.5,7.7,14.0,14.4),
               (451,146.5,10.3,15,13.2),(461,148,12.7,13.6,12.1),(470,148,14.5,7.9,8.4)]
    q=section(palm_rows,np.linspace(426,470,51)[:,None],np.arange(64)[None,:]*TAU/64,.83,1.0)
    q[:,:,0]*=sign
    net('Palm | musculature and knuckle pad',q,skin,'hands')
    for k,(label,path) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(sign))):
        p=guide(path,39)
        radii=np.interp(np.linspace(0,1,len(p)),[0,.19,.40,.54,.73,.91,1],
                        [5.6,5.12,4.8,4.28,3.82,3.55,.82])*(.83 if label=='Little' else 1.05 if label=='Thumb' else 1)
        tube(f'{label} | tapered phalanges',p,radii,skin,'hands',sides=19)
        nail=p[-5]+[0,-2.8,-.35]
        ball(f'{label} | worn nail',nail,np.array([2.15,.46,3.02]),mats['nails'],'hands',sides=18)
        for n in (14,25):
            x,d,y=p[n]
            groove=guide([(x-2.15,d+3.62,y-.55),(x,d+4.18,y),(x+2.15,d+3.71,y+.31)],12)
            tube(f'{label} | joint crease',groove,.133,mats['crease'],'crease',sides=6)
    tube('Palm | distal palmar crease',guide([(sign*136,18,450),(sign*141,23,454),
         (sign*146,24,460),(sign*149,22,465)],24),.27,mats['crease'],'crease',sides=7)


def denim_and_boots(block, boot_block, mats,rng, i,s):
    rows=block['rows']; base=rgb('463a31'); mud=rgb('a67448')

    def leg(y,a):
        q=section(rows,y,a,.87)
        x,d,h=np.moveaxis(q,-1,0)
        x*=s
        y=h+2.4*np.sin(3*a+.07*h)*smooth(510,650,h)
        folds=(3.2*np.sin(.108*y+3*a)+2.05*np.cos(.173*y-4*a)+.83*np.sin(.293*y+6*a))*smooth(586,794,h)*smooth(839,817,h)
        folds+=(1.7*np.sin(.112*y+6*a)+1.8*np.cos(.067*y-3*a))*smooth(402,437,h)
        x+=s*folds*np.sin(a); d+=folds*np.cos(a)
        h[:]=y
        # This oval matches its half of the seat at the top and closes against the opposite inseam.
        inner=np.minimum(0,np.sin(a))
        join=1-smooth(458,519,h)
        join=np.where(np.abs(h-458)<3.0,1,join)
        x[:]=join*(s*93*np.maximum(0,np.sin(a)))+(1-join)*x
        d[:]=join*(-6+54*np.cos(a))+(1-join)*d
        h[:]+=22*inner*inner*join
        return q

    y=np.linspace(458,831,372)[:,None]; a=np.arange(228)[None,:]*TAU/228
    q=leg(y,a)
    q[0,:,2]=458+22*np.minimum(0,np.sin(a[0]))**2
    x,d,h=np.moveaxis(q,-1,0)
    wear=np.exp(-((h-(570 if s>0 else 623))/100)**2-((x-s*71)/34)**2)
    tan=rust(x,d,h,rng)*(.46+.46*wear+.22*np.maximum(0,np.cos(a)))
    tan*=smooth(458,475,h)
    wash=(1+.09*np.sin(7.4*x+2.1*h-3.6*d)+.09*np.cos(.121*h+.124*x)+rng.normal(0,.071,x.shape))
    cloth=wash[...,None]*(base*(1-.56*tan[...,None])+mud*.61*tan[...,None])
    jeans=net('Cargo denim | articulated leg and stacked folds',q,mats['denim'],'legs',caps=False)
    paint(jeans,cloth,500+250*i,624)
    jeans['surfaceProfile']='denim twill'
    jeans['GarmentCode panels']=', '.join(block['panels'][2*i:2*i+2])
    for theta in (1.52,4.67):
        hh=np.linspace(458,829,165)
        for offset in (-.021,.021):
            r=leg(hh,theta+offset)
            r[:,0]+=.57*s*np.sin(theta)
            tube('Cargo denim | twin ochre topstitch',r,.28,mats['denim_thread'],'legs',sides=6)
    r=q[-2]; r=np.r_[r,r[:1]]
    tube('Cargo denim | turned bottom welt',r,.72,mats['denim_thread'],'legs',sides=7,closed=True)

    def attached(xs,ys,theta, off):
        a=theta+xs
        p=leg(ys,a)
        p[:,0]+=s*off*np.sin(a)
        p[:,1]+=off*np.cos(a)
        return p

    for label,theta,start,width,height in [('cargo bellows',1.40,503,.49,91),('seat patch pocket',2.53,442,.32,51)]:
        aa=np.array([-width,width,width*.94,width*.48,-width*.47,-width*.96])
        hh=start+height*np.array([.04,0,.85,.99,1,.89])
        points=attached(aa,hh,theta,2.1)
        c=attached(np.zeros(1),np.array([start+height*.52]),theta,4.0)
        if label=='seat patch pocket':
            u,v=np.meshgrid(np.linspace(-1,1,31),np.linspace(0,1,39))
            a=width*u*(1-.19*v)
            h=start+height*v-7.3*abs(u)**2*v+2.2*u
            patch=attached(a.ravel(),h.ravel(),theta,2.7).reshape(u.shape+(3,))
            obj=net('Cargo denim | '+label,patch,mats['denim'],'legs',wrap=False)
            border=np.vstack([patch[0],patch[1:,-1],patch[-1,-2::-1],patch[-2::-1,0]])
            tube('Cargo denim | raised pocket stitching',border,.42,mats['denim_thread'],'legs',sides=7,closed=True)
        else:
            obj=surface('Cargo denim | '+label,np.vstack([points,c]),[(j,(j+1)%6,6) for j in range(6)],mats['denim'],'legs')
            tube('Cargo denim | raised pocket stitching',guide([*points,points[0]],92),.45,mats['denim_thread'],'legs',sides=7)
        obj['GarmentCode panel']=('Right' if s>0 else 'Left')+' '+label
        if label=='cargo bellows':
            aa=np.array([-width*1.09,width*1.09,width*.96,.08,-width*.94]); hh=start+np.array([-3,-5,14,21,17])
            p=attached(aa,hh,theta,4.2)
            c=attached(np.zeros(1),np.array([start+8]),theta,5.1)
            surface('Cargo denim | boxed bellows flap',np.vstack([p,c]),[(j,(j+1)%5,5) for j in range(5)],mats['denim'],'legs')
            tube('Cargo denim | bellows flap stitching',guide([*p,p[0]],76),.43,mats['denim_thread'],'legs',sides=7)
            ball('Cargo denim | oxidized cargo snap',c[0]+[s*.75,.35,4],np.array([1.37,2.3,2.1]),mats['snap'],'legs',sides=17)
        else:
            h0=np.array([459,454,462,454,460])
            r=attached(np.linspace(-.25,.25,5),h0,theta,3.2)
            tube('Cargo denim | back pocket double arcuate',guide(r,35),.31,mats['denim_thread'],'legs',sides=7)

    row=boot_block['rows']
    q=section(row,np.linspace(804,861,70)[:,None],np.arange(92)[None,:]*TAU/92,.69,1.03)
    q[:,:,0]*=s
    boot=net('Work boot | toe box, leather vamp and ankle',q,mats['leather'],'boots')
    boot['GarmentCode panel']=boot_block['panels'][2*i]
    xx,dd,hh=np.moveaxis(q,-1,0)
    local=abs(xx)-79
    grain_rng=np.random.default_rng(9981)
    roughness=rust(local,dd,hh,grain_rng)
    scuff=.38*np.exp(-((hh-851)/7.9)**2)*np.maximum(0,dd/58)+.27*roughness
    scratches=(1+.085*np.sin(local*8.3+hh*3.4)+grain_rng.normal(0,.047,hh.shape))
    leather=rgb('694932')*(1-.39*roughness[...,None])+rgb('b5885b')*scuff[...,None]
    paint(boot,leather*scratches[...,None],909,225)
    boot['surfaceProfile']='grained work leather'
    sole=[(855,79,12,37.5,51),(857,79,13,38.8,53),(860,79,13,39.5,53.1),
          (864,79,13,39.6,53),(869,79,13,38.4,51.9),(870,79,13,36.2,49.5)]
    angles=np.arange(96)[None,:]*TAU/96
    qq=section(sole,np.linspace(855,870,24)[:,None],angles,.61)
    qq[:,:,0]*=s
    net('Work boot | oil-black lug sole',qq,mats['sole'],'boots')
    for h in (856,859):
        qp=section(sole,np.full(96,h),angles[0],.61); qp[:,0]*=s
        tube('Work boot | welt and waxed stitch',np.r_[qp,qp[:1]],.46,mats['denim_thread'],'boots',sides=6,closed=True)
    t=np.linspace(-1,1,76)
    r=np.c_[s*(79+32*t),60-24*t*t,848.9+3.6*t*t]
    tube('Work boot | scuffed toe-cap seam',r,.43,mats['leather_edge'],'boots',sides=8)
    tube('Work boot | double welt stitching',r+[0,-.5,-1.24],.31,mats['denim_thread'],'boots',sides=8)
    for k in (0,1,2):
        r=np.c_[s*(79+(28-4*k)*t),60.6-15.1*t*t+1.56*k,852.5+2.2*t*t+1.23*k]
        tube('Work boot | polish caught in flex crease',r,.19,mats['leather_edge'],'boots',sides=6)
    for k in range(6):
        h=828+3.62*k; d=35+3.2*k
        for x in (68,90):
            ball('Work boot | hook and oxidized eyelet',(s*x,d,h),np.array([1.9,.87,1.38]),mats['snap'],'boots',sides=14)
        for orientation in (-1,1):
            x1=79+11*orientation; x2=79-11*orientation
            tube('Work boot | frayed crossed laces',guide([(s*x1,d+.59,h),(s*79,d+3.6,h+1.5),
                 (s*x2,d+3.6,h+3.5)],24),.61,mats['lace'],'boots',sides=7)
    for aa in np.linspace(0,TAU,25,endpoint=False):
        p=section(sole,866.1,aa,.61)
        p[0]*=s
        ball('Work boot | tread lug',p,np.array([3.2,3.4,2.95]),mats['sole'],'boots',sides=10)


def hip(mats):
    rows=[(372,0,-6,86,54),(399,0,-7,89,56),(425,0,-7,91,55),
          (448,0,-6,93,54),(458,0,-6,93,54)]
    a=np.arange(228)[None,:]*TAU/228
    yy=np.linspace(372,458,82)[:,None]
    q=section(rows,yy,a,1.0)
    seat=net('Cargo denim | continuous seat and fly',q,mats['denim'],'pelvis',caps=False)
    flutter=np.sin(q[:,:,0]*4.21+q[:,:,2]*3.09+q[:,:,1]*5.8)
    paint(seat,(1+.10*flutter)[...,None]*rgb('463a31'),785,85)
    seat['surfaceProfile']='denim twill'
    for d in (1,-1):
        yy=np.linspace(389,457,31)
        tt=np.full_like(yy,d*.052)
        p=section(rows,yy,tt,1.0)
        p[:,1]+=1.39
        tube('Cargo denim | concealed fly topstitch',p,.27,mats['denim_thread'],'pelvis',sides=6)
    a=np.linspace(0,TAU,96)
    p=section(rows,np.full_like(a,391),a,.93)
    tube('Cargo denim | leather work belt',p,2.55,mats['leather_edge'],'pelvis',sides=8,closed=True)
    ball('Cargo denim | belt buckle',(0,49,391),np.array([6.4,1.9,3.9]),mats['snap'],'pelvis',sides=20)


def chain(mats):
    t=np.linspace(0,TAU,49,endpoint=False)
    points=np.c_[37*np.sin(t),2+53*np.cos(t),153+28*np.maximum(np.cos(t),0)**1.6]
    for i,(x,d,y) in enumerate(points):
        a=t[i]; arc=np.linspace(0,TAU,25)
        tangent=np.array([np.cos(a),-np.sin(a),-.31*np.sin(a)])
        cross=np.array([.55*np.sin(a),.55*np.cos(a),-.84]) if i%2 else np.array([0,0,1])
        q=[x,d,y]+3.6*np.cos(arc)[:,None]*tangent+1.87*np.sin(arc)[:,None]*cross
        tube('Necklace | interlocked curb link',q,.76,mats['chain'],'neck',sides=8,closed=True)


def build(path, reference, skin):
    pattern=json.loads(path.read_text())['blocks']
    image=read(reference)
    rng=np.random.default_rng(18251)
    mats={
      'cream':textured('Fabric | old canvas sand','b8946a',.81,(1100,920,1420),.0011),
      'pocket':textured('Fabric | stained pocket canvas','a78663',.77,(990,1090,1290),.0010),
      'binding':material('Fabric | sand hem and binding','b08e68',.76),
      'thread':material('Thread | straw top stitch','c8a479',.88),
      'ash':textured('Fabric | charcoal racing twill','34312d',.80,(1100,900,1170),.0012),
      'orange':material('Thread | rust embroidered race orange','b74821',.73),
      'tank':textured('Cotton | formerly white stretch rib','b8a28b',.85,(2600,160,152),.0014),
      'rib':material('Cotton | heavy rib strand','c3ad95',.86),
      'snap':material('Hardware | unpolished dark nickel','666160',.52,.54),
      'denim':textured('Denim | tobacco black 3 by 1 twill','514437',.88,(1180,900,1710),.00175),
      'denim_thread':material('Thread | dusty ochre workwear','98704c',.82),
      'leather':textured('Leather | scratched work boots','80583d',.71,(840,1060,870),.00172),
      'leather_edge':material('Leather | worn bevels','51372b',.68),
      'sole':material('Rubber | oil-tanned outsole','302824',.87),
      'lace':material('Cotton | tarred leather boot lace','856143',.8),
      'nails':material('Skin | compact dull fingernail','b88b75',.59,coat=.051),
      'crease':material('Skin | hand crease','774938',.73),
      'chain':material('Hardware | scratched zinc curb links','94918c',.36,.79),
    }
    undershirt(pattern['ribbed undershirt'],mats)
    racing_shirt(pattern['track shirt'],image,mats,rng)
    hip(mats)
    for i,sign in enumerate((1,-1)):
        sleeve_and_arm(pattern['short sleeve'],image,mats,skin,rng,i,sign)
        hands(mats,skin,sign)
        denim_and_boots(pattern['cargo jeans'],pattern['work boot quarter'],mats,rng,i,sign)
    chain(mats)
