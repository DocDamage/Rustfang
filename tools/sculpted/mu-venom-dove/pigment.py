"""Dove's common game and Blender albedo and micro-normal atlas."""
import bpy
import numpy as np
import OpenImageIO as oiio

# Base color, roughness, metalness, runtime finish, atlas patch, surface.
MATERIALS = {
    'face': ('bc815d',.58,0,181,(8,8,436,464),'face'),
    'skin': ('b97c54',.56,0,181,(455,8,198,218),'skin'),
    'ear': ('b37352',.58,0,178,(665,8,116,88),'skin'),
    'lid': ('b47d5e',.57,0,181,(792,8,108,88),'skin'),
    'lip': ('a15c52',.51,0,186,(911,8,104,88),'lip'),
    'crease': ('58342d',.62,0,178,(665,109,116,104),'solid'),
    'liner': ('2b201e',.55,0,124,(792,109,108,104),'solid'),
    'nail': ('caa088',.37,0,187,(911,109,104,104),'skin'),
    'white': ('cdb6a2',.24,0,245,(455,240,198,64),'eye'),
    'iris': ('493020',.31,0,251,(455,316,198,156),'iris'),
    'pupil': ('221713',.19,0,253,(665,226,116,86),'eye'),
    'gold': ('d3a759',.29,.74,0,(792,226,223,86),'gold'),
    'black': ('28201b',.4,0,0,(665,325,175,147),'hide'),
    'lining': ('744422',.76,0,0,(852,325,163,147),'cloth'),
    'leopard': ('bb7a38',.65,0,0,(8,485,436,345),'leopard'),
    'boot': ('572047',.38,0,0,(455,485,347,345),'hide'),
    'purple_edge': ('80405e',.44,0,0,(814,485,201,159),'hide'),
    'sole': ('33211f',.72,0,0,(814,657,201,173),'hide'),
    'root': ('614024',.58,0,124,(8,842,144,174),'hair'),
    'honey': ('986437',.54,0,125,(164,842,170,174),'hair'),
    'wheat': ('b78249',.55,0,125,(346,842,175,174),'hair'),
    'golden': ('c89a5c',.54,0,125,(533,842,151,174),'hair'),
    'cream': ('d9aa6a',.56,0,125,(696,842,150,174),'hair'),
    'brown': ('7c512c',.55,0,125,(858,842,157,174),'hair'),
}

def rgb(hex_value):
    return np.frombuffer(bytes.fromhex(hex_value),dtype=np.uint8).astype(float)/255

def gaussian(x,y,x0,y0,sx,sy):
    return np.exp(-((x-x0)/sx)**2-((y-y0)/sy)**2)

def portrait_uv(x,z):
    return np.stack(np.broadcast_arrays(.5+x/18, (180.35-z)/22.5),axis=-1).clip(.001,.999)

def sample_portrait(src,u,v):
    x=(u-.5)*18
    z=180.35-v*22.5
    imgx=630+x/0.01835
    imgy=464+(171.62-z)/0.01835
    ix=np.clip(np.floor(imgx).astype(int),0,src.shape[1]-2)
    iy=np.clip(np.floor(imgy).astype(int),0,src.shape[0]-2)
    dx=(imgx-ix).clip(0,1)[...,None]
    dy=(imgy-iy).clip(0,1)[...,None]
    photo=((1-dx)*src[iy,ix]+dx*src[iy,ix+1])*(1-dy)+((1-dx)*src[iy+1,ix]+dx*src[iy+1,ix+1])*dy
    ax=abs(x)
    outline=np.interp(z,[159,161,164,169,172,175,179],[1.8,4.78,5.54,6.03,6.44,5.75,3.0])
    fade=((outline-ax)/.9).clip(0,1)*((z-159.8)/1.1).clip(0,1)*((178.1-z)/1.45).clip(0,1)
    # The photographed apertures are replaced by fitted sclera, rims and lip meshes.
    aperture=np.maximum(gaussian(ax,z,3.27,171.48,2.03,.59)*1.76,
                        gaussian(x,z,.11,164.15,2.78,.64)*1.46)
    fade*=1-aperture.clip(0,1)
    fade*=(1-.53*gaussian(ax,z,1.04,167.42,.51,.32))
    photo=np.minimum(1,photo*[1.025,1.017,1.008]+.001)
    return photo,fade

