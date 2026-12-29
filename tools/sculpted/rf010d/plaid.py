# Map the same warp and weft swatch into Blender and the runtime atlas.
def plaid_texture():
    t=np.arange(160)
    x=((t[None,:128]%8)<4).astype(float)
    y=((t[:,None]%22)<11).astype(float)
    b=(x+y)*.5
    noise=np.random.default_rng(105).normal(0,.036,(160,128,1))
    return np.clip((1-b[...,None])*[.14,.115,.106]+b[...,None]*[.946,.431,.128]+noise,0,1)
def plaid_init():
    a=plaid_texture()
    im=bpy.data.images.new('Plaid weave',128,160)
    im.pixels.foreach_set(np.c_[a.reshape(-1,3),np.ones(a.shape[0]*a.shape[1])].astype('f').ravel());im.pack()
    nt=flannel.node_tree
    tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
    nt.links.new(tex.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def plaid(n,tab,s,rep,crease):
    y=np.linspace(tab[0][0],tab[-1][0],61)
    x,d,w,r=interp(tab,y)[:,:,None];y=y[:,None]
    a=np.linspace(-pi,pi,112)[None,:]
    v=(y-y.min())/(y.max()-y.min())
    noise=crease*np.sin(v*pi)*(.54*np.cos(a*8+.03*y)+.62*np.sin(v*25+3*np.sin(2*a)))
    p=np.stack([s*(x+(w+noise)*np.sin(a)),d+(r+noise)*np.cos(a),y+0*a],-1)
    if n=="Body check":p[:,:,1]-=g(p[:,:,0],36)*g(y-192,42)*np.maximum(0,np.cos(a))*23
    ob=grid(n,p,flannel,False)
    m=ob.data
    uv=np.stack([.018+(a+pi)*(rep*.149)/(2*pi)+.01*np.sin(.043*y+5*a),.025+(.17 if "Roll" in n else .945)*v+.013*np.sin(6*a+.015*y)],-1).reshape(-1,2)
    ids=np.empty(len(m.loops),'i');m.loops.foreach_get('vertex_index',ids)
    m.uv_layers.new(name='Plaid').data.foreach_set('uv',uv[ids].astype('f').ravel())
    for key,coord in zip(('warp','weft'),uv.T):
        m.attributes.new(key,'FLOAT','POINT').data.foreach_set('value',coord.astype('f'))
    return p


