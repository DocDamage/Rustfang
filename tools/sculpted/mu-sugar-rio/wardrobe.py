"""Fitted GarmentCode panels, slash-cut fringe and stage hardware."""

import numpy as np

from anatomy import arm_surface
from mesh import TAU, axes, ellipsoid, lerp_profile, net, path, pipe, ring_set, rings, shell


def vest_panel(fit,a,z):
    q=rings(fit['vest'],z,a,power=.915,drape=.22)
    q[...,1]+=.37*np.maximum(0,np.cos(a))*np.exp(-((z-140)/11.3)**2)
    return q


def front_depth(fit,x,z):
    _,d,w,r=np.moveaxis(lerp_profile(fit['vest'],z),-1,0)
    return d+r*np.maximum(0,1-(abs(x)/w)**(2/.915))**(.915/2)


def fringe(name,roots,lengths,m,side=1,short=False):
    rng=np.random.default_rng(292+side+(11 if short else 0))
    for i,(start,length) in enumerate(zip(roots,lengths)):
        t=np.linspace(0,1,29)
        front_hem=(not short and start[1]>.5)
        dx=(.63 if short else 8.3 if front_hem else 2.8)*side
        wave=np.sin(t*6.8+i*.6)-np.sin(i*.6)
        p=np.asarray(start)+np.c_[
            t*dx+rng.uniform(.16,.49)*wave*t+rng.uniform(-.66,.51)*t,
            (.72*np.sin(5*t+.33*i)*t)+(.42 if short else 2.8 if front_hem else -2.1)*t,
            -length*t]
        a,b=axes(np.gradient(p,axis=0))
        angle=t*1.7+i*.48
        v=a*np.cos(angle[:,None])+b*np.sin(angle[:,None])
        w=np.cross(v,np.gradient(p,axis=0))
        w/=np.linalg.norm(w,axis=1,keepdims=True)
        signs=np.array([[-1,-1],[1,-1],[1,1],[-1,1]])
        width=rng.uniform(.134,.219)*(1-.61*t**6)
        q=p[:,None,:]+width[:,None,None]*signs[None,:,0,None]*v[:,None,:]+.059*signs[None,:,1,None]*w[:,None,:]
        ob=net(name,q,m['teal' if i%6 else 'bandana'],'fringe',caps=True)
        ob['fringeRoot']=float(start[2])
        ob['GarmentCode panel']='Slash-cut fringe carrier'


