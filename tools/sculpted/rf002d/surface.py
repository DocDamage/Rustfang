skin=mat('Freckled skin','CE8A62',.48)
lip=mat('Rosewood','AF604F');crease=mat('Eye folds','874B37')
ash=mat('Ash brown','69513B',.64);flax=mat('Honey strands','BCA083',.53);silver=mat('Silver hair','DBC3A4',.46)
black=mat('Soot','262327',.72);rubber=mat('Tread','171618',.72);metal=mat('Brushed brass','CAA262',.28,.78)
coat=mat('Fire resistant canvas','986B43',.75);fold=mat('Bound edge','B58452',.68)
seam=mat('Topstitch','57402D');orange=mat('Safety orange','F77B20')
tape=mat('Reflective tape','D5D1C8',.28,.32);navy=mat('Polo shirt','242739')
white=mat('Enamel','EAE1D6',.36);ink=mat('Helmet brim','2C2827',.34)
rng=np.random.default_rng(2342)
def weather(m,factor,scale):
    tree=m.node_tree;sh=tree.nodes.get('Principled BSDF')
    tex=tree.nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=scale
    tex.inputs['Detail'].default_value=6;tex.inputs['Roughness'].default_value=.75
    coord=tree.nodes.new('ShaderNodeTexCoord')
    tree.links.new(coord.outputs['Object'],tex.inputs['Vector'])
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for pt,pos,k in zip(ramp.color_ramp.elements,[.29,.71],[1-factor,1+factor*.67]):
        pt.position=pos;pt.color=(*np.minimum(1,np.array(m.diffuse_color[:3])*k),1)
    tree.links.new(tex.outputs['Fac'],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.0006
    tree.links.new(tex.outputs['Fac'],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])
for m,k,v in [(coat,.86,12),(orange,.56,22),(tape,.48,18),(black,.64,21),(fold,.61,18),(skin,.19,36),(white,.23,22)]:weather(m,k,v)
def path(pts,n=60):
    return interp(np.c_[np.arange(len(pts)),pts],np.linspace(0,len(pts)-1,n)).T
def ribbon(name,p,m):
    o=grid(name,p,m,False)
    mod=o.modifiers.new('Leather thickness','SOLIDIFY');mod.thickness=.0026
    return o
