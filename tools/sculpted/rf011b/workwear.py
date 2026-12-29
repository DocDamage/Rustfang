"""Sew the RF011B coverall, articulated protective gloves and lace-up PPE."""
import json
from math import pi

import numpy as np

from mesh import TAU, ball, guide, linear, material, net, paint, section, spline, surface, tube
from portrait import smooth


def rgb(h):
    return linear(np.array(list(bytes.fromhex(h)))/255)


def fabric(name,color,rough=.79,metal=0,pitch=(930,1240,1500),grain=.00124):
    mat=material(name,color,rough,metal)
    node=mat.node_tree.nodes
    links=mat.node_tree.links
    tex=node.new('ShaderNodeTexCoord')
    scale=node.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=pitch
    noise=node.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=1
    noise.inputs['Detail'].default_value=3.1
    bump=node.new('ShaderNodeBump')
    bump.inputs['Distance'].default_value=grain
    bump.inputs['Strength'].default_value=.25
    links.new(tex.outputs['Object'],scale.inputs[0]); links.new(scale.outputs[0],noise.inputs['Vector'])
    links.new(noise.outputs['Fac'],bump.inputs['Height'])
    links.new(bump.outputs['Normal'],node.get('Principled BSDF').inputs['Normal'])
    return mat


def finish(q,rng,base,dirt,level):
    x,d,y=np.moveaxis(q,-1,0)
    fabric=1+.094*np.sin(5.8*x+3*y-3.7*d)+.06*np.cos(4.1*y+3.4*d)+rng.normal(0,.06,x.shape)
    raw=(.29*np.sin(.097*y+.038*x-.051*d)*np.cos(.082*d-.049*y-.21*x)
         +.153*np.cos(.243*y+.278*x+.189*d)*np.cos(.19*d-.167*x+.251*y)
         +.082*np.cos(.57*y+.15*x)*np.sin(.37*x+.52*d)+rng.normal(0,.044,x.shape))
    mud=smooth(.19,.52,raw)*level
    return fabric[...,None]*(base*(1-.51*mud[...,None])+dirt*.73*mud[...,None])


def band(name,grid,m,part,direction=1):
    net(name+' | yellow binding',grid,m['yellow'],part,wrap=False)
    core=grid[5:-5].copy()
    normal=np.cross(np.gradient(core,axis=0),np.gradient(core,axis=1))
    normal/=np.maximum(.0001,np.linalg.norm(normal,axis=-1,keepdims=True))
    core+=.51*direction*normal
    net(name+' | reflective silver center',core,m['silver'],part,wrap=False)
    for j in (1,-2):
        q=grid[j].copy()
        q[:,1]+=.43*np.sign(q[:,1]+5)
        tube(name+' | tape selvedge stitches',q,.21,m['gold_thread'],part,sides=6)


def hood(m):
    # The hood has a lined neck opening and falls into a soft triangular stack behind the neck.
    t=np.linspace(.58,TAU-.58,145)[None,:]
    u=np.linspace(0,1,81)[:,None]
    front=np.maximum(np.cos(t),0)
    back=np.maximum(-np.cos(t),0)
    x=(32+(23-9*front)*np.sin(pi*u)**.66+7*u)*np.sin(t)
    d=-10+(34+(18-8*front)*np.sin(pi*u)+2.3*u)*np.cos(t)-13*back*np.sin(pi*u)-5*back*u
    y=145.5+41*u+36*front*(1-u)+24*back*np.sin(pi*u*.77)**1.15
    x+=1.4*np.sin(8*t+6*u)*np.sin(pi*u)
    d+=2.05*np.cos(13*t-6.2*u)*np.sin(pi*u)
    outer=np.stack([x,d,y],-1)
    garment=net('Coverall | three-piece rolled hood and dropped rear point',outer,m['base'],'torso',wrap=False)
    garment['GarmentCode panels']='Left hood gusset, Right hood gusset'
    inner=outer.copy()
    inner[:,:,0]*=.93
    inner[:,:,1]=.95*(inner[:,:,1]+9)-9
    inner[:,:,2]+=1.8
    net('Coverall | black hood lining',inner,m['lining'],'torso',wrap=False)
    rim=outer[0]+[0,0,.14]
    path=np.vstack([outer[::-1,0],rim[1:],outer[1:,-1]])
    tube('Coverall | double hood opening binding',path,.80,m['edge'],'torso',sides=8)
    for offset in (-.035,.035):
        col=np.argmin(abs(t[0]-pi-offset))
        p=outer[:,col]+[0,-.43,0]
        tube('Coverall | twin hood center stitches',p,.23,m['stitch'],'torso',sides=6)


