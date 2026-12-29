"""Bind RF001A’s measured body and fingers to the 45-joint Tailor layout."""
import numpy as np

from mesh import SCALE, SOLE



def pt(x,d,y):
    return (np.array([x,SOLE-y,d])*SCALE).tolist()


def fingers(side):
    return [np.asarray([(side*x,d,y) for x,d,y in path]) for path in (
        [(145,24,477),(143,25.6,491),(141,28,502),(138,31.1,508)],
        [(150,16.8,480),(150,19,495),(147,23,507),(143,26.7,517)],
        [(156,10.4,477),(156,13,492),(155,17,502),(151,21,512)],
        [(160,4.5,470),(160,7.6,484),(159,10.2,495),(157,15.1,502)],
        [(139,19,456),(134,22.3,468),(130,27,478),(131,32.6,485)],
    )]


wrists = [pt(s*148,6.3,433) for s in (1,-1)]
rest = dict(
    joints=[pt(*q) for q in [
        (0,-7,373),(0,-8,250),(0,-8,145),
        (86,-7,192),(122,-4,324),(-86,-7,192),(-122,-4,324),
        (47,-6,422),(78,-5,636),(-47,-6,422),(-78,-5,636),
    ]],
    hands=[pt(s*151.1,10.6,466) for s in (1,-1)],
    gripPivots=[pt(s*149.9,17.8,460) for s in (1,-1)],
    feet=[pt(s*98,-7,817) for s in (1,-1)],
    footBones=[43,44], wide=.184, deep=.155,
    radio=dict(contact=pt(49.7,62.7,174.2),speaker=pt(56.9,63.4,172.8)),
)
hands = [
    dict(palm=11+16*i,fore=4+2*i,wrist=wrists[i],
         digits=[dict(index=12+16*i+3*k,name=label,points=[pt(*q) for q in path])
                 for k,(label,path) in enumerate(zip(('index','middle','ring','little','thumb'),fingers(s)))])
    for i,s in enumerate((1,-1))
]


def ramp(x,start,end):
    t=np.clip((x-start)/(end-start),0,1)
    return t*t*(3-2*t)


def weights(part,name,q):
    x,height,_ = q.T
    y = SOLE-height/SCALE
    side = int(x.mean()<0)
    arm=3+2*side
    leg=7+2*side
    w=np.zeros((len(x),45))

    def split(a,b,t):
        w[:,a],w[:,b]=1-t,t

    def layer(bone,t):
        w[:,:]*=1-t[:,None]
        w[:,bone]+=t

    if part=='head':
        w[:,2]=1
    elif part=='neck':
        split(1,2,.87*ramp(y,173,140))
    elif part=='arm':
        split(arm,arm+1,ramp(y,285,347))
        layer(1,.81*ramp(y,245,173)*ramp(abs(x)/SCALE,115,80))
        layer(11+16*side,ramp(y,432,452))
    elif part in ('hands','crease'):
        hand=hands[side]
        label=name.split('.')[0].split()[0].lower()
        if label=='palm':
            split(arm+1,hand['palm'],ramp(y,432,452))
        else:
            digit=next(d for d in hand['digits'] if d['name']==label)
            w[:,hand['palm']]=1
            for k,p in enumerate(digit['points'][:3]):
                layer(digit['index']+k,ramp(height,p[1]+.0037,p[1]-.007))
    elif part=='legs':
        split(leg,leg+1,ramp(y,609,665))
        shared=ramp(abs(x)/SCALE,24,1)*ramp(y,512,478)
        layer(0,np.maximum(ramp(y,516,458),shared))
        layer(43+side,.39*ramp(y,776,820))
    elif part=='pelvis':
        w[:,0]=1
    elif part=='boots':
        split(leg+1,43+side,ramp(y,790,834))
    else:
        split(1,0,ramp(y,263,351))
        shoulder=.57*ramp(y,235,197)*ramp(abs(x)/SCALE,78,103)
        layer(3,shoulder*(x>0))
        layer(5,shoulder*(x<0))
    ids=np.argsort(-w,axis=1)[:,:4]
    packed=np.rint(np.take_along_axis(w,ids,axis=1)*255).astype(int)
    packed[:,0]+=255-packed.sum(1)
    return np.c_[ids,packed].astype('u1')


def add_armature(bpy):
    def blender(p):
        return p[0],-p[2],p[1]

    j=rest['joints']
    bones=[
        ('Hips',j[0],j[1],None), ('Spine',j[1],j[2],0), ('Head',j[2],pt(0,0,25),1),
        ('Upper arm.L',j[3],j[4],1), ('Forearm.L',j[4],wrists[0],3),
        ('Upper arm.R',j[5],j[6],1), ('Forearm.R',j[6],wrists[1],5),
        ('Thigh.L',j[7],j[8],0), ('Shin.L',j[8],rest['feet'][0],7),
        ('Thigh.R',j[9],j[10],0), ('Shin.R',j[10],rest['feet'][1],9),
    ]
    for index,label in enumerate(('L','R')):
        hand=hands[index]
        bones.append(('Hand.'+label,wrists[index],rest['hands'][index],hand['fore']))
        for digit in hand['digits']:
            p=digit['points']
            for k in range(3):
                bones.append((digit['name'].capitalize()+f' {k+1}.'+label,p[k],p[k+1],
                              digit['index']+k-1 if k else hand['palm']))
    for index,label in enumerate(('L','R')):
        bones.append(('Foot.'+label,rest['feet'][index],pt((1-2*index)*99,57,856),8+index*2))
    assert len(bones)==45
    data=bpy.data.armatures.new('RF001A | 45-joint performance rig')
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
            group_values=np.sum((packed[:,:4]==joint)*packed[:,4:],axis=1)
            if not group_values.any():
                continue
            group=obj.vertex_groups.new(name=bones[joint][0])
            for value in np.unique(group_values):
                if value:
                    group.add(np.flatnonzero(group_values==value).tolist(),value/255,'REPLACE')
        mod=obj.modifiers.new('RF001A | performance skin','ARMATURE')
        mod.object=rig
        mod.use_deform_preserve_volume=True
        obj.parent=rig
    rig.hide_set(True)
    return rig