def vest(fit,m):
    t=np.linspace(0,1,67)[:,None]
    u=np.linspace(0,1,103)[None,:]
    for side in (-1,1):
        opening=.91-.48*t**.79+.04*np.sin(t*TAU)
        a=opening+(np.pi-opening)*u
        high=158.53-16.5*np.exp(-((a-1.58)/.31)**2)-2.14*np.sin(a)**2
        low=103.6+5.02*np.maximum(0,np.cos(a))**1.07+1.12*np.sin(2*a)
        z=low+(high-low)*t
        q=vest_panel(fit,a,z)
        q[...,0]*=side
        group=fit['vestPanels'][0:3] if side==1 else fit['vestPanels'][3:6]
        panel=net('Tailored open turquoise leather vest',q,m['teal'],'vest',closed=False,reverse=side<0)
        panel['GarmentCode panels']=', '.join(group[:2])
        solid=panel.modifiers.new('Turned leather hem thickness','SOLIDIFY')
        solid.thickness=.0019
        for name,edge in [('Front opening',q[:,0]),('Piped shoulder and armhole',q[-1]),('Double turn hem',q[0])]:
            pipe(name,edge,.129,m['lining'],'vest',sides=8)
            pipe('Topstitch on '+name,edge+[0,.09,.15],.054,m['thread'],'vest',sides=6)
        t2=np.linspace(0,1,58)[:,None]
        u2=np.linspace(0,1,28)[None,:]
        z2=135.6+t2*23.06
        inner=8.25-3.51*t2+.32*np.sin(t2*np.pi)
        width=np.interp(t2[:,0],[0,.15,.37,.55,.58,.64,.79,1],[.42,3.23,7.22,10.4,8.8,11.15,6.2,1.18])[:,None]
        x=side*(inner+width*u2)
        d=front_depth(fit,x,z2)+.39+.42*np.sin(u2*np.pi)**1.6
        lapel=np.stack(np.broadcast_arrays(x,d,z2),-1)
        net('Folded notched lapel',lapel,m['teal'],'vest',closed=False,reverse=side<0)['GarmentCode panel']=group[2]
        for edge in (lapel[:,0],lapel[:,-1]):
            pipe('Burnished lapel binding',edge+[0,.053,0],.146,m['lining'],'vest',sides=8)
            pipe('Lapel edge stitches',edge+[0,.147,0],.051,m['thread'],'vest',sides=6)
        for row in range(11,53,5):
            for col in (4,13,23):
                if row<24 and col==13:
                    continue
                p=lapel[row,col]+[0,.09,0]
                ellipsoid('Pyramid-cap lapel rivet',p,(.265,.169,.264),m['silver'],'vest',sides=11)
        t3=np.linspace(.05,.94,16)
        source=lapel[np.minimum(46,(7+43*t3).astype(int)),-2].copy()
        source[:,0]+=side*(.15+.16*np.sin(t3*7))
        fringe('Short lapel fringe',source,11.8+13.8*t3+1.41*np.sin(t3*TAU*2.1),m,side=side,short=True)
        a3=np.linspace(1.00,np.pi-.047,27)
        z3=103.65+5.05*np.maximum(0,np.cos(a3))**1.07+1.13*np.sin(2*a3)
        source=vest_panel(fit,a3,z3)
        source[:,0]=side*(source[:,0]+1.22*np.sin(a3))
        source[:,1]-=.86
        fringe('Long hem fringe',source,40.3+7*np.sin(a3*.92)+2.1*np.sin(9*a3)+1.35*np.cos(29*a3),m,side=side)
        a4=np.linspace(1.83,np.pi-.068,23)
        z4=142.3+4.13*np.sin(a4)
        source=vest_panel(fit,a4,z4)
        source[:,0]*=side
        source[:,1]-=.31
        fringe('Back yoke fringe',source,22.1+7.25*np.sin(a4*.97)+1.22*np.cos(13*a4),m,side=side,short=True)


