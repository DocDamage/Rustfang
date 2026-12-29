"""Rio's measured bind pose and weight envelopes in centimetres."""

import bpy
import numpy as np


def game(x, d, z):
    return [.01*x, .01*z, .01*d]


FINGERS = {
    'index': [(27.8,6.4,89.4),(27.32,7.29,86.7),(26.92,8.22,84.82),(26.38,9.28,84.03)],
    'middle': [(29.4,5.57,88.53),(29.06,6.54,85.24),(28.66,7.44,83.23),(28.13,8.53,82.36)],
    'ring': [(30.96,4.51,88.46),(30.83,5.37,85.54),(30.5,6.28,83.8),(30.02,7.24,83.07)],
    'little': [(32.32,3.44,89.18),(32.21,4.1,86.86),(31.89,4.82,85.37),(31.49,5.6,84.81)],
    'thumb': [(27.94,5.94,95.23),(26.21,7.36,93.03),(25.39,8.6,91.16),(25.7,9.59,89.95)],
}
JOINTS = [(0,0,100.7),(0,-.8,133.4),(0,-1,157.8),
          (19.7,-1.5,151.8),(25.74,-.45,126.96),(-19.7,-1.5,151.8),(-25.74,-.45,126.96),
          (9.6,-1.8,99.9),(15.04,-.27,53.3),(-9.6,-1.8,99.9),(-15.04,-.27,53.3)]
REST = dict(joints=[game(*p) for p in JOINTS],
            hands=[game(s*28.39,3.31,99.14) for s in (1,-1)],
            gripPivots=[game(s*29.22,7.4,89.7) for s in (1,-1)],
            feet=[game(s*18.5,-2.3,12.35) for s in (1,-1)],footBones=[43,44],
            wide=.243,deep=.143,coat=False,stanceWidth=.95)
HANDS = [dict(palm=11+16*i, fore=4+2*i, wrist=REST['hands'][i],
              digits=[dict(index=12+16*i+3*j,name=name,points=[game(side*x,d,z) for x,d,z in points])
                      for j,(name,points) in enumerate(FINGERS.items())])
         for i,side in enumerate((1,-1))]
HANDS[1]['pickRoll'] = -2.065


def ease(value,start,end):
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
    elif part in ('neck','hair','scarf'):
        start,end = {'neck':(146,160),'hair':(145,170),'scarf':(144,172)}[part]
        split(1,2,ease(z,start,end))
    elif part in ('vest','torso','fringe'):
        anchor=obj.get('fringeRoot',0)
        split(0,1,ease(np.full_like(z,anchor) if anchor else z,104,137))
        if part != 'fringe':
            margin=.36*ease(abs(x),15,22)*ease(z,139,153)
            add(3,margin*(x>0))
            add(5,margin*(x<0))
    elif part == 'arm':
        split(arm+1,arm,ease(z,120,133))
        add(1,.92*ease(z,146,156)*ease(np.abs(x),22,15))
    elif part == 'cuff':
        w[:,arm+1] = 1
    elif part == 'armlet':
        w[:,arm] = 1
    elif part == 'hand':
        split(arm+1,hand['palm'],ease(z,100,94))
    elif part in FINGERS:
        digit=next(d for d in hand['digits'] if d['name']==part)
        w[:,hand['palm']] = 1
        for j,(_,_,height) in enumerate(FINGERS[part][:3]):
            add(digit['index']+j,ease(z,height+.71,height-1.08))
    elif part == 'trouser':
        split(leg+1,leg,ease(z,46,61))
        add(0,ease(z,86,101))
    elif part in ('belt','hip'):
        w[:,0] = 1
    elif part == 'boot':
        split(43+side,leg+1,ease(z,10.8,19.4))
    elif part == 'sole':
        w[:,43+side] = 1
    else:
        raise ValueError(obj.name)
    ids=np.argsort(-w,axis=1)[:,:4]
    values=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(np.int32)
    values[:,0] += 255-values.sum(axis=1)
    return np.c_[ids,values].astype(np.uint8)


def bind():
    j=REST['joints']
    bones=[('Pelvis',j[0],j[1],None),('Spine',j[1],j[2],0),
           ('Head',j[2],game(0,-1,179),1),
           ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],REST['hands'][0],3),
           ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],REST['hands'][1],5),
           ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],REST['feet'][0],7),
           ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],REST['feet'][1],9)]
    for i,label in enumerate('LR'):
        palm=HANDS[i]
        bones.append(('Palm.'+label,REST['hands'][i],REST['gripPivots'][i],palm['fore']))
        for digit in palm['digits']:
            for k in range(3):
                points=digit['points']
                bones.append((f"{digit['name'].title()} {k+1}.{label}",points[k],points[k+1],
                              digit['index']+k-1 if k else palm['palm']))
    for i,label in enumerate('LR'):
        bones.append(('Foot.'+label,REST['feet'][i],game((1-2*i)*19.7,14,3.45),8+2*i))
    data=bpy.data.armatures.new('Rio | 45-joint performance bind')
    arm=bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm
    arm.show_in_front=True
    bpy.ops.object.mode_set(mode='EDIT')
    for name,head,tail,parent in bones:
        bone=data.edit_bones.new(name)
        bone.head,bone.tail=(head[0],-head[2],head[1]),(tail[0],-tail[2],tail[1])
        if parent is not None:
            bone.parent=data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in bpy.context.scene.objects:
        if 'part' not in obj:
            continue
        v=np.empty(3*len(obj.data.vertices),dtype=np.float32)
        obj.data.vertices.foreach_get('co',v)
        skin=weights(obj,v.reshape(-1,3)[:,[0,2,1]]*[1,1,-1])
        for j in np.unique(skin[:,:4]):
            value=((skin[:,:4]==j)*skin[:,4:]).sum(axis=1)
            for weight in np.unique(value[value>0]):
                group=obj.vertex_groups.get(bones[j][0]) or obj.vertex_groups.new(name=bones[j][0])
                group.add(np.flatnonzero(value==weight).tolist(),weight/255,'REPLACE')
        modifier=obj.modifiers.new('Performance deformation','ARMATURE')
        modifier.object=arm
        modifier.use_deform_preserve_volume=True
        obj.parent=arm
    arm.hide_set(True)
    return arm
