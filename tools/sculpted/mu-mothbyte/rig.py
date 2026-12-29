"""Mothbyte's measured armature and independent foot, skirt and finger envelopes."""
import bpy
import numpy as np


def game(x, depth, height):
    return [.01*x, .01*height, .01*depth]


FINGERS = {
    'index': [(24.80,5.93,87.38),(24.55,6.78,84.88),(24.28,7.34,83.38),(23.96,7.98,82.57)],
    'middle': [(26.16,5.49,86.87),(26.10,6.22,83.70),(25.99,7.01,82.08),(25.59,7.56,81.04)],
    'ring': [(27.50,4.81,86.98),(27.63,5.53,84.13),(27.47,6.28,82.60),(27.07,6.91,81.58)],
    'little': [(28.58,4.43,87.65),(28.81,5.05,85.26),(28.63,5.70,83.89),(28.32,6.2,82.97)],
    'thumb': [(24.76,5.17,92.55),(23.27,6.39,90.52),(22.97,6.95,88.44),(23.15,7.59,87.34)],
}

JOINTS = [(0,-.6,98.5),(0,-1.0,127),(0,-1.35,149.2),
          (15.6,-1.1,142.2),(22.2,1.3,117.7),(-15.6,-1.1,142.2),(-22.2,1.3,117.7),
          (10.1,-.8,98.5),(11.7,1.25,56.4),(-10.1,-.8,98.5),(-11.7,1.25,56.4)]
REST = dict(joints=[game(*p) for p in JOINTS],
            hands=[game(side*25.92,3.99,94.6) for side in (1,-1)],
            gripPivots=[game(side*26.08,6.61,87.45) for side in (1,-1)],
            feet=[game(side*12.9,-2,10.3) for side in (1,-1)],
            footBones=[43,44],wide=.20,deep=.124,coat=False,stanceWidth=1.065)
HANDS = [dict(palm=11+16*i,fore=4+2*i,wrist=REST['hands'][i],
              digits=[dict(index=12+16*i+3*j,name=name,points=[game(side*x,d,z) for x,d,z in points])
                      for j,(name,points) in enumerate(FINGERS.items())]) for i,side in enumerate((1,-1))]


def ease(value,low,high):
    u = np.clip((value-low)/(high-low),0,1)
    return u*u*(3-2*u)


def weights(obj,position):
    x,z,_depth = position.T*100
    side = int(x.mean() < 0)
    arm,leg,palm = 3+2*side,7+2*side,HANDS[side]
    data = np.zeros((len(x),45))
    part = obj['part']

    def split(first,second,balance):
        data[:,first],data[:,second] = 1-balance,balance

    def add(joint,amount):
        data[:] *= 1-amount[:,None]
        data[:,joint] += amount

    if part in ('head','hair'):
        data[:,2] = 1
    elif part == 'neck':
        split(1,2,ease(z,143.8,153.9))
    elif part in ('jacket','torso'):
        split(0,1,ease(z,111,128))
        margin = .45*ease(abs(x),12.5,22)*ease(z,126,143)
        add(3,margin*(x>0))
        add(5,margin*(x<0))
        add(2,.7*ease(z,145,154)*ease(abs(x),8,4.1))
    elif part in ('arm','sleeve','cuff'):
        split(arm+1,arm,ease(z,113,123.2))
        add(1,.82*ease(z,136,147.7)*ease(abs(x),24,14))
    elif part == 'hand':
        split(arm+1,palm['palm'],ease(z,95.8,92.2))
    elif part in FINGERS:
        digit = next(item for item in palm['digits'] if item['name']==part)
        data[:,palm['palm']] = 1
        for n,(_,_,height) in enumerate(FINGERS[part][:3]):
            add(digit['index']+n,ease(z,height+.64,height-.82))
    elif part in ('tights','warmer'):
        split(leg,leg+1,ease(z,64,51))
        add(0,ease(z,83,104))
        if part == 'warmer':
            add(43+side,.45*ease(z,19,10))
    elif part == 'skirt':
        left = ease(x,-7,7)
        travel = .94*ease(z,107,81)
        data[:,0] = 1-travel
        data[:,7],data[:,9] = left*travel,(1-left)*travel
    elif part in ('belt','hip'):
        data[:,0] = 1
    elif part == 'boot':
        split(43+side,leg+1,ease(z,10.8,19))
    elif part == 'sole':
        data[:,43+side] = 1
    else:
        raise ValueError(obj.name)
    bones = np.argsort(-data,axis=1)[:,:4]
    values = np.rint(np.take_along_axis(data,bones,axis=1)*255).astype(np.int32)
    values[:,0] += 255-values.sum(axis=1)
    return np.c_[bones,values].astype(np.uint8)


def bind():
    j,h,f = REST['joints'],REST['hands'],REST['feet']
    bones = [('Pelvis',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],game(0,-1.4,171),1),
             ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],h[0],3),
             ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],h[1],5),
             ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],f[0],7),
             ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],f[1],9)]
    for i,label in enumerate('LR'):
        palm = HANDS[i]
        bones.append(('Palm.'+label,h[i],REST['gripPivots'][i],palm['fore']))
        for digit in palm['digits']:
            for n in range(3):
                points = digit['points']
                bones.append((f"{digit['name'].title()} {n+1}.{label}",points[n],points[n+1],
                              digit['index']+n-1 if n else palm['palm']))
    for i,label in enumerate('LR'):
        bones.append(('Foot.'+label,f[i],game((1-2*i)*13.3,15.3,2.7),8+2*i))
    data = bpy.data.armatures.new('Mothbyte | 45-joint performance bind')
    arm = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    arm.show_in_front = True
    bpy.ops.object.mode_set(mode='EDIT')
    for name,head,tail,parent in bones:
        bone = data.edit_bones.new(name)
        bone.head,bone.tail = (head[0],-head[2],head[1]),(tail[0],-tail[2],tail[1])
        if parent is not None:
            bone.parent = data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in (item for item in bpy.context.scene.objects if 'part' in item):
        coords = np.empty(3*len(obj.data.vertices),dtype=np.float32)
        obj.data.vertices.foreach_get('co',coords)
        skin = weights(obj,coords.reshape(-1,3)[:,[0,2,1]]*[1,1,-1])
        for bone in np.unique(skin[:,:4]):
            values = ((skin[:,:4]==bone)*skin[:,4:]).sum(axis=1)
            for weight in np.unique(values[values>0]):
                group = obj.vertex_groups.get(bones[bone][0]) or obj.vertex_groups.new(name=bones[bone][0])
                group.add(np.flatnonzero(values==weight).tolist(),weight/255,'REPLACE')
        modifier = obj.modifiers.new('Performance deformation','ARMATURE')
        modifier.object = arm
        modifier.use_deform_preserve_volume = True
        obj.parent = arm
    arm.hide_set(True)
    return arm
