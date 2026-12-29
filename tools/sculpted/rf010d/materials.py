skin=mat('Skin','AC623D')
face=mat('Portrait','955338')
ear=mat('Inner ear','71351E')
curl=[mat('Coil',h,.61) for h in ['171214','261B18','1C1716','302422']]
gold=mat('Hoops','F4BE58',.2,.86)
hard=mat('Buttercup','FFC107',.31)
edge=mat('Yellow edge','EBA312',.37)
suit=mat('Waders','39443F',.41)
seam=mat('Weld','29332F',.52)
glove=mat('Blue rubber','28548B',.42)
cuff=mat('Cuff','183961',.51)
flannel=mat('Flannel','BE4E21')
accent=mat('Pumpkin','D4642A')
black=mat('Strapping','242025')
chrome=mat('Steel','A29F96',.3,.65)
gum=mat('Gum','262322',.4)
sole=mat('Tread','191819')
for m in [suit,glove,skin,hard,gum]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=62
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.85,1.12)):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.22+i*.51
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.00022
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
