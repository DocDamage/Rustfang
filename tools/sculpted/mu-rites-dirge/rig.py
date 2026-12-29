"""Dirge's shoulder and wrist landmarks, finger chains and split coat deformation."""

import numpy as np

from mesh import SOLE, SCALE
from wardrobe import fingers


def pt(x, d, y):
    return (np.array([x, SOLE-y, d])*SCALE).tolist()


rest = dict(
    joints=[pt(*q) for q in [
        (0, 0, 383), (0, 7, 283), (0, -6, 119),
        (103, 0, 164), (142, 3, 286), (-103, 0, 164), (-142, 3, 286),
        (51, 2, 422), (67, -2, 596), (-51, 2, 422), (-67, -2, 596),
    ]],
    hands=[pt(side*146, 11, 408) for side in (1, -1)],
    gripPivots=[pt(side*136, 39, 450) for side in (1, -1)],
    feet=[pt(side*74, 2, 803) for side in (1, -1)],
    footBones=[43, 44], wide=.239, deep=.222, coat=True, hem=(857-684)*SCALE,
    stanceWidth=.78,
)
hands = [
    dict(palm=11+16*i, fore=4+2*i,
         digits=[dict(index=12+16*i+3*k, name=name, points=[pt(*q) for q in path])
                 for k, (name, path) in enumerate(zip(('index', 'middle', 'ring', 'little', 'thumb'),
                                                      fingers(side)))])
    for i, side in enumerate((1, -1))
]


def ramp(x, start, end):
    t = np.clip((x-start)/(end-start), 0, 1)
    return t*t*(3-2*t)


def weights(part, name, q):
    x, h, _ = q.T
    y = SOLE-h/SCALE
    side = int(x.mean() < 0)
    arm = 3+2*side
    leg = 7+2*side
    w = np.zeros((len(x), 45))
    shoulder = ramp(abs(x)/SCALE, 73, 115)*ramp(y, 240, 158)

    def split(a, b, t):
        w[:, a], w[:, b] = 1-t, t

    def add(bone, t):
        w[:, :] *= 1-t[:, None]
        w[:, bone] += t

    if part == 'head':
        w[:, 2] = 1
    elif part == 'neck':
        split(1, 2, ramp(y, 143, 99)*(.24 if 'collar' in name.lower() else 1))
    elif part in ('arm', 'sleeve'):
        split(arm, arm+1, ramp(y, 251, 328))
        if part == 'sleeve':
            arm_mix = shoulder*.74+(1-shoulder*.74)*ramp(y, 148, 203)
            add(1, 1-arm_mix)
    elif part == 'hands':
        hand = hands[side]
        key = name.split('.')[0].split(' ')[0].lower()
        if key == 'palm':
            split(arm+1, hand['palm'], ramp(y, 402, 431))
        else:
            digit = next(d for d in hand['digits'] if d['name'] == key)
            w[:, hand['palm']] = 1
            for n, p in enumerate(digit['points'][:3]):
                add(digit['index']+n, ramp(h, p[1]+.008, p[1]-.010))
    elif part == 'legs':
        split(leg, leg+1, ramp(y, 545, 644))
        add(0, ramp(y, 459, 393)*(1-.21*ramp(abs(x)/SCALE, 34, 88)))
    elif part == 'boots':
        split(43+side, leg+1, ramp(y, 822, 782))
    elif part == 'coat':
        split(1, 0, ramp(y, 270, 410))
        add(3, shoulder*(x>0)*.47)
        add(5, shoulder*(x<0)*.47)
        for sign, bone in ((1,7),(-1,9)):
            side_of_hem=ramp(x*sign/SCALE,-4,36)
            lower=ramp(y,419,598)
            add(bone,.68*lower*side_of_hem)
            add(bone+1,.54*lower*side_of_hem*ramp(y,545,665))
    else:
        split(1, 0, ramp(y, 274, 411))
        add(3, shoulder*(x>0)*.36)
        add(5, shoulder*(x<0)*.36)
    ids = np.argsort(-w, axis=1)[:, :4]
    packed = np.rint(np.take_along_axis(w, ids, axis=1)*255).astype(int)
    packed[:, 0] += 255-packed.sum(1)
    return np.c_[ids, packed].astype('u1')


def add_armature(bpy):
    def blender(p):
        return (p[0], -p[2], p[1])

    j = rest['joints']
    bones = [
        ('Hips', j[0], j[1], None), ('Spine', j[1], j[2], 0),
        ('Head', j[2], pt(0, 0, 58), 1),
        ('Upper arm.L', j[3], j[4], 1), ('Forearm.L', j[4], rest['hands'][0], 3),
        ('Upper arm.R', j[5], j[6], 1), ('Forearm.R', j[6], rest['hands'][1], 5),
        ('Thigh.L', j[7], j[8], 0), ('Shin.L', j[8], rest['feet'][0], 7),
        ('Thigh.R', j[9], j[10], 0), ('Shin.R', j[10], rest['feet'][1], 9),
    ]
    for index, (side, label) in enumerate(((1, 'L'), (-1, 'R'))):
        hand = hands[index]
        bones.append(('Hand.'+label, rest['hands'][index], pt(side*137, 39, 451), hand['fore']))
        for digit in hand['digits']:
            p = digit['points']
            for k in range(3):
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label, p[k], p[k+1],
                              (digit['index']+k-1 if k else hand['palm'])))
    for index, (side, label) in enumerate(((1, 'L'), (-1, 'R'))):
        bones.append(('Foot.'+label, rest['feet'][index], pt(side*74, 65, 841), 8+2*index))
    assert len(bones) == 45

    data = bpy.data.armatures.new('Dirge | 45-joint performance rig')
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
        modifier = obj.modifiers.new('Dirge | performance weights', 'ARMATURE')
        modifier.object = rig
        modifier.use_deform_preserve_volume = True
        obj.parent = rig
    rig.hide_set(True)
    return rig