def trousers(fit,m):
    qhip=[(92.57,0,-1.39,16.93,9.42),(96.16,0,-1.49,17.44,9.70),
          (100.6,0,-1.17,16.4,9.87),(104.8,0,-.86,14.74,9.82),(108.19,0,-.75,14.55,9.72)]
    a=np.linspace(-np.pi,np.pi,128,endpoint=False)[None,:]
    for side in (-1,1):
        t=np.linspace(0,1,119)[:,None]
        top=108.19-15.74*np.maximum(0,-np.sin(a))**.72
        z=25.2+(top-25.2)*t
        q=rings(fit['trousers'],z.clip(max=fit['trousers'][-1][0]),a,power=.91)
        hip_blend=np.clip((t-.73)/.27,0,1)
        hip_blend=hip_blend*hip_blend*(3-2*hip_blend)
        hip_x=(14.55+2.3*np.sin(np.pi*t)**.79)*np.maximum(0,np.sin(a))**.86
        hip_d=-.75+(9.72+.39*np.sin(np.pi*t))*np.sign(np.cos(a))*abs(np.cos(a))**.86
        q[...,0]=q[...,0]*(1-hip_blend)+hip_x*hip_blend
        q[...,1]=q[...,1]*(1-hip_blend)+hip_d*hip_blend
        q[...,2]=z
        a2=a+.083*np.sin(z*.33)
        fold=(.26*np.sin(20*a2+.298*z)+.20*np.sin(9*a2-.62*z))*(
            .37+.86*np.exp(-((z-54)/8.4)**2)+.47*np.exp(-((z-30)/4.4)**2))
        q[...,0]=side*(q[...,0]+fold*np.sin(a)*(1-hip_blend))
        q[...,1]+=fold*np.cos(a)*(1-hip_blend)
        u=np.broadcast_to(np.arange(a.shape[1])/a.shape[1],z.shape)
        v=(z-25.2)/(108.19-25.2)
        ob=net('Tapered tiger twill leg',q,m['tiger'],'trouser',uv=np.stack((u,v),-1),reverse=side<0)
        ob['GarmentCode panels']=', '.join(fit['legPanels'][:2] if side==1 else fit['legPanels'][2:])
        for i in [31,96]:
            p=q[:101,i]
            pipe('Press seam on tiger twill',p+[side*(.055 if i==96 else -.055),0,0],
                 .067,m['black'],'trouser',sides=6)
        arc=path([(side*.43,9.11,99.7),(side*4.64,9.05,98.8),(side*8.71,8.68,100.52),
                  (side*10.9,7.16,102.4),(side*14.43,4.82,104.91)],41)
        pipe('Scoop pocket seam',arc,.118,m['black'],'hip',sides=7)
    z=np.linspace(104.53,108.73,26)[:,None]
    belt=rings(qhip,z.clip(max=qhip[-1][0]),a,power=.86)
    belt[...,2]=z
    belt[...,0]+=.52*np.sin(a)
    belt[...,1]+=.53*np.cos(a)
    net('Wide black leather belt',belt,m['black'],'belt',caps=True)['GarmentCode panel']='Leather waistband'
    for z0 in (104.83,108.42):
        b= rings(qhip,np.full(121,min(z0,qhip[-1][0])),np.linspace(-np.pi,np.pi,121),power=.86)
        b+=np.c_[.55*np.sin(np.linspace(-np.pi,np.pi,121)),.59*np.cos(np.linspace(-np.pi,np.pi,121)),np.full(121,z0-min(z0,qhip[-1][0]))]
        pipe('Waxed belt hem',b,.098,m['sole'],'belt',sides=8)
    a0=np.linspace(0,TAU,79)
    x=3.19*np.sign(np.sin(a0))*abs(np.sin(a0))**.53
    z=106.62+2.6*np.sign(np.cos(a0))*abs(np.cos(a0))**.55
    d=10.35-.51*(x/3)**2
    pipe('Rounded chrome buckle',np.c_[x,d,z],.369,m['silver'],'belt',sides=11)
    pipe('Buckle pin',path([(-2.99,10.39,106.71),(-.51,10.63,106.42),(1.32,10.49,106.58)],31),
         .154,m['steel'],'belt',sides=8)
    for i in (-1,1):
        necklace('Belt chain shallow',[(i*.4,11.46,104.66),(i*4.3,11.24,99.01),(i*9.22,10.11,97.21),
                                      (i*14.68,8.16,99.31),(i*15.46,5.29,105.14)],.61,'hip',m,25)
        necklace('Belt chain deep',[(i*.26,11.63,104.4),(i*5.32,11.12,94.86),(i*9.57,11.12,90.77),
                                   (i*14.33,9.27,94.99),(i*15.71,6.94,102.94)],.68,'hip',m,31)


def necklace(name,points,radius,part,m,n,gold=False):
    q=path(points,121)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    t=np.interp(np.linspace(0,s[-1],n),s,np.arange(len(s))).astype(int)
    tangent=np.gradient(q,axis=0)[t]
    tangent/=np.linalg.norm(tangent,axis=1,keepdims=True)
    a,b=axes(tangent)
    turn=np.arange(n)*np.pi/2+.17*np.sin(np.arange(n)*.96)
    axis=a*np.cos(turn[:,None])+b*np.sin(turn[:,None])
    ring_set(name,q[t],tangent,axis,radius,.66*radius,.138*radius,
             m['bronze' if gold else 'silver'],part,sides=12,tube=6)


