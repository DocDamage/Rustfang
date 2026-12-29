"""RF007A. Bent raffia, charcoal grosgrain and salt-and-pepper finger waves."""
def garden_hat():
    global part
    prior=part
    part='head'
    fibre=mat('Straw gold','D6A15F',.73)
    twill=mat('Braided edge','A47039',.7)
    pale=mat('Straw core','EEC98F',.69)
    ribbon=mat('Charcoal ribbon','343226',.64)
    pewter=mat('Patina','887351',.41,.59)
    black=mat('Dark waves','211B1A',.56)
    ash=mat('Graying','413937',.62)
    gray=mat('Silver','807673',.64)
    for m in [black,ash,fibre]:
        nt=m.node_tree
        sh=nt.nodes.get('Principled BSDF')
        noise=nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=67;noise.inputs['Detail'].default_value=4
        bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.44;bump.inputs['Distance'].default_value=.00093
        nt.links.new(noise.outputs[0],bump.inputs['Height']);nt.links.new(bump.outputs[0],sh.inputs['Normal'])
    rng=np.random.default_rng(711)
    def weave(a,r,h):
        return np.stack([r*np.sin(a),-3+.897*r*np.cos(a)-.442*h,99-.442*r*np.cos(a)-.897*h],-1)
    a=np.arange(88)*pi/44
    t=np.linspace(0,1,46)[:,None]
    u=-12*t*t+3*np.sin(a*3+.71)*t*t+1.7*np.cos(a*6+.81)*t
    rad=47+61*t
    brim=weave(a,rad,u)
    # Close across the turned rim, avoiding a disk filling the face opening.
    net('Wide straw brim',np.concatenate([brim,weave(a,rad,u-2.88)[::-1]],axis=0),fibre)
    for k in range(4,46,3):
        q=brim[k]
        tube('Raffia round',np.vstack([q,q[0]]),.57,twill if k%2 else pale,5)
    tube('Rolled edge',np.vstack([brim[-1],brim[-1,0]]),1.82,pale,8)
    h=np.linspace(0,69,50)[:,None]
    rad=np.interp(h,[0,15,35,47,53,60,66,69],[60,59,57,54,50,43,31,1])
    dome=weave(a,rad+.38*np.sin(h*2.58),h)
    net('Raffia dome',dome,fibre)
    for k in range(17,49,3):
        q=weave(a,rad[k]+.4,h[k]);tube('Crown weave',np.vstack([q,q[0]]),.74,pale if k%2 else twill,5)
    band=weave(a,rad[:16]+1.38,h[:16])
    net('Garden hat band',band,ribbon)
    for q in [band[0],band[-1]]:tube('Band piping',np.vstack([q,q[0]]),1.1,ribbon,6)
    for k in (0,1.55,3.14,4.72):
        q=weave(k+np.array([-.165,.165,.165,-.165,-.165]),np.array([63,63,61,61,63]),np.array([1,1,20,20,1]))
        tube('Keeper',q,1.32,pewter)
    ball('Nape',(0,-42,146),(49,36,30),black)
    for s in [-1,1]:
        for j in range(12):
            t=np.linspace(0,1,24)
            q=np.c_[s*(24+28*np.sin(t*1.9)+.38*j-3.3*np.sin(t*7)),35-j*3-14*t,75+j*.6+47*t]
            tube('Brow wave',q,3.7-t*1.7,ash if j%4==0 else black,8)
    for k in range(73):
        a=1.16+(k+.5)*3.96/73
        t=np.linspace(0,1,24)
        length=rng.uniform(32,45)+10*(k%3)
        z0=104-23*np.cos(a)+rng.uniform(-4,5)
        phase=t*10.3+k*1.21
        r=48+8*np.sin(t*2.6)+6*(2-k%3)+4*np.cos(phase)
        z=z0+length*t+4*np.sin(phase+1)
        d=np.clip((z-97+20*np.cos(a))/32,0,1)
        r=np.minimum(r,47+27*d)
        p=np.c_[r*np.sin(a)+5.7*np.sin(phase)*np.cos(a),r*np.cos(a)-4-11*t-5.7*np.sin(phase)*np.sin(a),z]
        v=6.8+np.sin(phase)-4.8*t**12
        tube('Curl',p,v,ash if k%4==0 else black,8)
        for j in range(2):
            angle=a+.6*np.sin(phase)+j*1.05-.52
            q=p+np.c_[v*np.sin(angle),v*np.cos(angle),1.1*np.sin(phase)]
            tube('Grey hair',q,.17+.39*np.sin(pi*t),gray if (k+3*j)%5==0 else ash,4)
    part=prior
garden_hat()

