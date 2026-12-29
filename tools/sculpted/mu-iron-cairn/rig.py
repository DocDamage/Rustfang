"""Cairn's measured bind joints and the common Blender/RFS weighting rules."""

import bpy
import numpy as np


def game(x, depth, height):
    return [.01*x,.01*height,.01*depth]


def flip(side, points):
    return [(side*x,d,z) for x,d,z in points]


FINGERS = {
    'index': [(34.0,9.35,99.0),(33.55,10.65,95.96),(33.0,11.43,93.83),(32.35,12.61,93.07)],
    'middle': [(35.91,8.39,98.16),(35.42,9.85,94.7),(34.92,10.50,92.41),(34.10,11.81,91.29)],
    'ring': [(37.76,7.11,98.38),(37.51,8.52,95.26),(37.00,9.38,93.17),(36.27,10.78,92.12)],
    'little': [(39.32,5.63,99.55),(39.29,6.56,96.61),(38.82,7.52,94.9),(38.04,8.55,94.01)],
    'thumb': [(33.95,9.03,104.4),(32.05,10.21,102.08),(31.11,11.71,99.65),(31.26,12.87,98.29)],
}
REST = {
    'joints':[game(*p) for p in [(0,0,114),(0,-2.1,143),(0,-2.3,173),
        (26.5,-1.9,164.5),(34.3,-.55,140.8),(-26.5,-1.9,164.5),(-34.3,-.55,140.8),
        (13.0,-1.8,112),(18.4,-.8,58.2),(-13.0,-1.8,112),(-18.4,-.8,58.2)]],
    'hands':[game(*p) for p in flip(1,[(35.4,5.0,110.2)])+flip(-1,[(35.4,5.0,110.2)])],
    'gripPivots':[game(35.1,10.8,98.5),game(-35.1,10.8,98.5)],
    'feet':[game(20.8,-3,15.3),game(-20.8,-3,15.3)], 'footBones':[43,44],
    'wide':.345,'deep':.218,'coat':False,'stanceWidth':.94,
}
HANDS = [dict(palm=11+16*i, fore=4+2*i, wrist=REST['hands'][i],
              digits=[dict(index=12+16*i+3*j, name=name, points=[game(*point) for point in flip(side,FINGERS[name])])
                      for j,name in enumerate(FINGERS)])
         for i,side in enumerate((1,-1))]
HANDS[1]['pickRoll'] = -2.0563


def ease(value, start, end):
    t = np.clip((value-start)/(end-start),0,1)
    return t*t*(3-2*t)


def weights(obj, positions):
    x,z,d = positions.T*100
    side = int(x.mean() < 0)
    arm,leg = 3+2*side,7+2*side
    hand = HANDS[side]
    w = np.zeros((len(x),45))
    part = obj['part']

    def split(a,b,t):
        w[:,a],w[:,b] = 1-t,t

    def add(joint,t):
        w[:] *= 1-t[:,None]
        w[:,joint] += t

    if part == 'head':
        w[:,2] = 1
    elif part == 'beard':
        height = obj.get('weightCenter',z)
        split(1,2,ease(height,159,177))
    elif part == 'neck':
        split(1,2,ease(z,160,177))
    elif part in ('vest','torso'):
        split(0,1,ease(z,120,146))
        margin = .23*ease(abs(x),19,26)*ease(z,146,165)
        add(3,margin*(x>0))
        add(5,margin*(x<0))
    elif part == 'arm':
        split(arm+1,arm,ease(z,131,151))
        add(1,.87*ease(z,158,172)*ease(abs(x),33,23))
    elif part == 'cuff':
        w[:,arm+1] = 1
    elif part == 'hand':
        split(arm+1,hand['palm'],ease(z,112,103))
    elif part in FINGERS:
        digit = next(d for d in hand['digits'] if d['name']==part)
        w[:,hand['palm']] = 1
        for j,(_,_,height) in enumerate(FINGERS[part][:3]):
            add(digit['index']+j,ease(z,height+1.0,height-1.3))
    elif part in ('trouser','kilt','tasset'):
        if part=='trouser':
            split(leg+1,leg,ease(z,49,72))
            add(0,ease(z,98,120))
        else:
            knee = ease(z,82,52)*(.46 if part=='kilt' else .18)
            l = ease(x,-10,10)
            w[:,7],w[:,8] = (1-knee)*l,knee*l
            w[:,9],w[:,10] = (1-knee)*(1-l),knee*(1-l)
            add(0,ease(z,84,118))
    elif part in ('belt','hipchains'):
        w[:,0] = 1
    elif part == 'boot':
        split(43+side,leg+1,ease(z,14,26))
    elif part == 'sole':
        w[:,43+side] = 1
    else:
        raise ValueError(obj.name)

    ids = np.argsort(-w,axis=1)[:,:4]
    values = np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(np.int32)
    values[:,0] += 255-values.sum(axis=1)
    return np.c_[ids,values].astype(np.uint8)


def rig():
    joints=REST['joints']
    bones = [('Hips',joints[0],joints[1],None),('Spine',joints[1],joints[2],0),
             ('Head',joints[2],game(0,-.8,192.5),1),
             ('Upper arm.L',joints[3],joints[4],1),('Forearm.L',joints[4],REST['hands'][0],3),
             ('Upper arm.R',joints[5],joints[6],1),('Forearm.R',joints[6],REST['hands'][1],5),
             ('Thigh.L',joints[7],joints[8],0),('Shin.L',joints[8],REST['feet'][0],7),
             ('Thigh.R',joints[9],joints[10],0),('Shin.R',joints[10],REST['feet'][1],9)]
    for i,label in enumerate('LR'):
        palm = HANDS[i]
        bones.append(('Palm.'+label,REST['hands'][i],REST['gripPivots'][i],palm['fore']))
        for digit in palm['digits']:
            for j in range(3):
                points = digit['points']
                bones.append((f"{digit['name'].title()} {j+1}.{label}", points[j],points[j+1],
                              digit['index']+j-1 if j else palm['palm']))
    for i,label in enumerate('LR'):
        bones.append(('Foot.'+label,REST['feet'][i],game((1-2*i)*22,14,4),8+2*i))
    data = bpy.data.armatures.new('Cairn | 45 bone performance bind')
    armature = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(armature)
    bpy.context.view_layer.objects.active = armature
    armature.show_in_front = True
    bpy.ops.object.mode_set(mode='EDIT')
    for name,head,tail,parent in bones:
        bone=data.edit_bones.new(name)
        bone.head,bone.tail=(head[0],-head[2],head[1]),(tail[0],-tail[2],tail[1])
        if parent is not None:
            bone.parent = data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in bpy.context.scene.objects:
        if 'part' not in obj:
            continue
        v=np.empty(3*len(obj.data.vertices),dtype=np.float32)
        obj.data.vertices.foreach_get('co',v)
        selected=weights(obj,v.reshape(-1,3)[:,[0,2,1]]*[1,1,-1])
        for j in np.unique(selected[:,:4]):
            value=((selected[:,:4]==j)*selected[:,4:]).sum(axis=1)
            for w in np.unique(value[value>0]):
                group=obj.vertex_groups.get(bones[j][0]) or obj.vertex_groups.new(name=bones[j][0])
                group.add(np.flatnonzero(value==w).tolist(),w/255,'REPLACE')
        modifier=obj.modifiers.new('Performance deformation','ARMATURE')
        modifier.object=armature
        modifier.use_deform_preserve_volume=True
        obj.parent=armature
    armature.hide_set(True)
    return armature
