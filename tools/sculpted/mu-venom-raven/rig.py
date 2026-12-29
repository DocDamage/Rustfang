"""Raven's character-specific fitting landmarks and Tailor skin influences."""
import numpy as np
from mesh import SCALE, SOLE
from wardrobe import fingers


def pt(x,d,y):
    return (np.array([x,SOLE-y,d])*SCALE).tolist()


wrists = [pt(s*129,11,416) for s in (1,-1)]
rest = dict(
    joints=[pt(*q) for q in [
        (0,-10,372),(0,-10,252),(0,-8,132),
        (81,-9,185),(112,0,312),(-81,-9,185),(-112,0,312),
        (45,-11,386),(77,0,589),(-45,-11,386),(-77,0,589),
    ]],
    hands=[pt(s*130.8,16.1,451) for s in (1,-1)],
    gripPivots=[pt(s*130,15.5,442) for s in (1,-1)],
    feet=[pt(s*105,-18,790) for s in (1,-1)],
    footBones=[43,44], wide=.189, deep=.146,
)
hands = [
    dict(palm=11+16*i,fore=4+2*i,wrist=wrists[i],
         digits=[dict(index=12+16*i+3*k,name=label,points=[pt(*q) for q in path])
                 for k,(label,path) in enumerate(zip(('index','middle','ring','little','thumb'),fingers(s)))])
    for i,s in enumerate((1,-1))
]


def ramp(x,start,end):
    t = np.clip((x-start)/(end-start),0,1)
    return t*t*(3-2*t)


def weights(part,name,q):
    x,height,_ = q.T
    y = SOLE-height/SCALE
    side = int(x.mean()<0)
    arm = 3+2*side
    leg = 7+2*side
    w = np.zeros((len(x),45))

    def split(a,b,t):
        w[:,a],w[:,b] = 1-t,t

    def layer(bone,t):
        w[:,:] *= 1-t[:,None]
        w[:,bone] += t

    if part=='head':
        w[:,2]=1
    elif part=='neck':
        split(1,2,ramp(y,167,119))
        layer(0,ramp(y,261,356))
    elif part in ('front hair','rear hair'):
        split(2,1,.82*ramp(y,132,261))
    elif part in ('shoulder','fringe'):
        split(1,arm,.84*ramp(abs(x)/SCALE,64,107)*ramp(y,155,198))
    elif part=='arm':
        split(arm,arm+1,ramp(y,282,343))
        layer(1,ramp(y,219,167)*ramp(abs(x)/SCALE,111,73)*.78)
    elif part=='hands':
        hand=hands[side]
        label=name.split('.')[0].split(' ')[0].lower()
        if label=='palm':
            split(arm+1,hand['palm'],ramp(y,413,442))
        else:
            digit=next(d for d in hand['digits'] if d['name']==label)
            w[:,hand['palm']]=1
            for k,p in enumerate(digit['points'][:3]):
                layer(digit['index']+k,ramp(height,p[1]+.003,p[1]-.006))
    elif part=='legs':
        split(leg,leg+1,ramp(y,559,627))
        shared=ramp(abs(x)/SCALE,20,1)*ramp(y,447,431)
        layer(0,np.maximum(ramp(y,462,412),shared))
    elif part=='pelvis':
        w[:,0]=1
    elif part=='boots':
        split(leg+1,43+side,ramp(y,751,808))
    else:
        split(1,0,ramp(y,261,356))
    ids=np.argsort(-w,axis=1)[:,:4]
    packed=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(int)
    packed[:,0]+=255-packed.sum(1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def blender(p):
        return (p[0], -p[2], p[1])

    j = rest['joints']
    bones = [
        ('Hips', j[0], j[1], None), ('Spine', j[1], j[2], 0),
        ('Head', j[2], pt(0, 0, 40), 1),
        ('Upper arm.L', j[3], j[4], 1), ('Forearm.L', j[4], wrists[0], 3),
        ('Upper arm.R', j[5], j[6], 1), ('Forearm.R', j[6], wrists[1], 5),
        ('Thigh.L', j[7], j[8], 0), ('Shin.L', j[8], rest['feet'][0], 7),
        ('Thigh.R', j[9], j[10], 0), ('Shin.R', j[10], rest['feet'][1], 9),
    ]
    for index, (side, label) in enumerate(((1, 'L'), (-1, 'R'))):
        hand = hands[index]
        bones.append(('Hand.'+label, wrists[index], pt(side*130, 15.5, 442), hand['fore']))
        for digit in hand['digits']:
            p = digit['points']
            for k in range(3):
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label, p[k], p[k+1],
                              (digit['index']+k-1 if k else hand['palm'])))
    for index, (side, label) in enumerate(((1, 'L'), (-1, 'R'))):
        bones.append(('Foot.'+label, rest['feet'][index], pt(side*108, 54, 852), 8+2*index))
    assert len(bones) == 45

    data = bpy.data.armatures.new('Raven | 45-joint performance rig')
    rig = bpy.data.objects.new(data.name, data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.show_in_front = True
    bpy.ops.object.mode_set(mode='EDIT')
    for index, (name, head, tail, parent) in enumerate(bones):
        bone = data.edit_bones.new(name)
        bone.head, bone.tail = blender(head), blender(tail)
        if parent is not None:
            bone.parent = data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')

    for obj in bpy.context.scene.objects:
        if 'part' not in obj:
            continue
        coords = np.empty(3*len(obj.data.vertices), 'f')
        obj.data.vertices.foreach_get('co', coords)
        selected = weights(obj['part'], obj.name, coords.reshape(-1, 3)[:, [0, 2, 1]]*[1, 1, -1])
        for bone_index in np.unique(selected[:, :4]):
            ws = np.sum((selected[:, :4] == bone_index)*selected[:, 4:], axis=1)
            nonzero = np.flatnonzero(ws)
            if nonzero.size:
                group = obj.vertex_groups.new(name=bones[bone_index][0])
                for w in np.unique(ws[nonzero]):
                    group.add(np.flatnonzero(ws == w).tolist(), w/255, 'REPLACE')
        modifier = obj.modifiers.new('Raven | performance weights', 'ARMATURE')
        modifier.object = rig
        modifier.use_deform_preserve_volume = True
        obj.parent = rig
    rig.hide_set(True)
    return rig


