"""Project the RF011C portrait and build tunable workwear material atlases."""
import bpy
import numpy as np
import OpenImageIO as oiio


MATERIALS = {
    'face': ('cb9370',.56,0,181,(8,8,500,546),'skin'),
    'skin': ('bc8667',.58,0,181,(524,8,230,162),'skin'),
    'canvas': ('bd830c',.77,.02,0,(520,185,496,348),'canvas'),
    'gold': ('af7d1b',.80,0,0,None,'canvas'),
    'seam': ('94631b',.81,0,0,None,'canvas'),
    'thread': ('d2a03a',.83,0,0,None,'canvas'),
    'lining': ('373634',.84,0,0,None,'weave'),
    'web': ('302d2b',.77,0,0,None,'weave'),
    'steel': ('a39d91',.34,.63,0,None,'solid'),
    'tape': ('b1adaa',.52,.17,0,None,'reflector'),
    'knee': ('33363c',.76,0,0,None,'canvas'),
    'glove': ('3a3735',.56,0,0,None,'rubber'),
    'knuckle': ('473f3b',.56,0,0,None,'rubber'),
    'boot': ('292726',.65,0,0,None,'rubber'),
    'sole': ('262424',.74,0,0,None,'rubber'),
    'soil': ('726152',.78,0,0,None,'solid'),
    'blue': ('244d91',.35,.11,0,(770,8,240,161),'hat'),
    'blueEdge': ('1c3866',.43,.05,0,None,'hat'),
    'lamp': ('ded7b2',.24,.18,0,None,'solid'),
    'gasket': ('1a2128',.68,0,0,None,'rubber'),
    'hair': ('582b19',.52,0,125,None,'hair'),
    'copper': ('83491e',.55,0,125,None,'hair'),
    'hairLight': ('9c5e35',.58,0,125,None,'hair'),
    'lipUpper': ('a96558',.54,0,181,None,'lip'),
    'lipLower': ('be7768',.53,0,181,None,'lip'),
    'lid': ('bc846c',.58,0,181,None,'skin'),
    'dark': ('6a3c30',.67,0,178,None,'solid'),
    'lash': ('4f3328',.63,0,124,None,'solid'),
    'white': ('c4b8ad',.43,0,181,None,'sclera'),
    'iris': ('665a39',.37,0,249,None,'iris'),
    'pupil': ('1d1a14',.32,0,250,None,'solid'),
}


def rgb(hexcode):
    return np.asarray(list(bytes.fromhex(hexcode)),dtype=float)/255


def bell(x,z,cx,cz,w,h):
    return np.exp(-((x-cx)/w)**2-((z-cz)/h)**2)


def portrait_uv(x,z):
    x,z = np.broadcast_arrays(x,z)
    return np.stack((.5+x/15.55,(170.1-z)/21.2),axis=-1).clip(.003,.997)


def portrait(photo,u,v):
    x,z = (u-.5)*15.55,170.1-21.2*v
    px = (657.6+37.2*x)*photo.shape[1]/1312
    py = (481+36.9*(161.22-z))*photo.shape[0]/1200
    ix = np.clip(px.astype(int),0,photo.shape[1]-2)
    iy = np.clip(py.astype(int),0,photo.shape[0]-2)
    dx,dy = (px-ix).clip(0,1)[...,None],(py-iy).clip(0,1)[...,None]
    top = (1-dx)*photo[iy,ix]+dx*photo[iy,ix+1]
    lower = (1-dx)*photo[iy+1,ix]+dx*photo[iy+1,ix+1]
    color = ((1-dy)*top+dy*lower)*[.953,.942,.928]
    color -= .024*bell(x,z,0,158.9,1.07,2.89)[...,None]*[1,.89,.81]
    side = np.interp(z,[150,151.4,153,155.7,158.9,161.3,164.2,166.8,169.4],
                     [2.8,4.33,5.9,6.25,6.32,6.30,5.78,5.59,3.26])
    mask = np.clip((side-abs(x))/.94,0,1)*np.clip((z-149.81)/1.08,0,1)*np.clip((169.45-z)/1.2,0,1)
    eye = bell(abs(x),z,3.23,161.17,1.65,.547)
    lips = bell(x,z,.09,154.30,2.54,.66)
    nose = bell(abs(x),z,.91,157.11,.422,.45)
    mask *= 1-np.maximum.reduce([1.69*eye,1.62*lips,1.34*nose]).clip(0,1)
    return color,mask