def torso(block,m,rng):
    rows=block['rows']; start,end=rows[0][0],351
    yy=np.linspace(start,end,365)[:,None]
    u=np.linspace(0,1,455)[None,:]
    centers=np.array(rows)[:,0]
    cut=np.interp(yy,centers,block['opening'])
    t=cut+u*(TAU-2*cut)

    def drape(y,t,off=0):
        q=section(rows,y,t,.96)
        x,d,h=np.moveaxis(q,-1,0)
        gathered=smooth(288,352,y)*smooth(372,343,y)
        corrugation=((3.4*np.sin(16*t-.049*y)+1.8*np.sin(10*t+.14*y))*gathered
              +1.5*np.sin(5*t+.048*y)*smooth(159,260,y)+.85*np.sin(23*t+.073*y))
        offset=(corrugation*smooth(351,343,y)+off)
        x+=offset*np.sin(t)
        d+=offset*np.cos(t)
        h+=1.05*np.cos(8*t+.12*y)*smooth(151,170,y)*smooth(351,337,y)
        return q

    q=drape(yy,t)
    color=finish(q,rng,rgb('373539'),rgb('796a5e'),.28)
    front=(smooth(.16,.68,np.cos(t))*smooth(77,21,abs(q[:,:,0])))[...,None]
    color=color*(1-.12*front)
    obj=net('Coverall | zip-front cotton work shell',q,m['base'],'torso',wrap=False)
    obj['GarmentCode panels']=', '.join(block['panels'])
    obj['surfaceProfile']='cotton drill'
    paint(obj,color,8,535,wrap=False)
    edge=q[0]
    facing=edge.copy()
    facing[:,0]*=.91
    facing[:,1]=.91*(facing[:,1]+8)-8
    facing[:,2]+=5.1
    net('Coverall | sewn collar facing',np.stack([edge,facing]),m['lining'],'torso',wrap=False)
    tube('Coverall | collar cut edge binding',edge+[0,0,-.32],.67,m['edge'],'torso',sides=8)
    undershirt_rows=[(162,0,-8,38,38),(177,0,-8,49,46),(191,0,-8,65,54),
                    (215,0,-8,78,56),(246,0,-8,85,62),(266,0,-8,85,61)]
    us=section(undershirt_rows,np.linspace(162,266,73)[:,None],np.arange(96)[None,:]*TAU/96,.91,.74)
    us[:,:,2]+=12*np.maximum(0,np.cos(np.arange(96)*TAU/96))**8*smooth(198,162,us[:,:,2])
    net('Jersey undershirt | crew-neck collar and fabric',us,m['lining'],'torso',caps=False)
    rim=np.r_[us[0],us[0,:1]]
    tube('Jersey undershirt | bound neckline',rim,.69,m['rib'],'torso',sides=8,closed=True)
    hood(m)
    for j,(left,right) in enumerate(((.118,1.06),(TAU-1.06,TAU-.118),(2.05,4.23))):
        t=np.linspace(left,right,115)[None,:]
        h=np.linspace(249,275,23)[:,None]+3.8*abs(np.sin(t))
        band('Coverall | chest tape' if j<2 else 'Coverall | rear tape',drape(h,t,.98),m,'torso')

    def patch(x,y,off):
        w=spline(rows,y)[...,2]
        a=np.arcsin(np.clip(abs(x)/w,0,.996)**(1/.96))*np.sign(x)
        p=drape(y,a,off)
        p[...,0]=x
        p[...,2]=y
        return p

    zip_y=np.linspace(215,350,121)
    zip_x=np.zeros_like(zip_y)
    seam=patch(zip_x,zip_y,1.21)
    tube('Coverall | zipper channel',seam,1.23,m['lining'],'torso',sides=8)
    for s in (1,-1):
        tube('Coverall | zipper welt double fold',patch(zip_x+s*3.5,zip_y,1.44),.91,m['edge'],'torso',sides=7)
        tube('Coverall | zipper welt topstitch',patch(zip_x+s*5.6,zip_y,1.24),.22,m['stitch'],'torso',sides=6)
        for y0 in np.arange(220,352,3.5):
            tooth=patch(np.array([s*.77]),np.array([y0]),2.56)[0]
            ball('Coverall | oxidized coil zipper tooth',tooth,np.array([.62,.49,.45]),m['zip'],'torso',sides=11)
        u,v=np.meshgrid(np.linspace(0,1,51),np.linspace(0,1,25))
        x=s*(20+55*u)
        y=228+3*(u-.5)+v*(11-1.6*np.cos(pi*u)**6)
        q=patch(x,y,1.8+1.5*np.sin(pi*v))
        p=net('Coverall | breast pocket closure welt',q,m['edge'],'torso',wrap=False)
        p['GarmentCode panel']=('Left' if s>0 else 'Right')+' chest pocket welt'
        outline=np.vstack([q[0],q[1:,-1],q[-1,-2::-1],q[-2::-1,0]])
        tube('Coverall | breast pocket bartack edge',outline,.24,m['stitch'],'torso',sides=6,closed=True)
    p=patch(np.zeros(27),np.linspace(219,226,27),4.12)
    tube('Coverall | zipper pull bar',p,.90,m['zip'],'torso',sides=8)
    a=np.linspace(0,TAU,44)
    x=1.75*np.sin(a); y=224+3.35*np.cos(a)
    tube('Coverall | oval pull eye',patch(x,y,4.52),.43,m['zip'],'torso',sides=7,closed=True)


