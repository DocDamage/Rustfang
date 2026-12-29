skin=mat('Freckled skin','D99975',.57)
face=mat('Complexion','DA9D7A',.61)
polo=mat('Navy polo','1D2036',.75)
woven=mat('Cotton twill','242537',.78)
welt=mat('Turned seam','313247',.76)
dark=mat('Stitching','11131F',.67)
leather=mat('Black leather','1D191A',.42)
pouch=mat('Canvas','232124',.76)
zipper=mat('Red zip','AB3321',.46)
rubber=mat('Tread','171617',.75)
metal=mat('Pewter','BEAC95',.34,.78)
silver=mat('Silver tape','CCC3BF',.39,.32)
white=mat('Cotton white','E8DED7',.61)
blue=mat('Star navy','18448C')
nitrile=mat('Nitrile','4068CA',.44)
copper=[mat('Auburn '+str(i),h,.53) for i,h in enumerate(['391B12','562616','71341A','924321','AF5A2B','CB7738'])]
rng=np.random.default_rng(3002)
def path(pts,n=40):
    return interp(np.c_[np.arange(len(pts)),pts],np.linspace(0,len(pts)-1,n)).T
def route(n,pts,r,m):
    tube(n,path(pts),r,m)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
for m in [polo,woven,welt,pouch,skin,nitrile,leather]:
    nodes=m.node_tree.nodes;link=m.node_tree.links.new;sh=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=185 if m!=skin else 122
    tex.inputs['Detail'].default_value=3
    link(nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25
    b.inputs['Distance'].default_value=.00035
    link(tex.outputs[0],b.inputs['Height']);link(b.outputs[0],sh.inputs['Normal'])
    r=nodes.new('ShaderNodeValToRGB')
    for a,k in zip(r.color_ramp.elements,[.51,1.44] if m!=skin else [.82,1.18]):
        a.color=(*np.array(m.diffuse_color[:3])*k,1)
    link(tex.outputs[0],r.inputs[0]);link(r.outputs[0],sh.inputs['Base Color'])
