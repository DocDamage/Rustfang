skin=mat('Skin','C78563')
face=mat('Jaw','B27254')
shade=mat('Ear','824B35')
whisk=[mat('Coal',h,.68) for h in ['1D1716','2E221F','140F10','3E2E28']]
ink=mat('Ink','3C3331',.69)
metal=mat('Piston','D2C5AE',.47,.36)
stud=mat('Nickel','A9A39D',.32,.62)
suit=mat('Safety','C35B24',.61)
cuff=mat('Weathering','AB4A1D',.65)
thread=mat('Seam','753317')
tank=mat('Rib','252021')
wrap=mat('Tape','D7C4A8',.71)
seam=mat('Sewn','8F7355',.58)
leather=mat('Leather','2B2321',.41)
sole=mat('Sole','201A18')
for m in [suit,cuff,skin,leather,wrap]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    coordinates=nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=28
    nt.links.new(coordinates,noise.inputs['Vector'])
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.88,1.08) if m==skin else (.60,1.17)):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.25+i*.5
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    grain=nt.nodes.new('ShaderNodeTexNoise');grain.inputs['Scale'].default_value=420 if m==skin else 310
    nt.links.new(coordinates,grain.inputs['Vector'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.24;bump.inputs['Distance'].default_value=.00022 if m==skin else .00042
    nt.links.new(grain.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
