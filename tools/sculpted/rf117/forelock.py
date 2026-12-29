from studio import *
import studio

def build():
    for obj in list(scene.objects):
        if obj.name.startswith('Victory roll'):
            bpy.data.objects.remove(obj,do_unlink=True)
    rng=np.random.default_rng(473)
    # Taper both ends of the rolled set and curl the right tip back under.
    def sweep(u,a,lift):
        u,a=np.broadcast_arrays(u,a)
        X,D,Y,R=interp([[0,-40,3,59,.6],[.12,-34,7,51,10],[.27,-26,12,44,15],[.47,-14,15,40,16.6],[.63,-3,20,38,15.7],[.8,8,22,39,14.7],[.9,14,21,39,11.8],[.98,18,20,40,5.2],[1,18.5,20,40,.6]],u.ravel()).reshape(4,*u.shape)
        tilt=.23+.36*np.sin(pi*u)-.11*smooth(u,.77,1)
        side=np.cos(a)
        up=np.sin(a)
        R=R+lift+.32*np.sin(30*u+up*2)+.26*np.sin(53*u+side*3)
        return np.stack((X-R*side*np.sin(tilt)+(2.3*up+4.2*side*up)*smooth(u,1,.72),D+R*side*np.cos(tilt),Y-R*up+2.3*side*(1-u)),-1)
    a=np.arange(84)[None,:]*2*pi/84
    u=np.linspace(0,1,118)[:,None]
    core=sweep(u,a,-.64)
    tail=np.array([11,19,41])+np.linspace(1,0,16)[1:,None,None]*(core[-1]-[11,19,41])
    rings('Victory roll',np.concatenate([core,tail]),material('Inner roll','100708',.58),False)
    for i,(tone,n,thick) in enumerate([('130B0A',1700,.036),('241514',930,.031),('36241F',510,.026),('1B0E0D',165,.018)]):
        m=material('Brushed strand',tone,.43)
        tree=m.node_tree
        hair=tree.nodes.new('ShaderNodeBsdfHairPrincipled')
        hair.parametrization='COLOR'
        hair.inputs['Color'].default_value=(*rgb(tone),1)
        hair.inputs['Roughness'].default_value=.245+i*.029
        tree.links.new(hair.outputs[0],tree.nodes.get('Material Output').inputs[0])
        t=np.linspace(0,1,65)[None,:]
        rand=lambda:rng.random((n,1))
        phase=rand()*2*pi
        angle=-2.36+6.76*t+.45*np.sin(phase)
        v=rand()*.92+.035
        v=v+.082*np.sin(angle+v*6)+.012*np.sin(phase+angle*2)+.04*(t-.5)
        lift=-1.1+np.sin(pi*t)**.7*(1.2+rand()*(1.45 if i!=3 else 3.7))+.14*np.sin(angle*5+phase)
        p=sweep(np.clip(v,0,1),angle,lift)
        p+=rng.normal(0,.042,p.shape)
        data=bpy.data.hair_curves.new('Wound strands')
        data.add_curves([65]*n)
        data.position_data.foreach_set('vector',np.ascontiguousarray((p-[0,0,898])*[.002,-.002,-.002],dtype='f').ravel())
        radius=data.attributes.new('radius','FLOAT','POINT')
        radius.data.foreach_set('value',np.ascontiguousarray(.002*thick*(.6+.7*rand())*(.16+.84*np.sin(pi*t)**.46),dtype='f').ravel())
        data.materials.append(m)
        ob=bpy.data.objects.new('Front roll | fibres',data)
        studio.gallery.objects.link(ob)


    # Looser outer strands catch light on the crest of each small section.
    for col,n in [('201619',280),('4B3530',150),('130B0A',240)]:
        t=np.linspace(0,1,41)[None,:]
        a=-1.44+3.38*t+rng.uniform(-.26,.26,(n,1))
        v=rng.uniform(.06,.985,(n,1))
        u=np.clip(v+.082*np.sin(a+6*v)+.012*np.sin(2*a+rng.uniform(0,6,(n,1))),.01,.995)
        u=u+(1-u)*.55*smooth(v,.88,.975)
        lift=-.35+np.sin(t*pi)**.65*rng.uniform(1.25,2.1,(n,1))
        wd=.00095*np.sin(pi*t)**.58+.00001
        pp=np.stack([sweep(u-wd,a,lift),sweep(u+wd,a,lift)],2)
        faces=[(k,k+1,k+3,k+2) for k in range(0,82*n,2) if k%82!=80]
        mesh('Comb highlights',pp,faces,material('Loose silk',col,.34))


