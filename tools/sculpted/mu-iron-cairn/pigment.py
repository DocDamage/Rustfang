"""Pigment, woven tartan and patina shared by the Blender and RFS1 surfaces."""

import bpy
import numpy as np
import OpenImageIO as oiio


def rgb(value):
    return np.frombuffer(bytes.fromhex(value), dtype=np.uint8)/255


def pointed(cx, low, top, width, u, v, thickness=.006):
    y = (v-low)/(top-low)
    wall = width*np.sqrt(np.clip(1-np.maximum(y-.34,0)/.66,0,1))
    return np.clip(1-abs(abs(u-cx)-wall)/thickness,0,1)*(y>=0)*(y<=1)


def stroke(u,v,points,thickness):
    ink = np.zeros_like(u)
    for (x1,y1),(x2,y2) in zip(points, points[1:]):
        dx,dy=x2-x1,y2-y1
        t=np.clip(((u-x1)*dx+(v-y1)*dy)/(dx*dx+dy*dy),0,1)
        dist=np.hypot(u-x1-t*dx,v-y1-t*dy)
        ink=np.maximum(ink,np.clip(1.48-dist/thickness,0,1))
    return ink


def scalp(u, v):
    # Pointed blackwork rises from the nape and temples into the shaved crown.
    ink = np.zeros_like(u)
    for cx, low, top, wide in [(.5,.64,.995,.082),(.22,.46,.93,.103),(.78,.46,.93,.103),(.035,.25,.87,.116),(.965,.25,.87,.116)]:
        shift = np.mod(u-cx+.5,1)-.5+cx
        ink = np.maximum(ink,pointed(cx,low,top,wide,shift,v,.0121))
        ink = np.maximum(ink,.86*pointed(cx,low+.066,top-.088,wide*.52,shift,v,.0089))
        for side in [-1,1]:
            ink = np.maximum(ink,stroke(shift, v, [(cx+wide*side,low),(cx+wide*.71*side,low+.1),
                                                  (cx+wide*.37*side,low+.155)],.0061))
        ink=np.maximum(ink,stroke(shift,v,[(cx,top-.18),(cx,top-.04)],.0044))
    nape = np.mod(u+.5,1)-.5
    ink = np.maximum(ink,stroke(nape,v,[(0,.24),(.014,.15),(0,.07),(-.015,.15),(0,.24)],.0058))
    return ink


def arm_ink(u, v):
    cx = .741
    x = np.mod(u-cx+.5,1)-.5
    ink = pointed(0, .47,.96,.154,x,v,.0121)
    ink = np.maximum(ink,pointed(0,.497,.922,.127,x,v,.0069))
    for offset in [-.077,0,.077]:
        ink=np.maximum(ink,pointed(offset,.516,.822+(.043 if offset==0 else 0),.025,x,v,.0075))
        ink=np.maximum(ink,stroke(x,v,[(offset,.527),(offset,.74)],.0119))
    for s in [-1,1]:
        ink=np.maximum(ink,stroke(x,v,[(s*.161,.401),(s*.116,.49),(0,.541)],.0068))
        ink=np.maximum(ink,stroke(x,v,[(s*.128,.41),(s*.082,.486),(0,.508)],.0059))
        ink=np.maximum(ink,stroke(x,v,[(0,.865),(s*.055,.893),(0,.952)],.0062))
        ink=np.maximum(ink,stroke(x,v,[(s*.11,.112),(s*.062,.174),(s*.016,.279),(0,.339)],.0059))
        ink=np.maximum(ink,stroke(x,v,[(s*.07,.159),(s*.033,.229),(0,.255)],.0043))
    return ink


