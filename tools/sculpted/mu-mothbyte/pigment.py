"""Photographic skin projection and Mothbyte's textile, foil and ink atlases."""
import bpy
import numpy as np
import OpenImageIO as oiio


SPECS = {
    'face': ('b07852',.56,0,181,(8,8,500,570),'face'),
    'skin': ('b07852',.56,0,181,(524,8,219,180),'skin'),
    'foil': ('a7b9b7',.32,.48,0,(760,8,251,247),'foil'),
    'tights': ('222229',.81,0,0,(524,204,220,200),'mesh'),
    'skirt': ('70547f',.60,.11,0,(524,420,488,150),'lurex'),
    'amethyst': ('634772',.62,.09,0,None,'lurex'),
    'lilac': ('b58cb9',.53,.26,0,None,'fine'),
    'binding': ('23232a',.66,0,0,None,'fine'),
    'black': ('202027',.78,0,0,None,'rib'),
    'rubber': ('2b2933',.76,0,0,None,'fine'),
    'warmer': ('91c1a0',.68,0,0,None,'knit'),
    'mint': ('9ed3ae',.40,.08,0,None,'fine'),
    'teal': ('5f967c',.56,0,129,None,'silk'),
    'wisplight': ('9bc1a1',.49,0,129,None,'silk'),
    'ink': ('36223f',.63,0,0,None,'fine'),
    'lid': ('b88068',.55,0,178,None,'skin'),
    'lipUpper': ('864d50',.43,0,185,None,'lip'),
    'lipLower': ('94595a',.43,0,185,None,'lip'),
    'crease': ('482226',.65,0,179,None,'solid'),
    'liner': ('231923',.55,0,125,None,'solid'),
    'white': ('c9b7a4',.37,0,245,None,'eye'),
    'iris': ('513326',.32,0,251,None,'iris'),
    'pupil': ('161215',.22,0,253,None,'eye'),
    'chrome': ('c4bbbc',.25,.76,0,None,'fine'),
    'hair': ('221a20',.52,0,125,None,'silk'),
    'hairlight': ('39313b',.51,0,126,None,'silk'),
    'lace': ('bcadb9',.69,0,0,None,'fine'),
    'insole': ('48404e',.54,0,0,None,'fine'),
}


def rgb(value):
    return np.frombuffer(bytes.fromhex(value),dtype=np.uint8).astype(float)/255


def bell(x,z,cx,cz,w,h):
    return np.exp(-((x-cx)/w)**2-((z-cz)/h)**2)


def portrait_uv(x,z):
    x,z = np.broadcast_arrays(x,z)
    return np.stack((.5+x/15.4,(171.4-z)/21.3),axis=-1).clip(.002,.998)


def photograph(photo,u,v):
    x,z = (u-.5)*15.4,171.4-v*21.3
    px = (657.3+34.0*x)*photo.shape[1]/1312
    py = (526+34.6*(162.0-z))*photo.shape[0]/1200
    ix = np.clip(np.floor(px).astype(int),0,photo.shape[1]-2)
    iy = np.clip(np.floor(py).astype(int),0,photo.shape[0]-2)
    dx,dy = (px-ix).clip(0,1)[...,None],(py-iy).clip(0,1)[...,None]
    top = (1-dx)*photo[iy,ix]+dx*photo[iy,ix+1]
    bottom = (1-dx)*photo[iy+1,ix]+dx*photo[iy+1,ix+1]
    image = ((1-dy)*top+dy*bottom)*[.924,.902,.885]
    glint = bell(x,z,0,160.52,1.05,3.02)
    image -= .043*glint[...,None]*[1,.93,.89]
    width = np.interp(z,[151.1,152.6,154.5,157,159.7,162.3,164.1,166.8,169],
                      [1.15,3.5,5.03,5.69,6.21,6.15,5.62,4.84,2.1])
    mask = np.clip((width-abs(x))/.90,0,1)*np.clip((z-151.3)/1.12,0,1)*np.clip((169.02-z)/1.22,0,1)
    lids = bell(abs(x),z,3.17,162.15,2.13,.53)
    lips = bell(x,z,0,155.25,2.43,.74)
    nose = bell(abs(x),z,.84,157.75,.42,.42)
    mask *= 1-np.maximum.reduce([1.86*lids,1.68*lips,.87*nose]).clip(0,1)
    return image,mask


