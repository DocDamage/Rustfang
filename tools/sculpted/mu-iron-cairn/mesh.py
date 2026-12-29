"""Editable mesh construction in Cairn's measured centimetre coordinates."""

import bpy
import numpy as np

TAU = 2 * np.pi


def lerp_profile(rows, stations):
    rows = np.asarray(rows, dtype=float)
    z, points = rows[:, 0], rows[:, 1:]
    slopes = np.gradient(points, z, axis=0)
    i = np.clip(np.searchsorted(z, stations) - 1, 0, len(z) - 2)
    width = (z[i + 1] - z[i])[..., None]
    t = (np.asarray(stations)[..., None] - z[i, None]) / width
    return ((1 - t)**2 * ((1 + 2*t)*points[i] + t*width*slopes[i])
            + t**2 * ((3 - 2*t)*points[i + 1] + (t - 1)*width*slopes[i + 1]))


def path(points, samples=49):
    return lerp_profile([[t, *p] for t, p in zip(np.linspace(0, 1, len(points)), points)],
                        np.linspace(0, 1, samples))


def rings(profile, z, angle, power=1, drape=0):
    cx, cd, width, depth = np.moveaxis(lerp_profile(profile, z), -1, 0)
    sine, cosine = np.sin(angle), np.cos(angle)
    folds = drape * (.61*np.sin(9*angle + .43*z) + .37*np.cos(5*angle - .49*z))
    return np.stack(np.broadcast_arrays(cx + (width+folds)*np.sign(sine)*abs(sine)**power,
                                        cd + (depth+folds)*np.sign(cosine)*abs(cosine)**power,
                                        z + .40*folds), axis=-1)


def cm_to_blender(points):
    return np.asarray(points)[..., [0, 1, 2]] * [.01, -.01, .01]


def grid_faces(count, sides, closed=False, caps=False):
    faces = [(i*sides+j, i*sides+(j+1)%sides, (i+1)*sides+(j+1)%sides, (i+1)*sides+j)
             for i in range(count-1) for j in range(sides if closed else sides-1)]
    if caps:
        faces.extend([tuple(range(sides-1,-1,-1)), tuple(range((count-1)*sides, count*sides))])
    return faces


def mesh(name, vertices, faces, material, part, uv=None, caps=False, panels=0):
    vertices = np.asarray(vertices).reshape(-1, 3)
    data = bpy.data.meshes.new(name)
    data.from_pydata(cm_to_blender(vertices).tolist(), [], faces)
    data.update(calc_edges=True)
    normals = np.ones(len(data.polygons), dtype=bool)
    if caps:
        normals[-2:] = False
    data.polygons.foreach_set('use_smooth', normals)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj['part'] = part
    if panels:
        obj['panelDrape'] = panels
    data.materials.append(material)
    uv = np.full((len(vertices), 2), .5) if uv is None else np.asarray(uv).reshape(-1, 2)
    loops = np.empty(len(data.loops), dtype=np.int32)
    data.loops.foreach_get('vertex_index', loops)
    coords = uv[loops].copy()
    if np.ptp(uv[:, 0]) > 0:
        # Keep opposite sides of a sewn circumferential seam separate in the atlas.
        for polygon in data.polygons:
            if len(polygon.loop_indices) != 4:
                continue
            start = polygon.loop_start
            u = coords[start:start+4, 0]
            if u.max()-u.min() > .85:
                u[u < .1] += 1
    x,y,w,h = material['patch']
    coords = [x+.5, y+.5] + coords*[w-1, h-1]
    coords = np.ascontiguousarray(np.c_[coords[:,0]/1024, 1-coords[:,1]/1024], dtype=np.float32)
    data.uv_layers.new(name='Material atlas').uv.foreach_set('vector', coords.ravel())
    return obj


def net(name, points, material, part, closed=True, caps=False, uv=None, panels=0, reverse=False):
    n, w = points.shape[:2]
    faces = grid_faces(n, w, closed, caps)
    if reverse:
        faces = [face[::-1] for face in faces]
    if uv is None:
        u, v = np.meshgrid(np.arange(w)/(w if closed else w-1), np.linspace(0, 1, n))
        uv = np.stack((u,v), axis=-1)
    return mesh(name, points, faces, material, part, uv, caps=caps, panels=panels)