def patch_values(tone,style,u,v,fine):
    low = np.sin(18.1*u+7.9*v)*np.cos(12.8*v-8.7*u)+.28*np.sin(54.7*u+45.1*v)
    color = np.zeros((*u.shape,3))+rgb(tone)
    relief = .006*fine
    if style == 'skin':
        color += (.012*low+.0036*fine)[...,None]*[1,.73,.59]
        relief += .006*fine
    elif style in ('canvas','weave','reflector'):
        weave = np.sin(213*u+134*v)*np.cos(167*v-75*u)
        thread = np.cos(262*u+1.3*np.cos(202*v))
        amplitude = .033 if style=='canvas' else .027
        color += (.013*weave+.0078*thread+.007*fine+amplitude*low)[...,None]
        if style=='canvas':
            abrasion = np.maximum(0,np.sin(23*u+6*v)+.42*np.cos(43*v))**3
            color -= .016*abrasion[...,None]*[.47,.7,.59]
        if style=='reflector':
            color += (.035*np.sin(12*u)*np.sin(18*v))[...,None]
        relief += .021*weave+.008*thread
    elif style in ('rubber','hat'):
        rub = np.minimum(0,.25+np.cos(20*u-42*v)*np.sin(26*u+17*v))
        scratch = np.maximum(0,np.cos(349*u+31*v))**24*bell(u,v,.56,.70,.4,.27)
        color += (.034*low+.018*scratch+.009*fine+.033*rub)[...,None]*[1,.88,.79]
        relief += .010*low+.015*scratch
    elif style == 'hair':
        strand = np.sin(217*u+14*v+1.1*np.cos(9*u))
        color += (.032*strand+.018*np.cos(491*u+18*v)+.014*low)[...,None]*[1,.64,.44]
        relief += .013*strand
    elif style == 'lip':
        color += (.024*np.sin(np.pi*v)+.012*np.sin(141*u+2.2*np.sin(12*v)))[...,None]*[1,.62,.56]
    elif style == 'sclera':
        shade = .112*v**2+.083*abs(2*u-1)**2+.031*(1-v)**3
        color -= shade[...,None]*[.91,1.08,1.11]
    elif style == 'iris':
        angle = np.arctan2(v-.5,u-.5)
        radius = 2*np.hypot(v-.5,u-.5)
        pigment = .072*np.sin(40*angle+7*radius)+.052*np.cos(63*angle-6*radius)
        color += pigment[...,None]*[1,.84,.41]
        color += (.123*bell(radius,0,.38,0,.28,1))[...,None]*[1,.65,.24]
        color -= (.14*np.clip((radius-.73)/.27,0,1))[...,None]
    normal = np.dstack((.5+relief-np.roll(relief,1,axis=1),.5+relief-np.roll(relief,1,axis=0),np.ones_like(u)))
    return color,normal


def atlas(folder):
    ref = oiio.ImageBuf(str(folder.parent/'concept/face-albedo-source.png'))
    assert ref.read(),ref.geterror()
    photo = ref.get_pixels(oiio.FLOAT)[...,:3]
    color = np.full((1024,1024,3),.18,np.float32)
    normal = np.tile([.5,.5,1.],(1024,1024,1)).astype(np.float32)
    palette = {}
    slot = 0
    rng = np.random.default_rng(110342)
    for key,(tone,rough,metal,finish,coords,style) in MATERIALS.items():
        if coords is None:
            coords = (8+(slot%8)*127,574+(slot//8)*105,111,90)
            slot += 1
        palette[key] = tone,rough,metal,finish,coords,style
        x,y,w,h = coords
        u,v = np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
        diffuse,relief = patch_values(tone,style,u,v,rng.standard_normal(u.shape))
        if key=='face':
            image,mask = portrait(photo,u,v)
            diffuse = diffuse*(1-mask[...,None])+image*mask[...,None]
        elif style=='lip':
            span = np.maximum(0,1-(2*u-1)**2)**.73
            px = ((564+190*u)*photo.shape[1]/1312).astype(int)
            py = ((737+v*span*(40 if key=='lipLower' else -31))*photo.shape[0]/1200).astype(int)
            diffuse = .48*diffuse+.52*photo[py,px]*[.953,.942,.928]
        for target,values in [(color,diffuse),(normal,relief)]:
            target[y-5:y+h+5,x-5:x+w+5] = np.pad(values.clip(0,1),((5,5),(5,5),(0,0)),mode='edge')
    textures = []
    for name,pixels in [('color',color),('relief',normal)]:
        path = folder/(name+'.webp')
        target = oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        target.specmod().attribute('compression','webp:97')
        assert target.set_pixels(target.roi,pixels) and target.write(str(path)),target.geterror()
        image = bpy.data.images.load(str(path))
        image.pack()
        textures.append(image)
    textures[1].colorspace_settings.name = 'Non-Color'
    return {name:material(name,values,textures) for name,values in palette.items()}


def material(name,spec,textures):
    tone,rough,metal,finish,coords,style = spec
    mat = bpy.data.materials.new('RF011C | '+name)
    mat.use_nodes = True
    mat['finish'],mat['patch'] = finish,coords
    mat.diffuse_color = (*((rgb(tone)+.055)/1.055)**2.4,1)
    tree = mat.node_tree
    bsdf = tree.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    diffuse = tree.nodes.new('ShaderNodeTexImage')
    diffuse.image = textures[0]
    tree.links.new(diffuse.outputs['Color'],bsdf.inputs['Base Color'])
    relief = tree.nodes.new('ShaderNodeTexImage')
    relief.image = textures[1]
    normals = tree.nodes.new('ShaderNodeNormalMap')
    normals.inputs['Strength'].default_value = .45
    tree.links.new(relief.outputs['Color'],normals.inputs['Color'])
    tree.links.new(normals.outputs['Normal'],bsdf.inputs['Normal'])
    if style in ('skin','lip'):
        bsdf.inputs['Subsurface Weight'].default_value = .052
        bsdf.inputs['Subsurface Scale'].default_value = .0085
    if style=='hair':
        bsdf.inputs['Anisotropic'].default_value = .49
        bsdf.inputs['Specular IOR Level'].default_value = .27
    if style in ('hat','iris'):
        bsdf.inputs['Coat Weight'].default_value = .22 if style=='hat' else .09
    return mat
