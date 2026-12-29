# Map the same warp and weft swatch into Blender and the runtime atlas.
def plaid_texture():
    t=np.arange(160)
    def stripe(t):
        v=t%20
        return np.where((v==0)|(v==18),.6,np.where((v<4)|(v>16),.45,np.where(v==10,.16,0)))
    b=1-(1-stripe(t)[None,:128])*(1-stripe(t)[:,None])
    noise=np.random.default_rng(505).normal(0,.025,(160,128,1))
    return np.clip((1-b[...,None])*[.188,.223,.156]+b[...,None]*[.832,.719,.494]+noise,0,1)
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
    ob=grid(n,p,flannel,False)
    m=ob.data
    uv=np.stack([.018+(a+pi)*(rep*.149)/(2*pi)+.01*np.sin(.043*y+5*a),.025+.945*v+.016*np.sin(6*a+.015*y)],-1).reshape(-1,2)
    ids=np.empty(len(m.loops),'i');m.loops.foreach_get('vertex_index',ids)
    m.uv_layers.new(name='Plaid').data.foreach_set('uv',uv[ids].astype('f').ravel())
    for key,coord in zip(('warp','weft'),uv.T):
        m.attributes.new(key,'FLOAT','POINT').data.foreach_set('value',coord.astype('f'))
    return p
