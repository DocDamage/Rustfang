skin=mat('Skin','D59673')
face=mat('Cheek','BC7958')
ear=mat('Ear','975236')
inks=[mat('Auburn',h,.58) for h in ['593015','A65726','753714','3B2011','C57837']]
hard=mat('Cobalt','1D4D9E',.31)
lip=mat('Blue edge','2B60B3',.36)
suit=mat('Safety orange','D65D20')
tuck=mat('Rust','AB461F')
thread=mat('Orange thread','EF8949')
silver=mat('Aluminum','CDC6B8',.29,.68)
tape=mat('Visibility','B8AEAC',.41,.18)
brass=mat('Brass','C89556',.34,.62)
rope=mat('Hemp','BE9266')
web=mat('Webbing','2A2524')
trim=mat('Facing','484039')
liner=mat('Lining','292C37')
glove=mat('Yellow leather','E3AB2F')
ochre=mat('Yellow patch','B4801A')
boot=mat('Leather','574034')
sole=mat('Sole','281F19')
for m in [suit,hard,web,glove,boot,skin]:
    tree=m.node_tree;sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=54
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.87,1.12) if m==skin else (.57,1.25)):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.23+.49*i
    tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.24;bump.inputs['Distance'].default_value=.00018 if m in (skin,hard) else .0005
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])
