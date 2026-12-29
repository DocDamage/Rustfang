"""Pack the calibrated face photograph and Cherry's leather, knit, silk and metal into two atlases."""
import bpy
import numpy as np
import OpenImageIO as oiio


SPECS = {
    'face': ('b77951',.59,0,181,(8,8,500,525),'face'),
    'skin': ('b87851',.56,0,181,(520,8,218,221),'skin'),
    'leather': ('a21023',.44,0,0,(750,8,265,221),'hide'),
    'checker': ('eadfca',.42,0,0,(520,243,230,145),'checks'),
    'black': ('211e23',.80,0,0,(762,243,253,145),'cloth'),
    'silk': ('ad1227',.51,0,0,(520,402,230,132),'silk'),
    'ivory': ('ded3be',.68,0,0,(762,402,253,132),'cloth'),
    'ear': ('ae6d4c',.59,0,178,None,'skin'),
    'lip': ('8a1630',.39,0,185,None,'lip'),
    'crease': ('5a3229',.63,0,179,None,'solid'),
    'liner': ('1d161a',.45,0,124,None,'solid'),
    'nail': ('9f1831',.27,0,185,None,'hide'),
    'white': ('dbc7b0',.25,0,245,None,'eye'),
    'iris': ('885733',.37,0,251,None,'iris'),
    'pupil': ('211515',.19,0,253,None,'eye'),
    'gold': ('cfa34b',.26,.71,0,None,'gold'),
    'sun': ('f5d68b',.30,.49,0,None,'gold'),
    'chrome': ('b8aaa0',.31,.72,0,None,'gold'),
    'hair': ('211714',.53,0,124,None,'hair'),
    'hairLight': ('35241e',.50,0,125,None,'hair'),
    'brick': ('761222',.47,0,0,None,'rib'),
    'shade': ('2b282e',.76,0,0,None,'cloth'),
    'gum': ('bea68d',.66,0,0,None,'hide'),
    'green': ('405737',.57,0,0,None,'cloth'),
    'leafLight': ('779465',.52,0,0,None,'cloth'),
    'thread': ('c55e54',.62,0,0,None,'cloth'),
    'embroidery': ('810c1c',.55,0,0,None,'cloth'),
    'lace': ('f1e3cb',.71,0,0,None,'cloth'),
    'darkRed': ('541622',.69,0,0,None,'cloth'),
    'sole': ('e1ccb1',.67,0,0,None,'hide'),
    'mouth': ('381521',.60,0,179,None,'solid'),
}


def rgb(hex_value):
    return np.frombuffer(bytes.fromhex(hex_value),dtype=np.uint8).astype(float)/255


def bell(x,z,cx,cz,w,h):
    return np.exp(-((x-cx)/w)**2-((z-cz)/h)**2)


def portrait_uv(x,z):
    x,z=np.broadcast_arrays(x,z)
    return np.stack((.5+x/15.8,(174.1-z)/19.2),axis=-1).clip(.002,.998)


def photograph(source,u,v):
    x,z=(u-.5)*15.8,174.1-v*19.2
    px=658+50.4*x
    py=495+54.5*(166.4-z)
    brow=bell(abs(x),z,4.47,168.72,2.06,1.18)
    py-=22*brow
    ix=np.clip(np.floor(px).astype(int),0,source.shape[1]-2)
    iy=np.clip(np.floor(py).astype(int),0,source.shape[0]-2)
    dx,dy=(px-ix).clip(0,1)[...,None],(py-iy).clip(0,1)[...,None]
    top=(1-dx)*source[iy,ix]+dx*source[iy,ix+1]
    bottom=(1-dx)*source[iy+1,ix]+dx*source[iy+1,ix+1]
    sample=(1-dy)*top+dy*bottom
    sample+=.056*brow[...,None]*[1,.73,.56]
    width=np.interp(z,[156,157.8,160,162.4,165.6,168.4,171.1,173.8],[1.7,4.3,5.5,5.93,6.45,6.2,5.2,2.2])
    blend=np.clip((width-abs(x))/.84,0,1)*np.clip((z-156.25)/1.07,0,1)*np.clip((173.8-z)/1.4,0,1)
    # The white, iris, waterline and lips are separate surfaces. Keep the photo's brow and outer liner.
    eye=bell(abs(x),z,3.1,166.40,1.86,.53)
    mouth=bell(x,z,.13,160.19,2.35,.77)
    nose=bell(abs(x),z,.79,162.54,.53,.39)
    blend*=1-np.maximum.reduce([1.62*eye,1.85*mouth,.88*nose]).clip(0,1)
    return sample,blend


def checker(u,v):
    columns,rows=u*3,v*17
    phase=(np.floor(columns)+np.floor(rows))%2
    false_edge=np.maximum(0, .5-np.minimum(abs((columns+.5)%1-.5),abs((rows+.5)%1-.5))*21)
    bright=1-phase
    a=rgb('f4e9d7')*bright[...,None]+rgb('24212a')*phase[...,None]
    return a*(1-.06*false_edge[...,None])


