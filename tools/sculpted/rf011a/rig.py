"""Bind RF011A's coverall, gauntlets and boots to the measured Tailor pivots."""
import numpy as np

from mesh import SCALE, SOLE
from wardrobe import digits


def pt(x,d,y):
    return (np.array([x,SOLE-y,d])*SCALE).tolist()


wrists=[pt(s*140,2,449) for s in (1,-1)]
rest=dict(
    joints=[pt(*v) for v in [
        (0,-8,397),(0,-8,278),(0,-7,156),(83,-8,210),(119,-5,327),
        (-83,-8,210),(-119,-5,327),(43,-6,430),(69,1,615),(-43,-6,430),(-69,1,615),
    ]],
    hands=[pt(s*141,6,486) for s in (1,-1)],
    gripPivots=[pt(s*141,14.2,478) for s in (1,-1)],
    feet=[pt(s*86,-2,825) for s in (1,-1)],
    footBones=[43,44],wide=.185,deep=.121,coat=False,stanceWidth=.64,
)
hands=[
    dict(palm=11+16*i,fore=4+2*i,wrist=wrists[i],
         digits=[dict(index=12+16*i+3*k,name=name,points=[pt(*q) for q in path])
                 for k,(name,path) in enumerate(zip(('index','middle','ring','little','thumb'),digits(s)))])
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
        split(1,2,.98*ramp(y,194,135))
    elif part=='arm':
        split(arm,arm+1,ramp(y,298,363))
        layer(1,.78*ramp(y,251,197)*ramp(abs(x)/SCALE,107,77))
    elif part=='hands':
        hand=hands[side]
        label=name.split()[0].lower()
        if label=='palm':
            split(arm+1,hand['palm'],ramp(y,449,482))
        else:
            digit=next(d for d in hand['digits'] if d['name']==label)
            w[:,hand['palm']]=1
            for i,p in enumerate(digit['points'][:3]):
                layer(digit['index']+i,ramp(h,p[1]+.004,p[1]-.007))
    elif part=='legs':
        split(leg,leg+1,ramp(y,575,649))
        bridge=ramp(abs(x)/SCALE,17,1)*ramp(y,497,448)
        layer(0,np.maximum(ramp(y,481,407),bridge))
    elif part=='boots':
        split(leg+1,43+side,ramp(y,797,850))
    elif part=='belt':
        w[:,0]=1
    else:
        split(1,0,ramp(y,276,368))
        shoulder=.54*ramp(y,249,204)*ramp(abs(x)/SCALE,68,96)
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
        bones.append(('Foot.'+suffix,rest['feet'][i],pt((1-2*i)*88,55,872),8+i*2))
    assert len(bones)==45
    data=bpy.data.armatures.new('RF011A | 45-joint utility rig')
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
        mod=obj.modifiers.new('RF011A | bonded armature skin','ARMATURE')
        mod.object=rig
        mod.use_deform_preserve_volume=True
        obj.parent=rig
    rig.hide_set(True)
    return rig
