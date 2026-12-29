"""Wren's measured rest landmarks and the 45-joint pedestrian skin format."""
import numpy as np

from geometry import coordinates, cubic, ellipsoid, tube

JOINTS = [[0,1.005,-.019],[0,1.229,-.020],[0,1.476,-.020],
          [.173,1.370,-.005],[.212,1.143,-.001],
          [-.173,1.370,-.005],[-.212,1.143,-.001],
          [.084,.966,-.019],[.115,.553,.022],[-.084,.966,-.019],[-.115,.553,.022]]
WRISTS = [[.224,.890,.020],[-.224,.890,.020]]
ANKLES = [[.155,.081,-.025],[-.155,.081,-.025]]
REST = dict(joints=JOINTS,hands=WRISTS,feet=ANKLES,footBones=[43,44],
            wide=.172,deep=.125,coat=False)
NAMES = ['Pelvis','Chest','Head','Shoulder.L','Elbow.L','Shoulder.R','Elbow.R',
         'Hip.L','Knee.L','Hip.R','Knee.R']
HANDS = []
for side,s in enumerate((1,-1)):
    code = 'L' if side == 0 else 'R'
    n = len(NAMES)
    palm = dict(palm=n,fore=4+side*2,digits=[])
    NAMES.append('Palm.'+code)
    for i,(name,d,length) in enumerate(zip(('index','middle','ring','little'),
                                         (.047,.031,.016,.001),(.061,.067,.061,.047))):
        chain = [[s*(.215+.004*i+.010*t-.024*t*t),.807-length*t,d-.002*t-.007*t*t]
                 for t in (0,.44,.77,1)]
        palm['digits'].append(dict(index=len(NAMES),name=name,points=chain))
        NAMES.extend(f'{name}.{j+1:02}.{code}' for j in range(3))
    thumb = [[s*x,h,d] for x,h,d in [(.215,.865,.043),(.209,.844,.057),(.202,.821,.061),(.200,.808,.058)]]
    palm['digits'].append(dict(index=len(NAMES),name='thumb',points=thumb))
    NAMES.extend(f'thumb.{j+1:02}.{code}' for j in range(3))
    HANDS.append(palm)
NAMES.extend(['Ankle.L','Ankle.R'])


def fingers(skin):
    from geometry import material
    nails = material('Natural warm fingernail','b78a75',.46,kind=190,coat=.23)
    for side,s in enumerate((1,-1)):
        tag = f'palm {side}'
        ellipsoid('Palm with metacarpal arch', (s*.222,.025,.842),(.021,.036,.052),skin,tag,36,25,twist=-s*.07)
        ellipsoid('Thumb mound', (s*.213,.045,.839),(.012,.014,.028),skin,tag,28,22,twist=s*.18)
        for digit in HANDS[side]['digits']:
            points = np.asarray(digit['points'])[:,[0,2,1]]
            u = np.linspace(0,1,26)
            curve = cubic([(t,*p) for t,p in zip((0,.44,.77,1),points)],u)
            thumb = digit['name']=='thumb'
            little = digit['name']=='little'
            rad = (.011 if thumb else .0080 if little else .0094)*(1-.30*u)
            rad *= .93+.065*np.cos(17*u)
            digit_tag = f'digit {side} {digit["name"]}'
            tube(f'{digit["name"].title()} with knuckles',curve,rad,skin,digit_tag,12)
            tail = curve[-4]
            ellipsoid('Fingernail',(tail[0]+s*(.0057 if thumb else .0053),tail[1]+.001,tail[2]),
                      (.0018,.0054,.0076),nails,digit_tag,18,12)


def ramp(value,a,b):
    t = np.clip((value-a)/(b-a),0,1)
    return t*t*(3-2*t)


