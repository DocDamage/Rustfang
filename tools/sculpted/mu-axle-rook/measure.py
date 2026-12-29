import json
pattern=json.loads((out.parent/'pattern/uniform.json').read_text())
def block(piece):
    """Reconstruct the garment cross sections from the assembled pattern edges."""
    spec=pattern['sections'][piece]
    panels=pattern['pattern']['panels']
    sections=[]
    for i,(x,d,ratio,k) in enumerate(spec['meta']):
        cut=np.array([panels[n]['vertices'][-2-i] for n in spec['names']])
        radius=cut[:,0].sum()/pattern['scale']/k
        sections.append([spec['hem']-cut[0,1]/pattern['scale'],x,d,radius,radius*ratio])
    return sections
def panel(name,p,m,thick=.0018):
    o=grid(name,p,m,False)
    o.modifiers.new('Fabric thickness','SOLIDIFY').thickness=thick
    return o




