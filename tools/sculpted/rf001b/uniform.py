"""RF001B uniform. Patterned from the four illustrated elevations in metres."""
import bpy, bmesh, math
from math import sin, cos, pi
import numpy as np

def build():
    def mat(name,hex,rough=.6,metal=0):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        m.diffuse_color=(*[(c/255)**2.2 for c in bytes.fromhex(hex)],1)
        bs=m.node_tree.nodes.get('Principled BSDF')
        for key,val in [('Base Color',m.diffuse_color),('Roughness',rough),('Metallic',metal)]:
            bs.inputs[key].default_value=val
        return m
    navy=mat('Storm navy nylon','292A40',.83)
    serge=mat('Patrol serge','292A3F',.9)
    rib=mat('Ribbed cuffs','201F31',.76)
    lining=mat('Undershirt','181723')
    hide=mat('Black duty leather','24212A',.4)
    trim=mat('Edge piping','171521')
    rubber=mat('Radio graphite','36343C',.42)
    brass=mat('Badge brass','F3B940',.29,.72)
    steel=mat('Gunmetal','A79D90',.33,.68)
    blue=mat('Department blue','3A5068')
    thread=mat('Topstitch','4A4857',.85)
    for fabric,frequency,relief in [(navy,234,.00075),(serge,261,.00076),(hide,270,.00032),(rib,230,.00052)]:
        nt=fabric.node_tree
        coord=nt.nodes.new('ShaderNodeTexCoord')
        grain=nt.nodes.new('ShaderNodeTexNoise')
        grain.inputs['Scale'].default_value=frequency
        grain.inputs['Detail'].default_value=2
        normal=nt.nodes.new('ShaderNodeBump')
        normal.inputs['Distance'].default_value=relief
        normal.inputs['Strength'].default_value=.31
        nt.links.new(coord.outputs['Object'],grain.inputs['Vector'])
        nt.links.new(grain.outputs['Fac'],normal.inputs['Height'])
        nt.links.new(normal.outputs['Normal'],nt.nodes.get('Principled BSDF').inputs['Normal'])
        if fabric in (navy,serge,rib):
            bs=nt.nodes.get('Principled BSDF')
            bs.inputs['Specular IOR Level'].default_value=.23
            dye=nt.nodes.new('ShaderNodeValToRGB')
            for stop,value in zip(dye.color_ramp.elements,[.44,1.65]):
                stop.color=(*[value*c for c in fabric.diffuse_color[:3]],1)
            nt.links.new(grain.outputs['Fac'],dye.inputs['Fac'])
            nt.links.new(dye.outputs['Color'],bs.inputs['Base Color'])
    def mesh(name,verts,faces,m):
        a=bpy.data.meshes.new(name)
        a.from_pydata(np.asarray(verts).reshape(-1,3).tolist(),[],faces)
        a.validate()
        b=bmesh.new();b.from_mesh(a)
        bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(a);b.free()
        for f in a.polygons:f.use_smooth=True
        o=bpy.data.objects.new(name,a);bpy.context.collection.objects.link(o);a.materials.append(m)
        return o
    def plate(name,v,m,thick=.004,r=.002):
        o=mesh(name,v,[tuple(range(len(v)))],m)
        o.modifiers.new('Backing','SOLIDIFY').thickness=thick
        b=o.modifiers.new('Piped edges','BEVEL');b.width=r;b.segments=3
    def box(name,p,size,m,r=.005,angle=0):
        bpy.ops.mesh.primitive_cube_add(size=1,location=p)
        o=bpy.context.object;o.name=name;o.dimensions=size
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        o.rotation_euler.z=angle
        o.data.materials.append(m)
        b=o.modifiers.new('Rolled corners','BEVEL');b.width=r;b.segments=4;b.harden_normals=True
        return o
    def wire(name,pts,m,r=.002):
        c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;c.use_fill_caps=True
        s=c.splines.new('POLY');s.points.add(len(pts)-1)
        for pt,p in zip(s.points,pts):pt.co=(*p,1)
        c.materials.append(m)
        o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o)
    def loft(name,rows,m,k=1,wrinkle=0):
        # z, centre x/y, transverse and sagittal radii
        q=np.array(rows)
        d=np.vstack([q[0]*2-q[1],q,2*q[-1]-q[-2]])
        a=np.arange(64)*2*pi/64
        def sp(x):return np.sign(x)*abs(x)**k
        verts=[]
        for i in range(len(q)-1):
            A,B,C,D=d[i:i+4]
            for t in np.linspace(0,1,7 if i==len(q)-2 else 6,endpoint=i==len(q)-2):
                z,x,y,rx,ry=B+t*.5*((C-A)+t*((2*A-5*B+4*C-D)+t*(3*(B-C)+D-A)))
                u=a if x>=0 else pi-a
                w=wrinkle*max(0,sin(pi*(i+t)/(len(q)-1)))**.5
                fold=w*(.36*np.cos(7*u+z*8)+.27*np.sin(4*u-10*z)+.24*np.cos(59*z+3*np.sin(u+9*z)))
                if name in ('Cargo trouser','Bomber sleeve','Patrol bomber'):
                    # Folds bunch beside the flexed joints. Pinch a line, then lift its lower edge.
                    def crease(centre,slope,width,depth):
                        off=(z-centre+slope*np.cos(u)+.012*np.sin(3*u+3*z))/width
                        return depth*(.62*np.exp(-(off-1.32)**2)-np.exp(-off**2))
                    if name=='Cargo trouser':
                        fold+=crease(.321,.025,.013,.009)+crease(.479,-.048,.013,.009)+crease(.568,.039,.016,.008)
                        fold+=crease(.705,-.078,.019,.006)+crease(.887,.049,.014,.006)
                    if name=='Bomber sleeve':
                        fold+=crease(1.018,.021,.012,.006)+crease(1.14,-.035,.01,.008)+crease(1.208,.041,.011,.008)
                    if name=='Patrol bomber':
                        fold+=crease(1.148,.021,.012,.006)+crease(1.225,-.093,.011,.005)
                if name=='Knit cuff':fold+=.00086*np.cos(32*u)
                verts.append(np.stack((x+(rx+fold)*sp(np.cos(a)),y+(ry+fold)*sp(np.sin(a)),
                    z+w*1.33*np.sin(2*u+13*z)),axis=1))
        n=len(verts)
        faces=[(64*i+j,64*i+(j+1)%64,64*(i+1)+(j+1)%64,64*(i+1)+j) for i in range(n-1) for j in range(64)]
        faces.extend([tuple(range(64)),tuple(range((n-1)*64,n*64))])
        mesh(name,verts,faces,m)
        def seam(index,low,high,rad=.0016):
            p=np.array([row[index] for row in verts if low<=row[index,2]<=high])
            if len(p)<2:return
            p[:,:2]+=.0007*np.array([cos(index*pi/32),sin(index*pi/32)])
            wire('Folded seam',p,trim,rad)
            p[:,0]+=.003
            wire('Double needle stitching',p,thread,.00072)
        if name=='Cargo trouser':
            seam(0 if x>0 else 32,.263,.957)
            seam(61 if x>0 else 35,.275,.672,.001)
        if name=='Bomber sleeve':seam(5 if x>0 else 27,.976,1.48)
        if name=='Patrol bomber':
            seam(16,1.087,1.514)
            for index in [36,60]:seam(index,1.113,1.431,.0013)
    loft('Patrol bomber',[(1.02,0,0,.181,.122),(1.092,0,0,.185,.127),(1.114,0,0,.207,.146),
        (1.135,0,.002,.20,.144),(1.18,0,0,.19,.139),(1.25,0,0,.198,.147),
        (1.37,0,-.008,.217,.15),(1.44,0,-.005,.22,.132),(1.49,0,0,.206,.112),
        (1.53,0,0,.112,.095)],navy,.84,.007)
    loft('Waist knit',[(1.042,0,0,.19,.129),(1.086,0,0,.193,.133),(1.097,0,0,.19,.13)],rib,.86)
    loft('Uniform rise',[(.894,0,0,.08,.069),(.926,0,0,.17,.113),(.98,0,0,.194,.132),(1.052,0,0,.179,.124)],serge,.85,.002)
    loft('Stand collar',[(1.499,0,0,.121,.102),(1.524,0,.006,.109,.091),(1.539,0,.009,.096,.083)],rib)
    plate('Open throat',[(-.077,-.107,1.524),(.077,-.107,1.524),(0,-.16,1.409)],lining)
    wire('Zip tape',[(0,-.15,1.091),(0,-.147,1.19),(0,-.157,1.26),(0,-.168,1.38),(0,-.156,1.42)],trim,.006)
    for i in range(38):
        z=1.102+.008*i
        y=np.interp(z,[1.09,1.19,1.26,1.38,1.42],[-.15,-.147,-.157,-.168,-.156])
        wire('Zip teeth',[(-.003,y-.006,z),(.003,y-.006,z)],steel,.0009)
    box('Pull tab',(0,-.169,1.39),(.013,.006,.034),steel,.002)
    for side in (-1,1):
        s=side
        loft('Cargo trouser',[(z,s*x,y,r,d) for z,x,y,r,d in [
            (.242,.199,0,.07,.073),(.267,.198,0,.084,.086),(.287,.197,0,.09,.088),
            (.309,.193,.001,.087,.087),(.339,.191,.002,.09,.093),(.377,.185,.008,.09,.096),
            (.445,.173,.006,.092,.1),(.505,.168,-.008,.09,.098),(.54,.161,-.016,.094,.103),
            (.577,.155,-.014,.096,.104),(.608,.153,-.008,.096,.106),(.666,.144,-.004,.099,.114),
            (.77,.132,.003,.104,.119),(.891,.113,0,.112,.126),(.98,.098,0,.101,.116)]],serge,.89,.006)
        box('Bellows pocket',(s*.234,-.012,.741),(.047,.147,.177),navy,.015).rotation_euler.y=-s*.12
        box('Pocket flap',(s*.244,-.014,.804),(.052,.154,.056),serge,.01)
        loft('Bomber sleeve',[(z,s*x,y,r,d) for z,x,y,r,d in [
            (.944,.356,-.04,.046,.05),(.979,.353,-.04,.066,.071),(1,.35,-.034,.078,.078),
            (1.028,.34,-.03,.071,.069),(1.066,.328,-.02,.077,.079),(1.125,.308,-.008,.072,.076),
            (1.158,.302,0,.078,.083),(1.2,.287,.008,.069,.076),(1.23,.279,.01,.083,.085),
            (1.275,.261,.009,.074,.082),(1.37,.236,0,.079,.095),(1.455,.205,0,.077,.088),
            (1.492,.195,0,.057,.062),(1.505,.188,0,.023,.027)]],navy,.94,.008)
        loft('Knit cuff',[(.918,.36*s,-.04,.044,.046),(.926,.36*s,-.04,.046,.048),(.969,.354*s,-.037,.053,.055)],rib,.95,.0015)
        plate('Turned collar',[(s*x,y,z) for x,y,z in [(.004,-.162,1.416),(.069,-.075,1.55),(.105,-.066,1.538),(.138,-.123,1.465),(.079,-.144,1.486)]],navy,.009)
        plate('Shoulder board',[(s*x,y,z) for x,y,z in [(.101,-.057,1.534),(.213,-.048,1.503),(.213,.025,1.506),(.101,.021,1.538)]],rib,.009)
        wire('Slanted hand pocket',[(s*.13,-.128,1.244),(s*.166,-.112,1.151)],trim,.004)
        wire('Breast welt',[(s*.052,-.163,1.321),(s*.156,-.136,1.321)],rib,.002)
        wire('Back yoke',[(0,.152,1.37),(s*.12,.142,1.37),(s*.199,.08,1.347)],rib,.003)
    box('Nameplate',(-.111,-.159,1.366),(.087,.007,.019),brass,.002,-.21)
    def shield(p,scale,normal):
        x,y,z=p
        for k,c,h in [(1,trim,0),(.91,brass,.003),(.78,blue,.006),(.55,steel,.009),(.36,brass,.012)]:
            vertices=[]
            for u,v in [(-.042,.039),(0,.05),(.042,.039),(.036,-.01),(.02,-.038),(0,-.055),(-.02,-.038),(-.036,-.01)]:
                vertices.append((x+k*scale*u*cos(normal)+h*sin(normal),y+k*scale*u*sin(normal)-h*cos(normal),z+k*scale*v))
            plate('Department shield',vertices,c,.003,.001)
    shield((.113,-.158,1.372),.82,.2)
    for s in [-1,1]:shield((s*.301,-.049,1.365),1.12,s*1.13)
    loft('Duty belt',[(1,0,0,.202,.146),(1.008,0,0,.209,.153),(1.074,0,0,.209,.153),(1.081,0,0,.201,.147)],hide,.85)
    box('Belt clasp',(0,-.16,1.04),(.086,.018,.062),steel,.007)
    box('Clasp inset',(0,-.171,1.04),(.067,.006,.045),hide,.004)
    box('Tongue',(.018,-.177,1.04),(.044,.007,.009),steel,.002)
    for a in [-.61,.61,-1.28,1.28,-1.93,1.93,-2.58,2.58]:
        ang=math.atan2(.155*sin(a),.21*cos(a))
        def point(f,z):return (.215*sin(a)+f*sin(ang),-.161*cos(a)-f*cos(ang),z)
        deep=.169 if abs(a)==1.28 else .131
        box('Duty pouch',point(.022,1.09-deep/2),(.079,.061,deep),hide,.012,ang)
        box('Snap flap',point(.053,1.06),(.079,.017,.059),rubber,.007,ang)
        box('Brass snap',point(.065,1.045),(.015,.009,.015),brass,.004,ang)
    box('Shoulder radio',(.175,-.109,1.479),(.064,.058,.089),rubber,.011,.33)
    for z in np.arange(1.466,1.503,.007):box('Speaker grille',(.185,-.138,z),(.044,.007,.003),trim,.001,.33)
    wire('Antenna',[(.192,-.104,1.51),(.204,-.102,1.568)],trim,.008)
    wire('Belt transceiver aerial',[(-.239,-.059,1.062),(-.248,-.052,1.174)],trim,.005)
    wire('Radio lead',[(.174,-.124,1.448),(.191,-.119,1.407)],trim,.006)
    wire('Coiled radio cable',[(.191+.012*sin(t*pi)+.007*cos(56*pi*t),-.119+.007*sin(56*pi*t),1.407-.332*t) for t in np.linspace(0,1,440)],hide,.0032)
