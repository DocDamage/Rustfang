"""Sewing envelopes and measured RF011C joints in centimetres."""
import bpy
import numpy as np


def game(x,depth,height):
    return [.01*x,.01*height,.01*depth]


FINGERS = {
    'index':[(26.12,3.93,85.96),(25.92,4.73,83.32),(25.83,5.49,81.43),(25.88,6.05,80.43)],
    'middle':[(27.50,3.44,85.57),(27.65,4.18,82.61),(27.78,4.97,80.58),(27.68,5.55,79.44)],
    'ring':[(28.94,2.88,85.81),(29.10,3.56,83.15),(29.17,4.21,81.29),(29.09,4.75,80.22)],
    'little':[(30.14,2.40,86.40),(30.42,3.00,84.10),(30.40,3.60,82.56),(30.28,4.05,81.77)],
    'thumb':[(26.17,3.41,91.61),(24.99,4.46,89.21),(24.58,5.43,87.21),(24.74,5.98,86.03)],
}
JOINTS = [
    (0,-.60,103.4),(0,-.83,128.19),(0,-.76,149.31),
    (14.28,-1.4,140.92),(22.50,.07,116.3),(-14.28,-1.4,140.92),(-22.50,.07,116.3),
    (9.10,-.83,101.38),(12.45,.24,56.49),(-9.10,-.83,101.38),(-12.45,.24,56.49),
]
REST = dict(joints=[game(*p) for p in JOINTS],
            hands=[game(side*27.89,2.16,93.68) for side in (1,-1)],
            gripPivots=[game(side*28.04,4.97,86.04) for side in (1,-1)],
            feet=[game(side*13.76,-2.34,9.61) for side in (1,-1)],
            footBones=[43,44],wide=.194,deep=.121,coat=False,stanceWidth=1.012)
HANDS = [dict(palm=11+16*i,fore=4+2*i,wrist=REST['hands'][i],
              digits=[dict(index=12+16*i+3*j,name=name,points=[game(side*x,d,z) for x,d,z in points])
                      for j,(name,points) in enumerate(FINGERS.items())]) for i,side in enumerate((1,-1))]


def ease(value,low,high):
    u = np.clip((value-low)/(high-low),0,1)
    return u*u*(3-2*u)


def weights(obj,position):
    x,z,_depth = position.T*100
    side = int(x.mean()<0)
    arm,leg,palm = 3+2*side,7+2*side,HANDS[side]
    w = np.zeros((len(x),45))
    part = obj['part']

    def split(first,second,fraction):
        w[:,first],w[:,second] = 1-fraction,fraction

    def add(index,amount):
        w[:] *= 1-amount[:,None]
        w[:,index] += amount

    if part=='head':
        w[:,2] = 1
    elif part=='hair':
        split(1,2,ease(z,142,153))
    elif part=='neck':
        split(1,2,ease(z,143,153.4))
    elif part=='hood':
        split(1,2,.24*ease(z,138,149))
    elif part in ('torso','strap'):
        split(0,1,ease(z,105.2,126))
        margin = (.32 if part=='strap' else .51)*ease(abs(x),12.2,20.1)*ease(z,132.9,144.6)
        add(3,margin*(x>0))
        add(5,margin*(x<0))
    elif part in ('sleeve','cuff'):
        split(arm+1,arm,ease(z,110.55,122.2))
        add(1,.86*ease(z,135.1,146.2)*ease(abs(x),23.2,14.4))
    elif part=='hand':
        split(arm+1,palm['palm'],ease(z,95.05,90.44))
    elif part in FINGERS:
        digit = next(d for d in palm['digits'] if d['name']==part)
        w[:,palm['palm']] = 1
        for j,(_,_,height) in enumerate(FINGERS[part][:3]):
            add(digit['index']+j,ease(z,height+.67,height-.88))
    elif part=='belt':
        w[:,0] = 1
    elif part=='trouser':
        split(leg+1,leg,ease(z,49.1,64.0))
        add(0,ease(z,82.0,105.5))
        add(0,ease(abs(x),7.5,0.3)*ease(z,80,90.4))
    elif part=='boot':
        split(43+side,leg+1,ease(z,9.7,20.8))
    elif part=='sole':
        w[:,43+side] = 1
    else:
        raise ValueError(obj.name)
    ids = np.argsort(-w,axis=1)[:,:4]
    bytes = np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(np.int32)
    bytes[:,0] += 255-bytes.sum(axis=1)
    return np.c_[ids,bytes].astype(np.uint8)


def bind():
    j,h,f = REST['joints'],REST['hands'],REST['feet']
    bones = [('Pelvis',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],game(0,-1,170.9),1),
             ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],h[0],3),
             ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],h[1],5),
             ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],f[0],7),
             ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],f[1],9)]
    for i,label in enumerate('LR'):
        hand = HANDS[i]
        bones.append(('Palm.'+label,h[i],REST['gripPivots'][i],hand['fore']))
        for digit in hand['digits']:
            for n in range(3):
                p = digit['points']
                bones.append((f"{digit['name'].title()} {n+1}.{label}",p[n],p[n+1],digit['index']+n-1 if n else hand['palm']))
    for i,label in enumerate('LR'):
        bones.append(('Foot.'+label,f[i],game((1-2*i)*13.8,14.25,2.25),8+2*i))
    data = bpy.data.armatures.new('RF011C | work and haul armature')
    arm = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    arm.show_in_front = True
    bpy.ops.object.mode_set(mode='EDIT')
    for name,start,end,parent in bones:
        bone = data.edit_bones.new(name)
        bone.head,bone.tail = (start[0],-start[2],start[1]),(end[0],-end[2],end[1])
        if parent is not None:
            bone.parent = data.edit_bones[bones[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT')
    for obj in (item for item in bpy.context.scene.objects if 'part' in item):
        coords = np.empty(len(obj.data.vertices)*3,dtype=np.float32)
        obj.data.vertices.foreach_get('co',coords)
        skin = weights(obj,coords.reshape(-1,3)[:,[0,2,1]]*[1,1,-1])
        for bone in np.unique(skin[:,:4]):
            values = ((skin[:,:4]==bone)*skin[:,4:]).sum(axis=1)
            for weight in np.unique(values[values>0]):
                group = obj.vertex_groups.get(bones[bone][0]) or obj.vertex_groups.new(name=bones[bone][0])
                group.add(np.flatnonzero(values==weight).tolist(),weight/255,'REPLACE')
        mod = obj.modifiers.new('Work deformation','ARMATURE')
        mod.object = arm
        mod.use_deform_preserve_volume = True
        obj.parent = arm
    arm.hide_set(True)
    return arm