def sleeves(block,m,rng,i,s):
    rows=block['rows']

    def arm(y,a,off=0):
        q=section(rows,y,a,.96)
        x,d,h=np.moveaxis(q,-1,0)
        f=(3.1*np.cos(.134*y+4.1*a)+2.6*np.sin(.177*y-5.1*a))*smooth(284,362,y)*smooth(412,383,y)
        f+=1.13*np.sin(8*a+.09*y)+.82*np.cos(.164*y+12*a)
        x[:]=s*(x+(f+off)*np.sin(a))
        d+=(f+off)*np.cos(a)
        h-=8.6*np.sin(a)*smooth(216,292,y)
        return q

    h=np.linspace(rows[0][0],rows[-1][0],132)[:,None]
    a=np.arange(151)[None,:]*TAU/151
    q=arm(h,a)
    obj=net('Coverall | contoured sleeve and elbow folds',q,m['base'],'arm',caps=False)
    obj['GarmentCode panels']=', '.join(block['panels'][2*i:2*i+2])
    obj['surfaceProfile']='cotton drill'
    paint(obj,finish(q,rng,rgb('373539'),rgb('71645c'),.42),741,243+i*142)
    a=np.linspace(0,TAU,143)[None,:]
    hh=np.linspace(283,308,23)[:,None]
    band('Coverall | bicep tape',arm(hh,a,1.03),m,'arm',s)
    for theta in (1.81,1.844):
        p=arm(np.linspace(213,393,113),theta,.51)
        tube('Coverall | sleeve fell seam',p,.27,m['stitch'],'arm',sides=6)
    r=arm(np.full(91,394.5),np.linspace(0,TAU,91),.1)
    tube('Coverall | turnback sleeve cuff',r,1.13,m['edge'],'arm',sides=8,closed=True)


def fingers(s):
    return [np.asarray([(s*x,d,y) for x,d,y in path]) for path in (
        [(140,25,486),(137,28,501),(134,31,513),(131,34,520)],
        [(146,20,489),(145,22,505),(142,26,520),(138,30,529)],
        [(152,13,487),(152,15,502),(149,20,518),(146,23,526)],
        [(157,6,481),(157,9,496),(156,13,507),(152,18,516)],
        [(134,22,466),(130,27,478),(127,32,490),(129,37,499)],
    )]


