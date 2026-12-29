skin=mat('Skin','915439')
face=mat('Sun touched','865337')
hair=[mat('Snow curls',c,.8) for c in ['CCC4BC','EAE2D9','958479','B2ABA5','6A5A52']]
olive=mat('Gum','514F34')
sole=mat('Treads','2C281F')
canvas=mat('Sand','CEAC85',.72)
piping=mat('Hat band','9E7851')
denim=mat('Denim','495E79',.73)
wash=mat('Faded blue','586D89',.77)
dark=mat('Watch','241E19')
metal=mat('Metal','68676C',.38,.6)
brass=mat('Rivet','CAA364',.39,.64)
stitch=mat('Top stitch','B6A184')
undershirt=mat('Cream','E5D5BB')
flannel=mat('Flannel','424737')
for m in (skin,denim,canvas,olive,wash,hair[0],hair[3]):
    tree=m.node_tree;sh=tree.nodes.get('Principled BSDF')
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=68
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for i,k in enumerate((.64,1.24)):
        ramp.color_ramp.elements[i].color=(*np.array(m.diffuse_color[:3])*k,1)
        ramp.color_ramp.elements[i].position=.26+i*.42
    tree.links.new(noise.outputs[0],ramp.inputs[0]);tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
    bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.00032
    tree.links.new(noise.outputs[0],bump.inputs['Height']);tree.links.new(bump.outputs[0],sh.inputs['Normal'])

