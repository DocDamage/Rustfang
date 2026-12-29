"""Ash's rest landmarks and deform weights for Rustfang's 45 bone layout."""

import numpy as np

from anatomy import fingers
from mesh import SOLE, SCALE


def pt(x, d, y):
    return (np.array([x, SOLE-y, d])*SCALE).tolist()


rest = dict(
    joints=[pt(*q) for q in [
        (0,-1,473),(0,0,329),(0,-8,157),
        (108,-6,207),(131,3,334),(-108,-6,207),(-131,3,334),
        (49,-4,473),(70,5,650),(-49,-4,473),(-70,5,650),
    ]],
    hands=[pt(side*144,25,481) for side in (1,-1)],
    gripPivots=[pt(side*142,43,514) for side in (1,-1)],
    feet=[pt(side*84,-4,865) for side in (1,-1)],
    footBones=[43,44], wide=.253, deep=.161, coat=False,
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
    elif part=='neck':
        split(1,2,ramp(y,204,147))
    elif part=='arm':
        split(arm,arm+1,ramp(y,300,366))
        add(1,ramp(y,221,177)*ramp(abs(x)/SCALE,127,91))
        add(hands[side]['palm'],ramp(y,470,504)*.86)
    elif part=='hands':
        hand=hands[side]
        if name.startswith('Palm'):
            split(arm+1,hand['palm'],ramp(y,470,513))
        else:
            digit=next(d for d in hand['digits'] if name.lower().startswith(d['name']))
            w[:,hand['palm']]=1
            for i,p in enumerate(digit['points'][:3]):
                add(digit['index']+i,ramp(h,p[1]+.009,p[1]-.008))
    elif part=='legs':
        split(leg,leg+1,ramp(y,607,690))
        seat=ramp(y,531,447)
        inseam=ramp(y,521,491)*ramp(abs(x)/SCALE,25,2)
        add(0,np.maximum(seat,inseam))
    elif part=='boots':
        split(43+side,leg+1,ramp(y,910,826))
    elif part in ('chain','sash'):
        split(0,leg,ramp(y,417,549)*(.37 if part=='chain' else .74))
        if part=='sash':
            add(leg+1,ramp(y,620,721)*.63)
    else:
        split(1,0,ramp(y,302,430))
        shoulder=.24*ramp(abs(x)/SCALE,61,105)*ramp(y,242,185)
        add(3,shoulder*(x>0))
        add(5,shoulder*(x<0))
    ids=np.argsort(-w,axis=1)[:,:4]
    packed=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(int)
    packed[:,0]+=255-packed.sum(axis=1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def blender(p):
        return (p[0],-p[2],p[1])

    j=rest['joints']
    bones=[
        ('Hips',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],pt(0,-6,75),1),
        ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],rest['hands'][0],3),
        ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],rest['hands'][1],5),
        ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],rest['feet'][0],7),
        ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],rest['feet'][1],9),
    ]
    for i,(side,label) in enumerate(((1,'L'),(-1,'R'))):
        hand=hands[i]
        bones.append(('Hand.'+label,rest['hands'][i],pt(side*145,35,525),hand['fore']))
        for digit in hand['digits']:
            p=digit['points']
            for k in range(3):
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label,p[k],p[k+1],
                              (digit['index']+k-1 if k else hand['palm'])))
    for i,(side,label) in enumerate(((1,'L'),(-1,'R'))):
        bones.append(('Foot.'+label,rest['feet'][i],pt(side*91,74,945),8+2*i))
    assert len(bones)==45

    data=bpy.data.armatures.new('Ash | 45-joint performance rig')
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
        deform=obj.modifiers.new('Ash | performance weights','ARMATURE')
        deform.object=rig
        deform.use_deform_preserve_volume=True
        obj.parent=rig
    rig.hide_set(True)
