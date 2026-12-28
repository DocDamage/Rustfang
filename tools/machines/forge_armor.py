"""Blender 5.3 mesh authoring. Contours are bespoke per Rustfang sheet family.
All coordinates here are in the engine's part-local convention (X left, Y up, Z nose).
"""
import bpy, bmesh, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# Normalized panel contours, designed from the paired turnaround silhouettes.
CONTOURS = {
 'muscle':[(-.94,-.5),(-.70,-.9),(.65,-.9),(.94,-.54),(.94,.52),(.58,.9),(-.58,.9),(-.94,.52)],
 'fang':[(-.92,-.78),(-.42,-.92),(0,-.28),(.42,-.92),(.92,-.78),(.78,.55),(0,.98),(-.78,.55)],
 'shark':[(-.9,-.75),(.5,-.9),(.94,-.3),(.56,.85),(-.2,.62),(-.92,.22)],
 'fin':[(-.9,-.9),(.22,-.60),(.96,.92),(-.08,.53),(-.50,.10)],
 'coffin':[(-.5,-.94),(.5,-.94),(.86,.28),(.57,.9),(-.57,.9),(-.86,.28)],
 'crescent':[(-.94,-.6),(-.18,-.92),(.75,-.48),(.98,.8),(.42,.38),(-.14,.22),(-.78,.45)],
 'industrial':[(-.94,-.66),(-.64,-.94),(.68,-.94),(.94,-.62),(.94,.64),(.64,.94),(-.68,.94),(-.94,.64)],
 'hook':[(-.93,-.8),(.62,-.9),(.9,-.3),(.7,.84),(.1,.98),(.36,.1),(-.82,.18)],
 'tooth':[(-.94,-.88),(-.45,-.59),(0,-.97),(.42,-.59),(.94,-.88),(.84,.7),(0,.92),(-.84,.7)],
 'furnace':[(-.77,-.9),(.77,-.9),(.94,-.45),(.8,.62),(.48,.9),(-.48,.9),(-.8,.62),(-.94,-.45)],
 'flame':[(-.94,-.88),(.94,-.88),(.72,.2),(.28,.94),(.10,.30),(-.28,.75),(-.65,.13)],
 'bone':[(-.9,-.9),(-.29,-.7),(.29,-.7),(.9,-.9),(.75,.38),(.38,.92),(-.38,.92),(-.75,.38)],
 'speed':[(-.92,-.56),(.35,-.9),(.94,-.24),(.9,.27),(.35,.9),(-.92,.56)],
 'dart':[(-.92,-.7),(-.36,-.94),(.94,0),(-.36,.94),(-.92,.70),(-.52,0)],
 'wing':[(-.94,-.88),(.04,-.65),(.98,.86),(.25,.65),(-.12,.25),(-.52,.09),(-.94,.5)],
 'samurai':[(-.94,-.54),(-.62,-.92),(.62,-.92),(.94,-.54),(.8,.54),(0,.95),(-.8,.54)],
 'crystal':[(-.94,0),(-.38,-.9),(.38,-.9),(.94,0),(.38,.9),(-.38,.9)],
 'ice':[(-.94,-.6),(-.42,-.98),(.18,-.6),(.92,-.94),(.76,.42),(.06,.98),(-.63,.45)],
 'diamond':[(0,-.98),(.88,0),(0,.98),(-.88,0)],
 'serpent':[(-.94,-.84),(-.18,-.5),(.94,-.93),(.53,.04),(.8,.82),(.04,.52),(-.86,.95),(-.5,-.04)],
 'vault':[(-.86,-.86),(.86,-.86),(.94,.5),(.48,.93),(-.48,.93),(-.94,.5)],
 'key':[(-.85,-.9),(.85,-.9),(.85,-.18),(.36,-.18),(.70,.86),(-.70,.86),(-.36,-.18),(-.85,-.18)],
 'crown':[(-.94,-.9),(.94,-.9),(.86,.75),(.38,.32),(0,.98),(-.38,.32),(-.86,.75)],
}

def mesh_triangles(name, verts, faces, bevel=0):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bevel>0:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bevel,segments=2,affect='EDGES',clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    mesh.calc_loop_triangles()
    tri=np.array([[mesh.vertices[j].co[:] for j in t.vertices] for t in mesh.loop_triangles],dtype=np.float32)
    bpy.data.meshes.remove(mesh)
    return tri