def shell(name, profile, material, part, *, side=1, sides=48, steps=45, power=1, drape=0):
    z = np.linspace(profile[0][0], profile[-1][0], steps)[:,None]
    angle = np.arange(sides)[None,:]*TAU/sides - np.pi
    q = rings(profile, z, angle, power, drape)
    q[..., 0] *= side
    return net(name, q, material, part, caps=True, reverse=side < 0)


def axes(tangents):
    tangents = tangents / np.linalg.norm(tangents, axis=-1, keepdims=True)
    reference = np.eye(3)[np.argmin(abs(tangents[0]))]
    across = []
    for tangent in tangents:
        reference = reference - np.dot(reference, tangent)*tangent
        reference /= np.linalg.norm(reference)
        across.append(reference)
    across = np.asarray(across)
    return across, np.cross(tangents, across)


def tube_points(points, radius, sides, scallop=0):
    points = np.asarray(points)
    a, b = axes(np.gradient(points, axis=0))
    theta = np.arange(sides)[None,:]*TAU/sides
    r = np.broadcast_to(radius, len(points))[:,None]
    r = r*(1+scallop*np.cos(3*theta + np.linspace(0, 2.2, len(points))[:,None]))
    return points[:,None,:] + r[...,None]*(a[:,None,:]*np.cos(theta[...,None]) + b[:,None,:]*np.sin(theta[...,None]))


def pipe(name, points, radius, material, part, *, sides=10, panels=0):
    return net(name, tube_points(points, radius, sides), material, part,
               caps=True, panels=panels, reverse=True)


def ellipsoid(name, center, extents, material, part, sides=21):
    a = np.arange(sides)[None,:]*TAU/sides - np.pi
    b = np.linspace(-np.pi/2+.002, np.pi/2-.002, sides//2+2)[:,None]
    pts = np.stack(np.broadcast_arrays(np.cos(b)*np.sin(a), np.cos(b)*np.cos(a), np.sin(b)), axis=-1)
    return net(name, np.asarray(center) + pts*np.asarray(extents), material, part, caps=True)


def ring_set(name, centers, axis_a, axis_b, long, short, gauge, material, part, *, sides=8, tube=4, panels=0):
    """Interleavable toroidal wire rings. Each center uses a local ring frame."""
    centers, a, b = map(np.asarray, (centers, axis_a, axis_b))
    across = np.cross(a, b)
    n = len(centers)
    angle = np.arange(sides)[None,:,None]*TAU/sides
    bead = np.arange(tube)[None,None,:]*TAU/tube
    ab = np.cos(angle)*a[:,None,:] + np.sin(angle)*b[:,None,:]
    line = (centers[:,None,:] + np.broadcast_to(long, n)[:,None,None]*np.cos(angle)*a[:,None,:]
            + np.broadcast_to(short, n)[:,None,None]*np.sin(angle)*b[:,None,:])
    r = np.broadcast_to(gauge, n)[:,None,None,None]
    points = line[:,:,None,:] + r*(np.cos(bead)[...,None]*ab[:,:,None,:]
                                   + np.sin(bead)[...,None]*across[:,None,None,:])
    faces = np.array([(i*tube+j, i*tube+(j+1)%tube, ((i+1)%sides)*tube+(j+1)%tube, ((i+1)%sides)*tube+j)
                      for i in range(sides) for j in range(tube)])
    faces = (faces[None,:,:] + (np.arange(n)*sides*tube)[:,None,None]).reshape(-1,4)
    uv = np.zeros((n,sides,tube,2)) + .5
    uv[..., 0] += .17*np.sin(angle)
    uv[..., 1] += (np.arange(n)[:,None,None]*.271)%1*.55-.275
    return mesh(name, points, faces.tolist(), material, part, uv=uv, panels=panels)