def gloves(block,m,rng,i,s):
    rows=block['rows']
    h=np.linspace(391,rows[-1][0],98)[:,None]
    a=np.arange(132)[None,:]*TAU/132
    q=section(rows,h,a,.90)
    x,d,y=np.moveaxis(q,-1,0)
    creases=1.44*np.sin(.28*y+3*a)*smooth(396,437,y)*smooth(469,448,y)
    center_x,center_d,_,_=np.moveaxis(spline(rows,h),-1,0)
    fitted=.80+.20*smooth(392,407,h)
    x[:]=s*(center_x+(x-center_x)*fitted+creases*np.sin(a))
    d[:]=center_d+(d-center_d)*fitted+creases*np.cos(a)
    y-=7.6*np.sin(a)*smooth(411,391,h)
    cuff=net('Gauntlet | coated elbow-length cuff and flex panel',q,m['glove'],'arm',caps=False)
    cuff['GarmentCode panels']=', '.join(block['panels'][2*i:2*i+2])
    cuff['surfaceProfile']='coated PPE'
    paint(cuff,finish(q,rng,rgb('d5a620'),rgb('806126'),.77),263+i*145,916)
    for j in (7,13):
        ring=q[j]
        tube('Gauntlet | double-fold yellow cuff',np.r_[ring,ring[:1]],.69,m['glove_edge'],'arm',sides=7,closed=True)
    palm_rows=[(446,145,8,14.9,14.0),(460,145,10,15.5,14.0),(473,148,13,15.5,13.1),
               (486,149.5,14,14.5,11.9),(494,149.5,16,11.5,8.4)]
    grid=section(palm_rows,np.linspace(446,494,55)[:,None],np.arange(83)[None,:]*TAU/83,.79,.59)
    grid[:,:,0]*=s
    palm=net('Palm | thick coated glove',grid,m['glove'],'hands')
    palm['GarmentCode panel']=('Left' if s>0 else 'Right')+' reinforced glove palm'
    paint(palm,finish(grid,rng,rgb('d1a222'),rgb('8b6628'),1.0),552+i*94,896)
    for k,(label,pts) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(s))):
        p=guide(pts,46)
        t=np.linspace(0,1,len(p))
        radius=np.interp(t,[0,.19,.40,.60,.81,.96,1],[6.0,5.45,4.77,4.53,4.07,3.7,.90])
        radius*=.86 if label=='Little' else 1.03 if k==4 else 1
        tube(f'{label} | cupped glove phalanges',p,radius,m['glove'],'hands',sides=18)
        seam=p.copy(); seam[:,1]-=radius*.85
        tube(f'{label} | outside sewn fingertip dart',seam[4:-2],.18,m['glove_edge'],'crease',sides=6)
        for j in (16,31):
            x,d,y=p[j]
            r=radius[j]
            curve=np.c_[x+np.linspace(-.81,.81,21)*r,d+(r*.78)*np.sin(np.linspace(0,pi,21)),
                        y+np.linspace(-.65,.65,21)]
            tube(f'{label} | crease in protective shell',curve,.24,m['glove_edge'],'crease',sides=6)
    for xx in (140,146,152):
        q=guide([(s*(xx-2),2.5,460),(s*xx,1.2,474),(s*(xx+1),5.5,486)],38)
        tube('Palm | raised back reinforcement stitch',q,.37,m['glove_edge'],'hands',sides=7)


