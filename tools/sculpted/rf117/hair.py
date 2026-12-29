"""RF117A. A hand-set asymmetric victory roll, brush-out and crimson rose.

Distances are in the approved wardrobe photograph's pixels. Positive depth
points toward the camera on the frontal view. Each curl has a sculpted outer
wave, a recessed inner coil and a few much finer tracer hairs.
"""
from studio import *


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-8)


def patch(label, p, mat, loop=False):
    m,n = p.shape[:2]
    faces = [(i*n+j, i*n+(j+1)%n, (i+1)*n+(j+1)%n, (i+1)*n+j)
             for i in range(m-1) for j in range(n if loop else n-1)]
    if loop:
        faces.append(tuple(reversed(range(n))))
        if label != 'Swept crown':
            faces.append(tuple(range((m-1)*n,m*n)))
    return mesh(label,p.reshape(-1,3).tolist(),faces,mat)


def curve(keys, count):
    p=np.asarray(keys,float)
    u=np.linspace(0, len(p)-1, count)
    j=np.minimum(u.astype(int),len(p)-2)
    t=(u-j)[:,None]
    a,b,c,d=p[np.maximum(0,j-1)],p[j],p[j+1],p[np.minimum(j+2,len(p)-1)]
    return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))


def build():
    def fibre(name,h,r):
        mat=material(name,h,r)
        tree=mat.node_tree
        sh=tree.nodes.get("Principled BSDF")
        sh.inputs['Specular IOR Level'].default_value=.149
        coord=tree.nodes.new('ShaderNodeAttribute')
        coord.attribute_name='Comb'
        coord.location=(-920,60)
        noise=tree.nodes.new('ShaderNodeTexNoise')
        noise.location=(-700,60)
        noise.inputs['Scale'].default_value=11
        noise.inputs['Detail'].default_value=2.2
        tree.links.new(coord.outputs['Vector'],noise.inputs['Vector'])
        bump=tree.nodes.new('ShaderNodeBump')
        bump.location=(-320,-240)
        bump.inputs['Strength'].default_value=.74
        bump.inputs['Distance'].default_value=.00052
        tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
        tree.links.new(bump.outputs['Normal'],sh.inputs['Normal'])
        ramp=tree.nodes.new('ShaderNodeValToRGB')
        ramp.location=(-420,100)
        for stop,mult,pos in zip(ramp.color_ramp.elements,[.22,2.3],[.32,.77]):
            stop.position=pos
            stop.color=(*(np.array(mat.diffuse_color[:3])*mult),1.)
        tree.links.new(noise.outputs['Fac'],ramp.inputs['Fac'])
        tree.links.new(ramp.outputs[0],sh.inputs['Base Color'])
        return mat
    jet=fibre("RF117A | blue-black roots","120B0E",.46)
    silk=fibre("RF117A | polished waves","170F11",.42)
    warm=fibre("RF117A | chestnut undertone","1D1315",.46)
    glint=material("RF117A | warm single strands","462F2D",.51)
    low=material("RF117A | loose hairs","140A0C",.48)
    rng=np.random.default_rng(117)
    def comb(ob,phase,t):
        value=np.stack([np.cos(phase),np.sin(phase),phase*0+.31*t],-1)
        field=ob.data.attributes.new('Comb','FLOAT_VECTOR','POINT')
        field.data.foreach_set('vector',np.ascontiguousarray(value,dtype='f').ravel())
    crimson=material("RF117A | rose velvet","B81019",.57)
    garnet=material("RF117A | rose heart","850A13",.51)
    edge=material("RF117A | petal edge","DC2422",.49)

    # Sculpt the swept crown down past the ears, leaving the temples clear.
    # Hairline heights and depths follow the sideburn, ear and nape.
    a=np.arange(160)[None,:]*2*pi/160
    t=np.linspace(0,1,68)[:,None]
    angle=np.arccos(np.cos(a))
    lim=np.interp(angle,[0,.36,.68,.93,1.13,1.38,1.58,1.82,2.2,pi],
                        [.80,.88,1.08,1.33,1.58,1.66,1.70,2.02,2.68,2.9])
    v=.008+t*lim
    phase=36*a+5*v+1.2*np.sin(7*a-2*v)
    r=np.sin(v)*(1+.009*np.cos(phase)+.006*np.sin(phase*2))
    crown=patch('Swept crown',np.stack([47*r*np.sin(a),-19+58*r*np.cos(a),
                                  93-62*np.cos(v)],axis=-1),jet,True)
    comb(crown,phase/9,t)
    ball('Brush-out core',(0,-48,125),(49,36,57),jet)
    ball('Soft nape',(0,-46,160),(45,32,27),jet)

    # The side and back set has an independent groom so the seed doesn't
    # change any of the combed sections at the forehead.
    groom=np.random.default_rng(117004)
    strand_mat=material('RF117A | natural black hair','170E0E',.55)
    tree=strand_mat.node_tree
    bs=tree.nodes.new('ShaderNodeBsdfHairPrincipled')
    bs.parametrization='MELANIN'
    for name,value in [('Melanin',.86),('Melanin Redness',.39),('Random Color',.06),
                       ('Roughness',.29),('Radial Roughness',.41),('Random Roughness',.22),
                       ('IOR',1.46)]:
        bs.inputs[name].default_value=value
    tree.links.new(bs.outputs[0],next(node for node in tree.nodes if node.type=='OUTPUT_MATERIAL').inputs['Surface'])
    def locks(label,xyz,radius):
        import studio
        xyz=xyz.transpose(1,0,2)
        n,m=xyz.shape[:2]
        co=(xyz-[0,0,898])*[.002,-.002,-.002]
        data=bpy.data.hair_curves.new(label)
        data.add_curves([m]*n)
        data.attributes['position'].data.foreach_set('vector',np.ascontiguousarray(co,dtype='f').ravel())
        rad=data.attributes.new('radius','FLOAT','POINT')
        rad.data.foreach_set('value',np.ascontiguousarray(radius.T*.002,dtype='f').ravel())
        data.materials.append(strand_mat)
        studio.gallery.objects.link(bpy.data.objects.new(label,data))

    def wave(label,keys,up,mat=silk,aspect=.82,strands=6,small=False):
        # Transport a local cross section along the set. Shallow longitudinal
        # furrows create ribbon highlights in raking light.
        p=curve(keys,25 if small else 49)
        centre=p[:,:3]
        d=unit(np.gradient(centre,axis=0))
        u=np.array(up,float)
        frames=[]
        for tan in d:
            u=unit(u-(tan@u)*tan)
            frames.append(u)
        e=np.array(frames)
        f=np.cross(d,e)
        steps=20 if small else 40
        a=np.arange(steps)[None,:]*2*pi/steps
        t=np.linspace(0,1,len(p))[:,None]
        twist=.54*np.sin(pi*t)+rng.uniform(-.9,.85)*t
        phi=a+twist
        def radius(phi):
            return p[:,3:4]*(1+.012*np.sin(8*phi)+.009*np.cos(14*phi+.6)+.055*np.cos(3*phi-3*t))
        r=radius(phi)
        def scan(ang,radius):
            return (centre[:,None,:]+(radius*np.cos(ang))[:,:,None]*e[:,None,:]+
                    (aspect*radius*np.sin(ang))[:,:,None]*f[:,None,:])
        surface=scan(a,r)
        ob=patch(label,surface,mat,True)
        comb(ob,phi,t)
        if not small:
            # Independent hairs around a shared guide follow the brush
            # direction near the root, separating toward the rolled ends.
            clusters=78 if label.startswith('Marcel') else 146
            count=clusters*8
            def rand(lo,hi):
                return groom.uniform(lo,hi,(1,count))
            def clump(lo,hi):
                return np.repeat(groom.uniform(lo,hi,(1,clusters)),8,axis=1)
            k=clump(0,2*pi)
            ang=k+clump(.07,.38)*np.sin(t*clump(3,12)+k)+rand(-.12,.12)
            ang+=rand(.01,.16)*np.sin(t*rand(8,20)+rand(-pi,pi))
            fringe=rand(0,1)<.055
            puff=np.sin(pi*t)**.74
            lift=(clump(.2,1.9)+rand(-.65,.7)+rand(.14,.56)*np.sin(17*t+k)+
                  fringe*rand(1,5)*np.sin(t*4+k)**2)*puff
            hair=scan(ang-twist,radius(ang)+lift)
            hair+=groom.normal(0,.097,hair.shape)*puff[:,:,None]
            width=rand(.018,.045)*(1-.52*fringe)*(.04+.96*np.sin(pi*t)**.38)
            locks(label+' | combed hair',hair,width)
        if small:return
        # Fine, tapered pairs of silk filaments. A handful peel away from
        # the set in the middle of each wave, then tuck back under.
        count=52+6*strands
        k=np.arange(count)[None,:]
        alpha=(k+rng.random((1,count)))*2*pi/count+.13*np.sin(k+7*t)
        v=alpha-twist
        lift=(.16+.14*np.cos(k+11*t)+(k%8==0)*rng.uniform(1.2,3.8,(1,count))*
              np.sin(pi*t)**2*np.sin(4*t+k)**2)
        line=scan(v,radius(alpha)+lift)
        across=unit(-np.sin(v)[:,:,None]*e[:,None,:]+aspect*np.cos(v)[:,:,None]*f[:,None,:])
        width=(.034+.065*rng.random((1,count)))*np.sin(pi*t)**.64+.002
        edges=np.stack([line-across*width[:,:,None],line+across*width[:,:,None]],2)
        for which,dye in [(k[0]%3==1,glint),(k[0]%3!=1,low)]:
            ribbons=edges[::2,which].transpose(1,0,2,3)
            n,m=ribbons.shape[:2]
            faces=[(i,i+1,i+3,i+2) for i in range(0,2*n*m,2) if (i//2)%m!=m-1]
            mesh(label+' | loose fibres',ribbons.reshape(-1,3),faces,dye)

    def roll(label,keys,dye,n=170):
        # Rings follow the bend of the roll. Strands travel *around* the
        # barrel, with slight offsets and bunching in the winding direction.
        trace=curve(keys,121)
        def shape(u,a,extra=0):
            x,d,y,w,r=[np.interp(u,np.linspace(0,1,len(trace)),p) for p in trace.T]
            arch=np.sin(pi*u)
            bend=arch*(4.6*np.sin(a+.4)+1.7*np.cos(2*a+4*u))
            if label!='Victory roll':
                d-=8
                bend+=arch*7*np.sin(a+u*3.5)
            else:
                d=d-9*smooth(u,.64,1)+5*np.sin(a)**2
                y-=3.8*smooth(u,.65,.98)
                bend-=5*np.sin(a)*smooth(u,.35,.87)
            z=1+.019*np.cos(37*u+1.4*np.sin(a))+.009*np.sin(81*u-.5*np.sin(a))+.005*np.cos(148*u+a)
            return np.stack([x+bend,d+(w*z+extra)*np.cos(a),y+(r*z+extra)*np.sin(a)],-1)
        u=np.linspace(0,1,101)[:,None]
        a=np.arange(44)[None,:]*2*pi/44
        ob=patch(label,shape(u,a),dye,True)
        comb(ob,4*u+.02*np.sin(a),np.sin(a))
        for layer,mat in enumerate([low,glint,low]):
            m=33
            t=np.linspace(0,1,m)[None,:]
            angle=4.6*t-2.28+rng.uniform(-.7,.7,(n,1))
            v=rng.uniform(.055,.96,(n,1))+.015*np.sin(angle*2+rng.uniform(0,6,(n,1)))
            lift=np.sin(pi*t)**2*rng.uniform(.12,.78,(n,1))-.09
            lift[::14]*=2
            half=.00078*np.sin(pi*t)**.55+.00001
            ribbon=np.stack([shape(v-half,angle,lift),shape(v+half,angle,lift)],2)
            faces=[(i,i+1,i+3,i+2) for i in range(0,2*n*m,2) if (i//2)%m!=m-1]
            mesh(label+' | fine hairs',ribbon.reshape(-1,3),faces,mat)
    roll('Victory roll',[(-39,4,62,1,1),(-34,7,56,12,12),(-29,9,48,17,14),
        (-21,10,43,20,16),(-12,10,40,21,17),(-1,10,38,20,15.5),
        (8,8,39,17,15),(16,6,42,13,13),(20,4,46,7,9),(19,3,49,.5,.5)],silk,245)
    wave('Temple return',[(-24,-4,38,.3),(-33,5,49,10),(-37,13,61,11),
        (-41,14,73,10),(-51,12,81,10),(-58,10,77,9),(-58,9,69,7),
        (-52,8,65,6),(-46,6,68,4),(-47,3,74,2),(-51,0,75,.2)],
        (0,1,0),silk,.91,34)
    wave('Swept part',[(6,11,50,.2),(14,20,51,4),(21,20,54,6),(29,15,60,6.7),(34,9,68,5),(39,-4,76,4),(39,-19,86,.2)],(0,1,0),jet,.95,18)
    wave('Upper temple',[(10,5,45,.2),(17,12,48,5),(25,11,52,5),(32,4,60,6),(39,-10,74,5),(38,-26,80,.2)],(0,1,0),silk,.95,18)
    wave('Sweep around rose',[(8,16,51,.5),(24,12,59,7),(34,8,73,7),
         (37,0,88,7),(40,-18,96,6),(32,-35,108,.3)],(1,0,0),silk,.77,8)
    wave('Crown sweep',[(2,-5,42,.5),(20,-20,48,10),(28,-43,59,15),
        (31,-56,80,16),(33,-52,99,13),(30,-39,106,.2)],(1,0,0),silk,.88,10)
    wave('Crown wave',[(9,-23,50,.4),(-13,-40,51,13),(-25,-54,68,15),
        (-34,-59,81,15),(-28,-57,102,10),(-19,-40,110,.2)],(-1,0,0),jet,.88,10)
    wave('Combed back',[(8,-31,43,.2),(-3,-48,48,8),(4,-67,64,15),
        (11,-72,79,16),(14,-73,93,11),(23,-58,102,.3)],(0,-1,0),silk,.95,8)

    def coil(label,center,axis,radius,phase,hand,mat,threads=4):
        axis=unit(np.asarray(axis,float))
        lateral=unit(np.cross(axis,[0.,0.,1.]))
        vertical=np.cross(lateral,axis)
        t=np.linspace(0,1,16)
        theta=phase+hand*(rng.uniform(2.18,2.72)*pi*t+.44*np.sin(t*pi))
        rad=radius*np.interp(t,[0,.20,.48,.69,.88,1],[.38,.72,.62,.37,.17,.035])
        thick=radius*np.interp(t,[0,.11,.28,.49,.73,.89,1],[.015,.37,.49,.49,.39,.28,.018])
        lift=radius*(-.51+1.19*t+.25*np.sin(2*pi*t-.9)+.23*np.sin(theta+phase)-.45*t**7)
        side=np.outer(np.cos(theta)*rad,lateral)
        fall=np.outer(np.sin(theta)*rad,vertical)
        p=np.array(center)+side*rng.uniform(.74,1.13)+fall*rng.uniform(.87,1.12)+np.outer(lift,axis)
        wave(label,np.c_[p,thick],axis,mat,.91,threads+10)
        # Crossing locks follow the barrel at different pitches and fold
        # back under the preceding turn, leaving a soft hollow in shadow.
        for j in [-1,1]:
            s=np.sin(pi*t)
            q=p+(side*.38+fall*.2)*s[:,None]+np.outer(thick*j*.62,axis)
            q+=np.outer(thick*np.sin(6*t+phase)*.43,lateral)
            q[0]-=axis*radius*.3
            q[-1]-=axis*radius*.36
            wave(label+' | crossing lock',np.c_[q,thick*(.48+.1*j)],axis,
                 warm if j==1 else jet,.78,0,True)

    roll('Temple foundation',[(-63,1,76,1,1),(-56,0,80,9,11),(-46,-2,82,14,17),
        (-40,-5,80,15,16),(-34,-5,75,4,6)],jet,70)
    roll('Left cheek wave',[(-69,-27,134,1,1),(-64,-22,130,11,11),(-55,-16,126,13,12),
        (-47,-17,122,11,11),(-40,-20,123,4,6)],silk,103)
    roll('Left turned ends',[(-69,-20,155,2,2),(-63,-14,157,12,13),(-54,-13,154,14,16),
        (-44,-15,149,14,14),(-36,-15,150,11,12),(-30,-18,151,1,1)],warm,119)
    roll('Right brushed out wave',[(34,-18,127,1,1),(43,-17,126,12,12),(53,-11,128,14,15),
        (62,-15,132,12,15),(68,-18,135,7,9),(69,-19,138,1,1)],silk,112)
    roll('Right lower tuck',[(28,-19,149,1,1),(36,-13,152,10,10),(46,-13,157,13,14),
        (56,-14,157,13,14),(62,-16,154,9,11),(66,-21,147,1,1)],jet,98)
    # Individually turned, overlapping waves. The lower row is wider at
    # cheek level and then tucks under just above the shoulders.
    for i,(x,y,z,r,p,axis,turn) in enumerate([
        (-40,-19,94,16,1.2,(-.85,.5,0),1),
        (-42,-39,114,20,2.0,(-1,.08,.1),-1),
        (-52,-20,132,18,3.7,(-.48,.61,-.56),1),
        (-48,-42,144,18,1.1,(-1,0,.3),-1),
        (-54,-23,157,18,4.6,(-.58,.67,.59),-1),
        (-41,-28,170,15,2.7,(-.4,.85,.3),1),
        (39,-26,102,15,3.9,(1,.16,0),1),
        (46,-47,119,19,4.1,(1,-.06,-.12),-1),
        (51,-23,132,18,2.1,(.82,.51,.43),-1),
        (46,-43,149,20,1.1,(1,.04,.16),1),
        (49,-23,155,16,2.7,(.57,.69,-.59),1),
        (37,-31,168,15,4.0,(.35,.9,.21),-1),
        (-56,-31,144,14,5.9,(-.55,.78,.22),1),
        (56,-33,143,14,2.,(.51,.82,-.2),1),
        (-34,-22,149,14,3.8,(-.12,.98,.02),-1),
        (34,-22,147,13,2.4,(.08,.98,.16),1),
        (-48,-29,119,12,3.0,(-.15,.86,-.2),-1),
        (48,-28,121,12,2.4,(.24,.86,-.2),1),
        (-30,-62,103,24,3.0,(-.5,-.86,-.2),-1),
        (2,-70,110,25,2.7,(0,-1,0),1),
        (33,-68,101,22,4.4,(.48,-.85,-.1),-1),
        (-45,-65,133,21,.7,(-.54,-.81,.25),1),
        (-14,-79,136,20,3.2,(-.21,-1,0),-1),
        (16,-78,137,22,4.9,(.25,-1,.1),1),
        (49,-63,137,20,4.1,(.67,-.74,0),-1),
        (-41,-63,164,19,3.5,(-.65,-.72,.1),-1),
        (-8,-74,168,24,2.8,(-.12,-1,.31),1),
        (30,-68,166,21,.7,(.41,-.86,.29),-1)
    ]):
        coil('Marcel %02d'%(i+1),(x,y,z),axis,r,p,turn,(silk,warm,silk,jet)[i%4])

    wave('Left loose S',[(-40,-10,97,.1),(-53,-10,112,6),(-49,-8,126,5),(-58,-10,139,6),(-59,-11,152,6),(-48,-8,162,4),(-42,-15,160,.1)],(-1,0,0),silk,.85,15)
    wave('Right brush out',[(39,-17,100,.1),(45,-10,113,5),(57,-7,119,6),(62,-9,129,5),(54,-11,142,6),(46,-9,146,4),(47,-18,154,.1)],(1,0,0),warm,.85,15)
    wave('Left undercurl',[(-41,-19,135,.3),(-51,-10,143,6),(-57,-7,154,7),(-47,-6,162,7),(-37,-7,160,6),(-34,-8,152,4),(-39,-11,149,2),(-46,-14,150,.3)],(0,1,0),silk,.84,15)
    wave('Right undercurl',[(62,-16,131,.1),(59,-10,141,6),(49,-7,149,7),(39,-9,153,6),(38,-9,161,6),(46,-13,166,5),(53,-17,161,4),(51,-17,155,.1)],(0,1,0),jet,.84,16)
    # Pleated fabric petals with rolled lips and a tight spiral centre.
    normal=unit(np.array([.976,.213,-.038]))
    side=unit(np.cross(normal,[0.,0.,1.]))
    upright=np.cross(side,normal)
    root=np.array([42.,-20.,78.])
    ball('Rose calyx',root,(8,16,16),garnet)
    for row,(radius,count) in enumerate([(4,3),(8,4),(13,5),(18,6),(22,6)]):
        for j in range(count):
            v,u=np.meshgrid(np.linspace(-1,1,22),np.linspace(0,1,14))
            ang=(j+.34*row)*2*pi/count+4.45*v/count+.60*u
            r=radius*(.38+.62*u**1.5)*(1-.12*v*v+.035*np.sin(5*ang))
            h=2+(17-row*1.95)*u+3.3*np.sin(pi*u)-u*v*v*4+np.sin(ang*5)*u*.68
            petal=root+np.expand_dims(r*np.cos(ang),-1)*side+np.expand_dims(r*np.sin(ang),-1)*upright+h[:,:,None]*normal
            patch('Rose | silk petal',petal,garnet if row==0 else crimson)
            tube('Rose | rolled lip',petal[-1].tolist(),.32,edge,sides=5)
    t=np.linspace(0,1,56)
    centre=root+np.outer(18+2*t,normal)+np.outer(t*4*np.sin(t*10),side)+np.outer(t*4*np.cos(t*10),upright)
    tube('Rose | bud',centre.tolist(),1.15,crimson,sides=7)






