"""Blender surface and hard-surface tools for the moving silhouette pieces."""
import math as m
import numpy as np
from forge_armor import mesh_triangles
from collections import defaultdict
P='folioPaint'; E='folioEdge'; B='folioBright'; D='folioDark'; S='folioSteel'
class Forge:
    def __init__(self,scale):
        self.groups=defaultdict(list);self.scale=scale
    def put(self,c,points,faces,b=0):
        self.groups[c].append(mesh_triangles('enamel',points,faces,b))
    def finish(self):
        return [(k,np.concatenate(v)*self.scale) for k,v in self.groups.items()]
    def panel(self,c,xy,depth=.12,at=0,axis='z',bevel=0):
        # x extrusion uses (length along Z, height); y uses (X,Z)
        def point(x,y,z):return {'x':(z,y,x),'y':(x,z,y),'z':(x,y,z)}[axis]
        n=len(xy); v=[point(x,y,at+o) for o in [-depth/2,depth/2] for x,y in xy]
        f=[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        self.put(c,v,f,bevel)
    def bar(self,c,start,end,r,t=None,n=8):
        a,b=np.array(start,float),np.array(end,float)
        d=b-a; d/=np.linalg.norm(d)
        u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(d,u)
        v=[tuple(pt+rad*(u*m.cos(i*m.tau/n)+w*m.sin(i*m.tau/n))) for pt,rad in [(a,r),(b,t or r)] for i in range(n)]
        self.put(c,v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
    def pipe(self,c,points,r,t=None,n=7):
        sizes=np.linspace(r,t or r,len(points))
        for i,(a,b) in enumerate(zip(points,points[1:])):self.bar(c,a,b,sizes[i],sizes[i+1],n)
    def hoop(self,c,center,r,t,axis='z',n=20,rx=1):
        pts=[]
        for i in range(n+1):
            x,y=r*m.cos(m.tau*i/n)*rx,r*m.sin(m.tau*i/n)
            pts.append(np.array(center)+{'x':(0,y,x),'y':(x,0,y),'z':(x,y,0)}[axis])
        self.pipe(c,pts,t,n=5)
    def shard(self,c,base,tip,width,depth,edge=E):
        a,b=np.array(base),np.array(tip);d=b-a
        u=np.cross(d,[0,0,1] if abs(d[2])<.87*np.linalg.norm(d) else [0,1,0]);u/=np.linalg.norm(u)
        w=np.cross(d,u);w/=np.linalg.norm(w)
        p=a+.25*d; v=[tuple(x) for x in [a,p+u*width,p+w*depth,p-u*width,p-w*depth,b]]
        self.put(c,v,[(0,i,i%4+1) for i in range(1,5)]+[(5,i,i%4+1) for i in range(1,5)])
        self.bar(edge,v[1],b,.027,.004,5)
    def dome(self,c,at,radii):
        v=[];f=[];n=12
        for j in range(7):
            a=(j-3)*1.50/3
            for i in range(n):
                h=i*m.tau/n
                v.append(tuple(np.array(at)+np.array(radii)*[m.cos(a)*m.cos(h),m.sin(a),m.cos(a)*m.sin(h)]))
                if j:
                    t=(j-1)*n+i;b=(j-1)*n+(i+1)%n;f.append((t,b,b+n,t+n))
        self.put(c,v,f+[tuple(range(n)),tuple(range(6*n,7*n))])
    def arch(self,c,rows,trim=E):
        # Each station is x, top, half-depth, fore/aft sweep, drop. Folded edges run front to back.
        v=[];f=[]
        for i,(x,y,z,s,h) in enumerate(rows):
            v.extend([(x,y-h,s+z),(x,y-.07,s+z*.82),(x,y,s+z*.55),(x,y,s-z*.64),
                      (x,y-.09,s-z*.86),(x,y-h,s-z),(x,y-h-.055,s-z*.82),(x,y-h-.055,s+z*.84)])
            if i:
                for j in range(8):
                    k=(i-1)*8+j;l=(i-1)*8+(j+1)%8;f.append((k,l,l+8,k+8))
        self.put(c,v,f+[tuple(range(8)),tuple(range(len(v)-8,len(v)))])
        for j in (0,1,5):self.pipe(trim if j!=1 else D,[v[i*8+j] for i in range(len(rows))],.026,n=5)
        for x,y,z,s,h in rows[1:-1]:self.bar(S,(x,y-h+.05,s+z-.065),(x,y-h+.05,s+z),.037,n=6)
