from math import pi, sin, cos
from mathutils import Vector

INK=0x1a1021
IVORY=0xfff6df
BRASS=0xf7ae48

def blend(a,b,u):
    u=max(0,min(1,u))
    return sum(round(((a>>k)&255)*(1-u)+((b>>k)&255)*u)<<k for k in (16,8,0))

def spline(path,samples):
    path=[Vector(row) for row in path]
    for i in range(len(path)-1):
        a,b,c,d=path[max(0,i-1)],path[i],path[i+1],path[min(i+2,len(path)-1)]
        for j in range(samples):
            t=j/samples
            yield b+((c-a)+((2*a-5*b+4*c-d)+(3*(b-c)+d-a)*t)*t)*(.5*t)
    yield path[-1]

class Brush:
    def __init__(self,scale=(1,1,1)):
        self.points=[]
        self.faces=[]
        self.colors=[]
        self.scale=scale

    def add(self,xyz,color):
        self.points.append(tuple(a*b for a,b in zip(xyz,self.scale)))
        self.colors.append(color)
        return len(self.points)-1

    def surface(self,rows,wrap=False,reverse=False):
        prev=None
        for row in rows:
            if prev is not None:
                for j in range(0 if wrap else 1,len(row)):
                    f=(prev[j-1],prev[j],row[j],row[j-1])
                    self.faces.append(f[::-1] if reverse else f)
            prev=row

    def dot(self,c,x,y,z,w,h=None,d=None,n=10):
        h=h or w
        d=d or w
        rows=[]
        for i in range(7):
            p=pi*(.001+.998*i/6)
            rows.append([self.add((x+w*sin(p)*sin(j*2*pi/n),y-h*cos(p),z+d*sin(p)*cos(j*2*pi/n)),c)
                         for j in range(n)])
        self.surface(rows,True)

    def stroke(self,c,path,flat=.72,steps=3,n=6):
        points=list(spline(path,steps))
        rings=[]
        axis=Vector((0,0,1))
        for i,p in enumerate(points):
            tangent=(points[min(len(points)-1,i+1)].xyz-points[max(0,i-1)].xyz).normalized()
            if abs(tangent.dot(axis))>.985: axis=Vector((1,0,0))
            across=axis.cross(tangent).normalized()
            axis=tangent.cross(across).normalized()
            ring=[]
            for j in range(n):
                turn=j*2*pi/n
                v=p.xyz+max(.00001,p.w)*(across*sin(turn)-axis*(flat*cos(turn)))
                ring.append(self.add(v,c))
            rings.append(ring)
        self.surface(rings,True)
        self.faces.extend([rings[0][::-1],rings[-1]])
