"""CPU review of the actual exported Three.js triangles, not the game's ink shader.
blender -b -P tools/render-elm-review.py -- mesh.json review.png
"""
import bpy,json,math,sys,pathlib
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mesh_path,output_path=sys.argv[sys.argv.index('--')+1:]
data=json.load(open(mesh_path))
materials={}
photo_root=pathlib.Path(__file__).resolve().parents[1]/'assets/stages/elm-city'
def photo_material(file):
 if file not in materials:
  mat=bpy.data.materials.new('CT 2023 '+file);mat.use_nodes=True
  bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.9
  img=mat.node_tree.nodes.new('ShaderNodeTexImage')
  img.image=bpy.data.images.load(str(photo_root/file),check_existing=True)
  mat.node_tree.links.new(img.outputs['Color'],bs.inputs['Base Color'])
  materials[file]=mat
 return materials[file]

def material(key):
 if key not in materials:
  mat=bpy.data.materials.new('Palette '+str(key));mat.use_nodes=True
  bs=mat.node_tree.nodes.get('Principled BSDF');color=tuple(v/32 for v in key)+(1,)
  bs.inputs['Base Color'].default_value=color;bs.inputs['Roughness'].default_value=.85
  bs.inputs['Emission Color'].default_value=color;bs.inputs['Emission Strength'].default_value=.17
  materials[key]=mat
 return materials[key]
for k,g in enumerate(data):
 v=g['v'];c=g['c'];idx=g['i'];verts=[(v[i]+1040,-v[i+2]+80,v[i+1]) for i in range(0,len(v),3)]
 faces=[tuple(idx[i:i+3]) for i in range(0,len(idx),3) if len(set(idx[i:i+3]))==3]
 mesh=bpy.data.meshes.new('Runtime mesh '+str(k));mesh.from_pydata(verts,[],faces);mesh.update()
 ob=bpy.data.objects.new(mesh.name,mesh);bpy.context.collection.objects.link(ob)
 if g.get('photo'):
  mesh.materials.append(photo_material(g['photo']))
  uv=mesh.uv_layers.new(name='Orthophoto')
  for face in mesh.polygons:
   for j in face.loop_indices:
    v_idx=mesh.loops[j].vertex_index
    uv.data[j].uv=(g['uv'][v_idx*2],1-g['uv'][v_idx*2+1])
  continue
 slots={}
 for face in mesh.polygons:
  point=face.vertices[0];key=tuple(round(c[point*3+i]*32) for i in range(3))
  if key not in slots:
   slots[key]=len(slots);mesh.materials.append(material(key))
  face.material_index=slots[key]
bpy.ops.object.light_add(type='SUN',location=(-70,-40,80))
l=bpy.context.object;l.rotation_euler=(math.radians(32),math.radians(-28),math.radians(-35));l.data.energy=2.4;l.data.angle=.12
scene=bpy.context.scene;scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.65,.72,.85,1);scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.5
bpy.ops.object.camera_add(location=(145,-90,58));cam=bpy.context.object
cam.rotation_euler=(Vector((62,12,19))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=42;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=960;scene.render.resolution_y=600;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.filepath=output_path
bpy.ops.render.render(write_still=True)
