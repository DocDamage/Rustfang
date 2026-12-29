"""Mesh construction in x, forward, height coordinates, shared with the Lux pipeline."""
from math import pi

import bpy
import numpy as np
from mathutils import Vector


def rgb(value):
    color = np.asarray(list(bytes.fromhex(value))) / 255
    return np.where(color < .04045, color/12.92, ((color+.055)/1.055)**2.4)


def material(name, hex_color, roughness, metal=0, kind=0, grain=0, coat=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb(hex_color), 1)
    mat.use_nodes = True
    mat['finish'] = kind
    mat['grain'] = grain
    nodes = mat.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Coat Weight'].default_value = coat
    if grain:
        noise = nodes.new('ShaderNodeTexNoise')
        coords = nodes.new('ShaderNodeTexCoord')
        mat.node_tree.links.new(coords.outputs['Object'], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 410
        noise.inputs['Detail'].default_value = 2
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .26
        bump.inputs['Distance'].default_value = grain * .018
        mat.node_tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        mat.node_tree.links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return mat


def coordinates(points):
    return np.asarray(points) * (1, -1, 1)


def mesh(name, points, faces, mat, rig, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(coordinates(points).reshape(-1,3).tolist(), [], faces)
    data.validate()
    data.update()
    data.polygons.foreach_set('use_smooth', np.full(len(data.polygons), smooth))
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj['rig'] = rig
    data.materials.append(mat)
    return obj


def grid(name, points, mat, rig, wrap=False, caps=False, reverse=False):
    rows, width = points.shape[:2]
    faces = [(i*width+j, i*width+(j+1)%width,
              (i+1)*width+(j+1)%width,(i+1)*width+j)
             for i in range(rows-1) for j in range(width if wrap else width-1)]
    if caps:
        faces.extend([tuple(range(width-1,-1,-1)), tuple(range((rows-1)*width,rows*width))])
    if reverse:
        faces = [f[::-1] for f in faces]
    return mesh(name, points, faces, mat, rig)


def cubic(rows, z):
    rows = np.asarray(rows)
    z = np.asarray(z)
    height, points = rows[:,0], rows[:,1:]
    rates = np.gradient(points, height, axis=0)
    index = np.clip(np.searchsorted(height, z)-1, 0, len(rows)-2)
    size = (height[index+1] - height[index])[...,None]
    t = np.clip((z-height[index])[...,None]/size, 0, 1)
    return ((2*t**3-3*t*t+1)*points[index]+(t**3-2*t*t+t)*size*rates[index]
            +(-2*t**3+3*t*t)*points[index+1]+(t**3-t*t)*size*rates[index+1])


def loft_points(rows, heights, angles, shaping=None):
    z, a = np.broadcast_arrays(heights, angles)
    x, d, w, r = np.moveaxis(cubic(rows, z), -1, 0)
    if shaping:
        w, r, z = shaping(z, a, w, r)
    return np.stack([x + w*np.sin(a), d + r*np.cos(a), z], axis=-1)


def loft(name, rows, mat, rig, shaping=None, useful_arc=None, detail=(40,64)):
    z = np.linspace(rows[0][0], rows[-1][0], detail[0])[:,None]
    arc = useful_arc(z) if useful_arc else (0,2*pi)
    u = np.linspace(0,1,detail[1],endpoint=bool(useful_arc))[None,:]
    a = arc[0]+u*(arc[1]-arc[0])
    points = loft_points(rows,z,a,shaping)
    return grid(name, points, mat, rig, wrap=not useful_arc, caps=not useful_arc), points


def surface_edges(name, points, mat, rig, thickness=.0013):
    for edge, row in [('hem',points[0]), ('rim',points[-1]),
                      ('left',points[:,0]), ('right',points[:,-1])]:
        tube(f'{name} {edge}',row,thickness,mat,rig,7)


def tube(name, points, radius, mat, rig, facets=8):
    points = np.asarray(points, dtype=float)
    tangent = np.gradient(points, axis=0)
    tangent /= np.maximum(np.linalg.norm(tangent, axis=1)[:,None],1e-8)
    axes = []
    axis = np.eye(3)[np.argmin(abs(tangent[0]))]
    for direction in tangent:
        axis = axis - direction * (axis @ direction)
        axis /= max(np.linalg.norm(axis),1e-8)
        axes.append(axis)
    angles = np.arange(facets)[None,:,None]*2*pi/facets
    rad = np.broadcast_to(radius,(len(points),))[:,None,None]
    # The sweep parameter goes around the path in the reflected working space.
    rings = points[:,None]+rad*(np.asarray(axes)[:,None]*np.cos(angles)
                               +np.cross(tangent,axes)[:,None]*np.sin(angles))
    return grid(name,rings,mat,rig,wrap=True,caps=True,reverse=True)


def ellipsoid(name, center, radii, mat, rig, segments=28, rings=18, twist=0):
    a = np.arange(segments)[None,:]*2*pi/segments
    b = np.linspace(-1.565,1.565,rings)[:,None]
    x = radii[0]*np.cos(b)*np.sin(a)
    d = radii[1]*np.cos(b)*np.cos(a)
    h = radii[2]*np.sin(b)+0*a
    return grid(name,np.stack([center[0]+x*np.cos(twist)+h*np.sin(twist),
                              center[1]+d,center[2]+h*np.cos(twist)-x*np.sin(twist)],-1),
                mat,rig,wrap=True,caps=True)


def bevel_box(name, center, dimensions, radius, mat, rig, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=coordinates(center))
    obj = bpy.context.object
    obj.name = name
    obj['rig'] = rig
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.z = -angle
    obj.data.materials.append(mat)
    mod = obj.modifiers.new('Rounded edges', 'BEVEL')
    mod.width = radius
    mod.segments = 3
    return obj


def solidify(obj, thickness):
    lining = obj.modifiers.new('Fabric thickness', 'SOLIDIFY')
    lining.thickness = thickness


def aim(obj, target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
