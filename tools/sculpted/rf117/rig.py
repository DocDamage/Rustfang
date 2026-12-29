"""Native RF117A bind pivots, skinning and Blender action bake.

The native crowd format takes metre coordinates (left, up, forward). The
Blender model uses (left, back, up). All pivots use the original RF117A
landmarks, including her unequal ankle offsets and high heel stance.
"""
from pathlib import Path
import json
import subprocess
import bpy
import numpy as np
from mathutils import Matrix

BONES = ['hips', 'chest', 'head', 'armL', 'foreL', 'armR', 'foreR',
         'thighL', 'shinL', 'thighR', 'shinR']
PARENTS = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9]

def _point(x, row, depth):
    return [x * .002, (898 - row) * .002, depth * .002]

REST = dict(
    joints=[_point(-2,420,0), _point(0,342,6), _point(0,149,-5),
            _point(79,215,1), _point(116,337,4),
            _point(-79,215,1), _point(-116,337,4),
            _point(45,420,0), _point(50,619,1),
            _point(-49,420,0), _point(-60,619,1)],
    hands=[_point(164,530,50), _point(-164,530,50)],
    feet=[_point(67,811,-21), _point(-85,811,-21)],
    wide=.267, deep=.211, coat=True, hem=.356)

# MCP, proximal and terminal joints, fingertip. These are the stations
# of the sculpted digit centre lines in hands.py, including thumb opposition.
_CHAINS = {
    'index': [(168,488,60),(168.8,514,63.4),(165.4,526,62),(158.7,537.8,58.8)],
    'middle':[(169,488,52.7),(171,516,53.1),(165,529,51.5),(154.6,543,48.7)],
    'ring':  [(169,488,43),(171,514,42.6),(164.5,527,41),(155.5,539.5,39.3)],
    'little':[(168,487,35),(169.8,509,34),(165.4,519,32),(158,530,30)],
    'thumb': [(159,468,54),(155.5,485,63.6),(152,500,67.5),(153.8,514,67.4)]}
FINGERS = []
_HEADS, _TAILS = [], []
for side, suffix, fore in [(1,'L',4),(-1,'R',6)]:
    palm = len(BONES)
    BONES.append('palm'+suffix)
    PARENTS.append(fore)
    _HEADS.append(_point(side*161,459,41))
    _TAILS.append(_point(side*169,488,52.7))
    digits = []
    for digit, chain in _CHAINS.items():
        pts = [_point(side*x,y,d) for x,y,d in chain]
        index = len(BONES)
        digits.append(dict(name=digit, index=index, points=pts))
        BONES.extend(digit+str(k)+suffix for k in (1,2,3))
        PARENTS.extend([palm,index,index+1])
        _HEADS.extend(pts[:3])
        _TAILS.extend(pts[1:])
    FINGERS.append(dict(fore=fore,palm=palm,digits=digits))

# Keep the hand palette unchanged. Runtime body matrices 11/12 are bound
# after all finger chains in the file and use the existing ankle pivots.
REST['footBones'] = [43,44]
assert len(BONES) == REST['footBones'][0]
BONES.extend(['footL','footR'])
PARENTS.extend([8,10])
_HEADS.extend(REST['feet'])
_TAILS.extend([_point(83,889,42),_point(-100,889,42)])
_BODY = [*range(11), *REST['footBones']]

def _smooth(y, a, b):
    t = np.clip((y-a)/(b-a), 0., 1.)
    return t*t*(3.-2.*t)

def _positions(ob):
    v = np.empty((len(ob.data.vertices), 3), np.float32)
    ob.data.vertices.foreach_get('co', v.reshape(-1))
    return v

def _skirt(name):
    return 'skirt' in name.lower() or name.startswith('Bound hem')

def finish(ob, parts):
    """Last two RFS finish channels, used by the near crowd shader."""
    v = _positions(ob)
    out = np.zeros((len(v), 2), np.float32)
    for collection, name, lo, hi in parts:
        if _skirt(name):
            x, back, up = v[lo:hi].T
            # Extra ease around the leading knee, decaying into the side folds.
            out[lo:hi, 0] = _smooth(up, .962, .55)
            out[lo:hi, 1] = .5 - .34 * back / np.maximum(.01, np.hypot(x*.76, back))
    return out

