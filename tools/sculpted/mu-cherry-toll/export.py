"""Pack Cherry's stage-ready skin, independently jointed platforms and atlases into RFS1."""

from collections import Counter
import gzip
import json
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
    chunks,triangles=[],[]
    samples={key:[] for key in ('braidSamples','backSamples','bootSamples')}
    count=0
    tally=Counter()
    objects=[]
    asset_views=Counter()
    for obj in sorted(bpy.context.scene.objects,key=lambda entry:entry.name):
        part=obj.get('part')
        if not part or obj.get('underSleeve'):
            continue
        if obj.name.startswith(('Fine braid comb line','Swept crown strand')):
            asset_views['fiber']+=1
            if asset_views['fiber']%3!=1:
                continue
        objects.append(obj)
        if len(obj.data.polygons)<145:
            continue
        ratio={'head':.30,'braid':.19,'arm':.23,'neck':.38,'torso':.22,'jacket':.31,'trouser':.24,
               'boot':.28,'belt':.30,'cuff':.22,'sleeve':.36,'sole':.33,'hip':.29}.get(part,.42)
        if obj.name.startswith('Fine braid comb line'):
            ratio=.20
        if obj.name.startswith(('Exposed moist sclera','Pupil','Iris','Upper lid','Lower wet margin')):
            ratio=.64
        elif obj.name.startswith('Slick-backed continuous scalp'):
            ratio=.14
        obj.modifiers.new('Runtime tessellation','DECIMATE').ratio=ratio
    graph=bpy.context.evaluated_depsgraph_get()
    for obj in objects:
        evaluated=obj.evaluated_get(graph)
        data=evaluated.to_mesh(preserve_all_data_layers=True,depsgraph=graph)
        data.transform(evaluated.matrix_world)
        data.update()
        data.calc_loop_triangles()
        position=array(data.vertices,'co',np.float32,3)[:,[0,2,1]]*[1,1,-1]
        normal=array(data.vertices,'normal',np.float32,3)[:,[0,2,1]]*[1,1,-1]
        loops=array(data.loop_triangles,'loops',np.int32,3)
        index=array(data.loops,'vertex_index',np.int32,1)[:,0]
        uv=array(data.uv_layers.active.uv,'vector',np.float32,2)
        uv[:,1]=1-uv[:,1]
        packed=np.c_[index,np.rint(uv*65535).astype(np.int32)]
        used,remap=np.unique(packed[loops.ravel()],axis=0,return_inverse=True)
        ids=used[:,0]
        material,=data.materials
        shader=material.node_tree.nodes['Principled BSDF'].inputs
        finish=np.tile([shader['Metallic'].default_value,1-shader['Roughness'].default_value,
                        0,material['finish']/255],(len(ids),1))
        chunks.append(np.c_[position[ids],normal[ids],weights(obj,position)[ids],used[:,1:],finish])
        triangles.append(remap.reshape(-1,3)+count)
        part=obj['part']
        if part=='braid' and ('braid lock' in obj.name or 'bow tongue' in obj.name):
            tail=np.flatnonzero((position[ids,1]<1.56)&(position[ids,1]>.685))
            samples['braidSamples'].extend((count+tail[::max(1,len(tail)//170)]).tolist())
        if obj.name.startswith(('Leather crop shell','Continuous high-rise','Baggy ripstop leg','Bunched racing leather')):
            rear=np.flatnonzero((position[ids,1]<1.57)&(position[ids,1]>.685)&(position[ids,2]<-.025))
            samples['backSamples'].extend((count+rear[::max(1,len(rear)//190)]).tolist())
        if obj.name.startswith('Chunky cream raised platform'):
            sole=np.flatnonzero(position[ids,1]<.0002)
            samples['bootSamples'].extend((count+sole[::max(1,len(sole)//20)]).tolist())
        count+=len(ids)
        tally[part]+=len(ids)
        evaluated.to_mesh_clear()
    print('Runtime vertices by region',dict(tally),flush=True)
    return np.concatenate(chunks),np.concatenate(triangles),samples


identifier='mu-cherry-toll'
out=Path('art/pedestrians')/identifier.upper()/'game'
vertices,triangles,samples=read_body()
position=vertices[:,:3]
lo,hi=position.min(0)-.0001,position.max(0)+.0001
n=len(vertices)
assert np.isfinite(vertices).all()
assert (vertices[:,10:14].sum(axis=1)==255).all()
assert set(vertices[:,6:10][vertices[:,10:14]>0])==set(range(45))
assert n<260000,n
images=[(out/(name+'.webp')).read_bytes() for name in ('color','relief')]
header=dict(id=identifier,portraitSurface=1,portraitFill=True,tailor=True,rest={**REST,**samples},fingers=HANDS,
            box=[lo.tolist(),hi.tolist()],parts=[dict(name='body',vertices=n,indices=triangles.size,morphs=[])],
            images=list(map(len,images)))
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


