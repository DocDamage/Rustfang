"""Moves people from stage.py on the game's bones and looks for skin that comes through what they wear.
blender -b --factory-startup -P swing.py -- OUT.json INPUT.npz ...        (PICS=folder in the environment for pictures too)
A spot of skin counts when cloth lay over it and all round it at rest, and no longer does in the pose."""
import json
import math
import os
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from motion_bake import BONES, weights
from motion_rest import measure
import under as hidden

# degrees forward for each arm, elbow, thigh and knee (left, right); then the head's turn and nod, and arms out sideways
POSES = {'walk': ((28, -28), (26, 12), (-24, 26), (30, 8), 0, 0, 0), 'run': ((48, -46), (80, 74), (-28, 50), (62, 48), 0, 6, 4),
         'reach': ((86, 60), (18, 70), (4, -4), (2, 6), 0, 0, 6), 'look': ((6, -6), (10, 10), (0, 0), (0, 0), 48, 14, 34)}
PARENT = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9]
CUT = not os.environ.get('WHOLE')      # look at them as pack.py leaves them, or with all that is hidden still there
SKIN = ('Arms', 'Chest', 'Shoulders', 'Legs', 'Feet', 'Head')


def turns(rest, pose):
    arm, elbow, thigh, knee, yaw, nod, out = pose; J = np.array(rest['joints']); R = [Matrix.Identity(4) for _ in BONES]; X = lambda a: Matrix.Rotation(-math.radians(a), 4, 'X')
    for s in (0, 1): R[3+2*s] = Matrix.Rotation(math.radians(out)*(1 if s == 0 else -1), 4, 'Z') @ X(arm[s]); R[4+2*s] = X(elbow[s]); R[7+2*s] = X(thigh[s]); R[8+2*s] = X(-knee[s])
    R[2] = Matrix.Rotation(math.radians(yaw), 4, 'Y') @ X(-nod); M = []
    for i, p in enumerate(PARENT): local = Matrix.Translation(J[i].tolist()) @ R[i] @ Matrix.Translation((-J[i]).tolist()); M.append(local if p < 0 else M[p] @ local)
    return [np.array(m) for m in M]


def bend(P, W, M): out = np.zeros_like(P); [out.__iadd__(w[:, None]*(P@M[BONES.index(b)][:3, :3].T+M[BONES.index(b)][:3, 3])) for b, w in W.items()]; return out/np.maximum(sum(W.values()), 1e-6)[:, None]


def sparse(P, T): first, _, t = hidden.coarse(P, T, .004); return first, t


