import bpy,collections
d=collections.Counter()
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 m=o.data
 key=(o.users_collection[0].name,o.name.split('.')[0].split('|')[0].strip(),len(m.vertices),max(m.polygons[0].vertices),m.materials[0].name.split('.')[0])
 d[key]+=1
for k,n in sorted(d.items(),key=lambda x:-x[0][2]*x[1]):
 if k[3]>3 and k[2]<4400 and 'Hair' not in k[0]:print(n,*k)