def lower(block,boot_block,m,rng,i,s):
    rows=block['rows']

    def leg(y,a,off=0):
        q=section(rows,y,a,.91)
        x,d,h=np.moveaxis(q,-1,0)
        f=(1.94*np.sin(.096*y+6.2*a)+2.5*np.cos(.125*y-4.4*a))*smooth(470,601,y)
        f+=(3.47*np.cos(.204*y+3.8*a)+2.08*np.sin(.268*y-6.3*a))*smooth(731,805,y)*smooth(833,815,y)
        f+=1.56*np.sin(12*a+.081*y)*smooth(758,808,y)*smooth(826,815,y)
        join=1-smooth(461,519,y)
        x[:]=s*(join*(92*np.maximum(0,np.sin(a)))+(1-join)*(x+(f+off)*np.sin(a)))
        d[:]=join*(-6+54*np.cos(a))+(1-join)*(d+(f+off)*np.cos(a))
        h[:]=y+24*np.minimum(np.sin(a),0)**2*join+(1-join)*1.45*np.sin(5*a+.095*y)*smooth(697,800,y)
        return q

    y=np.linspace(461,824,345)[:,None]; a=np.arange(229)[None,:]*TAU/229
    q=leg(y,a)
    weight=(.27+.51*smooth(488,795,q[:,:,2]))
    shade=finish(q,rng,rgb('373539'),rgb('77695e'),weight)
    obj=net('Coverall | cargo leg with bunched ankle',q,m['base'],'legs',caps=False)
    obj['GarmentCode panels']=', '.join(block['panels'][2*i:2*i+2])
    obj['surfaceProfile']='cotton drill'
    paint(obj,shade,479+244*i,870-345)
    t=np.linspace(0,TAU,181)[None,:]
    y=np.linspace(695,724,23)[:,None]+4.6*np.cos(t+.3)
    band('Coverall | calf tape with curved reflective center',leg(y,t,1.22),m,'legs',s)
    for theta in (1.50,1.535,4.777):
        p=leg(np.linspace(468,822,128),theta,.42)
        tube('Coverall | cargo leg twin seam',p,.24,m['stitch'],'legs',sides=6)
    t=np.linspace(0,TAU,116)
    for y0 in (819,823.8):
        ring=leg(np.full_like(t,y0),t,1.25)
        tube('Coverall | gathered ankle binding',ring,.86,m['edge'],'legs',sides=8,closed=True)

    a,v=np.meshgrid(np.linspace(.87,1.98,54),np.linspace(0,1,61))
    height=494+101*v-6*v*abs((a-1.425)/.555)**3
    panel_points=leg(height,a,1.43+2.18*np.sin(pi*v)*np.sin(pi*(a-.87)/1.11))
    pocket=net('Coverall | bulky bellows pocket',panel_points,m['base'],'legs',wrap=False)
    pocket['GarmentCode panel']=('Left' if s>0 else 'Right')+' cargo bellows'
    border=np.vstack([panel_points[0],panel_points[1:,-1],panel_points[-1,-2::-1],panel_points[-2::-1,0]])
    tube('Coverall | cargo double-needle pocket topstitch',border,.36,m['edge'],'legs',sides=8,closed=True)
    p=leg(np.linspace(512,588,55),1.43,3.8)
    tube('Coverall | cargo bellows center crease',p,.43,m['edge'],'legs',sides=7)
    a,v=np.meshgrid(np.linspace(.83,2.02,56),np.linspace(0,1,27))
    y=491+25*v-3.2*v*((a-1.425)/.595)**2
    panel=leg(y,a,2.7+1.3*np.sin(pi*v))
    flap=net('Coverall | cargo pocket closure flap',panel,m['edge'],'legs',wrap=False)
    flap['GarmentCode panel']=('Left' if s>0 else 'Right')+' cargo flap'
    tube('Coverall | cargo flap topstitch',panel[-2],.28,m['stitch'],'legs',sides=7)
    snap=leg(np.array([507]),np.array([1.44]),4.9)[0]
    ball('Coverall | enclosed press stud',snap,np.array([.89,1.73,1.85]),m['zip'],'legs',sides=17)

    angle=np.arange(112)[None,:]*TAU/112
    rows=boot_block['rows']
    h=np.linspace(rows[0][0],rows[-1][0],72)[:,None]
    q=section(rows,h,angle,.72,1.1)
    q[:,:,0]*=s
    boot=net('Service boot | safety toe and grained leather vamp',q,m['boot'],'boots')
    boot['GarmentCode panel']=boot_block['panels'][2*i]
    boot['surfaceProfile']='worked leather'
    paint(boot,finish(q,np.random.default_rng(1411),rgb('343032'),rgb('9a7857'),.88),751,889)
    sole=[(861,92,15,34.8,56),(864,92,15,36.5,57),(868,92,15,37.9,58.4),
          (873,92,15,38,58),(876,92,15,36.5,56.4),(878,92,15,34.8,55)]
    grid=section(sole,np.linspace(861,878,27)[:,None],angle,.63)
    grid[:,:,0]*=s
    net('Service boot | molded anti-slip outsole',grid,m['sole'],'boots')
    for y0 in (862,865):
        path=section(sole,np.full(112,y0),angle[0],.63)
        path[:,0]*=s
        tube('Service boot | welt thread along sole',np.r_[path,path[:1]],.43,m['boot_edge'],'boots',sides=7,closed=True)
    for aa in np.linspace(0,TAU,28,endpoint=False):
        p=section(sole,873.9,aa,.63); p[0]*=s
        ball('Service boot | molded tread lug',p,np.array([3.3,3.8,3.4]),m['sole'],'boots',sides=12)
    a=np.linspace(-1,1,78)
    for y0,d0 in ((852.0,58.8),(853.3,59.3)):
        tube('Service boot | curved toe-cap stitching',np.c_[s*(92+30*a),d0-31*a*a,y0+6.7*a*a],
             .31,m['boot_edge'],'boots',sides=8)
    for k in range(7):
        y=816+4.42*k; d=23.5+4.55*k
        for x in (81.2,102.8):
            ball('Service boot | lacing eyelet',(s*x,d,y),np.array([1.73,.69,1.32]),m['zip'],'boots',sides=15)
        for hand in (-1,1):
            tube('Service boot | crisscross boot lace',guide([(s*(92+10.8*hand),d+.68,y),
                  (s*92,d+3.9,y+2.25),(s*(92-10.8*hand),d+4.8,y+4.3)],25),.52,m['lace'],'boots',sides=7)


