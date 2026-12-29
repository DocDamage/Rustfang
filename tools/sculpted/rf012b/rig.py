"""Bind RF012B's separate utility layers, bare hands and boots to measured Tailor pivots."""
import numpy as np

from mesh import SCALE, SOLE
from wardrobe import finger_paths


def pt(x,d,y):
    return (np.array([x,SOLE-y,d])*SCALE).tolist()


wrists=[pt(s*151,3,451) for s in (1,-1)]
rest=dict(
    joints=[pt(*v) for v in [
        (0,-8,399),(0,-8,267),(0,-7,151),(84,-9,194),(127,-4,327),
        (-84,-9,194),(-127,-4,327),(48,-8,421),(68,-1,634),(-48,-8,421),(-68,-1,634),
    ]],
    hands=[pt(s*151,8,481) for s in (1,-1)],
    gripPivots=[pt(s*151,16.2,471) for s in (1,-1)],
    feet=[pt(s*86,-2,817) for s in (1,-1)],
    footBones=[43,44],wide=.201,deep=.138,coat=False,stanceWidth=.74,
)
hands=[
    dict(palm=11+16*i,fore=4+2*i,wrist=wrists[i],
         digits=[dict(index=12+16*i+3*k,name=name,points=[pt(*q) for q in path])
                 for k,(name,path) in enumerate(zip(('index','middle','ring','little','thumb'),finger_paths(s)))])
    for i,s in enumerate((1,-1))
]


def ramp(v,a,b):
    u=np.clip((v-a)/(b-a),0,1)
    return u*u*(3-2*u)


def weights(part,name,points):
    x,h,_=points.T
    y=SOLE-h/SCALE
    side=int(x.mean()<0)
    arm=3+2*side
    leg=7+2*side
    w=np.zeros((len(x),45))

    def split(a,b,t):
        w[:,a],w[:,b]=1-t,t

    def layer(b,t):
        w[:,:]*=1-t[:,None]
        w[:,b]+=t

    if part=='head':
        w[:,2]=1
    elif part=='neck':
        split(1,2,.97*ramp(y,192,135))
    elif part=='arm':
        split(arm,arm+1,ramp(y,303,358))
        layer(1,.79*ramp(y,243,188)*ramp(abs(x)/SCALE,112,76))
    elif part=='hands':
        hand=hands[side]
        label=name.split()[0].lower()
        if label=='palm':
            split(arm+1,hand['palm'],ramp(y,451,479))
        else:
            digit=next(d for d in hand['digits'] if d['name']==label)
            w[:,hand['palm']]=1
            for i,p in enumerate(digit['points'][:3]):
                layer(digit['index']+i,ramp(h,p[1]+.004,p[1]-.007))
    elif part=='legs':
        split(leg,leg+1,ramp(y,592,689))
        bridge=ramp(abs(x)/SCALE,20,1)*ramp(y,519,441)
        layer(0,np.maximum(ramp(y,487,401),bridge))
        layer(43+side,.36*ramp(y,791,811))
    elif part=='boots':
        split(leg+1,43+side,ramp(y,796,834))
    elif part=='pelvis':
        w[:,0]=1
    else:
        split(1,0,ramp(y,265,371))
        shoulder=.51*ramp(y,236,186)*ramp(abs(x)/SCALE,70,101)
        layer(3,shoulder*(x>0))
        layer(5,shoulder*(x<0))
    ids=np.argsort(-w,axis=1)[:,:4]
    packed=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(int)
    packed[:,0]+=255-packed.sum(1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def blender(v):
        return v[0],-v[2],v[1]

    j=rest['joints']
    bones=[
        ('Hips',j[0],j[1],None),('Spine',j[1],j[2],0),('Head',j[2],pt(0,0,72),1),
        ('Upper arm.L',j[3],j[4],1),('Forearm.L',j[4],wrists[0],3),
        ('Upper arm.R',j[5],j[6],1),('Forearm.R',j[6],wrists[1],5),
        ('Thigh.L',j[7],j[8],0),('Shin.L',j[8],rest['feet'][0],7),
        ('Thigh.R',j[9],j[10],0),('Shin.R',j[10],rest['feet'][1],9),
    ]
    for i,suffix in enumerate(('L','R')):
        hand=hands[i]
        bones.append(('Hand.'+suffix,wrists[i],rest['hands'][i],hand['fore']))
        for digit in hand['digits']:
            p=digit['points']
            for k in range(3):
                parent=digit['index']+k-1 if k else hand['palm']
                bones.append((digit['name'].capitalize()+f' {k+1}.'+suffix,p[k],p[k+1],parent))
    for i,suffix in enumerate(('L','R')):
        bones.append(('Foot.'+suffix,rest['feet'][i],pt((1-2*i)*89,56,859),8+i*2))
    assert len(bones)==45
    data=bpy.data.armatures.new('RF012B | 45-joint gas fitter utility rig')
    rig=bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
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
        coords=np.empty((len(obj.data.vertices),3),'f')
        obj.data.vertices.foreach_get('co',coords.ravel())
        packed=weights(obj['part'],obj.name,coords[:,[0,2,1]]*[1,1,-1])
        for joint in np.unique(packed[:,:4]):
            values=np.sum((packed[:,:4]==joint)*packed[:,4:],axis=1)
            if not values.any():
                continue
            group=obj.vertex_groups.new(name=bones[joint][0])
            for value in np.unique(values):
                if value:
                    group.add(np.flatnonzero(values==value).tolist(),value/255,'REPLACE')
        mod=obj.modifiers.new('RF012B | weighted workwear and anatomy','ARMATURE')
        mod.object=rig
        mod.use_deform_preserve_volume=True
        obj.parent=rig
    rig.hide_set(True)
    return rig