def plate(bvh, lo, hi, axis, side, contour, scaling, height, offset=0):
    plane=[k for k in range(3) if k!=axis];span=hi-lo;mid=(lo+hi)*.5
    for shrink in [1,.86,.70,.54,.40,.28]:
        coords=[]
        for a,b in contour:
            p=mid.copy();p[plane[0]]+=a*span[plane[0]]*.5*scaling*shrink
            p[plane[1]]+=b*span[plane[1]]*.5*scaling*shrink;p[axis]=(hi[axis] if side>0 else lo[axis])+side*max(span)*2
            direction=np.zeros(3);direction[axis]=-side
            hit,normal,idx,dist=bvh.ray_cast(Vector(p),Vector(direction),max(span)*4)
            if hit is None:break
            # The plate follows actual surface height; anchor inward to make it part of the base shell.
            q=np.array(hit);q[axis]+=side*offset;coords.append(q)
        if len(coords)==len(contour):break
    else:return None
    thickness=max(.004,height);n=len(coords);verts=[]
    for shift in [-thickness*.23, thickness*.77]:
        for v in coords:
            a=v.copy();a[axis]+=side*shift;verts.append(tuple(a))
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return mesh_triangles('formed-panel',verts,faces,min(thickness*.22,min(span[plane])*.025))

def saddle(v, outline, alt, weapon):
    # A narrow curved blade or housing may not fit a ray-cast outline. Form a plate on
    # its largest actual triangular face instead; it remains welded to that surface.
    triangles=v.reshape(-1,3,3)
    n=np.cross(triangles[:,1]-triangles[:,0],triangles[:,2]-triangles[:,0])
    area=np.linalg.norm(n,axis=1)
    i=int(area.argmax())
    if area[i]<1e-7:return []
    t=triangles[i];normal=n[i]/area[i]
    # Incenter and inradius guarantee that the entire contour has support.
    edge_lengths=np.array([np.linalg.norm(t[1]-t[2]),np.linalg.norm(t[0]-t[2]),np.linalg.norm(t[0]-t[1])])
    mid=(t*edge_lengths[:,None]).sum(axis=0)/edge_lengths.sum()
    r=area[i]/edge_lengths.sum()
    if r<.001:return []
    u=t[1]-t[0];u=u/np.linalg.norm(u);w=np.cross(normal,u)
    h=min(.045,max(.004,r*(.65 if alt else .42)))
    def make(scale,offset,thickness):
        points=[mid+(a*u+b*w)*r*scale*.66+normal*offset for a,b in outline]
        verts=[tuple(p-normal*thickness*.20) for p in points]+[tuple(p+normal*thickness*.80) for p in points]
        n=len(points);faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        return mesh_triangles('formed-saddle',verts,faces,min(.006,thickness*.18))
    return [('conceptDark',make(1,0,h)),('conceptAccent' if alt or weapon else 'conceptEnamel',make(.76,h*.66,h*.48))]

def forge(part, raw, style, alt):
    # Choose the largest actual solid face, not an arbitrary cube or unrelated detached weapon.
    candidates=[]
    for s in part['shapes']:
        if s['glow'] or s['decal']:continue
        v=raw[s['start']//4:s['start']//4+s['count']*3].reshape(-1,3)
        lo=v.min(axis=0);hi=v.max(axis=0);span=sorted(hi-lo)
        if span[1]<.055 or span[0]<.006:continue
        candidates.append((span[1]*span[2],v,lo,hi,s['color']))
    if not candidates:
        allv=[raw[s['start']//4:s['start']//4+s['count']*3].reshape(-1,3) for s in part['shapes'] if not s['glow'] and not s['decal']]
        return saddle(np.concatenate(allv),CONTOURS[style],alt,part['target']=='weapon') if allv else []
    _,v,lo,hi,color=max(candidates,key=lambda x:x[0]);span=hi-lo
    axis=int(np.argmin(span));tri=v.reshape(-1,3,3)
    bvh=BVHTree.FromPolygons(v.tolist(),[(i,i+1,i+2) for i in range(0,len(v),3)],all_triangles=True)
    # Both opposite faces on weapon casing, but only one exposed shell face for normal body panels.
    weapon=part['target']=='weapon';sides=[1,-1] if weapon else [1]
    outline=CONTOURS[style]
    if weapon and alt: outline=CONTOURS[style if style in ('hook','crescent','tooth','key','serpent','fang','ice','flame') else 'dart']
    elif weapon: outline=CONTOURS['muscle' if style in ('muscle','industrial','vault') else 'speed']
    h=min(.060,max(.012,min(span)*(.25 if alt else .17)))
    result=[]
    for side in sides:
        base=plate(bvh,lo,hi,axis,side,outline,.90 if alt else .78,h)
        if base is None:continue
        result.append(('conceptDark',base))
        top=plate(bvh,lo,hi,axis,side,outline,.72 if alt else .60,h*.54,offset=h*.69)
        if top is not None:result.append(('conceptAccent' if alt or weapon else 'conceptEnamel',top))
        # Raised central inset on alternate armor. Keep entire detail within the original local envelope.
        if alt and not weapon:
            insert=plate(bvh,lo,hi,axis,side,CONTOURS['diamond'],.32,h*.36,offset=h*.95)
            if insert is not None:result.append(('conceptEnamel',insert))
    return result or saddle(v,outline,alt,weapon)
