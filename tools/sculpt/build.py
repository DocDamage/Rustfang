"""Blender 4.3, Y-up local coordinates mapped to Blender Z-up. See README.md."""
import bpy,bmesh,sys,json,gzip,struct
from pathlib import Path
import numpy as np
from math import sin,cos,exp
sys.path.insert(0,str(Path(__file__).parent))
import heads, tailoring, bind, performance
from brush import Brush,blend,INK
src,out,*names=sys.argv[sys.argv.index('--')+1:]
out=Path(out)
out.mkdir(exist_ok=True,parents=True)

def swizzle(p):
    return p[0],-p[2],p[1]

def make(name,a,parent,sub=False):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([swizzle(v) for v in a.points],[],a.faces)
    mesh.update()
    if sub:
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.join_triangles(bm,faces=list(bm.faces),angle_face_threshold=1.28,angle_shape_threshold=1.45)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
    assert len(mesh.vertices)==len(a.colors)
    attr=mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
    colors=np.array(a.colors,dtype=np.uint32)
    rgb=((colors[:,None]>>np.array([16,8,0]))&255)/255
    attr.data.foreach_set('color',np.column_stack((rgb,np.ones(len(rgb)))).astype('f').ravel())
    mesh.polygons.foreach_set('use_smooth',np.ones(len(mesh.polygons),dtype=bool))
    mesh.materials.append(mat)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent=parent
    if sub:
        mod=obj.modifiers.new('Tailored Catmull-Clark','SUBSURF')
        mod.levels=mod.render_levels=1
    return obj

def header():
    import json
    bones=bpy.data.objects['Driver'].data.bones
    desc=[(b.name,b.parent.name if b.parent else None,[b.head_local.x,b.head_local.z,-b.head_local.y]) for b in bones]
    info=json.dumps(desc,separators=(',',':')).encode()
    return b'RF24'+struct.pack('<I',len(info))+info

def export(objects):
    skin=bytearray()
    order=list(bpy.data.objects['Driver'].data.bones.keys())
    positions=[]
    faces=[]
    paint=[]
    count=0
    graph=bpy.context.evaluated_depsgraph_get()
    for original in objects:
        obj=original.evaluated_get(graph)
        mesh=obj.data
        mesh.calc_loop_triangles()
        skin.extend(bind.pack_skin(mesh,original,order))
        n=len(mesh.vertices)
        p=np.empty(n*3,'f')
        mesh.vertices.foreach_get('co',p)
        p=p.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
        assert np.isfinite(p).all() and np.abs(p).max()<1.6
        rgba=np.empty(n*4,'f')
        mesh.color_attributes['Paint'].data.foreach_get('color',rgba)
        tris=np.empty(len(mesh.loop_triangles)*3,'i')
        mesh.loop_triangles.foreach_get('vertices',tris)
        faces.append(tris+count)
        positions.append(np.rint(p*20000).astype('<i2'))
        paint.append(np.rint(rgba.reshape(-1,4)[:,:3]*255).clip(0,255).astype('u1'))
        count+=n
    assert 0<count<65536
    i=np.concatenate(faces).astype('<u2')
    return struct.pack('<II',count,len(i))+np.vstack(positions).tobytes()+np.vstack(paint).tobytes()+i.tobytes()+skin+performance.stream(objects,graph)

def bake(data):
    global mat
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat=bpy.data.materials.new('Rustfang pigment')
    mat.use_nodes=True
    nt=mat.node_tree
    paint=nt.nodes.new('ShaderNodeVertexColor')
    paint.layer_name='Paint'
    gamma=nt.nodes.new('ShaderNodeGamma')
    gamma.inputs[1].default_value=2.2
    nt.links.new(paint.outputs[0],gamma.inputs[0])
    nt.links.new(gamma.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    bpy.context.scene.view_settings.view_transform='Standard'
    d=data['d']
    src=data['parts']
    joints={}
    rig=bind.armature(data)
    binary=header()
    for name,part in src.items():
        node=bpy.data.objects.new(name,None)
        node.empty_display_size=.012
        node.hide_select=True
        bpy.context.collection.objects.link(node)
        node.parent=joints.get({'chest':'hips','face':'chest','arm':'chest','hand':'arm'+name[-1],
            'leg':'hips','shin':'leg'+name[-1]}.get(name.rstrip('01')))
        node.location=swizzle(part['offset'])
        joints[name]=node
        a=Brush()
        for x,y,z,c in part['points']:
            p=(x*.000001,y*.000001,z*.000001)
            p,c=tailoring.cut(name,p,c,d)
            a.add(p,c)
        a.faces=part['triangles']
        objects=[make(name+' foundation',a,node,True)]
        groom=0
        if name=='face':
            detail=heads.sculpt(d,data['size'])
            groom=len(detail.points)
            tailoring.groom(detail,d)
        else:
            detail=Brush()
            tailoring.finish(name,detail,d)
            if name=="hips":performance.sash(detail,d)
        if detail.faces:objects.append(make(name+' detail',detail,node))
        if name=='face':
            performance.expressions(objects[-1],detail,d)
            # Blender 5 starts a new shape key at 1. The resting face has none of them on.
            for key in objects[-1].data.shape_keys.key_blocks[1:]:key.value=0
        for obj in objects:bind.paint(obj,name,data,rig,groom)
        bpy.context.view_layer.update()
        binary+=export(objects)
    label=data['file']
    packed=gzip.compress(binary,compresslevel=5,mtime=0)
    (out/(label+'.rfm')).write_bytes(packed)
    print('Baked',label,len(packed),flush=True)
    if '--save' in names:
        folder=Path('art/drivers')
        folder.mkdir(exist_ok=True,parents=True)
        bpy.context.scene['driver']=label
        bpy.context.preferences.filepaths.save_version=0
        for area in bpy.context.screen.areas:
            if area.type!='VIEW_3D': continue
            from mathutils import Euler
            view=area.spaces.active
            view.overlay.show_overlays=False
            view.shading.color_type='VERTEX'
            view.region_3d.view_distance=3.1
            view.region_3d.view_location=(0,0,1.06)
            view.region_3d.view_rotation=Euler((1.51,0,.24)).to_quaternion()
        bpy.ops.wm.save_as_mainfile(filepath=str((folder/(label+'.blend')).absolute()),compress=True)

if '--export' in names:
    label=bpy.context.scene['driver']
    # The export rest pose must not depend on a pose or expression saved by an artist.
    bpy.data.objects['Driver'].data.pose_position='REST'
    for obj in bpy.data.objects:
        if obj.type=='MESH' and obj.data.shape_keys:
            for key in obj.data.shape_keys.key_blocks[1:]:
                key.value=0
    bpy.context.view_layer.update()
    binary=header()
    for joint in 'hips chest face arm0 hand0 leg0 shin0 arm1 hand1 leg1 shin1'.split():
        objects=[o for o in bpy.data.objects[joint].children if o.type=='MESH']
        binary+=export(sorted(objects,key=lambda obj:('foundation' not in obj.name,obj.name)))
    (out/(label+'.rfm')).write_bytes(gzip.compress(binary,compresslevel=5,mtime=0))
    print('Exported',label)

for file in sorted(Path(src).glob('*.json')):
    if names and file.stem not in names and '--all' not in names:continue
    bake(json.loads(file.read_text()))