def atlas(folder):
    colors = np.zeros((1024,1024,3), dtype=np.float32)+.24
    relief = np.zeros_like(colors)+.5
    relief[...,2] = 1
    rng = np.random.default_rng(8808321)
    mats = {}
    definitions = [
        ('head','955d41',.58,0,190,(12,12,448,404),'head'),
        ('arm','955d41',.55,0,190,(474,12,268,404),'arm'),
        ('skin','925e44',.58,0,190,(756,12,115,144),'skin'),
        ('ear','956047',.63,0,174,(885,12,125,95),'skin'),
        ('lid','795039',.59,0,181,(885,119,125,56),'skin'),
        ('lip','795243',.48,0,181,(756,169,115,52),'skin'),
        ('deep','352019',.69,0,175,(756,233,115,45),'skin'),
        ('nail','a87f6c',.35,0,190,(885,187,125,47),'skin'),
        ('beard','2a211b',.61,0,126,(756,293,115,123),'hair'),
        ('strand','3d332b',.58,0,126,(885,246,125,100),'hair'),
        ('brow','2b201b',.54,0,126,(885,359,125,57),'hair'),
        ('tartan','5a171c',.84,0,0,(12,431,488,371),'tartan'),
        ('leather','2d221d',.61,0,0,(514,432,218,210),'leather'),
        ('boot','35281d',.66,0,0,(746,432,264,210),'leather'),
        ('trouser','312824',.89,0,0,(514,655,248,237),'cloth'),
        ('liner','302823',.91,0,0,(776,655,234,120),'cloth'),
        ('steel','918278',.36,.71,0,(12,816,113,87),'metal'),
        ('oldsteel','6a5b51',.51,.66,0,(137,816,113,87),'metal'),
        ('silver','c2ad96',.32,.72,0,(262,816,113,87),'metal'),
        ('bronze','947558',.39,.67,0,(387,816,113,87),'metal'),
        ('thread','8d7868',.81,0,0,(12,916,113,94),'cloth'),
        ('rubber','332a27',.81,0,0,(137,916,113,94),'leather'),
        ('garnet','681f22',.33,.15,0,(262,916,113,94),'metal'),
        ('sclera','aa9279',.30,0,245,(387,916,113,94),'sclera'),
        ('iris','594731',.23,0,251,(514,906,117,104),'iris'),
        ('pupil','160f0d',.19,0,253,(645,906,117,104),'plain'),
        ('lidline','5a362d',.53,0,183,(776,789,113,100),'skin'),
    ]
    for name, base, rough, metal, finish, patch, style in definitions:
        x,y,w,h = patch
        u, v = np.meshgrid(np.linspace(0,1,w,endpoint=False),np.linspace(0,1,h))
        grain = rng.normal(0,1,(h,w))
        coarse = np.sin(22*u+13*v)*np.sin(36*v-16*u)+.41*np.cos(131*u+58*v)
        texture = np.zeros((h,w,3), dtype=float)+rgb(base)
        amplitude = .013
        ao = np.ones_like(u)
        if style in ('head','arm','skin'):
            amplitude = .011
            texture += .021*coarse[...,None]
            texture += (.012*np.sin(119*u+82*v)+.015*np.cos(70*u-47*v))[...,None]*[1,.55,.4]
        if style == 'head':
            xu = np.abs(u-.5)
            pigment = .46*np.exp(-((xu-.090)/.047)**2-((v-.640)/.064)**2)
            pigment += .17*np.exp(-((xu-.153)/.078)**2-((v-.41)/.113)**2)
            pigment += .27*np.exp(-((xu-.16)/.12)**2-((v-.28)/.12)**2)
            texture = texture*(1-pigment[...,None])+pigment[...,None]*rgb('493025')
            stubble = .42*np.clip((.328+.109*np.clip(xu/.23,0,1)-v)/.08,0,1)
            stubble *= np.clip((.253-xu)/.062,0,1)*(grain*.24+.7)
            texture = texture*(1-stubble[...,None])+stubble[...,None]*rgb('302421')
            shave = np.clip((.85-xu*1.9-v)*-1.8-.18,0,.35)
            texture = texture*(1-shave[...,None])+shave[...,None]*rgb('77645a')
            forehead = .1*np.exp(-((v-.835-.015*np.cos(u*32))/.004)**2)
            texture -= forehead[...,None]*[.34,.33,.30]
            ink = .95*scalp(u,v)*(.92+.08*np.sin(155*u-104*v))
            texture = texture*(1-ink[...,None])+ink[...,None]*rgb('2b2523')
            ao -= pigment*.68
        if style == 'arm':
            ink = .95*arm_ink(u,v)*(.92+.08*np.cos(141*u+89*v))
            texture = texture*(1-ink[...,None])+ink[...,None]*rgb('2c2826')
            texture += (.018*np.sin(8*u)*np.sin(v*9))[...,None]*[.95,.7,.48]
        if style == 'tartan':
            folds = .11*coarse + .06*np.sin(18*u+24*v)
            a, b = (u*23)%1,(v*10.25)%1
            warp = abs(a-.5)<.192
            weft = abs(b-.5)<.192
            dye = .39*(warp.astype(float)+weft.astype(float))+.12*(warp & weft)
            texture *= (1 - dye + folds)[...,None]
            on_a = (abs(a-.22)<.022)|(abs(a-.78)<.022)
            on_b = (abs(b-.22)<.019)|(abs(b-.78)<.022)
            bright = (.23*(on_a|on_b)+.13*(on_a&on_b))[...,None]
            texture = texture*(1-bright) + bright*rgb('a78257')
            texture += .024*np.sin((u*w+v*h)*np.pi/2)[...,None]
            amplitude = .029
            ao -= dye*.28
        if style in ('leather','cloth','metal'):
            texture += .029*coarse[...,None]
            texture += (.012*np.sin(123*u - 232*v))[...,None]
            amplitude = .028 if style != 'metal' else .018
            scars = np.maximum(0,np.sin(277*u-21*v))**13 * np.maximum(0,np.sin(31*u+28*v))**7
            texture += scars[...,None]*[.077,.064,.048]
            ao -= .13*np.maximum(coarse,0)
        if style == 'hair':
            locks = .048*np.cos(71*u+8*np.sin(v*14))+.032*np.cos(179*u-8*v)
            texture += locks[...,None]*[1,.9,.77]+.021*coarse[...,None]
            amplitude = .02
            ao-=.21*np.maximum(0,-np.sin(57*u+8*v))
        if style == 'sclera':
            vein = np.clip(abs(u-.5)*2-.49,0,.56)
            texture -= vein[...,None]*[.02,.14,.17]
        if style == 'iris':
            r = np.hypot(u-.5,v-.5)*2
            angle = np.arctan2(v-.5,u-.5)
            shade = .08*np.sin(45*angle+3*r)+.046*np.cos(68*angle+r*4)
            texture += (shade-.15*np.maximum(0,r-.72))[...,None]*[1,.77,.49]
        texture += (amplitude*grain)[...,None]
        normal = np.dstack((.5+amplitude*np.roll(grain,1,axis=1)*.82,
                            .5+amplitude*np.roll(grain,1,axis=0)*.74,ao))
        for destination, original in ((colors,texture),(relief,normal)):
            padding = 'edge' if style not in ('head','arm','tartan') else 'wrap'
            pixels = np.pad(original, ((0,0),(5,5),(0,0)), mode=padding)
            destination[y-5:y+h+5,x-5:x+w+5] = np.clip(np.pad(pixels,((5,5),(0,0),(0,0)),mode='edge'),0,1)
        mats[name] = (base,rough,metal,finish,patch,style)

    images = []
    for entry, pixels in [('color',colors),('relief',relief)]:
        file = folder/(entry+'.webp')
        buf = oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        assert buf.set_pixels(buf.roi,pixels), buf.geterror()
        buf.specmod().attribute('compression','webp:97')
        assert buf.write(str(file)), buf.geterror()
        image = bpy.data.images.load(str(file))
        image.pack()
        images.append(image)
    images[1].colorspace_settings.name = 'Non-Color'
    return {name: material(name,*definition,images) for name,definition in mats.items()}


