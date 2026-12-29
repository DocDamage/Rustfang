skin=mat('Skin','BB7548')
face=mat('Glamour','A56443')
ear=mat('Concha','714227')
gold=mat('Gold','E6AA48',.26,.77)
edge=mat('Satin cord','F8CF76',.34,.42)
strap=mat('Mustard','D99835',.54)
black=mat('Lambskin','201B20',.39)
matte=mat('Jersey','171317',.66)
pad=mat('Ear cushion','251F20',.57)
pant=mat('Oxblood','67202F',.62)
flapmat=mat('Claret','7D2836',.58)
dark=mat('Welt','4A1823',.58)
cream=mat('Cream','F7E6CE',.56)
brown=mat('Fade','33221F',.64)
roots=mat('Root','53382B',.54)
hair=[mat('Platinum',h,.49) for h in ['F8DEAE','E2BF8C','F2D8B7','C49663','FFEDD1']]
for m in [skin,pant,black,flapmat,brown]:
    nt=m.node_tree;sh=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=75
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.9,1.09) if m==skin else (.71,1.21)):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.23+i*.52
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.24;bump.inputs['Distance'].default_value=.00014 if m==skin else .00053
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
