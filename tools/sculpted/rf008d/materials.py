skin=mat('Skin','DC9167')
face=mat('Cheek','C78262')
ear=mat('Concha','985537')
silver=mat('Nickel','D3CCD1',.22,.76)
plum=[mat('Mulberry',h,.45) for h in ['382331','49293C','543247','76495F','2B1E2A','643C53']]
black=mat('Trim','201C20')
steel=mat('Studs','827669',.32,.65)
strap=mat('Webbing','30272A')
lining=mat('Herringbone','F07A18')
signal=mat('Pumpkin','DA5816')
trouser=mat('Canvas','3E3638')
pad=mat('Kevlar','322B2C')
tape=mat('Lemon','FFE039')
reflect=mat('Reflective','B7ACA3',.41,.25)
work=mat('Leather','312B2B',.44)
gold=mat('Ochre','D7A11F')
stitch=mat('Thread','826F5F')
for m in [skin,lining,trouser,work,pad,signal]:
    nt=m.node_tree
    p=nt.nodes.get('Principled BSDF')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=68
    ramp=nt.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate(((.91,1.08) if m==skin else (.68,1.26))):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.23+i*.48
    nt.links.new(noise.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],p.inputs['Base Color'])
    bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.00009 if m==skin else .00033
    nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],p.inputs['Normal'])

