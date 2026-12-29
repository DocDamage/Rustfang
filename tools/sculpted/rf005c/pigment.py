ref=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=ref.size
pixels=np.empty(iw*ih*4,'f');ref.pixels.foreach_get(pixels)
source=pixels.reshape(ih,iw,4)[::-1,:,:3]
def project(x,y):
    h=np.clip(288.15+x,0,iw-2);v=np.clip(y,0,ih-2)
    i=h.astype(int);j=v.astype(int);u=(h-i)[...,None];t=(v-j)[...,None]
    s=(source[j,i]*(1-u)+source[j,i+1]*u)*(1-t)+(source[j+1,i]*(1-u)+source[j+1,i+1]*u)*t
    return np.where(s<.04,s/12.92,((s+.055)/1.055)**2.4)
def paint(o,colors):
    layer=o.data.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
    layer.data.foreach_set('color',np.c_[colors.reshape(-1,3),np.ones(len(o.data.vertices))].astype('f').ravel())
    tree=face.node_tree
    if not tree.nodes.get('Pigment'):
        v=tree.nodes.new('ShaderNodeVertexColor');v.layer_name='Pigment';v.name='Pigment'
        sh=tree.nodes.get('Principled BSDF');tree.links.new(v.outputs[0],sh.inputs['Base Color'])
        sh.inputs['Specular IOR Level'].default_value=.18
weight=smooth(np.cos(a),.28,.54)*smooth(y,45+.019*x*x,56+.019*x*x)*smooth(y,150,132)
colors=np.array(face.diffuse_color[:3])*(1-weight[...,None])+project(x,y)*weight[...,None]
paint(head,colors)
