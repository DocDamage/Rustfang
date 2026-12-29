"""Export the Blender source to one skinned portrait-surface RFS1 body."""

import gzip
import json
from collections import Counter
from pathlib import Path
import struct
import sys

import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent))
from rig import HANDS, REST, weights


def array(collection,key,dtype,width):
    values=np.empty(len(collection)*width,dtype=dtype)
    collection.foreach_get(key,values)
    return values.reshape(-1,width)


def read_body():
    chunks,faces=[],[]
    beard_samples=[]
    count=0
    strands=Counter()
    objects=[]
    for obj in sorted(bpy.context.scene.objects,key=lambda obj:obj.name):
        if 'part' not in obj:
            continue
        if any(group in obj.name for group in ['edge fibers','jaw strands','Frayed woven hem','brow hairs']):
            group=obj.name.split('.')[0]
            strands[group]+=1
            stride=3 if 'edge fibers' in group or 'jaw strands' in group else 2
            if strands[group]%stride:
                continue
        objects.append(obj)
    for obj in objects:
        part = obj['part']
        polygons=len(obj.data.polygons)
        if polygons<95:
            continue
        ratio = {'head':.28,'beard':.35,'arm':.35,'neck':.38,'vest':.46,'kilt':.42,'tasset':.44,
                 'trouser':.42,'boot':.36,'belt':.52,'cuff':.35,'sole':.27}.get(part,.51)
        if 'chain mail' in obj.name:
            ratio=.34
        elif polygons<240 and part in ('head','beard'):
            ratio=max(ratio,.54)
        obj.modifiers.new('Game tessellation','DECIMATE').ratio=ratio
    graph=bpy.context.evaluated_depsgraph_get()
    tally=Counter()
    for obj in objects:
        evaluated=obj.evaluated_get(graph)
        data=evaluated.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
        data.transform(evaluated.matrix_world)
        data.update()
        data.calc_loop_triangles()
        p=array(data.vertices,'co',np.float32,3)[:,[0,2,1]]*[1,1,-1]
        n=array(data.vertices,'normal',np.float32,3)[:,[0,2,1]]*[1,1,-1]
        corners=array(data.loop_triangles,'loops',np.int32,3)
        index=array(data.loops,'vertex_index',np.int32,1)[:,0]
        uv=array(data.uv_layers.active.uv,'vector',np.float32,2)
        uv[:,1]=1-uv[:,1]
        packed=np.c_[index,np.rint(uv*65535).astype(np.int32)]
        used,remap=np.unique(packed[corners.ravel()],axis=0,return_inverse=True)
        ids=used[:,0]
        mat,=data.materials
        shader=mat.node_tree.nodes['Principled BSDF'].inputs
        skirt=obj.get('panelDrape',0)
        finish=np.tile([shader['Metallic'].default_value,1-shader['Roughness'].default_value,skirt,mat['finish']/255],(len(ids),1))
        if skirt:
            finish[:,3]=np.clip(.5+p[ids,2]*2.05,0,1)
        chunks.append(np.c_[p[ids],n[ids],weights(obj,p)[ids],used[:,1:],finish])
        faces.append(remap.reshape(-1,3)+count)
        if obj['part']=='beard' and any(key in obj.name for key in ('woven lock','undergrowth','sleeve rim')):
            exposed=(p[ids,1]<1.69)&(p[ids,2]>.159)
            selected=np.flatnonzero(exposed)[::max(1,len(ids)//112)]
            beard_samples.extend((selected+count).tolist())
        count+=len(ids)
        tally[obj['part']]+=len(ids)
        evaluated.to_mesh_clear()
    print('Runtime vertices by region',dict(tally),flush=True)
    return np.concatenate(chunks),np.concatenate(faces),beard_samples


identifier='mu-iron-cairn'
out=Path('art/pedestrians')/identifier.upper()/'game'
vertices,triangles,beard_samples=read_body()
position=vertices[:,:3]
lo,hi=position.min(0)-.0001,position.max(0)+.0001
n=len(vertices)
assert np.isfinite(vertices).all()
assert (vertices[:,10:14].sum(axis=1)==255).all()
assert set(vertices[:,6:10][vertices[:,10:14]>0])==set(range(45))
assert n<290000, n
images=[(out/(name+'.webp')).read_bytes() for name in ('color','relief')]
header=dict(id=identifier,portraitSurface=1,tailor=True,rest={**REST,'beardSamples':beard_samples},fingers=HANDS,box=[lo.tolist(),hi.tolist()],
            parts=[dict(name='body',vertices=n,indices=triangles.size,morphs=[])],images=list(map(len,images)))
header=json.dumps(header,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
chunks=[b'RFS1',struct.pack('<I',len(header)),header,
        np.rint((position-lo)/(hi-lo)*65535).astype('<u2').tobytes(),bytes(2*(n%2)),
        np.rint(np.c_[vertices[:,3:6],np.zeros(n)]*127).astype('i1').tobytes(),
        vertices[:,14:16].astype('<u2').tobytes(),vertices[:,6:14].astype('u1').tobytes(),
        np.rint(vertices[:,16:]*255).astype('u1').tobytes(),triangles.astype('<u4').tobytes(),*images]
asset=gzip.compress(b''.join(chunks),mtime=0)
(out/(identifier+'.rfs')).write_bytes(asset)
(Path('assets/sculpted')/(identifier+'.rfs')).write_bytes(asset)
print(f'{identifier}: {n:,} vertices, {len(triangles):,} triangles, 45 weighted joints, {len(asset):,} bytes.')
