"""Bind RF012A's measured silhouette and independently articulated feet and hands."""
import bpy
import numpy as np

from proportions import ANKLE, ELBOW, FINGERS, HIP, KNEE, PALM, SHOULDER, WRIST


def game(x,depth,height):
    return [.01*x,.01*height,.01*depth]


def mirror(point,side):
    x,d,h=point
    return game(side*x,d,h)


J=(HIP,KNEE)
joints=[game(0,-.70,100.74),game(0,-1.01,127.83),game(0,-1.12,151.27)]
joints += [mirror(point,side) for side in (1,-1) for point in (SHOULDER,ELBOW)]
joints += [mirror(point,side) for side in (1,-1) for point in J]
REST=dict(joints=joints,hands=[mirror(WRIST,side) for side in (1,-1)],
          gripPivots=[mirror(PALM,side) for side in (1,-1)],
          feet=[mirror(ANKLE,side) for side in (1,-1)],footBones=[43,44],
          wide=.183,deep=.118,coat=False,stanceWidth=1.039)
HANDS=[dict(palm=11+16*i,fore=4+2*i,wrist=REST['hands'][i],
            digits=[dict(index=12+16*i+3*j,name=name,points=[mirror(p,side) for p in points])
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

    if part in ('head','lens'):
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
    elif part in ('sleeve','cuff','arm'):
        split(arm+1,arm,ease(z,110.55,122.2))
        add(1,.86*ease(z,135.1,146.2)*ease(abs(x),23.2,14.4))
    elif part=='hand':
        split(arm+1,palm['palm'],ease(z,91.91,87.72))
    elif part in FINGERS:
        digit = next(d for d in palm['digits'] if d['name']==part)
        w[:,palm['palm']] = 1
        for j,(_,_,height) in enumerate(FINGERS[part][:3]):
            add(digit['index']+j,ease(z,height+.67,height-.88))
    elif part=='belt':
        w[:,0] = 1
    elif part=='trouser':
        split(leg+1,leg,ease(z,49.1,64.0))
        add(0,ease(z,81.2,103.7))
        add(0,ease(abs(x),7.5,0.3)*ease(z,80,90.4))
    elif part=='boot':
        split(43+side,leg+1,ease(z,9.9,16.1))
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
    bones = [('Pelvis',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],game(0,-1,173),1),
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
        bones.append(('Foot.'+label,f[i],game((1-2*i)*15.4,16.85,2.3),8+2*i))
    data = bpy.data.armatures.new('RF012A | work stance and spanner grip')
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