def normals(P, T): c = P[T]; f = np.cross(c[:, 1]-c[:, 0], c[:, 2]-c[:, 0]); n = np.stack([sum(np.bincount(T[:, k], f[:, j], minlength=len(P)) for k in range(3)) for j in range(3)], 1); return n/np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def look(path, pics=None):
    data = np.load(path); joints = data['joints']*.001; rest = measure(path); bare = 'Shoulders|P' in data.files; data, gone = hidden.cut(data) if CUT else ({k: data[k] for k in data.files}, {}); skin, cloth, every = [], [], []; rng = np.random.default_rng(1)
    for key in data:
        if not key.endswith('|P'): continue
        name = key[:-2]; tag = 'shoulders' if name == 'Shoulders' else str(data[name+'|hang']); P = data[key].astype(float); T = data[name+'|T']; first, t = sparse(P, T); P = P[first]; W = {b: w*np.ones(len(P)) for b, w in weights(tag, joints, P, bare).items()}; s = sum(W.values()); W = {b: w/np.maximum(s, 1e-6) for b, w in W.items()}
        piece = dict(name=name, tag=tag, P=P, T=t, W=W, C=data[name+'|C'][first] if len(data[name+'|C']) == len(data[key]) else None); every.append(piece)
        if name.split('.')[0] in SKIN: skin.append(piece)
        elif tag != 'head' and tag != 'hair' and len(t) > 300: cloth.append(piece)
    def tree(M=None):
        base, Q, F = 0, [], []
        for p in cloth: q = p['P'] if M is None else bend(p['P'], p['W'], M); Q.append(q); F.append(p['T']+base); base += len(q)
        return BVHTree.FromPolygons(np.concatenate(Q).tolist(), np.concatenate(F).tolist())
    if not cloth: return {}
    under = tree(); spots = []
    for p in skin:
        n = normals(p['P'], p['T']); used = np.unique(p['T'])
        if p['name'] == 'Head': used = used[p['P'][used, 1] < joints[6]+.03]
        for i in rng.choice(used, min(len(used), 1500), replace=False):
            v = Vector(n[i].tolist()); o = Vector(p['P'][i].tolist())+v*.0005; side = v.orthogonal().normalized(); two = v.cross(side)
            if all(under.ray_cast(o, (v+d).normalized(), .05)[0] for d in (side*0, side*.7, side*-.7, two*.7, two*-.7)): spots.append((p, i))
    got = {'spots': len(spots), 'kept': gone}
    for name, pose in POSES.items():
        M = turns(rest, pose); over = tree(M); moved = {id(p): bend(p['P'], p['W'], M) for p in skin}; N = {id(p): normals(moved[id(p)], p['T']) for p in skin}; bad = []
        for p, i in spots:
            v = Vector(N[id(p)][i].tolist()); o = Vector(moved[id(p)][i].tolist())+v*.0005
            if v.length < .5: continue
            if not over.ray_cast(o, v, .09)[0]:
                back = over.ray_cast(o, -v, .03)[3]                          # cloth just behind it: it has come through
                if back is not None and back < .014: bad.append((p['name'].split('.')[0], round(float(p['P'][i][1]), 2), round(back*1000)))
        got[name] = len(bad); got[name+' where'] = sorted(((k, sum(1 for b in bad if b[0] == k), float(np.median([b[1] for b in bad if b[0] == k])), max(b[2] for b in bad if b[0] == k)) for k in {b[0] for b in bad}), key=lambda q: -q[1])[:3]
    if pics: photograph(every, rest, pics, Path(path).stem)
    return got


def photograph(every, rest, pics, who):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; nt.links.new(at.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .7
    views = [(k, y) for k in POSES for y in (-.5, 2.6)]
    for j, (k, yaw) in enumerate(views):
        M = turns(rest, POSES[k]); R = np.array([[math.cos(yaw), 0, math.sin(yaw)], [0, 1, 0], [-math.sin(yaw), 0, math.cos(yaw)]])
        for p in every:
            Q = bend(p['P'], p['W'], M)@R.T; me = bpy.data.meshes.new(p['name']); me.from_pydata(np.c_[Q[:, 0]+j*1.05, -Q[:, 2], Q[:, 1]].tolist(), [], p['T'].tolist()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); c = p['C'] if p['C'] is not None else np.full((len(Q), 3), .5); me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel()); me.materials.append(mat); sc.collection.objects.link(bpy.data.objects.new(p['name'], me))
    for d, e in (((.55, .75, -.5), 3.2), ((-.9, .5, -.1), 1.2)): l = bpy.data.lights.new('L', 'SUN'); l.energy = e; q = bpy.data.objects.new('L', l); q.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(q)
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.32, .32, .34, 1); cam = bpy.data.objects.new('C', bpy.data.cameras.new('C')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 8.5; up = math.radians(float(os.environ.get('LOW', 0))); cam.location = (3.67, -9*math.cos(up), .95-9*math.sin(up)); cam.rotation_euler = (math.pi/2+up, 0, 0)      # LOW: degrees from below
    sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x, sc.render.resolution_y = 1900, 470; sc.view_settings.view_transform = 'Standard'; sc.render.filepath = f'{pics}/{who}.png'; bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    out, *some = sys.argv[sys.argv.index('--')+1:]; found = {}
    for f in some:
        try: found[Path(f).stem] = look(f, os.environ.get('PICS')); print(Path(f).stem, found[Path(f).stem], flush=True)
        except Exception as e: import traceback; traceback.print_exc(); found[Path(f).stem] = {'error': str(e)}
    Path(out).write_text(json.dumps(found))
