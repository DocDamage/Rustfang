"""RF001B hands. Millimetres measured from his cuffs, thumbs facing inward."""
import bpy,math
def build():
    def pigment(name,color):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        m.diffuse_color=(*[(c/255)**2.2 for c in color],1)
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=m.diffuse_color
        return m
    skin=pigment('Wrist',(188,128,87))
    nail=pigment('Nail',(206,152,117))
    for side in [-1,1]:
        def section(name,rows,mat=skin):
            vs=[];fs=[];n=20
            for r,(x,y,z,w,d) in enumerate(rows):
                for i in range(n):
                    a=i*math.tau/n
                    vs.append(((360+x+w*math.cos(a))*side*.001,(-40+y+d*math.sin(a))*.001,(923-z)*.001))
                    if r:
                        k=(r-1)*n+i;l=(r-1)*n+(i+1)%n
                        fs.append((k,k+n,l+n,l))
            fs.extend([tuple(range(n)),tuple(reversed(range(len(vs)-n,len(vs))))])
            mesh=bpy.data.meshes.new(name)
            mesh.from_pydata(vs,[],[f[::side] for f in fs])
            mesh.materials.append(mat)
            for p in mesh.polygons:p.use_smooth=True
            ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
            ob.modifiers.new('Contour','SUBSURF').render_levels=2
        section('Hand',[(-4,0,-32,30,37),(0,0,0,26,35),(2,0,23,25,39),(4,-2,55,24,49),(6,-3,86,20,47),(7,-4,101,14,40),(8,-5,108,6,34)])
        for i,(y,length) in enumerate([(-36,83),(-13,91),(10,85),(31,67)]):
            rows=[]
            for t,r in [(0,13),(.17,12),(.38,10),(.48,11),(.59,9),(.76,9.4),(.88,8),(.97,7),(1,.6)]:
                x=9+8*t-27*t*t
                rows.append((x,y+y*.1*t,88+t*length,r,r*.97))
            section(['Index','Middle','Ring','Little'][i],rows)
            section('Nail',[(9,y*1.08,88+length-18,.3,3),(7,y*1.09,88+length-12,2,6),(1,y*1.1,88+length-5,1,5)],nail)
        section('Thumb', [(-2,-20,12,14,18),(-10,-30,43,19,19),(-20,-45,62,16,15),(-27,-53,80,11,12),(-32,-57,93,12,11),(-32,-58,110,10,10),(-30,-57,116,2,3)])
