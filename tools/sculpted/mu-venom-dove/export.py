"""Pack Dove's fitted runtime mesh and material atlases into an RFS1 asset."""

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
    samples={key:[] for key in ('flareSamples','thighSamples','hairSamples')}
    count=0
    tally=Counter()
    objects=[]
    asset_views=Counter()
    for obj in sorted(bpy.context.scene.objects,key=lambda entry:entry.name):
        part=obj.get('part')
        if not part:
            continue
        if obj.name.startswith('Fine blonde curl fiber'):
            asset_views['fiber']+=1
            if asset_views['fiber']%4!=1:
                continue
        if obj.name.startswith('Loose fine tip'):
            asset_views['flyaway']+=1
            if asset_views['flyaway']%2!=1:
                continue
        objects.append(obj)
        if len(obj.data.polygons)<145 and part not in ('belt','neck','armlet','cuff','flare'):
            continue
        ratio={'head':.35,'hair':.132,'arm':.30,'neck':.22,'torso':.25,'vest':.33,'trouser':.31,
               'boot':.30,'belt':.28,'cuff':.23,'armlet':.34,'sole':.35,'hip':.38,'flare':.26}.get(part,.50)
        if obj.name.startswith('Fine blonde curl fiber'):
            ratio=.245
        if obj.name.startswith(('Globe','Pupil','Iris','Dark upper lash margin')):
            ratio=.64
        elif obj.name.startswith('Dark blonde root cap'):
            ratio=.055
        elif obj.name.startswith('Crown comb wave'):
            ratio=.208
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
        if part=='flare':
            samples['flareSamples'].extend((count+np.arange(0,len(ids),max(1,len(ids)//160))).tolist())
        elif part=='trouser' and 'Fitted thigh' in obj.name:
            p=position[ids]
            thigh=np.flatnonzero((p[:,1]>.68)&(p[:,1]<1.07)&(p[:,2]>.025))
            samples['thighSamples'].extend((count+thigh[::max(1,len(thigh)//150)]).tolist())
        elif part=='hair' and obj.name.startswith('Variegated curl lock'):
            rear=np.flatnonzero(position[ids,1]<1.61)
            samples['hairSamples'].extend((count+rear[::max(1,len(rear)//5)]).tolist())
        count+=len(ids)
        tally[part]+=len(ids)
        evaluated.to_mesh_clear()
    print('Runtime vertices by region',dict(tally),flush=True)
    return np.concatenate(chunks),np.concatenate(triangles),samples


identifier='mu-venom-dove'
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
header=dict(id=identifier,portraitSurface=1,tailor=True,rest={**REST,**samples},fingers=HANDS,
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


