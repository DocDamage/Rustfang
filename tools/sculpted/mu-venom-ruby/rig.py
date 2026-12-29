"""Ruby's rest landmarks and deform weights for Rustfang's 45-bone layout."""

import numpy as np

from anatomy import fingers
from mesh import SOLE, SCALE


def pt(x, d, y):
    return (np.array([x, SOLE-y, d])*SCALE).tolist()


rest = dict(
    joints=[pt(*q) for q in [
        (0,-11,398),(0,-8,276),(0,-10,132),
        (84,-6,188),(105,-1,312),(-84,-6,188),(-105,-1,312),
        (43,-10,398),(66,4,568),(-43,-10,398),(-66,4,568),
    ]],
    hands=[pt(side*129,17,424) for side in (1,-1)],
    gripPivots=[pt(side*128,34,455) for side in (1,-1)],
    feet=[pt(side*97,-8,788) for side in (1,-1)],
    footBones=[43,44], wide=.231, deep=.148, coat=False,
)
hands = [
    dict(palm=11+16*i, fore=4+2*i,
         digits=[dict(index=12+16*i+3*k, name=name, points=[pt(*q) for q in path])
                 for k,(name,path) in enumerate(zip(('index','middle','ring','little','thumb'),fingers(side)))])
    for i,side in enumerate((1,-1))
]


def ramp(x, start, end):
    t=np.clip((x-start)/(end-start),0,1)
    return t*t*(3-2*t)


def weights(part, name, q):
    x,h,_=q.T
    y=SOLE-h/SCALE
    side=int(x.mean()<0)
    arm=3+2*side
    leg=7+2*side
    w=np.zeros((len(y),45))

    def split(a,b,t):
        w[:,a],w[:,b]=1-t,t

    def add(joint,t):
        w[:,:]*=1-t[:,None]
        w[:,joint]+=t

    if part=='head':
        w[:,2]=1
    elif part=='hair':
        split(2,1,.82*ramp(y,148,245))
    elif part=='neck':
        split(1,2,ramp(y,172,116))
    elif part=='arm':
        split(arm,arm+1,ramp(y,289,335))
        add(1,ramp(y,201,166)*ramp(abs(x)/SCALE,106,65))
        add(hands[side]['palm'],ramp(y,415,442)*.82)
    elif part=='hands':
        hand=hands[side]
        if name.startswith('Palm'):
            split(arm+1,hand['palm'],ramp(y,415,442))
        else:
            digit=next(d for d in hand['digits'] if name.lower().startswith(d['name']))
            w[:,hand['palm']]=1
            for i,p in enumerate(digit['points'][:3]):
                add(digit['index']+i,ramp(h,p[1]+.009,p[1]-.008))
    elif part in ('legs','seat'):
        # Weight the shared yoke and leg edges identically at the crotch.
        thigh=np.arange(len(y))
        leg_ids=7+2*(x<0)
        knee=ramp(y,533,608)
        w[thigh,leg_ids],w[thigh,leg_ids+1]=1-knee,knee
        seat=ramp(y,454,394)
        inseam=ramp(y,468,409)*ramp(abs(x)/SCALE,38,3.5)
        add(0,np.maximum(seat,inseam))
        add(1,.34*ramp(y,358,328))
    elif part=='boots':
        split(43+side,leg+1,ramp(y,811,749))
    else:
        split(1,0,ramp(y,263,368))
        shoulder=.25*ramp(abs(x)/SCALE,48,86)*ramp(y,224,172)
        add(3,shoulder*(x>0))
        add(5,shoulder*(x<0))
        if name.startswith('Ruby continuous neck'):
            add(2,ramp(y,172,116))
    ids=np.argsort(-w,axis=1)[:,:4]
    packed=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(int)
    packed[:,0]+=255-packed.sum(axis=1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def blender(p):
        return (p[0],-p[2],p[1])

    j=rest['joints']
    bones=[
        ('Hips',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],pt(0,0,66),1),
        ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],rest['hands'][0],3),
        ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],rest['hands'][1],5),
        ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],rest['feet'][0],7),
        ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],rest['feet'][1],9),
    ]
    for i,(side,label) in enumerate(((1,'L'),(-1,'R'))):
        hand=hands[i]
        bones.append(('Hand.'+label,rest['hands'][i],pt(side*130,24,464),hand['fore']))
        for digit in hand['digits']:
            p=digit['points']
            for k in range(3):
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label,p[k],p[k+1],
                              (digit['index']+k-1 if k else hand['palm'])))
    for i,(side,label) in enumerate(((1,'L'),(-1,'R'))):
        bones.append(('Foot.'+label,rest['feet'][i],pt(side*101,67,851),8+2*i))
    assert len(bones)==45

    data=bpy.data.armatures.new('Ruby | 45-joint performance rig')
    rig=bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    rig.show_in_front=True
    bpy.ops.object.mode_set(mode='EDIT')
    for name,head,tail,parent in bones:
        bone=data.edit_bones.new(name)
        bone.head,bone.tail=blender(head),blender(tail)
        if parent is not None:
            bone.parent=data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in bpy.context.scene.objects:
        if 'part' not in obj:
            continue
        verts=np.empty(len(obj.data.vertices)*3,'f')
        obj.data.vertices.foreach_get('co',verts)
        coords=verts.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
        skin=weights(obj['part'],obj.name,coords)
        for bone_index in np.unique(skin[:,:4]):
            sums=np.sum((skin[:,:4]==bone_index)*skin[:,4:],axis=1)
            nonzero=np.flatnonzero(sums)
            if nonzero.size:
                group=obj.vertex_groups.new(name=bones[bone_index][0])
                for strength in np.unique(sums[nonzero]):
                    group.add(np.flatnonzero(sums==strength).tolist(),strength/255,'REPLACE')
        deform=obj.modifiers.new('Ruby | performance weights','ARMATURE')
        deform.object=rig
        deform.use_deform_preserve_volume=True
        obj.parent=rig
    rig.hide_set(True)
