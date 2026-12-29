skin=mat('Skin','C48761')
face=mat('Ginger','A56844')
dark=mat('Rubber','211B19')
hair=[mat('Ginger hair',h) for h in ['542911','7E3617','9A4F26','492414','A05D2F']]
helmet=mat('Hard hat','E6D9CB',.39)
plum=mat('Plum','522D38')
cuff=mat('Ribbing','40212C')
vest=mat('Lime','E5E732')
stripe=mat('Reflector','AEA699',.41,.18)
navy=mat('Denim','353341')
fold=mat('Seam','26222F')
stit=mat('Thread','796854')
boot=mat('Nubuck','B3783B')
wheat=mat('Boot laces','D09A54')
brass=mat('Aged metal','987552',.42,.6)
for fabric in [navy,vest,plum,helmet,skin,boot]:
    tree=fabric.node_tree;sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=49
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.65,1.17)):
        ramp.color_ramp.elements[i].color=(*np.array(fabric.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.24+i*.43
    tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.23;bump.inputs['Distance'].default_value= .00018 if fabric in (skin,helmet) else .0007
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])

