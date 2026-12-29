"""Skin, dyed garment, wet-eye and metal surfaces shared by Blender and the game."""

import bpy
import numpy as np
import OpenImageIO as oiio


MATERIALS = {
    # sRGB swatch, roughness, metalness, RFS surface class, atlas rectangle, pigment
    'face': ('a66a46',.59,0,181,(10,10,407,361),'face'),
    'skin': ('a96c43',.56,0,181,(428,10,277,361),'skin'),
    'ear': ('9d5e3d',.58,0,178,(716,10,138,105),'skin'),
    'lip': ('995943',.49,0,186,(716,126,138,92),'lip'),
    'lid': ('a36845',.57,0,181,(716,229,138,66),'skin'),
    'crease': ('543128',.63,0,180,(716,306,138,64),'skin'),
    'nail': ('c59b7f',.41,0,187,(866,10,148,78),'skin'),
    'ivory': ('bfa68c',.28,0,245,(866,99,148,65),'eye'),
    'iris': ('4d3120',.25,0,251,(866,175,148,101),'iris'),
    'pupil': ('1c1510',.2,0,253,(866,287,148,83),'eye'),
    'tiger': ('e2aa1a',.67,0,0,(10,383,408,392),'tiger'),
    'teal': ('126571',.54,0,0,(430,383,248,224),'leather'),
    'pink': ('af2053',.51,0,0,(691,383,323,224),'leather'),
    'lining': ('164950',.81,0,0,(430,618,124,153),'cloth'),
    'thread': ('70adb0',.67,0,0,(565,618,113,153),'cloth'),
    'bandana': ('38939c',.79,0,0,(691,618,323,153),'cloth'),
    'hair': ('171412',.57,0,124,(10,786,156,228),'hair'),
    'warm': ('251c17',.61,0,125,(178,786,116,228),'hair'),
    'black': ('292123',.59,0,0,(306,786,112,228),'leather'),
    'silver': ('b8aba6',.31,.77,0,(430,784,134,102),'metal'),
    'bronze': ('bf9c56',.34,.66,0,(577,784,135,102),'metal'),
    'steel': ('847775',.41,.72,0,(725,784,135,102),'metal'),
    'boot_edge': ('d45e82',.6,0,0,(873,784,141,102),'leather'),
    'sole': ('35272a',.79,0,0,(430,898,260,116),'leather'),
}


def rgb(value):
    return np.frombuffer(bytes.fromhex(value),dtype=np.uint8)/255


def pigment(name,u,v,grain):
    base,_,_,_,_,style=MATERIALS[name]
    color=np.zeros((*u.shape,3))+rgb(base)
    relief=np.ones(u.shape)
    long=np.sin(24*u+13*v)*np.sin(31*v-15*u)+.31*np.cos(105*u+57*v)
    amplitude=.012
    if style in ('face','skin','lip'):
        color += (.013*long+.009*np.cos(124*u+27*v))[...,None]*[1,.67,.51]
        if style=='face':
            x=abs(u-.5)
            shade=.21*np.exp(-((x-.077)/.034)**2-((v-.61)/.085)**2)
            shade+=.16*np.exp(-((x-.138)/.029)**2-((v-.388)/.087)**2)
            cheek=.19*np.exp(-((x-.133)/.049)**2-((v-.49)/.082)**2)
            stubble=.14*np.exp(-((x-.066)/.081)**2-((v-.263)/.072)**2)
            color=color*(1-shade[...,None])+shade[...,None]*rgb('7f513e')
            color=color*(1-cheek[...,None])+cheek[...,None]*rgb('c48062')
            color=color*(1-stubble[...,None])+stubble[...,None]*rgb('5f493e')
            relief-=shade*.29
        if style=='lip':
            color+=.012*np.sin(102*u+3*np.sin(8*v))[...,None]
    elif style=='tiger':
        phase=2*np.pi*(13*v-6*u)+.73*np.sin(6*np.pi*u+13*v)+.39*np.sin(23*v-10*np.pi*u)
        contour=np.sin(phase)+.15*np.sin(2*phase+.28)+.1*np.sin(98*v+16*np.pi*u)
        edge=.36+.28*np.sin(8*np.pi*u-13*v)+.13*np.sin(31*v+5*np.pi*u)
        stripe=np.clip(.52+(contour-edge)*8.2,0,1)
        gold=color+(.035*long+.031*np.cos(22*v+6*np.pi*u))[...,None]*[1,.78,.37]
        color=gold*(1-stripe[...,None])+stripe[...,None]*(rgb('231f20')+.016*long[...,None])
        color+=.014*np.sin(530*u+552*v)[...,None]
        relief-=stripe*.07
        amplitude=.02
    elif style in ('leather','metal','cloth'):
        color+=.026*long[...,None]+.009*np.sin(137*u-145*v)[...,None]
        if style=='cloth':
            color+=(.013*np.cos(919*u)*np.cos(780*v))[...,None]
        if style=='metal':
            color+=.018*np.sin(101*v+u*47)[...,None]
        amplitude=.02
    elif style=='hair':
        color+=(.021*np.sin(79*u+v*8)+.009*np.sin(182*u-18*v)+.016*long)[...,None]*[1,.82,.65]
    elif style=='iris':
        x,y=u-.5,v-.5
        theta,r=np.arctan2(y,x),2*np.hypot(x,y)
        radial=.079*np.sin(43*theta+4*r)+.042*np.sin(67*theta+2*np.cos(r*5))
        color+=(radial-.20*np.maximum(0,r-.54))[...,None]*[1,.78,.52]
    color+=amplitude*grain[...,None]
    return color,np.dstack((.5+amplitude*np.roll(grain,1,axis=1),.5+amplitude*np.roll(grain,1,axis=0),relief))