def material(name, base, rough, metal, finish, patch, style, images):
    mat = bpy.data.materials.new(name.capitalize()+' | Cairn')
    mat.use_nodes = True
    mat['finish'], mat['patch'] = finish,patch
    mat.diffuse_color = (*((rgb(base)+.055)/1.055)**2.4,1)
    tree = mat.node_tree
    surface = tree.nodes['Principled BSDF']
    surface.inputs['Roughness'].default_value = rough
    surface.inputs['Metallic'].default_value = metal
    color = tree.nodes.new('ShaderNodeTexImage')
    color.image = images[0]
    tree.links.new(color.outputs['Color'],surface.inputs['Base Color'])
    normals = tree.nodes.new('ShaderNodeTexImage')
    normals.image = images[1]
    tangent = tree.nodes.new('ShaderNodeNormalMap')
    tangent.inputs['Strength'].default_value = .6
    tree.links.new(normals.outputs['Color'],tangent.inputs['Color'])
    tree.links.new(tangent.outputs['Normal'],surface.inputs['Normal'])
    if style in ('head','arm','skin'):
        surface.inputs['Subsurface Weight'].default_value = .07
        surface.inputs['Subsurface Scale'].default_value = .014
    if style in ('hair','cloth','tartan'):
        surface.inputs['Specular IOR Level'].default_value = .25
    if finish > 240:
        surface.inputs['Coat Weight'].default_value = .24
    return mat
