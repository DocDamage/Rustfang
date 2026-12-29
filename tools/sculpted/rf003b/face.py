part='neck'
loft('Throat',[(114,0,-11,21,25),(139,0,-7,23,26),(159,0,-6,24,26),(177,0,-4,29,31),(201,0,0,37,35)],skin)
part='head'
# Forehead to the tip of her chin. Depth measured on the profile, from x691.
stations=[[39,4,-6,8],[48,26,-8,30],[58,32,-4,41],[70,35,-2,46],[83,36,-1,46],[96,36,-2,44],
          [106,37,-2,45],[116,35,1,43],[128,31,9,37],[135,28,15,30],[142,22,21,25],
          [148,13,29,18],[151,5,36,9],[152,1,38,3]]
def form(x,y):
    u=abs(x)
    return (3.25*g(u-16,11)*g(y-84,4)-5.6*g(u-16,10)*g(y-94,5.7)
      +5.3*g(u-21,11)*g(y-106,7.3)+8*g(x,4.3)*g(y-104,15.7)
      +8.5*g(x,6.5)*g(y-112.2,5.7)+6.2*g(u-6.3,3.1)*g(y-114,3.2)
      -1.5*g(x,1.8)*g(y-121,4)-1.8*g(u-11-.46*(y-117),1.8)*g(y-122,7)
      +1.7*g(x,13)*g(y-127,6)+1.5*g(x,10)*g(y-143,5)-2*g(x,11)*g(y-136,2.3)
      +2.35*g(x,11)*g(y-125.2+.8*g(x,2),1.96)+1.8*g(x,10)*g(y-130,2.7)
      -1.65*g(x,13)*g(y-127.5+.013*x*x,.9)-2.5*g(u-15,2.2)*g(y-125,2))
def face_d(x,y):
    w,c,r=interp(stations,np.asarray(y).ravel()).reshape(3,*np.shape(y))
    return c+r*np.sqrt(np.clip(1-(x/w)**2,0,1))+form(x,y)
height,width=252,332
a=np.linspace(-pi,pi,width,endpoint=False)[None,:]
y=np.linspace(39,152,height)[:,None]
w,c,r=interp(stations,y[:,0])[:,:,None]
x=w*np.sin(a)
d=c+r*np.cos(a)+form(x,y)*smooth(np.cos(a),.02,.32)
head=grid('Cheeks jaw nasal cartilages and lips',np.stack([x,d,y+0*x],-1),face)
# Sample pigment only on the exposed skin; fall back to the same base
# colour around the temples, nape and inside the hairline.
ref=bpy.data.images.load(str(out.parent/'concept/live-action.png'))
iw,ih=ref.size
pixels=np.empty(iw*ih*4,'f');ref.pixels.foreach_get(pixels)
source=pixels.reshape(ih,iw,4)[::-1,:,:3]
def project(x,y):
    h=np.clip(279.35+x,0,iw-2);v=np.clip(y,0,ih-2)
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
weight=smooth(np.cos(a),.28,.54)*smooth(y,53+.015*x*x,62+.015*x*x)*smooth(y,153,147)
colors=np.array(face.diffuse_color[:3])*(1-weight[...,None])+project(x,y)*weight[...,None]
paint(head,colors)
brown=mat('Cinnamon brow','63301B',.72)
crease=mat('Warm crease','934E36')
for s in [-1,1]:
    ball('Pinna',(s*35,2,109),(6,9,13),skin)
    ball('Concha',(s*36,10,108),(3,2,7),crease)
    q=np.linspace(-2.6,2.7,23)
    tube('Outer ear',np.stack([s*(35.8+4*np.cos(q)),10+0*q,108+10*np.sin(q)],-1),1.35,skin)
    u=np.linspace(-1,1,57);x=s*(16+8.6*u)
    high=94.9-3.9*(1-u*u)-.45*u;low=94.9+2.4*(1-u*u)-.45*u
    y=high+(low-high)*np.linspace(0,1,15)[:,None]
    curve=3.2*(1-u*u)*np.sin(np.linspace(0,pi,len(y)))[:,None]
    eye=grid('Corneal lid',np.stack([x+0*y,face_d(x,y)+curve+.17,y],-1),face,False)
    paint(eye,project(x,y))
    tube('Eyelash line',np.stack([x,face_d(x,high)+.18,high],-1),.24+.18*(1-u*u),copper[0])
    xf=s*(16+9*u);yf=84-1.7*(1-u*u)+.1*u
    for h in range(4):
        tube('Brow filament',np.stack([xf,face_d(xf,yf+h*.38)+.08,yf+h*.38],-1),.09+.11*(1-u*u),brown)
    ball('Nostril',(6*s,float(face_d(6,115.1)),115.1),(1.73,1.02,.82),brown)