def atlas(folder):
    color=np.full((1024,1024,3),.21,dtype=np.float32)
    relief=np.tile([.5,.5,1.],(1024,1024,1)).astype(np.float32)
    rng=np.random.default_rng(72661)
    for name,(_,_,_,_,(x,y,w,h),style) in MATERIALS.items():
        u,v=np.meshgrid(np.arange(w)/w,np.linspace(0,1,h))
        data=pigment(name,u,v,rng.normal(0,1,u.shape))
        for destination,original in zip((color,relief),data):
            edge=np.pad(original,((0,0),(5,5),(0,0)),mode='wrap' if style=='tiger' else 'edge')
            destination[y-5:y+h+5,x-5:x+w+5]=np.clip(np.pad(edge,((5,5),(0,0),(0,0)),mode='edge'),0,1)
    images=[]
    for name,pixels in [('color',color),('relief',relief)]:
        file=folder/(name+'.webp')
        buf=oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        assert buf.set_pixels(buf.roi,pixels),buf.geterror()
        buf.specmod().attribute('compression','webp:97')
        assert buf.write(str(file)),buf.geterror()
        image=bpy.data.images.load(str(file))
        image.pack()
        images.append(image)
    images[1].colorspace_settings.name='Non-Color'
    return {name:material(name,description,images) for name,description in MATERIALS.items()}


def material(name,description,images):
    base,rough,metal,finish,patch,style=description
    mat=bpy.data.materials.new(name.capitalize()+' | Rio')
    mat.use_nodes=True
    mat['finish'],mat['patch']=finish,patch
    mat.diffuse_color=(*((rgb(base)+.055)/1.055)**2.4,1)
    tree=mat.node_tree
    p=tree.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    albedo=tree.nodes.new('ShaderNodeTexImage')
    albedo.image=images[0]
    bump=tree.nodes.new('ShaderNodeTexImage')
    bump.image=images[1]
    normal=tree.nodes.new('ShaderNodeNormalMap')
    normal.inputs['Strength'].default_value=.64
    tree.links.new(albedo.outputs['Color'],p.inputs['Base Color'])
    tree.links.new(bump.outputs['Color'],normal.inputs['Color'])
    tree.links.new(normal.outputs['Normal'],p.inputs['Normal'])
    if style in ('skin','face','lip'):
        p.inputs['Subsurface Weight'].default_value=.081
        p.inputs['Subsurface Scale'].default_value=.011
    if style=='hair':
        p.inputs['Specular IOR Level'].default_value=.14
    elif style in ('cloth','tiger'):
        p.inputs['Specular IOR Level'].default_value=.28
    if style in ('eye','iris'):
        p.inputs['Coat Weight'].default_value=.29
    return mat
