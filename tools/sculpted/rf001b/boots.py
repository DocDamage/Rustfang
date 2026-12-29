"""RF001B service boots, dimensions in millimetres before placement."""
import math
import bpy
import bmesh
import numpy as np

def build():
    mats=[]
    def dye(label,color,rough,metal=0):
        m=bpy.data.materials.new('Patrol | '+label)
        m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF').inputs
        m.diffuse_color=(*color,1)
        p['Base Color'].default_value=m.diffuse_color
        p['Roughness'].default_value=rough
        p['Metallic'].default_value=metal
        mats.append(m)
        return len(mats)-1

    leather=dye('Oiled black leather',(.023,.020,.021),.39)
    polish=dye('Toe and counter polish',(.021,.018,.018),.27)
    rubber=dye('Carbon tread',(.009,.008,.010),.71)
    piping=dye('Burnished welt',(.051,.043,.039),.45)
    laces=dye('Braided cord',(.011,.010,.012),.8)
    thread=dye('Waxed thread',(.127,.096,.070),.68)
    iron=dye('Oxidised brass eyelets',(.163,.121,.078),.34,.72)
    canvas=dye('Padded collar',(.032,.029,.033),.61)
    points=[];faces=[];slots=[]
    def loft(v,m,cap=True):
        n,k,_=v.shape
        offset=len(points)
        points.extend(v.reshape(-1,3))
        before=len(faces)
        for i in range(n-1):
            for j in range(k):
                a=offset+i*k+j
                b=offset+i*k+(j+1)%k
                faces.append((a,b,b+k,a+k))
        if cap:
            faces.append(tuple(range(offset,offset+k))[::-1])
            faces.append(tuple(range(offset+(n-1)*k,offset+n*k)))
        slots.extend([m]*(len(faces)-before))

    def cord(p,r,m,sides=6):
        p=np.asarray(p,float)
        t=np.gradient(p,axis=0)
        t/=np.linalg.norm(t,axis=1)[:,None]
        ref=np.eye(3)[np.argmin(abs(t[0]))]
        u=[]
        for tangent in t:
            ref=ref-tangent*(tangent@ref)
            ref/=np.linalg.norm(ref)
            u.append(ref)
        a=np.arange(sides)*math.tau/sides
        u=np.asarray(u)
        loft(p[:,None,:]+r*(u[:,None,:]*np.cos(a)[None,:,None]+np.cross(t,u)[:,None,:]*np.sin(a)[None,:,None]),m)

    def stitch(curve,step=7):
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(curve,axis=0),axis=1))]
        for v in np.arange(0,d[-1]-.8,step):
            cord(np.stack([np.interp([v,v+step*.64],d,q) for q in curve.T],-1),.59,thread,4)

    def power(a,e):
        return np.sign(a)*abs(a)**e

    # Curved last. The outside edge is cut in below the ankle, while
    # the inner side of the toe has a straighter line to the ball.
    def ring(z,w,back,front,e=.72,t=None):
        if t is None:t=np.arange(44)*math.tau/44
        f=.5*(front+back+(front-back)*power(np.cos(t),e))
        x=w*power(np.sin(t),e)
        x*=1-.123*np.exp(-((f-39)/45)**2)+.058*np.exp(-((f-120)/47)**2)
        x-=.057*np.maximum(f-93,0)
        return np.stack([x,f,z+np.clip((f-159)/66,0,1)**2*9],-1)
    def shell(rows,m):
        loft(np.array([ring(*row) for row in rows]),m)
    shell([(14,61,-79,219),(17,65,-82,221),(27,66,-83,223),(34,64,-82,221)],rubber)
    shell([(32,65,-82,222),(35,66,-83,222),(39,65,-82,222),(41,61,-79,220)],piping)
    edge=ring(38.6,64,-81,221)
    stitch(np.vstack((edge,edge[0])),8)
    # Squared heel and split chevron tread under the forefoot.
    shell([(4,58,-77,23,.47),(7,61,-79,26,.47),(20,62,-78,29,.52)],rubber)
    for f,w in [(-65,44),(-43,55),(-21,55),(1,52),(79,50),(101,56),(123,58),(145,58),(167,56),(189,47),(205,30)]:
        for s in [-1,1]:
            q=np.array([[3,0],[w-4,-8],[w,-6],[w,5],[w-5,9],[3,14]],float)
            if f>=189:q[:,1]*=.62
            h=0 if f<179 else (f-178)*.20
            p=np.stack([q[:,0]*s,q[:,1]+f,np.full(len(q),h)],-1)
            middle=p.mean(0)
            loft(np.array([middle+.94*(p-middle),p+[0,0,2],p+[0,0,18]]),rubber)

    shell([(37,60,-78,218),(46,62,-78,217),(61,61,-76,211),
           (74,59,-74,199),(82,57,-73,177),(87,56,-72,141),
           (94,54,-70,114),(107,55,-69,96),(122,56,-67,80),
           (138,57,-65,70),(151,57,-64,66),(162,59,-67,68),
           (172,58,-66,66),(187,61,-68,66),(213,64,-69,67),
           (231,66,-70,68)],leather)
    # Toe cap follows the last. Form the transverse seam over the vamp.
    cap=[]
    for z,w,b,f in [(39,61,-78,219),(48,63,-78,218),(62,62,-76,212),
                     (75,60,-74,200),(83,58,-73,178),(88,57,-72,142)]:
        reach=math.acos(power((2*133-f-b)/(f-b),1/.72))
        row=ring(z,w,b,f,t=np.linspace(-reach,reach,25))
        cap.append(row)
    loft(np.array(cap),polish)
    toe=np.vstack([np.array(cap)[:,0,:],np.array(cap)[::-1,-1,:]])
    cord(toe,1.5,piping)
    stitch(toe+[0,4,.5])
    for s in [-1,1]:
        seam=np.array([(58,-24,41),(57,-23,65),(53,-29,88),(50,-39,105),(41,-53,119),(25,-62,127),(0,-67,130)])*[s,1,1]
        cord(seam,1.7,piping)
        stitch(seam+[s*.8,0,-3.4])
    shell([(204,65,-70,69),(208,69,-73,72),(214,70,-74,73),
           (248,74,-78,76),(256,74,-77,76),(260,71,-75,73)],canvas)
    for z,w,b,f in [(209,69,-73,72),(254,74,-77,76)]:
        line=ring(z,w,b,f)
        cord(np.vstack([line,line[0]]),1.45,leather)

    # Two facings and six crossed pairs of laces, following the instep.
    levels=np.array([[29,116,91],[27,97,105],[25,82,120],[23,71,140],
                     [22,69,163],[22,68,188],[22,69,201]],float)
    for s in [-1,1]:
        facing=levels*[s,1,1]
        band=np.array([p+np.array([[-7*s,1,0],[-5*s,4,0],[6*s,4,0],[14*s,-6,0],[13*s,-11,0],[-7*s,-5,0]]) for p in facing])
        loft(band,polish)
        stitch(facing+[s*7,3,0])
        for p in facing[:-1]:
            a=np.linspace(0,math.tau,13)
            cord(p+[0,5,0]+np.stack([5*np.sin(a),np.zeros(len(a)),5*np.cos(a)],-1),1.27,iron,6)
        for low,high in zip(levels[:-2],levels[1:-1]):
            a=low*[s,1,1]+[0,5,0]
            b=high*[-s,1,1]+[0,5,0]
            t=np.linspace(0,1,9)[:,None]
            cord((1-t)*a+t*b+4*t*(1-t)*[0,6+2.25*s,1.8],2.12,laces,7)
    cord([(-22,74,188),(-13,78,194),(0,78,194),(13,78,194),(22,74,188)],2.2,laces)
    # Facing -Y with toes turned out slightly relative to the shins.
    x,f,z=np.array(points).T
    a=.16
    for side in [-1,1]:
        name='Patrol boot '+('L' if side>0 else 'R')
        vertices=np.stack([side*(200+x*math.cos(a)+f*math.sin(a)),x*math.sin(a)-f*math.cos(a),z],-1)*.001
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(vertices.tolist(),[],faces)
        for m in mats:mesh.materials.append(m)
        mesh.polygons.foreach_set('material_index',np.array(slots,dtype=np.int32))
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        for face in bm.faces:face.smooth=len(face.verts)<=4
        bm.to_mesh(mesh);bm.free()
        mesh.update()
        ob=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(ob)
