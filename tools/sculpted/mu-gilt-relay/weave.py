# Map the same warp and weft swatch into Blender and the runtime atlas.
def plaid_texture():
    v,u=np.mgrid[0:160,0:128]
    a=np.abs((u+v+4)%8-4)
    b=np.abs((u-v+4)%8-4)
    r=np.minimum(a,b)
    m=np.clip((r-.04)*.96,0,1)[...,None]
    return m*[.728,.455,.281]+(1-m)*[.058,.043,.058]
def plaid_init():
    a=plaid_texture()
    im=bpy.data.images.new('Fishnet weave',128,160)
    im.pixels.foreach_set(np.c_[a.reshape(-1,3),np.ones(a.shape[0]*a.shape[1])].astype('f').ravel());im.pack()
    nt=netting.node_tree
    tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
    nt.links.new(tex.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def plaid(n,tab,s,rep,crease):
    y=np.linspace(tab[0][0],tab[-1][0],61)
    x,d,w,r=interp(tab,y)[:,:,None];y=y[:,None]
    a=np.linspace(-pi,pi,112)[None,:]
    v=(y-y.min())/(y.max()-y.min())
    noise=crease*np.sin(v*pi)*(.54*np.cos(a*8+.03*y)+.62*np.sin(v*25+3*np.sin(2*a)))
    p=np.stack([s*(x+(w+noise)*np.sin(a)),d+(r+noise)*np.cos(a),y+0*a],-1)
    ob=grid(n,p,netting,False)
    m=ob.data
    uv=np.stack([.018+(a+pi)*(rep*.153)/(2*pi)+.002*np.sin(.043*y+5*a),.025+.945*v+.004*np.sin(6*a+.015*y)],-1).reshape(-1,2)
    ids=np.empty(len(m.loops),'i');m.loops.foreach_get('vertex_index',ids)
    m.uv_layers.new(name='Plaid').data.foreach_set('uv',uv[ids].astype('f').ravel())
    for key,coord in zip(('warp','weft'),uv.T):
        m.attributes.new(key,'FLOAT','POINT').data.foreach_set('value',coord.astype('f'))
    return p