def _weights(ob, parts):
    pos = _positions(ob)
    W = np.zeros((len(pos), len(BONES)), np.float32)
    for collection, name, lo, hi in parts:
        if hi == lo:
            continue
        c = collection.rsplit('|', 1)[-1].strip().lower()
        n = name.lower()
        x, back, up = pos[lo:hi].T
        w = W[lo:hi]
        if c in ('portrait','hair','forelock'):
            w[:,1 if n.startswith('pearl') else 2] = 1.
        elif c == 'shoes':
            knee = _smooth(up, .621, .497)
            left = x > 0
            # Blend only the leg skin. Keep all patent components, straps
            # and gold hardware rigid so the spike and buckle cannot bend.
            foot = _smooth(up, .221, .175) if n.startswith('calf') else np.ones_like(up)
            w[:,7], w[:,8], w[:,43] = left*(1-knee), left*(knee-foot), left*foot
            w[:,9], w[:,10], w[:,44] = (~left)*(1-knee), (~left)*(knee-foot), (~left)*foot
        elif c == 'hands' and n.split()[0] in _CHAINS:
            hand = FINGERS[int(x.mean()<0)]
            digit = next(d for d in hand['digits'] if d['name']==n.split()[0])
            a,b,d,_ = [p[1] for p in digit['points']]
            root = _smooth(up,a,a-.022)
            middle = _smooth(up,b+.012,b-.012)
            tip = _smooth(up,d+.009,d-.009)
            w[:,hand['palm']] = 1-root
            k = digit['index']
            w[:,k], w[:,k+1], w[:,k+2] = root-middle, middle-tip, tip
        elif c == 'hands' or 'cuff' in n or 'sleeve' in n:
            # The inner cap blends into the bodice. The cuff and sleeve
            # share the same elbow falloff, including piping and stitches.
            elbow = _smooth(up, 1.18, 1.065)
            cap = _smooth(up,1.265,1.415) * _smooth(abs(x),.19,.096)
            left = x > 0
            w[:,1] = cap
            w[:,3],w[:,4] = left*(1-cap)*(1-elbow), left*elbow
            w[:,5],w[:,6] = (~left)*(1-cap)*(1-elbow), (~left)*elbow
            if n.startswith('forearm'):
                hand = FINGERS[int(x.mean()<0)]
                wrist = _smooth(up,.884,.841)
                w[:,hand['fore']] -= wrist
                w[:,hand['palm']] = wrist
        elif c == 'bag':
            # Keep the clasp and side panels rigid with the pelvis.
            anchor = _smooth(up, 1.058, 1.357)
            w[:,0], w[:,1] = 1-anchor, anchor
        elif _skirt(name):
            # Softly blend the two legs at the centre seam, keep the
            # waist fixed and let the fabric bridge the shins.
            carry = _smooth(up,.977,.615)
            knee = .43*_smooth(up,.61,.342)
            left = _smooth(x,-.196,.166)
            w[:,0] = 1-carry
            w[:,7],w[:,8] = left*carry*(1-knee), left*carry*knee
            w[:,9],w[:,10] = (1-left)*carry*(1-knee), (1-left)*carry*knee
        elif c == 'dress':
            head = _smooth(up,1.46,1.56)
            torso = _smooth(up,1.115,1.245)
            w[:,0],w[:,1],w[:,2] = 1-torso, torso-head, head
        else:
            raise ValueError(f'Unknown RF117A source {collection!r} {name!r}')
    if not np.allclose(W.sum(axis=1), 1, atol=1e-5) or W.min() < 0:
        raise ValueError('Incomplete RF117A skin weights')
    # Four influences maximum. Quantise once and preserve a true unit sum.
    Q = np.rint(W*255).astype(np.int16)
    Q[np.arange(len(W)), W.argmax(1)] += 255-Q.sum(1)
    assert Q.min() >= 0 and (np.count_nonzero(Q, axis=1) <= 4).all()
    for index, name in enumerate(BONES):
        group = ob.vertex_groups.new(name=name)
        column = Q[:,index]
        order = column.argsort()
        for indices in np.split(order, np.flatnonzero(np.diff(column[order]))+1):
            value = int(column[indices[0]])
            if value:
                group.add(indices.tolist(), value/255, 'REPLACE')

# Use the installed game's actual gait and joint solver. Only the cyclic
# clock and review speeds are authored here. No JS asset files are written.
_SAMPLE = """
import {Vector3} from 'three';
import {restOf,bendBones} from './src/render/crowd/folk-pose.js';
import {createPose} from './src/render/crowd/pose.js';
import {idle} from './src/render/crowd/moves.js';
import {walk,phaseOf} from './src/render/crowd/gait.js';
const rest=restOf(JSON.parse(process.argv[1])), clips={};
for(const [name,speed] of [['Idle',0],['Walk',1.42],['Run',4.35]]) {
  const n=speed ? Math.round(30*2*Math.PI/phaseOf(speed,speed)) : 150;
  clips[name]=[];
  for(let i=0;i<=n;i++) {
    const q=createPose(), beat=i/n*2*Math.PI;
    if(speed) walk(q,beat,speed,speed>3);
    else idle(q,(1-Math.cos(beat))*2.5);
    const pose=bendBones(rest,q,[new Vector3(),new Vector3()]);
    clips[name].push([q.rise,pose.map(m=>m.toArray())]);
  }
}
console.log(JSON.stringify(clips));
"""

