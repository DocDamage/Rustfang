from math import sin,cos,pi
from bind import xyz
import numpy as np

def expressions(obj,a,d):
    obj.shape_key_add(name='Basis')
    sx,sy,sz=a.scale
    def move(key,i,x=0,y=0,z=0):
        key.data[i].co+=xyz((sx*x,sy*y,sz*z))
    close=obj.shape_key_add(name='Blink')
    focus=obj.shape_key_add(name='Focus')
    startled=obj.shape_key_add(name='Surprise')
    glance=obj.shape_key_add(name='Look')
    glance.slider_min=-1
    shout=obj.shape_key_add(name='Shout')
    for q in (-1,1):
        if q not in a.regions:continue
        start,pupil,lashes,brow,end=a.regions[q]
        for i in range(start,end):
            x,y,z=a.points[i]
            u=min(1,max(0,(abs(x)/sx-.049)/.258))
            middle=.439+(u-.5)*d['slant']*.76
            if i<brow:
                dy=middle-.019*sin(pi*u)-y/sy
                move(close,i,y=dy*(.94 if i>=lashes else 1),z=-.077 if i<lashes else .015)
                move(focus,i,y=dy*.27)
                move(startled,i,y=-dy*.13)
                if pupil<=i<lashes:
                    move(glance,i,x=.024,z=-q*.011)
            else:
                move(focus,i,y=-.047+.06*u)
                move(startled,i,y=.062-.028*u)
    if 'mouth' in a.regions:
        start,end=a.regions['mouth']
        for i in range(start,end):
            f=1-((i-start)//33)/3
            u=(i-start)%33/16-1
            move(shout,i,y=-.073*f*(1-u*u),z=.014*(1-u*u))
        width=abs(a.points[a.regions['lip'][0]][0]/sx)
        for i in range(*a.regions['lip']):
            x=a.points[i][0]/sx
            u=min(1,abs(x)/max(.08,width))
            move(shout,i,y=-.072*(1-u*u),z=.009*(1-u*u))
    else:
        for i,(x,y,z) in enumerate(a.points):
            if y<.15*sy and z>.24*sz:move(shout,i,y=-.02*(1-y/(.15*sy)))

def stream(objects,graph):
    # Deltas are local, sparse signed tenths of a millimetre.
    import struct
    data=bytearray()
    keys={}
    first=0
    for obj in objects:
        count=len(obj.evaluated_get(graph).data.vertices)
        if obj.data.shape_keys:
            assert count==len(obj.data.vertices)
            basis,*channels=obj.data.shape_keys.key_blocks
            xyz=np.empty(count*3,'f')
            basis.data.foreach_get('co',xyz)
            for k in channels:
                b=np.empty_like(xyz)
                k.data.foreach_get('co',b)
                delta=(b-xyz).reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
                rows=keys.setdefault(k.name,[])
                quant=np.rint(delta*10000).astype(int)
                for i in np.flatnonzero(quant.any(axis=1)):
                    rows.append(struct.pack('<Hhhh',first+i,*quant[i]))
        first+=count
    data.extend(struct.pack('<B',len(keys)))
    for k,rows in keys.items():
        data.extend(struct.pack('<12sH',k.encode(),len(rows)))
        data.extend(b''.join(rows))
    return data

def sash(a,d):
    # Split fabric, stitched on the back seam. Free tips trail behind the hip.
    length={'truss':.28,'quiff':.47,'top':.4,'prism':.48,'cap':.17,'pomp':.16,'flare':.39,'veil':.52,
        'helmet':.36,'rail':.32,'fin':.29,'curls':.35,'moth':.43,'tails':.34,'lure':.26}.get(d['hat'],.22)
    for q in (-1,1):
        length_q=length*(1.17 if d['alt'] else 1)*(.83 if q<0 else 1)
        rows=[]
        for i in range(17):
            f=i/16
            row=[]
            for j in range(9):
                u=j/4-1
                x=q*(d['hip']*(.62+f*.35)+.108*f*f+(.058+.021*f)*u)
                y=.093-length_q*f+.04*u*f*f+.017*sin(8*f)*f
                z=-.096-.166*f+.018*cos(4*u+5*f)+.011*u
                c=d['trim'] if j in (0,8) or i==14 else d['jacket'] if j<5 else d['coat']
                row.append(a.add((x,y,z),c))
            rows.append(row)
        a.surface(rows,reverse=q<0)
        back=[[a.add((a.points[i][0],a.points[i][1],a.points[i][2]-.003),d['coat']) for i in row] for row in rows]
        a.surface(back,reverse=q>0)
