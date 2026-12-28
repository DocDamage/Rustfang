"""Anatomical pivots, corrective bends and secondary chains in game coordinates."""
import bpy
import numpy as np
from mathutils import Vector
from math import sin,cos,pi

def xyz(p):
    return Vector((p[0],-p[2],p[1]))

def armature(data):
    d=data['d']
    p=data['parts']
    bones={}
    def add(name,parent,offset,length):
        base=bones[parent][0] if parent else Vector()
        bones[name]=(base+xyz(offset),parent,xyz(length))
    add('hips',None,p['hips']['offset'],(0,.105,0))
    add('spine','hips',(0,.105,0),(0,.129,0))
    add('chest','spine',(0,.129,0),(0,.303,0))
    add('neck','chest',(0,.303,0),(0,.09,.036))
    add('face','neck',(0,p['face']['offset'][1]-.537,.036),(0,data['size'],0))
    add('jaw','face',(0,.103,.01),(0,-.065,.109))
    for i,q in enumerate((-1,1)):
        k=str(i)
        w=d['shoulder']
        l=d['legs']
        add('clavicle'+k,'chest',(q*.064,.242,0),(q*(w-.064),0,0))
        add('arm'+k,'clavicle'+k,(q*(w-.064),0,0),(0,-.323,0))
        add('elbow'+k,'arm'+k,(0,-.323,0),(0,0,.053))
        add('hand'+k,'arm'+k,(0,-.323,0),(0,-.254,0))
        add('wrist'+k,'hand'+k,(0,-.254,0),(0,-.092,.027))
        add('leg'+k,'hips',p['leg'+k]['offset'],(0,-.401*l,0))
        add('knee'+k,'leg'+k,(0,-.401*l,0),(0,0,.079))
        add('shin'+k,'leg'+k,(0,-.401*l,0),(0,-.359*l,0))
        add('foot'+k,'shin'+k,(0,-.359*l,0),(0,-.066,.161))
        add('hair'+k,'face',(q*.111,.236,-.055),(0,-.125,-.034))
        add('lock'+k,'hair'+k,(0,-.125,-.034),(0,-.15,-.052))
        short=d['hat'] in ('pomp','cap')
        seam=(0,-.073,-.058) if short else (0,-.181,-.058)
        add('cloth'+k,'hips',(q*d['hip']*.72,.084,-.092),seam)
        add('hem'+k,'cloth'+k,seam,(0,-.081 if short else -.191,-.068))
    rig=bpy.data.objects.new('Driver',bpy.data.armatures.new(d['name']))
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.show_in_front=True
    rig.data.display_type='STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(head,parent,axis) in bones.items():
        b=rig.data.edit_bones.new(name)
        b.head=head
        b.tail=head+axis
        if parent:b.parent=rig.data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig

def smooth(x):
    a=np.clip(x,0,1)
    return a*a*(3-2*a)

def paint(obj,name,data,rig,groom):
    d=data['d']
    n=len(obj.data.vertices)
    pts=np.empty(3*n,'f')
    obj.data.vertices.foreach_get('co',pts)
    x,z,y=pts.reshape(-1,3).T
    z=-z
    result={name:np.ones(n)}
    def take(base,bone,w):
        value=result[base]*w
        result[base]-=value
        result[bone]=result.get(bone,0)+value
    if name=='face':
        scale=data['size']
        loose=np.arange(n)>=groom if 'detail' in obj.name else np.ones(n,dtype=bool)
        fall=smooth((.79-y/scale)/.56)*smooth((abs(x)/scale-.2)/.18)
        flow=np.maximum(fall,smooth((-z/scale-.19)/.33)*smooth((.98-y/scale)/.57))
        if d['hat'] in ['hardhat','helmet','cap','rail','top','chef','vault','horn','lure','toad']:
            flow*=.28
        for k,side in [('0',x<0),('1',x>=0)]:
            take(name,'hair'+k,flow*loose*side)
            take('hair'+k,'lock'+k,smooth((.45-y/scale)/.52))
        take(name,'jaw',smooth((.221-y/scale)/.137)*smooth((z/scale-.092)/.207))
    elif name in ('hips','chest'):
        for k,side in [('0',x<0),('1',x>=0)]:
            cloth=smooth((.103-y)/.171)*smooth((abs(x)-d['hip']*.54)/.087)
            fabric=np.maximum(smooth((-.081-z)/.063),smooth((-.075-y)/.105))
            take(name,'cloth'+k,cloth*fabric*side)
            short=d['hat'] in ('pomp','cap')
            take('cloth'+k,'hem'+k,smooth((.046-y)/.091 if short else (-.051-y)/.194))
        if name=='chest':
            take(name,'hips',1-smooth((y-.028)/.14))
            take(name,'spine',1-smooth((y-.151)/.158))
            take(name,'neck',smooth((y-.516)/.138)*smooth((.158-abs(x))/.069))
            for k,q in [('0',-1),('1',1)]:
                take(name,'clavicle'+k,.74*smooth((x*q-.071)/.124)*smooth((y-.353)/.146))
    else:
        k=name[-1]
        limb=name[:-1]
        upper=limb in ('arm','leg')
        arm=limb in ('arm','hand')
        proximal=('arm' if arm else 'leg')+k
        distal=('hand' if arm else 'shin')+k
        bend=('elbow' if arm else 'knee')+k
        off=.323 if arm else .401*d['legs']
        u=(y+(off if upper else 0))/(.092 if arm else .113)
        take(name,bend,.81*(1-smooth(abs(u))))
        take(name,distal if upper else proximal,smooth(.5+(-u if upper else u)*.5))
        if upper:take(name,'clavicle'+k if arm else 'hips',.76*smooth((y+.124)/.178))
        elif arm:take(name,'wrist'+k,smooth((-y-.203)/.089))
        else:take(name,'foot'+k,smooth((-y/d['legs']-.29)/.136))
    for key,w in result.items():
        v=np.rint(w*255).astype(int)
        if not v.any():continue
        group=obj.vertex_groups.new(name=key)
        for level in np.unique(v):
            if level:group.add(np.flatnonzero(v==level).tolist(),float(level)/255,'REPLACE')
    mod=obj.modifiers.new('Deform','ARMATURE')
    mod.object=rig
    mod.use_deform_preserve_volume=False

def pack_skin(mesh,obj,order):
    names=[order.index(g.name) for g in obj.vertex_groups]
    packed=bytearray()
    for v in mesh.vertices:
        groups=sorted(((g.weight,names[g.group]) for g in v.groups if g.weight>0),reverse=True)[:4]
        total=sum(w for w,_ in groups)
        if not total:raise ValueError('Unweighted '+obj.name)
        weights=[round(255*w/total) for w,_ in groups]
        weights[0]+=255-sum(weights)
        pairs=[(i,w) for (_,i),w in zip(groups,weights)]+[(0,0)]*(4-len(groups))
        packed.extend(i for i,_ in pairs)
        packed.extend(w for _,w in pairs)
    return packed
