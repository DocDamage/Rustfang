"""Create one native-part .blend per original/alternate and export the Blender-authored meshes for the game."""
import bpy, numpy as np, json, sys, os, math
from pathlib import Path
from mathutils import Matrix
sys.path.insert(0,str(Path(__file__).parent))
from forge_armor import forge
from armaments import shape,working_head
from sheet_palette import pigments
root=Path(__file__).resolve().parents[2]
args=sys.argv[sys.argv.index('--')+1:]
source=Path(args[0]);keys=args[1:]
out=root/'art/machines';runtime=root/'src/vehicles/blender-mesh';out.mkdir(exist_ok=True,parents=True);runtime.mkdir(exist_ok=True,parents=True)
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
CI=C.inverted()

def linear(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4

def material(name,look):
    h=look['hex'];h=int(h.lstrip('#'),16) if isinstance(h,str) else int(h)
    rgb=[linear(((h>>k)&255)/255) for k in (16,8,0)]
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Metallic'].default_value=min(.9,.12+look.get('shine',0)*.7)
    bs.inputs['Roughness'].default_value=max(.26,.68-look.get('shine',0)*.32)
    if name.startswith('concept'):
        noise=m.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=64
        bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.10
        bump.inputs['Distance'].default_value=.012;m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m

def mesh_obj(name,triangle_groups,materials,collection,arm,bone,side):
    arrays=[];face_mats=[];used=[]
    for color,tri in triangle_groups:
        tri=np.array(tri,dtype=np.float32).reshape(-1,3,3).copy()
        if side<0:tri[:,:,0]*=-1;tri=tri[:,[0,2,1],:]
        tri=tri[:,:,[0,2,1]];tri[:,:,1]*=-1
        if color not in used:used.append(color)
        arrays.append(tri);face_mats.extend([used.index(color)]*len(tri))
    pts=np.concatenate(arrays).reshape(-1,3)
    unique,inv=np.unique(np.round(pts,5),axis=0,return_inverse=True)
    face=inv.reshape(-1,3)
    valid=(face[:,0]!=face[:,1])&(face[:,1]!=face[:,2])&(face[:,0]!=face[:,2])
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(unique.tolist(),[],face[valid].tolist());mesh.update()
    for k in used:mesh.materials.append(materials[k])
    mesh.polygons.foreach_set('material_index',np.asarray(face_mats,dtype=np.int32)[valid])
    obj=bpy.data.objects.new(name,mesh);collection.objects.link(obj)
    vg=obj.vertex_groups.new(name=bone);vg.add(list(range(len(unique))),1.0,'REPLACE')
    mod=obj.modifiers.new('Native rigid-part rig','ARMATURE');mod.object=arm
    obj.parent=arm
    return obj

def runtime_shape(color, tri):
    pos,idx=np.unique(np.round(tri.astype(np.float64).reshape(-1,3),5),axis=0,return_inverse=True)
    return {'kind':'blenderMesh','color':color,'at':[0,0,0],'positions':pos.reshape(-1).tolist(),'indices':idx.tolist()}

def build(key):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    d=json.loads((source/(key+'.json')).read_text());raw=np.fromfile(source/(key+'.bin'),dtype='<f4')
    scene=bpy.context.scene;scene.render.fps=24;scene.frame_start=1;scene.frame_end=160
    scene.unit_settings.system='METRIC';scene['rustfang_id']=d['id'];scene['variant']=key
    scene['reference_sheet']=d['reference'];scene['authoring_version']=bpy.app.version_string
    scene['preview_note']='Native part-path samples; gameplay owns timing and motion.'
    colors=d['colors'];accent=colors.get('bossEdge',colors.get('trim',colors.get('gold',{'hex':0xd9b98c})))
    enamel=colors.get('body',{'hex':0x89542e})
    custom={'conceptDark':{'hex':0x202029,'shine':.45,'wear':.75},'conceptAccent':{**accent,'skin':'scuffs'},'conceptEnamel':{**enamel,'skin':'scuffs'}}
    custom.update(pigments(d["id"],d["alt"]))
    colors.update(custom);materials={k:material(k,v) for k,v in colors.items()}
    for col in ('Chassis and robot armor','Signature equipment','Replacement parts','Blender sheet-derived armor'):
        c=bpy.data.collections.new(col);scene.collection.children.link(c)
    col=bpy.data.collections
    arm_data=bpy.data.armatures.new(key+' rigid part skeleton');arm=bpy.data.objects.new(key+' TRANSFORM',arm_data);scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active=arm;arm.select_set(True);arm.show_in_front=False
    bpy.ops.object.mode_set(mode='EDIT')
    for p in d['parts']:
        bone=arm_data.edit_bones.new(p['name']);bone.head=(0,0,0);bone.tail=(0,1,0)
    bpy.ops.object.mode_set(mode='OBJECT')
    shells={s['name']:s for s in d['shells']}
    authored={}; triangles=0
    for i,p in enumerate(d['parts']):
        tri=[]
        for s in p['shapes']:
            v=raw[s['start']//4:s['start']//4+s['count']*3].reshape(-1,3,3)
            tri.append((s['color'],v))
        if p['name'] in shells:
            tri=shape(shells[p['name']],d['id'],d['alt'])
            o=mesh_obj(p['name'],tri,materials,col['Blender sheet-derived armor'],arm,p['name'],p['side'])
            authored[p['name']]=[runtime_shape(color,t) for color,t in tri]
            triangles+=len(o.data.polygons)
            continue
        if not tri:continue
        c=col['Chassis and robot armor' if i<d['baseCount'] else 'Signature equipment' if p['sign'] else 'Replacement parts']
        o=mesh_obj(p['name'],tri,materials,c,arm,p['name'],p['side']);triangles+=len(o.data.polygons)
        o['game_bone']=p.get('bone') or '';o['native_part_index']=i;o['signature_socket']=p['sign'] or ''
        if p['target']:
            additions=forge(p,raw,d['style'],d['alt'])+working_head(d['id'],d['alt'],p['name'])
            if additions:
                o=mesh_obj(p['name']+' / sheet armor',additions,materials,col['Blender sheet-derived armor'],arm,p['name'],p['side'])
                authored[p['name']]=[runtime_shape(color,tri) for color,tri in additions]
                triangles+=len(o.data.polygons)
    # Native matrix samples on the actual rigid-part pose bones. No swap, scale or invented transformation.
    for entry in d['frames']:
        f=entry['frame']
        if f%2==0 and f not in (62,136,160):continue
        for p,mat in zip(d['parts'],entry['mats']):
            pb=arm.pose.bones[p['name']];pb.rotation_mode='QUATERNION'
            matrix=Matrix(np.asarray(mat).reshape(4,4,order='F').tolist())
            loc,rot,scale=(C@matrix@CI).decompose()
            if pb.rotation_quaternion.dot(rot)<0:rot.negate()
            pb.location=loc;pb.rotation_quaternion=rot;pb.scale=scale
            for prop in ('location','rotation_quaternion','scale'):pb.keyframe_insert(data_path=prop,frame=f,group=pb.name)
    for label,f in [('CAR',1),('ROBOT',25),('CAR RETURN',49),('ROBOT READY',62),('CREST',75),('RELIC',99),('DISCIPLINE',123),('TRAVERSAL GEAR',148)]:
        scene.timeline_markers.new(label,frame=f)
    scene.frame_set(1)
    for o in bpy.context.selected_objects:o.select_set(False)
    bpy.context.view_layer.objects.active=arm
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.shading.color_type='MATERIAL';area.spaces.active.overlay.show_overlays=False
                area.spaces.active.region_3d.view_distance=12
    # The runtime shape module contains triangles produced by Blender itself, not procedural JS substitutes.
    data={'shells':d['shells'],'palette':custom,'parts':authored,'reference':d['reference']}
    (runtime/(key+'.js')).write_text('// Generated by Blender '+bpy.app.version_string+'; do not edit.\nexport default '+json.dumps(data,separators=(',',':'))+';\n')
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(key+'.blend')),compress=True)
    print('BUILT',key,len(d['parts']),'native bones',len(authored),'sheet-enhanced parts',triangles,'triangles',flush=True)
    if len(authored)<3:raise RuntimeError('Insufficient authored geometry '+key)
for key in keys:build(key)