def atlas(folder):
    buf=oiio.ImageBuf(str(folder.parent/'concept/face-albedo-source.png'))
    assert buf.read(),buf.geterror()
    source=buf.get_pixels(oiio.FLOAT)[...,:3]
    color=np.full((1024,1024,3),.18,np.float32)
    relief=np.tile([.5,.5,1.],(1024,1024,1)).astype(np.float32)
    rng=np.random.default_rng(9182)
    descriptive={}
    slot=0
    for name,(hex_value,rough,metal,finish,patch,style) in SPECS.items():
        if patch is None:
            patch=(8+(slot%8)*127,550+(slot//8)*116,111,100)
            slot+=1
        descriptive[name]=(hex_value,rough,metal,finish,patch,style)
        x,y,w,h=patch
        u,v=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h))
        fine=rng.standard_normal(u.shape)
        noise=np.cos(28*u+15*v)*np.sin(19*v-21*u)+.27*np.sin(48*u-69*v)
        coating=np.zeros((*u.shape,3))+rgb(hex_value)
        if style in ('face','skin'):
            coating+=(.021*noise+.006*fine)[...,None]*[1,.71,.56]
            if style=='face':
                sample,mask=photograph(source,u,v)
                coating=coating*(1-mask[...,None])+sample*mask[...,None]
        elif style=='lip':
            grooves=np.cos(108*u+2*np.sin(11*v))*np.sin(np.pi*v)**.7
            coating+=(.018*grooves+.036*np.sin(np.pi*v))[...,None]*[1,.31,.34]
        elif style=='checks':
            coating=checker(u,v)
        elif style in ('hide','gold','cloth','rib','silk'):
            rib=.021*np.cos(198*u) if style=='rib' else 0
            weave=.007*np.sin(179*u)*np.cos(171*v) if style=='cloth' else 0
            coating+=((.018 if style=='cloth' else .032)*noise+.006*fine+rib+weave)[...,None]
        elif style=='hair':
            film=.018*np.sin(184*u+26*v)+.013*np.sin(280*u-9*v)+.013*noise
            coating+=film[...,None]*[1,.85,.69]
        elif style=='iris':
            s=np.arctan2(v-.5,u-.5)
            r=2*np.hypot(v-.5,u-.5)
            pigment=.070*np.sin(s*35+5*r)+.042*np.cos(s*64-7*r)
            pigment-=.24*np.clip((r-.62)/.38,0,1)
            coating+=pigment[...,None]*[1,.74,.41]
        roughness={'face':.024,'skin':.019,'hide':.022,'cloth':.03,'checks':.023,'lip':.016,'eye':.005,'iris':.007}.get(style,.012)
        normals=np.dstack((.5+roughness*np.roll(fine,1,axis=1),.5+roughness*np.roll(fine,1,axis=0),np.ones_like(u)))
        for target,values in ((color,coating),(relief,normals)):
            target[y-5:y+h+5,x-5:x+w+5]=np.pad(values.clip(0,1),((5,5),(5,5),(0,0)),mode='edge')
    images=[]
    for name,values in [('color',color),('relief',relief)]:
        destination=folder/(name+'.webp')
        buf=oiio.ImageBuf(oiio.ImageSpec(1024,1024,3,'uint8'))
        buf.specmod().attribute('compression','webp:97')
        assert buf.set_pixels(buf.roi,values) and buf.write(str(destination)),buf.geterror()
        image=bpy.data.images.load(str(destination))
        image.pack()
        images.append(image)
    images[1].colorspace_settings.name='Non-Color'
    return {key:material(key,value,images) for key,value in descriptive.items()}


def material(name,spec,images):
    tone,rough,metal,finish,patch,style=spec
    mat=bpy.data.materials.new(name+' | Cherry Toll')
    mat.use_nodes=True
    mat['finish'],mat['patch']=finish,patch
    mat.diffuse_color=(*((rgb(tone)+.055)/1.055)**2.4,1)
    tree=mat.node_tree
    shader=tree.nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    diffuse=tree.nodes.new('ShaderNodeTexImage')
    diffuse.image=images[0]
    tree.links.new(diffuse.outputs['Color'],shader.inputs['Base Color'])
    micro=tree.nodes.new('ShaderNodeTexImage')
    micro.image=images[1]
    normals=tree.nodes.new('ShaderNodeNormalMap')
    normals.inputs['Strength'].default_value=.54
    tree.links.new(micro.outputs['Color'],normals.inputs['Color'])
    tree.links.new(normals.outputs['Normal'],shader.inputs['Normal'])
    if style in ('skin','face','lip'):
        shader.inputs['Subsurface Weight'].default_value=.066
        shader.inputs['Subsurface Scale'].default_value=.009
    if style=='hair':
        shader.inputs['Anisotropic'].default_value=.39
        shader.inputs['Specular IOR Level'].default_value=.22
    if style=='hide':
        shader.inputs['Specular IOR Level'].default_value=.31
    if style in ('eye','iris','hide','silk'):
        shader.inputs['Coat Weight'].default_value=.28 if style!='hide' else .08
    return mat
