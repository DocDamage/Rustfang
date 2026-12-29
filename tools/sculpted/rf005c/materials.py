skin=mat('Skin','C88751',.53)
face=mat('Complexion','C48655',.59)
hair=mat('Hair','1A1717',.55)
chestnut=mat('Sunlit hair','36271D',.53)
cap=mat('Olive drill','40432E',.72)
olive=mat('Cap seam','5C5D3E',.73)
lemon=mat('Chartreuse','E4F622',.64)
fluor=mat('Safety knit','D8EB11',.77)
tape=mat('Reflective','C3C0B9',.43,.38)
duck=mat('Graphite duck','333239',.8)
seam=mat('Topstitch','96784F',.63)
edge=mat('Rolled seam','222026',.72)
glove=mat('Glove','211F21',.64)
patch=mat('Palm reinforcement','393738',.7)
lace=mat('Ochre','DB962D',.63)
brass=mat('Brass','CEA768',.38,.68)
black=mat('Nitrile tread','181618',.71)
hide=mat('Boot leather','292526',.42)
rng=np.random.default_rng(50210)
def path(pts,n=40):
    return interp(np.c_[np.arange(len(pts)),pts],np.linspace(0,len(pts)-1,n)).T
def route(n,pts,r,m):
    tube(n,path(pts),r,m)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
for m in [duck,cap,lemon,fluor,glove,patch,hide,skin]:
    nodes=m.node_tree.nodes;link=m.node_tree.links.new;sh=nodes.get('Principled BSDF')
    tex=nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=185 if m!=skin else 122
    tex.inputs['Detail'].default_value=3
    link(nodes.new('ShaderNodeTexCoord').outputs['Object'],tex.inputs['Vector'])
    b=nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.25
    b.inputs['Distance'].default_value=.00035
    link(tex.outputs[0],b.inputs['Height']);link(b.outputs[0],sh.inputs['Normal'])
    r=nodes.new('ShaderNodeValToRGB')
    for a,k in zip(r.color_ramp.elements,[.8,1.18] if m!=skin else [.75,1.25]):
        a.color=(*np.array(m.diffuse_color[:3])*k,1)
    link(tex.outputs[0],r.inputs[0]);link(r.outputs[0],sh.inputs['Base Color'])
