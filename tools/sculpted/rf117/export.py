"""Bind the optimized RF117A and pack the game's RFS1 layout."""
from pathlib import Path
import bpy,sys,json,gzip,struct,numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parent))
import rig,fab
out=Path('art/pedestrians/RF117A/game').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
data=np.load(out/'reduced.npz')
parts=json.loads(str(data['parts']))
P,N,UV,T,F=[data[k] for k in ('P','N','UV','T','F')]
scene=bpy.context.scene
m=bpy.data.meshes.new('RF117A • street')
m.from_pydata(P.tolist(),[],T.tolist())
m.update()
ob=bpy.data.objects.new('RF117A • street',m)
scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active=ob
m.polygons.foreach_set('use_smooth',np.ones(len(T),dtype=bool))
m.normals_split_custom_set_from_vertices(N.tolist())
m.uv_layers.new(name='Wardrobe').data.foreach_set('uv',np.ascontiguousarray(UV[T]*[1,-1]+[0,1],dtype='f').ravel())
mat=bpy.data.materials.new('RF117A • atlas')
mat.use_nodes=True
tree=mat.node_tree
tex=tree.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(out/'color.webp'))
tex.image.pack()
tree.links.new(tex.outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
m.materials.append(mat)
arm=rig.build(ob,parts)
fab.apply(arm)
S=np.zeros((len(P),8),'u1')
for v in m.vertices:
    groups=[g for g in v.groups if g.weight>0]
    assert 1<=len(groups)<=4
    for k,g in enumerate(groups):
        S[v.index,k]=rig.BONES.index(ob.vertex_groups[g.group].name)
        S[v.index,4+k]=round(g.weight*255)
assert np.all(S[:,4:].sum(1)==255)
assert set(S[:,:4][S[:,4:]>0])==set(range(45))
for side, foot in zip((1,-1),rig.REST['footBones']):
    sole=S[(P[:,2]<.16) & (side*P[:,0]>0)]
    assert len(sole)>0 and np.all((sole[:,0]==foot) & (sole[:,4]==255))
F=np.c_[F,rig.finish(ob,parts)]
F[F[:,2]<.5/255,3]=0
F[:,3]=np.where(data['surface']>0,data['surface'],F[:,3])
def xyz(q):return q[:,[0,2,1]]*[1,1,-1]
Q=xyz(P);n=xyz(N)
lo,hi=Q.min(0)-.0001,Q.max(0)+.0001
body=[np.round((Q-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(len(P)%2)),np.round(np.c_[n,np.zeros(len(P))]*127).astype('i1').tobytes(),np.round(UV*65535).astype('<u2').tobytes(),S.tobytes(),np.round(np.clip(F,0,1)*255).astype('u1').tobytes(),T.astype('<u4').tobytes()]
images=[(out/p).read_bytes() for p in ('color.webp','relief.webp')]
info=dict(id='rf117a',portraitSurface=1,box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=len(P),indices=T.size,morphs=[])],images=list(map(len,images)),tailor=True,rest=rig.REST,fingers=rig.FINGERS)
header=json.dumps(info,separators=(',',':')).encode()
header+=bytes([32])*(-len(header)%4)
asset=out/'rf117a.rfs'
asset.write_bytes(gzip.compress(b'RFS1'+struct.pack('<I',len(header))+header+b''.join(body+images),mtime=0))
print('Saved',asset,flush=True)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_location=(0,0,.88)
        space.region_3d.view_distance=2.5
        space.region_3d.view_rotation=(.707107,.707107,0,0)
        space.region_3d.view_perspective='ORTHO'
        space.shading.color_type='TEXTURE'
        space.overlay.show_overlays=False
arm.animation_data.action=bpy.data.actions['Walk']
scene.frame_start=1;scene.frame_end=int(arm.animation_data.action.frame_end)-1
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RF117A-game.blend'),compress=True)
report=dict(vertices=len(P),triangles=len(T),sourcePolygons=int(data['source']),bones=len(rig.BONES),maxInfluences=int((S[:,4:]>0).sum(1).max()),bytes=asset.stat().st_size,actions={a.name:list(a.frame_range) for a in bpy.data.actions})
print(report)
(out/'export.json').write_text(json.dumps(report,indent=2))


