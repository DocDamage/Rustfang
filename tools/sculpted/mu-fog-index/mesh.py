"""Surface construction helpers in the Fog Index turnaround coordinates."""

import bmesh
import bpy
import numpy as np
from math import pi

SOLE = 875
SCALE = 1.88 / (SOLE - 13)
TAU = 2*pi


def world(x, depth, y):
    return np.asarray([x, -depth, SOLE-y]) * SCALE


def linear(value):
    return np.where(value <= .04045, value/12.92, ((value+.055)/1.055)**2.4)


def material(name, hex_colour, roughness=.48, metal=0, coat=0, finish=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*linear(np.asarray(list(bytes.fromhex(hex_colour)))/255), 1)
    shader = mat.node_tree.nodes.get('Principled BSDF').inputs
    shader['Base Color'].default_value = mat.diffuse_color
    shader['Metallic'].default_value = metal
    shader['Roughness'].default_value = roughness
    shader['Coat Weight'].default_value = coat
    mat['finish'] = finish
    return mat


def micro_relief(mat,scale,distance,strength):
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    point=nodes.new('ShaderNodeNewGeometry')
    noise=nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=2.25
    bump=nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=distance
    links.new(point.outputs['Position'],noise.inputs['Vector'])
    links.new(noise.outputs['Fac'],bump.inputs['Height'])
    links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])


def surface(name, points, faces, mat, part):
    data = bpy.data.meshes.new(name)
    q = np.asarray(points).reshape(-1, 3)
    data.from_pydata(world(*q.T).T, [], faces)
    data.validate()
    editing = bmesh.new()
    editing.from_mesh(data)
    bmesh.ops.recalc_face_normals(editing, faces=list(editing.faces))
    editing.to_mesh(data)
    editing.free()
    data.polygons.foreach_set('use_smooth', np.ones(len(data.polygons), 'bool'))
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    obj['part'] = part
    return obj


def net(name, grid, mat, part, wrap=True, caps=True):
    height, width = grid.shape[:2]
    faces = [(i*width+j, i*width+(j+1)%width, (i+1)*width+(j+1)%width, (i+1)*width+j)
             for i in range(height-1) for j in range(width if wrap else width-1)]
    if wrap and caps:
        faces += [tuple(range(width)), tuple(range((height-1)*width, height*width))]
    return surface(name, grid, faces, mat, part)


def spline(landmarks, y):
    rows = np.asarray(landmarks, dtype='f8')
    time, points = rows[:, 0], rows[:, 1:]
    y = np.asarray(y)
    slope = np.gradient(points, time, axis=0)
    left = np.clip(np.searchsorted(time, y)-1, 0, len(time)-2)
    step = (time[left+1] - time[left])[..., None]
    u = (y - time[left])[..., None] / step
    start = (1-u)**2*((1+2*u)*points[left] + u*step*slope[left])
    end = u*u*((3-2*u)*points[left+1] + (u-1)*step*slope[left+1])
    return start+end


def guide(points, length=38):
    rows = [(i/(len(points)-1), *p) for i, p in enumerate(points)]
    return spline(rows, np.linspace(0, 1, length))


def section(rows, height, angle, power=1, folds=0):
    x, d, w, r = np.moveaxis(spline(rows, height), -1, 0)
    sine, cosine = np.sin(angle), np.cos(angle)
    bend = folds*(.5*np.sin(8*angle+.092*height) + .32*np.cos(5*angle-.07*height))
    return np.stack(np.broadcast_arrays(
        x+(w+bend)*np.sign(sine)*abs(sine)**power,
        d+(r+bend)*np.sign(cosine)*abs(cosine)**power,
        height+.24*bend+0*angle,
    ), axis=-1)


def shell(name, rows, mat, part, power=1, folds=0, sides=44, levels=None):
    heights = np.linspace(rows[0][0], rows[-1][0], levels or 5*len(rows))[:, None]
    angles = np.arange(sides)[None, :]*TAU/sides
    return net(name, section(rows, heights, angles, power, folds), mat, part)


def ball(name, p, radii, mat, part, sides=24):
    phi = np.linspace(-1.559, 1.559, sides//2+1)[:, None]
    theta = np.arange(sides)[None, :]*TAU/sides
    p_grid = np.stack([np.cos(phi)*np.cos(theta), np.cos(phi)*np.sin(theta), np.sin(phi)+0*theta], -1)
    return net(name, p+p_grid*radii, mat, part)


def frame(path):
    tangent = np.gradient(path, axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    axis = np.eye(3)[np.argmin(abs(tangent[0]))]
    basis = []
    for t in tangent:
        axis = axis-np.dot(t, axis)*t
        axis /= np.linalg.norm(axis)
        basis.append(axis)
    return np.asarray(basis), np.cross(tangent, basis)


def tube(name, points, width, mat, part, sides=9, twist=0, closed=False):
    path = np.asarray(points, dtype='f8')
    axis, normal = frame(path)
    theta = np.arange(sides)[None, :]*TAU/sides
    radius = np.broadcast_to(width, (len(path),))[:, None]
    if twist:
        phase = np.linspace(0, twist, len(path))[:, None]
        radius = radius*(1+.18*np.cos(3*theta+phase))
    grid = path[:, None]+radius[..., None]*(np.cos(theta)[..., None]*axis[:, None] +
                                           np.sin(theta)[..., None]*normal[:, None])
    return net(name, grid, mat, part, caps=not closed)


def paint(obj, colours, x, y, wrap=True):
    height, width = colours.shape[:2]
    obj['swatch'] = [width, height, x, y]
    obj['wrapSwatch'] = wrap
    attr = obj.data.color_attributes.new('Complexion', 'FLOAT_COLOR', 'POINT')
    rgba = np.c_[np.clip(colours.reshape(-1, 3), 0, 1), np.ones(height*width)]
    attr.data.foreach_set('color', rgba.astype('f').ravel())
    for i, material in enumerate(obj.data.materials):
        painted = material.copy()
        obj.data.materials[i] = painted
        node = painted.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name = attr.name
        painted.node_tree.links.new(node.outputs['Color'], painted.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])


def freckles(grid, skin, seed, amount=1):
    """Small clustered melanin spots and localized red undertones on exposed skin."""
    rng = np.random.default_rng(seed)
    x, d, y = np.moveaxis(grid, -1, 0)
    coordinates = np.stack((x, d, y), axis=-1) * .71
    cell = np.floor(coordinates)
    pigment = np.zeros(x.shape)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                n = cell + [a, b, c]
                phase = n @ [22.715, 71.149, 37.133]
                random = np.mod(np.sin(phase) * 5833.172, 1)
                jitter = np.mod(np.sin(phase[..., None] + [2.1, 4.5, 8.9]) * 23913.1, 1)
                delta = (coordinates - n - jitter) * [1, .8, 1.12]
                size = .2 + .51 * random ** 2
                coverage = np.exp(-np.sum(delta ** 2, axis=-1) / size ** 2 * 2.55)
                pigment = np.maximum(pigment, coverage * (.28 + .51 * random))
    soft = .06 * np.sin(x * .16 - d * .11 + y * .09) * np.cos(y * .17 + d * .23)
    grain = .028 * np.sin(x * 5.4 - y * 2.1 + d * 7.6) + rng.normal(0, .013, x.shape)
    tone = np.asarray(skin.diffuse_color[:3]) * (1 + soft[..., None] + grain[..., None])
    tone += (amount*pigment)[..., None] * [-.27, -.19, -.113]
    return tone