def jewelry(m):
    for i,(end,depth) in enumerate([(147.58,9.59),(143.69,11.45),(140.05,12.34)]):
        necklace('Layered chest chain '+str(i+1),[(-4.2,2.57,156.01),(-4.64,7.19,151.63-i*1.84),
                 (-2.81,depth-.34,end+1.05),(.11,depth,end),(3.29,depth-.29,end+1.84),
                 (4.66,7.19,151.99-i*1.71),(4.25,2.48,156.09)],.259+.057*i,'vest',m,48+i*4,gold=i==0)
    a=np.arange(17)*TAU/16
    r=np.where(np.arange(17)%2,1.10,2.39)
    star=np.c_[r*np.sin(a),np.full_like(a,12.48),139.1+r*np.cos(a)]
    pipe('Silver star pendant',star,.132,m['silver'],'vest',sides=8)
    faces=[(0,i+1,(i+1)%16+1) for i in range(16)]
    from mesh import mesh
    mesh('Raised facets on star pendant',np.vstack(([0,12.79,139.1],star[:-1])),faces,m['steel'],'vest')
    for side in (-1,1):
        a=np.linspace(-np.pi,np.pi,85,endpoint=False)[None,:]
        for part,name,low,high,material in [
            ('cuff','Studded black leather gauntlet',98.9,107.28,'black'),
            ('armlet','Hammered silver upper arm band',138.34,140.94,'steel'),
        ]:
            z=np.linspace(low,high,27)[:,None]-.34*np.sin(a)*side
            q=arm_surface(z,a)
            q[...,0]=side*(q[...,0]+.39*np.sin(a))
            q[...,1]+=.39*np.cos(a)
            band=net(name,q,m[material],part,caps=True,reverse=side<0)
            if part=='cuff':
                band['GarmentCode panel']='Leather gauntlet'
            for i in [0,8,17,26] if part=='cuff' else [1,25]:
                row=np.r_[q[i],q[i,:1]].copy()
                row[:,1]+=.044
                pipe('Raised cuff edge' if part=='cuff' else 'Polished arm band edge',row,.15,
                     m['sole' if part=='cuff' else 'silver'],part,sides=8)
            if part=='cuff':
                for i in (3,12,21):
                    for j in range(0,85,7):
                        p=q[i,j].copy()
                        p+=[side*.18*np.sin(a[0,j]),.18*np.cos(a[0,j]),0]
                        ellipsoid('Rounded steel gauntlet rivet',p,(.41,.41,.42),m['silver'],'cuff',sides=12)


def boots(fit,m):
    a=np.linspace(-np.pi,np.pi,104,endpoint=False)[None,:]
    b=fit['boot']
    for side in (-1,1):
        z=np.linspace(b[0][0],b[-1][0],95)[:,None]
        q=rings(b,z,a,power=.79)
        flex=np.maximum(0,np.cos(a))**.46*np.exp(-((z-15.9)/7.1)**2)
        fold=.69*flex*np.sin(z*1.94+2.8*np.sin(a))+.16*np.cos(z*.99-7.3*a)
        q[...,0]=side*(q[...,0]+.51*fold*np.sin(a))
        q[...,1]+=.57*fold*np.cos(a)
        q[...,2]-=(z/b[-1][0])**10*(2.17*abs(np.cos(a)))+.22*fold
        q[...,2]+=np.maximum(-np.cos(a),0)**2*2.65*np.exp(-((z-b[0][0])/4.84)**2)
        ob=net('Fuchsia leather shaft and vamp',q,m['pink'],'boot',caps=True,reverse=side<0)
        ob['GarmentCode panels']=', '.join(fit['bootPanels'][:2] if side==1 else fit['bootPanels'][2:])
        for i in [0,-2]:
            p=np.r_[q[i],q[i,:1]]
            pipe('Leather shaft rolled edge' if i else 'Stitched pink welt',p,.117,
                 m['boot_edge'] if i else m['sole'],'boot' if i else 'sole',sides=8)
        for k in [18,30,48,81]:
            p=q[37:,k].copy()
            p[:,1]+=.1*np.cos(a[0,k])
            p[:,0]+=.09*side*np.sin(a[0,k])
            pipe('Shaped shaft panel seam',p,.084,m['boot_edge'],'boot',sides=6)
        t=np.linspace(0,1,14)[:,None]
        sole=rings(b,2.23+t*1.09,a,power=.74)
        sole[...,0]=side*(sole[...,0]+.11*np.sin(a))
        sole[...,1]+=.16*np.cos(a)
        sole[...,2]=.53+1.83*t+np.maximum(-np.cos(a),0)**1.3*3.91
        net('Thin welted outsole with raised arch',sole,m['sole'],'sole',caps=True,reverse=side<0)
        heel=[(.022,18.72,-6.23,3.45,3.71),(1.2,18.73,-6.12,3.56,3.74),
              (3.2,18.79,-6.0,3.82,3.94),(5.58,18.89,-5.88,4.08,4.21),(6.94,18.9,-5.78,4.19,4.38)]
        shell('Stacked heel with bevelled edges',heel,m['sole'],'sole',side=side,power=.49,sides=43,steps=35)


def build(fit,m):
    vest(fit,m)
    trousers(fit,m)
    boots(fit,m)
    jewelry(m)