def leopard(u,v):
    rng=np.random.default_rng(4962)
    fade=np.zeros(u.shape)
    center=np.zeros(u.shape)
    color=rgb('c78c48')+(0.035*np.sin(63*u+2*np.sin(27*v))*np.cos(39*v))[...,None]*[1,.75,.34]
    # Thick, broken black rings with brown interiors and scattered smaller spots.
    for row in range(23):
        for col in range(23):
            x=(col+.27*(row%2)+rng.uniform(.09,.66))/23
            y=(row+rng.uniform(.12,.77))/23
            dx=(u[0]-x+.5)%1-.5
            dy=v[:,0]-y
            columns=np.flatnonzero(abs(dx)<.04)
            rows=np.flatnonzero(abs(dy)<.04)
            region=np.ix_(rows,columns)
            dx=dx[columns][None,:]
            dy=dy[rows][:,None]
            angle=rng.uniform(0,6.283)
            a=dx*np.cos(angle)+dy*np.sin(angle)
            b=-dx*np.sin(angle)+dy*np.cos(angle)
            a/=rng.uniform(.0125,.023)
            b/=rng.uniform(.012,.022)
            phase=np.arctan2(b,a)
            radius=np.hypot(a,b)+.16*np.sin(3*phase+angle)+.12*np.cos(5*phase-angle)
            lobe=.43+.233*np.sin(phase*3+angle)+.078*np.cos(phase*5-angle)
            dark=((1.10-radius)*17).clip(0,1)*((radius-1+lobe)*18).clip(0,1)
            if rng.random() < .16:
                dark=np.maximum(dark,((.84-radius)*12).clip(0,1))
            fade[region]=np.maximum(dark,fade[region])
            center[region]=np.maximum(((.76-radius)*8).clip(0,1),center[region])
    color=color*(1-.6*center[...,None])+rgb('9b592f')*.6*center[...,None]
    color=color*(1-fade[...,None])+rgb('211714')*fade[...,None]
    return color

def atlas(folder):
    source=oiio.ImageBuf(str(folder.parent/'concept/face-albedo-source.png'))
    assert source.read(),source.geterror()
    source=source.get_pixels(oiio.FLOAT)[...,:3]
    color=np.full((1024,1024,3),.23,np.float32)
    relief=np.tile([.5,.5,1.],(1024,1024,1)).astype(np.float32)
    rng=np.random.default_rng(78451)
    for name,(hex_value,_,_,_,(x,y,w,h),style) in MATERIALS.items():
        u,v=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
        grain=rng.standard_normal(u.shape)
        base=np.zeros((*u.shape,3))+rgb(hex_value)
        noise=np.sin(26*u+15*v)*np.cos(20*v-31*u)+.26*np.cos(66*u+32*v)
        if style in ('face','skin','lip'):
            base+=(.017*noise+.009*np.sin(127*u+81*v))[...,None]*[1,.72,.64]
            if style=='face':
                photo,fade=sample_portrait(source,u,v)
                base=base*(1-fade[...,None])+photo*fade[...,None]
            if style=='lip':
                base+=(.014*np.sin(144*u+2*np.sin(v*7))+.023*np.sin(np.pi*v))[...,None]
        elif style=='leopard':
            base=leopard(u,v)
            base+=(.009*np.cos(522*u)*np.cos(486*v))[...,None]
        elif style in ('hide','cloth','gold'):
            base+=(.021*noise+.007*np.cos(158*u+38*v))[...,None]
        elif style=='hair':
            base+=(.049*np.sin(178*u+10*v)+.023*np.cos(279*u-16*v)+.019*noise)[...,None]*[1,.85,.7]
            base*=((.89+.11*np.sin(np.pi*v*.61)))[...,None]
        elif style=='iris':
            a=np.arctan2(v-.5,u-.5)
            radius=2*np.hypot(u-.5,v-.5)
            pigment=.046*np.sin(42*a+5*radius)+.029*np.cos(71*a-7*radius)
            pigment-=.32*np.clip((radius-.7)/.25,0,1)
            base+=pigment[...,None]*[1,.7,.45]
        base+=.010*grain[...,None]
        roughness=.012 if style in ('face','skin','eye','iris') else .023
        normals=np.dstack((.5+roughness*np.roll(grain,1,axis=1),.5+roughness*np.roll(grain,1,axis=0),np.ones_like(u)))
        for dest,patch in ((color,base),(relief,normals)):
            dest[y-5:y+h+5,x-5:x+w+5]=np.pad(patch.clip(0,1),((5,5),(5,5),(0,0)),mode='edge')
    images=[]
    for name,px in (('color',color),('relief',relief)):
        file=folder/(name+'.webp')
        buf=oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        assert buf.set_pixels(buf.roi,px),buf.geterror()
        buf.specmod().attribute('compression','webp:97')
        assert buf.write(str(file)),buf.geterror()
        image=bpy.data.images.load(str(file))
        image.pack()
        images.append(image)
    images[1].colorspace_settings.name='Non-Color'
    return {name:material(name,description,images) for name,description in MATERIALS.items()}

def material(name,description,images):
    hex_value,rough,metal,finish,patch,style=description
    mat=bpy.data.materials.new(name.capitalize()+' | Dove')
    mat.use_nodes=True
    mat['finish'],mat['patch']=finish,patch
    mat.diffuse_color=(*((rgb(hex_value)+.055)/1.055)**2.4,1)
    tree=mat.node_tree
    shader=tree.nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    for image in images:
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=image
        if image==images[0]:
            tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
        else:
            normal=tree.nodes.new('ShaderNodeNormalMap')
            normal.inputs['Strength'].default_value=.49
            tree.links.new(tex.outputs['Color'],normal.inputs['Color'])
            tree.links.new(normal.outputs['Normal'],shader.inputs['Normal'])
    if style in ('skin','face','lip'):
        shader.inputs['Subsurface Weight'].default_value=.086
        shader.inputs['Subsurface Scale'].default_value=.0105
    if style=='hair':
        shader.inputs['Specular IOR Level'].default_value=.20
        shader.inputs['Anisotropic'].default_value=.26
    if style in ('eye','iris'):
        shader.inputs['Coat Weight'].default_value=.32
    return mat