def variations(tone,style,u,v,grain):
    low = np.sin(15*u-11*v)*np.cos(21*v+6*u)+.28*np.cos(42*u+19*v)
    color = np.zeros((*u.shape,3))+rgb(tone)
    relief = .008*grain
    if style in ('skin','face'):
        color += (.015*low+.004*grain)[...,None]*[1,.68,.47]
        relief += .014*grain
    if style == 'foil':
        waves = 9.8*u-7.2*v+1.42*np.sin(10.7*u+10.9*v)+1.28*np.cos(17.3*u-24.7*v)
        crest = np.sin(waves)
        glint = np.maximum(0,np.cos(2.1*waves+.81))**4
        color += crest[...,None]*[.137,-.034,.128]
        color += np.cos(waves+.74)[...,None]*[-.031,.086,.017]
        color += glint[...,None]*[.12,.105,.103]
        color += (.023*low+.008*grain)[...,None]
        relief += .035*np.sin(waves*1.4)+.007*low
    if style in ('mesh','fine','lurex','knit','rib'):
        weave = np.sin(171*u)*np.sin(190*v)
        if style == 'mesh':
            weave = np.maximum(np.cos(222*(u+.57*v)),np.cos(222*(u-.57*v)))**2
            color += (weave*.053-.024)[...,None]*[1,.90,.86]
        elif style in ('knit','rib'):
            knit = np.cos((192 if style=='knit' else 149)*u+1.26*np.sin(123*v))
            color += ((.040 if style=='knit' else .013)*knit+.013*weave)[...,None]
            relief += (.024 if style=='knit' else .011)*knit
        elif style == 'lurex':
            foil = np.maximum(0,np.cos(235*u+5*v)*np.cos(307*v-3*u))**15
            color += foil[...,None]*[.182,.108,.133]
            color += (.055*low+.010*weave)[...,None]*[1,.65,1]
        else:
            color += (.018*low+.009*weave)[...,None]
        color += (.005*grain)[...,None]
        relief += .016*weave
    if style == 'silk':
        grain_angle = 168*u+6*v+1.58*np.cos(17*u)
        color += (.015*np.sin(grain_angle)+.011*np.cos(332*u+14*v)+.014*low)[...,None]*[1,.89,1]
        relief += .011*np.sin(grain_angle)+.007*np.sin(446*u+28*v)
    if style == 'lip':
        grooves = np.sin(124*u+2.4*np.sin(8*v))
        color += (.029*np.sin(np.pi*v)+.018*grooves*np.sin(np.pi*v))[...,None]*[1,.58,.56]
    if style == 'iris':
        theta = np.arctan2(v-.5,u-.5)
        r = 2*np.hypot(v-.5,u-.5)
        color += (.10*np.sin(37*theta+5*r)+.028*np.cos(71*theta-4*r)-.168*np.clip((r-.54)/.46,0,1))[...,None]*[1,.74,.49]
    normals = np.dstack((.5+relief-np.roll(relief,1,axis=1),.5+relief-np.roll(relief,1,axis=0),np.ones_like(u)))
    return color,normals


def atlas(folder):
    path = folder.parent/'concept/face-albedo-source.png'
    buf = oiio.ImageBuf(str(path))
    assert buf.read(),buf.geterror()
    photo = buf.get_pixels(oiio.FLOAT)[...,:3]
    albedo = np.full((1024,1024,3),.18,np.float32)
    relief = np.tile([.5,.5,1.],(1024,1024,1)).astype(np.float32)
    rng = np.random.default_rng(19130)
    patches = {}
    counter = 0
    for key,(tone,rough,metal,finish,patch,style) in SPECS.items():
        if patch is None:
            patch = (8+(counter%8)*127,588+(counter//8)*105,111,90)
            counter += 1
        patches[key] = tone,rough,metal,finish,patch,style
        x,y,w,h = patch
        u,v = np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
        color,normal = variations(tone,style,u,v,rng.standard_normal(u.shape))
        if style == 'face':
            image,mask = photograph(photo,u,v)
            color = color*(1-mask[...,None])+image*mask[...,None]
        elif style == 'lip':
            span = np.maximum(0,1-(2*u-1)**2)**.75
            sample_x = ((579+166*u)*photo.shape[1]/1312).astype(int)
            sample_y = (photo.shape[0]/1200*(756+v*span*(39 if key=='lipLower' else -35))).astype(int)
            image = photo[sample_y,sample_x]*[.91,.86,.89]
            color = .51*color+.49*image
        for target,values in ((albedo,color),(relief,normal)):
            target[y-5:y+h+5,x-5:x+w+5] = np.pad(values.clip(0,1),((5,5),(5,5),(0,0)),mode='edge')
    images = []
    for key,values in [('color',albedo),('relief',relief)]:
        destination = folder/(key+'.webp')
        target = oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        target.specmod().attribute('compression','webp:97')
        assert target.set_pixels(target.roi,values) and target.write(str(destination)),target.geterror()
        image = bpy.data.images.load(str(destination))
        image.pack()
        images.append(image)
    images[1].colorspace_settings.name = 'Non-Color'
    return {key:material(key,spec,images) for key,spec in patches.items()}


def material(name,spec,images):
    tone,rough,metal,finish,patch,style = spec
    mat = bpy.data.materials.new(name+' | Mothbyte')
    mat.use_nodes = True
    mat['finish'],mat['patch'] = finish,patch
    mat.diffuse_color = (*((rgb(tone)+.055)/1.055)**2.4,1)
    tree = mat.node_tree
    shader = tree.nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    for i,image in enumerate(images):
        node = tree.nodes.new('ShaderNodeTexImage')
        node.image = image
        node.location = (-495,185-240*i)
        if i==0:
            tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
        else:
            normal = tree.nodes.new('ShaderNodeNormalMap')
            normal.location = (-215,-55)
            normal.inputs['Strength'].default_value = .49
            tree.links.new(node.outputs['Color'],normal.inputs['Color'])
            tree.links.new(normal.outputs['Normal'],shader.inputs['Normal'])
    if style in ('skin','face','lip'):
        shader.inputs['Subsurface Weight'].default_value = .058
        shader.inputs['Subsurface Scale'].default_value = .008
    if style in ('eye','iris','foil'):
        shader.inputs['Coat Weight'].default_value = .34 if style=='foil' else .11
    if style=='foil':
        shader.inputs['Coat Roughness'].default_value = .24
        shader.inputs['Thin Film Thickness'].default_value = 325
        shader.inputs['Thin Film IOR'].default_value = 1.31
    if style=='silk':
        shader.inputs['Anisotropic'].default_value = .44
        shader.inputs['Specular IOR Level'].default_value = .27
    return mat