def waist(m,rng):
    y=np.linspace(351,461,97)[:,None]; a=np.arange(237)[None,:]*TAU/237
    rows=[(351,0,-4,78,56),(354,0,-4,75.0,55.0),(365,0,-4,76.0,54),(377,0,-4,79.0,54),
          (394,0,-5,88.2,58),(417,0,-6,92.3,59),(439,0,-6,93,56),(461,0,-6,92,54)]
    q=section(rows,y,a,.96+.04*smooth(360,461,y))
    x,d,h=np.moveaxis(q,-1,0)
    gather=(2.1*np.cos(29*a+.11*y)+1.0*np.sin(20*a+.081*y))*smooth(396,368,y)*smooth(351,354,y)
    gather+=1.0*np.sin(11*a-.12*y)*smooth(461,410,y)*smooth(351,368,y)
    x+=gather*np.sin(a); d+=gather*np.cos(a)
    panel=net('Coverall | continuous elastic seat and enclosed fly',q,m['base'],'pelvis',caps=False)
    paint(panel,finish(q,rng,rgb('373539'),rgb('75655b'),.30),8,916)
    panel['surfaceProfile']='cotton drill'
    for y0 in (351,355,366.4,373):
        t=np.linspace(0,TAU,141)
        p=section(rows,np.full_like(t,y0),t,1.0)
        tube('Coverall | elastic waist casing stitch',p,.31,m['edge'],'pelvis',sides=7,closed=True)
    for a0 in (-.043,.043):
        yy=np.linspace(367,451,67)
        pp=section(rows,yy,a0,1.0)
        pp[:,1]+=.8
        tube('Coverall | concealed fly seam',pp,.29,m['stitch'],'pelvis',sides=7)


def build(path):
    patterns=json.loads(path.read_text())['blocks']
    rng=np.random.default_rng(22011)
    m=dict(base=fabric('Coverall | graphite cotton drill','373539'),
           edge=material('Coverall | rolled gray bindings','48464b',.86),
           lining=fabric('Coverall | black stretch jersey','2c2b30',.88),
           rib=material('Coverall | dark collar rib','38363b',.8),
           stitch=material('Thread | charcoal polyester stitch','595556',.89),
           gold_thread=material('Thread | safety tape stitch','ac851d',.8),
           yellow=fabric('PPE | yellow fluorescent backing','e7b91e',.58,grain=.00054),
           silver=fabric('PPE | glass-bead reflective field','b8b5a5',.38,.27,grain=.00046),
           zip=material('Hardware | oxidized zipper and eyelets','7a746e',.44,.61),
           glove=fabric('Gauntlet | stained mustard elastomer','cda027',.66,pitch=(1090,960,1030)),
           glove_edge=material('Gauntlet | seams and grimy flex creases','a87e20',.73),
           boot=fabric('Boot | blackened worn leather','343032',.65,pitch=(790,810,870),grain=.00144),
           boot_edge=material('Boot | creased seam leather','514744',.7),
           lace=material('Boot | dirty braided laces','4f4944',.84),
           sole=material('Boot | molded slip-resistant rubber','282629',.85))
    torso(patterns['coverall body'],m,rng)
    waist(m,rng)
    for i,s in enumerate((1,-1)):
        sleeves(patterns['articulated sleeve'],m,rng,i,s)
        gloves(patterns['gauntlet cuff'],m,rng,i,s)
        lower(patterns['cargo legs'],patterns['boot quarter'],m,rng,i,s)
