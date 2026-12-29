skin=mat('Skin','C28158',.56)
face=mat('Complexion','CF9065',.59)
hair=mat('Black hair','1F1715',.66)
cloth=mat('Blue cotton','8297C9',.69)
fold=mat('Folded cotton','7281B1',.67)
orange=mat('Safety orange','FF741B',.75)
amber=mat('Binding','CE5016',.71)
yellow=mat('Fluorescent','F4EE36',.54)
tape=mat('Retroreflective','B9B5A1',.33,.3)
pants=mat('Navy twill','252639',.78)
navy=mat('Patch','1B2543',.67)
seam=mat('Seam','161622',.72)
cap=mat('Peaked crown','EEE9ED',.67)
glove=mat('Cotton gloves','F4EDE7',.73)
gold=mat('Insignia','EEB345',.27,.71)
black=mat('Edge','151317',.46)
patent=mat('Visor','171415',.29)
metal=mat('Clip','897E6D',.41,.56)
leather=mat('Polished leather','272125',.36)
rubber=mat('Tread','17161A',.78)
rng=np.random.default_rng(4042)
def path(pts,n=40):
    return interp(np.c_[np.arange(len(pts)),pts],np.linspace(0,len(pts)-1,n)).T
def route(n,pts,r,m):
    tube(n,path(pts),r,m)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
for m in [cloth,fold,orange,pants,glove,cap,leather,skin]:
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
