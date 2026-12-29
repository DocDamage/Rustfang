"""Bind the independent Fog Index geometry to Rustfang’s pedestrian joints."""

import numpy as np
from anatomy import fingers
from mesh import SOLE, SCALE


def pt(x, d, y):
    return (np.array([x, SOLE-y, d])*SCALE).tolist()


rest = dict(
    joints=[pt(*p) for p in [(0,-12,408),(0,-11,276),(0,-10,128),
                           (86,-8,187),(107,0,315),(-86,-8,187),(-107,0,315),
                           (41,-9,409),(52,2,561),(-41,-9,409),(-52,2,561)]],
    hands=[pt(side*108,18,437) for side in (1,-1)],
    gripPivots=[pt(side*108,30,466) for side in (1,-1)],
    feet=[pt(side*58,-7,802) for side in (1,-1)],
    footBones=[43,44],
    wide=.188, deep=.15, stanceWidth=1.06, coat=True, hem=.221,
)

hands = [
    dict(palm=11+16*i, fore=4+2*i,
         digits=[dict(index=12+16*i+3*k,name=name,points=[pt(*p) for p in chain])
                 for k,(name,chain) in enumerate(zip(('index','middle','ring','little','thumb'),fingers(side)))])
    for i,side in enumerate((1,-1))
]


def ramp(x, start, end):
    t = np.clip((x-start)/(end-start),0,1)
    return t*t*(3-2*t)


def drape(part, y):
    return .91*ramp(y, 474, 705) if part == 'coat' else np.zeros_like(y)


def weights(part, name, coords):
    xx,h,d = coords.T
    x = xx/SCALE
    y = SOLE-h/SCALE
    side = int(x.mean() < 0)
    arm = 3+2*side
    leg = 7+2*side
    skin = np.zeros((len(y),45))

    def blend(a,b,t):
        skin[:,a],skin[:,b] = 1-t,t

    def add(bone,value):
        skin[:,:] *= 1-value[:,None]
        skin[:,bone] += value

    if part == 'head':
        skin[:,2] = 1
    elif part in ('torso','neck','coat','turbine'):
        blend(1,0,ramp(y,269,400))
        if part in ('neck','torso'):
            head = .92*ramp(y,157,118)
            add(2, head*ramp(abs(x),65,24))
        if part in ('torso','coat'):
            shoulders = .47*ramp(abs(x),52,91)*ramp(y,250,196)*ramp(y,144,165)
            add(3, shoulders*(x>=0))
            add(5, shoulders*(x<0))
        if part == 'turbine':
            skin[:,:] = 0
            skin[:,1] = 1
        if part == 'coat':
            follow = ramp(y,416,553)
            knees = .72*ramp(y,526,655)
            add(7,follow*(1-knees)*ramp(x,-45,45))
            add(9,follow*(1-knees)*ramp(x,45,-45))
            add(8,follow*knees*ramp(x,-46,44))
            add(10,follow*knees*ramp(x,46,-44))
    elif part == 'arm':
        blend(arm,arm+1,ramp(y,293,337))
        add(1,.78*ramp(y,212,172)*ramp(abs(x),101,75))
        add(hands[side]['palm'],.83*ramp(y,416,448))
    elif part == 'hands':
        hand = hands[side]
        if name.startswith('Palm'):
            blend(arm+1,hand['palm'],ramp(y,420,450))
        else:
            digit = next(d for d in hand['digits'] if name.lower().startswith(d['name']))
            skin[:,hand['palm']] = 1
            for i,p in enumerate(digit['points'][:3]):
                add(digit['index']+i,ramp(h,p[1]+.006,p[1]-.006))
    elif part == 'legs':
        thigh = 7+2*(x<0)
        knee = ramp(y,526,600)
        ii = np.arange(len(y))
        skin[ii,thigh], skin[ii,thigh+1] = 1-knee,knee
        add(0,np.maximum(ramp(y,462,390),ramp(y,479,423)*ramp(abs(x),38,2)))
        add(1,.35*ramp(y,370,343))
    elif part == 'boots':
        blend(43+side,leg+1,ramp(y,827,754))
    else:
        raise ValueError('Unweighted part '+part)
    ids = np.argsort(-skin,axis=1)[:,:4]
    chosen = np.take_along_axis(skin,ids,axis=1)
    packed = np.rint(chosen/chosen.sum(axis=1)[:,None]*255).astype(int)
    packed[:,0] += 255-packed.sum(axis=1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def local(p):
        return (p[0],-p[2],p[1])

    j = rest['joints']
    bones = [('Hips',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],pt(0,0,47),1)]
    for i, label in enumerate(('L','R')):
        k = 3+i*2
        bones += [('Upper arm.'+label,j[k],j[k+1],1), ('Forearm.'+label,j[k+1],rest['hands'][i],k)]
    for i, label in enumerate(('L','R')):
        k = 7+i*2
        bones += [('Thigh.'+label,j[k],j[k+1],0),('Shin.'+label,j[k+1],rest['feet'][i],k)]
    for i, (side,label) in enumerate(((1,'L'),(-1,'R'))):
        hand = hands[i]
        bones.append(('Hand.'+label,rest['hands'][i],pt(side*108,25,476),hand['fore']))
        for digit in hand['digits']:
            p = digit['points']
            for k in range(3):
                parent = digit['index']+k-1 if k else hand['palm']
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label,p[k],p[k+1],parent))
    for i, (side,label) in enumerate(((1,'L'),(-1,'R'))):
        bones.append(('Foot.'+label,rest['feet'][i],pt(side*58,67,864),8+2*i))
    assert len(bones) == 45

    data = bpy.data.armatures.new('Fog Index | 45 deform joints')
    rig = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(rig)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    rig.show_in_front = True
    bpy.ops.object.mode_set(mode='EDIT')
    for name, head, tail, parent in bones:
        bone = data.edit_bones.new(name)
        bone.head,bone.tail = local(head),local(tail)
        if parent is not None:
            bone.parent = data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in bpy.context.scene.objects:
        if 'part' not in obj:
            continue
        raw = np.empty(len(obj.data.vertices)*3,'f')
        obj.data.vertices.foreach_get('co',raw)
        coords = raw.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
        skin = weights(obj['part'],obj.name,coords)
        for one in np.unique(skin[:,:4]):
            packed = np.sum((skin[:,:4]==one)*skin[:,4:],axis=1)
            present = np.flatnonzero(packed)
            if present.size:
                group = obj.vertex_groups.new(name=bones[one][0])
                for strength in np.unique(packed[present]):
                    group.add(np.flatnonzero(packed==strength).tolist(), strength/255, 'REPLACE')
        deform = obj.modifiers.new('Fog Index deformation','ARMATURE')
        deform.object = rig
        deform.use_deform_preserve_volume = True
        obj.parent = rig
    rig.hide_set(True)
