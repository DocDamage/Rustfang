"""Cherry's measured rest skeleton, coat envelopes, and independently weighted soles."""
import numpy as np
import bpy


def game(x, depth, height):
    return [.01*x, .01*height, .01*depth]


FINGERS = {
    'index': [(28.2,6.98,87.95),(27.88,7.58,85.20),(27.56,8.3,83.65),(27.1,9.05,82.85)],
    'middle': [(29.77,6.38,87.53),(29.64,7.0,84.22),(29.34,7.65,82.48),(28.93,8.45,81.40)],
    'ring': [(31.17,5.75,87.51),(31.27,6.46,84.66),(31.02,7.01,83.0),(30.65,7.66,82.03)],
    'little': [(32.31,5.01,88.19),(32.61,5.60,85.81),(32.38,6.19,84.35),(32.03,6.83,83.44)],
    'thumb': [(27.57,6.24,93.60),(26.46,7.32,91.48),(26.22,8.16,89.61),(26.57,8.72,88.39)],
}
JOINTS = [(0,-.85,100),(0,-1.21,130.4),(0,-1.39,151.5),
          (17.1,-1.2,145.1),(23.9,1.3,122.6),(-17.1,-1.2,145.1),(-23.9,1.3,122.6),
          (10.3,-1.1,100),(14.8,-.9,59.9),(-10.3,-1.1,100),(-14.8,-.9,59.9)]
REST = dict(joints=[game(*p) for p in JOINTS],
            hands=[game(side*29.7,4.63,96.1) for side in (1,-1)],
            gripPivots=[game(side*29.65,7.6,88.68) for side in (1,-1)],
            feet=[game(side*17.55,-2.45,12.2) for side in (1,-1)],
            footBones=[43,44], wide=.206, deep=.132, coat=False, stanceWidth=1.10)
HANDS = [dict(palm=11+16*i, fore=4+2*i, wrist=REST['hands'][i],
              digits=[dict(index=12+16*i+3*j,name=name,points=[game(side*x,d,z) for x,d,z in points])
                      for j,(name,points) in enumerate(FINGERS.items())]) for i,side in enumerate((1,-1))]


def ease(value, low, high):
    u = np.clip((value-low)/(high-low), 0, 1)
    return u*u*(3-2*u)


def weights(obj, position):
    x,z,depth = position.T*100
    side = int(x.mean() < 0)
    arm,leg = 3+2*side,7+2*side
    hand = HANDS[side]
    w = np.zeros((len(x),45))
    part = obj['part']

    def split(a, b, t):
        w[:,a],w[:,b] = 1-t,t

    def add(joint, amount):
        w[:] *= 1-amount[:,None]
        w[:,joint] += amount

    if part == 'head':
        w[:,2] = 1
    elif part in ('hair','braid','neck'):
        # The tail follows the spinal twist and pelvis. The upper tie moves with the skull.
        split(0,1,ease(z,104,123) if part=='braid' else np.ones(len(z)))
        add(2,ease(z,145,169) if part=='braid' else ease(z,149,155))
    elif part in ('jacket','torso'):
        split(0,1,ease(z,110,132))
        margin=.52*ease(abs(x),12.2,20)*ease(z,135,148)
        add(3,margin*(x>0))
        add(5,margin*(x<0))
        if part=='torso':
            add(2,ease(z,150,156))
    elif part in ('arm','sleeve'):
        split(arm+1,arm,ease(z,116.8,128.8))
        add(1,.87*ease(z,141,150)*ease(abs(x),23,15))
    elif part == 'cuff':
        w[:,arm+1] = 1
    elif part == 'hand':
        split(arm+1,hand['palm'],ease(z,97.8,92.0))
    elif part in FINGERS:
        digit = next(item for item in hand['digits'] if item['name']==part)
        w[:,hand['palm']] = 1
        for j,(_,_,level) in enumerate(FINGERS[part][:3]):
            add(digit['index']+j,ease(z,level+.62,level-.93))
    elif part == 'trouser':
        split(leg+1,leg,ease(z,53,68))
        add(0,ease(z,86.5,103.0))
        add(0,ease(abs(x),7,0)*ease(z,84,95))
    elif part in ('belt','hip'):
        w[:,0] = 1
    elif part == 'boot':
        split(43+side,leg+1,ease(z,10.4,21))
    elif part == 'sole':
        w[:,43+side] = 1
    else:
        raise ValueError(obj.name)
    ids = np.argsort(-w,axis=1)[:,:4]
    values = np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(np.int32)
    values[:,0] += 255-values.sum(axis=1)
    return np.c_[ids,values].astype(np.uint8)


def bind():
    j,h,f=REST['joints'],REST['hands'],REST['feet']
    bones = [('Pelvis',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],game(0,-1.4,174.2),1),
             ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],h[0],3),('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],h[1],5),
             ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],f[0],7),('Thigh.R',j[9],j[10],0),('Shin.R',j[10],f[1],9)]
    for i,label in enumerate('LR'):
        palm=HANDS[i]
        bones.append(('Palm.'+label,h[i],REST['gripPivots'][i],palm['fore']))
        for digit in palm['digits']:
            for k in range(3):
                points=digit['points']
                bones.append((f"{digit['name'].title()} {k+1}.{label}",points[k],points[k+1],
                              digit['index']+k-1 if k else palm['palm']))
    for i,label in enumerate('LR'):
        bones.append(('Foot.'+label,f[i],game((1-2*i)*17.65,15,3.1),8+2*i))
    data=bpy.data.armatures.new('Cherry Toll | 45-joint performance bind')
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
    for obj in [item for item in bpy.context.scene.objects if 'part' in item]:
        coords=np.empty(3*len(obj.data.vertices),dtype=np.float32)
        obj.data.vertices.foreach_get('co',coords)
        skin=weights(obj,coords.reshape(-1,3)[:,[0,2,1]]*[1,1,-1])
        for bone in np.unique(skin[:,:4]):
            value=((skin[:,:4]==bone)*skin[:,4:]).sum(axis=1)
            for weight in np.unique(value[value>0]):
                group=obj.vertex_groups.get(bones[bone][0]) or obj.vertex_groups.new(name=bones[bone][0])
                group.add(np.flatnonzero(value==weight).tolist(),weight/255,'REPLACE')
        modifier=obj.modifiers.new('Performance deformation','ARMATURE')
        modifier.object=arm
        modifier.use_deform_preserve_volume=True
        obj.parent=arm
    arm.hide_set(True)
    return arm