def weights(tag, position):
    x,h,d = position.T
    part,*tokens = tag.split()
    side = int(tokens[0]) if tokens else 0
    arm,leg = 3+side*2,7+side*2
    values = np.zeros((len(position),45))
    def blend(index,weight):
        w = np.broadcast_to(weight,(len(position),))
        values[:] *= 1-w[:,None]
        values[:,index] += w
    if part == 'head':
        values[:,2] = 1
    elif part == 'chest':
        values[:,0] = 1
        blend(1,ramp(h,1.100,1.271))
        blend(2,ramp(h,1.442,1.507))
    elif part == 'hair':
        values[:,1] = 1
        blend(2,ramp(h,1.278,1.501))
    elif part == 'arm':
        values[:,arm] = 1
        blend(arm+1,ramp(h,1.221,1.057))
        blend(1,ramp(h,1.320,1.426)*ramp(abs(x),.242,.146))
    elif part == 'yoke':
        values[:,1] = 1
        blend(arm,ramp(abs(x),.117,.198))
    elif part == 'leg':
        values[:,leg] = 1
        blend(leg+1,ramp(h,.625,.479))
        blend(43+side,ramp(h,.145,.075))
        blend(0,ramp(h,.894,1.102))
        blend(0,ramp(h,.836,.908)*ramp(abs(x),.074,.009))
    elif part == 'shoe':
        values[:,43+side] = 1
        blend(leg+1,ramp(h,.079,.135))
    elif part == 'palm':
        values[:,arm+1] = 1
        blend(HANDS[side]['palm'],ramp(h,.922,.854))
    elif part == 'digit':
        hand = HANDS[side]
        digit = next(one for one in hand['digits'] if one['name']==tokens[1])
        values[:,hand['palm']] = 1
        for i,point in enumerate(digit['points'][:-1]):
            width = .0065 if i == 0 else .004
            blend(digit['index']+i,ramp(h,point[1]+width,point[1]-width))
    else:
        raise ValueError(tag)
    ids = np.argsort(-values,axis=1,kind='stable')[:,:4]
    quantity = np.rint(np.take_along_axis(values,ids,axis=1)*255).astype(int)
    quantity[:,0] += 255-quantity.sum(axis=1)
    return np.c_[ids,quantity].astype('u1')


def create_armature():
    """Expose the same 45 vertices-group bindings in the native Blender project."""
    import bpy
    deform = [ob for ob in bpy.context.scene.objects if 'rig' in ob]
    data = bpy.data.armatures.new('Wren 45-joint rest rig')
    rig = bpy.data.objects.new('Wren deform rig',data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    spots = JOINTS+[[0,0,0]]*34
    parent = [-1,0,1,1,3,1,5,0,7,0,9]+[-1]*34
    tips = {0:JOINTS[1],1:JOINTS[2],2:[0,1.709,-.025],
            3:JOINTS[4],4:WRISTS[0],5:JOINTS[6],6:WRISTS[1],
            7:JOINTS[8],8:ANKLES[0],9:JOINTS[10],10:ANKLES[1]}
    for hand in HANDS:
        side = int(hand['fore']==6)
        palm = hand['palm']
        spots[palm] = WRISTS[side]
        parent[palm] = hand['fore']
        tips[palm] = hand['digits'][1]['points'][0]
        for digit in hand['digits']:
            for i in range(3):
                bone = digit['index']+i
                spots[bone] = digit['points'][i]
                parent[bone] = bone-1 if i else palm
                tips[bone] = digit['points'][i+1]
    for i in range(2):
        spots[43+i] = ANKLES[i]
        parent[43+i] = 8+2*i
        tips[43+i] = [ANKLES[i][0],.032,.138]
    for i,name in enumerate(NAMES):
        bone = data.edit_bones.new(name)
        bone.head = coordinates(np.asarray(spots[i])[[0,2,1]])
        bone.tail = coordinates(np.asarray(tips[i])[[0,2,1]])
        if parent[i]>=0:
            bone.parent = data.edit_bones[NAMES[parent[i]]]
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.show_in_front = True
    rig.hide_set(True)
    for ob in deform:
        p = np.array([ob.matrix_world@v.co for v in ob.data.vertices])[:,[0,2,1]]*[1,1,-1]
        skin = weights(ob['rig'],p)
        for bone in np.unique(skin[:, :4][skin[:, 4:] > 0]):
            group = ob.vertex_groups.new(name=NAMES[bone])
            mass = np.sum((skin[:,:4] == bone)*skin[:,4:],axis=1)
            for w in np.unique(mass[mass>0]):
                group.add(np.flatnonzero(mass==w).tolist(),float(w)/255,'REPLACE')
        modifier = ob.modifiers.new('Wren rest rig','ARMATURE')
        modifier.object = rig
    return rig