def _actions(arm, ob):
    raw = subprocess.check_output(
        ['node','--input-type=module','-e',_SAMPLE,json.dumps(REST)],
        cwd=Path(__file__).resolve().parents[3], text=True)
    clips = json.loads(raw)
    anim = arm.animation_data_create()
    rest = [arm.data.bones[n].matrix_local.copy() for n in BONES]
    coords = Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
    reverse = coords.transposed()
    verts = _positions(ob)
    soles = [verts[(verts[:,2]<.16) & (verts[:,0]*side>0)] for side in (1,-1)]
    for name, clip in clips.items():
        action = bpy.data.actions.new(name)
        action.use_fake_user = True
        anim.action = action
        previous = {}
        for frame, (rise, sample) in enumerate(clip,1):
            skin = [coords @ Matrix(np.reshape(m,(4,4)).T.tolist()) @ reverse for m in sample]
            if len(skin)==11:
                # Older crowd solvers stop at the shins. Keep a level sole
                # under load, rolling up onto the toe during early recovery.
                for side, shin in enumerate((8,10)):
                    pivot=rest[43+side].translation
                    u=((frame-1)/(len(clip)-1)+side*.5)%1
                    pitch=(.45 if name=='Run' else .25)*max(0.,np.cos(2*np.pi*u))**2
                    if name=='Idle': pitch=0.
                    foot=Matrix.Rotation(pitch,4,'X')
                    foot.translation=skin[shin]@pivot-foot@pivot
                    skin.append(foot)
            assert len(skin)==13
            # The game's solver assumes an average foot. Set the contact
            # plane from this particular pair of heels for Blender playback.
            lowest = min((p @ np.array(skin[i][2][:3]) + skin[i][2][3]).min()
                         for p,i in zip(soles,(11,12)) if len(p))
            for slot,i in enumerate(_BODY):
                bone = BONES[i]
                b = arm.pose.bones[bone]
                parent = PARENTS[i]
                local = skin[parent].inverted() @ skin[slot] if parent>=0 else skin[slot].copy()
                if parent < 0:
                    local[2][3] += rise - min(row[0] for row in clip) - lowest
                basis = rest[i].inverted() @ local @ rest[i]
                q = basis.to_quaternion()
                if i in previous and previous[i].dot(q)<0:
                    q.negate()
                previous[i] = q
                b.rotation_mode = 'QUATERNION'
                b.rotation_quaternion = q
                b.keyframe_insert(data_path='rotation_quaternion', frame=frame, group=bone)
                if parent<0:
                    b.location = basis.to_translation()
                    b.keyframe_insert(data_path='location', frame=frame, group=bone)
        action.use_frame_range = True
        action.frame_start, action.frame_end = 1, len(clip)
        action.use_cyclic = True
        print('RF117A action',name,len(clip)-1,'frames plus loop key')
    # No pose on file open. The Action Editor can choose any of the three
    # clips, all of which begin at frame 1, without a bind-pose transition.
    anim.action = None
    for b in arm.pose.bones:
        b.matrix_basis = Matrix.Identity(4)
    scene = bpy.context.scene
    scene.render.fps,scene.render.fps_base = 30,1
    scene.frame_start, scene.frame_end = 1, len(clips['Idle'])-1
    scene.frame_set(1)

def build(ob, parts):
    _weights(ob, parts)
    data = bpy.data.armatures.new('RF117A')
    arm = bpy.data.objects.new('RF117A Rig', data)
    ob.users_collection[0].objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    def xyz(point):
        x,y,z = point
        return x,-z,y
    j = REST['joints'] + _HEADS
    tails = [j[1],j[2],_point(0,44,-5),j[4],j[11],
             j[6],j[27],j[8],REST['feet'][0],j[10],REST['feet'][1]] + _TAILS
    for i, name in enumerate(BONES):
        bone = data.edit_bones.new(name)
        bone.head, bone.tail = xyz(j[i]), xyz(tails[i])
        if PARENTS[i]>=0:
            bone.parent = data.edit_bones[BONES[PARENTS[i]]]
    bpy.ops.object.mode_set(mode='OBJECT')
    data.display_type = 'STICK'
    ob.parent = arm
    ob.modifiers.new('Native crowd skin','ARMATURE').object = arm
    _actions(arm,ob)
    return arm

