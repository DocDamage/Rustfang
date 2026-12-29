"""Fit Cairn's mail and cut panels, then build the cast and stitched hardware."""

import numpy as np

from anatomy import arm_surface
from mesh import TAU, axes, ellipsoid, grid_faces, lerp_profile, mesh, net, path, pipe, ring_set, rings, shell


def unit(v):
    return v/np.linalg.norm(v,axis=-1,keepdims=True)


def vest(fit,m):
    profile=fit['vest']
    liner=[(120.4,0,0,22.9,14.4),*profile]
    shell('Sewn coal cloth armhole backing',liner,m['liner'],'vest',steps=69,sides=82,power=.87)['GarmentCode panels']=', '.join(fit['vestPanels'])
    shade = [[],[],[]]
    rng = np.random.default_rng(60715)
    for row,z in enumerate(np.arange(125.6,174.19,1.22)):
        cx,d,w,r=lerp_profile(profile,np.clip(z,126,174))
        n=max(28,round((w+r)*np.pi/1.52))
        a=(np.arange(n)+(row%2)*.48)*TAU/n-np.pi
        vv=np.full_like(a,np.clip(z,126,174))
        p=rings(profile,vv,a,power=.87)
        radial=unit(np.c_[np.sin(a),np.cos(a),np.zeros_like(a)])
        p+= (.52+.15*np.sin(a*17+z)+.18*rng.random(n))[:,None]*radial
        p[:,2] += (z-np.clip(z,126,174))+.26*np.sin(8*a+z*.6)
        rr=1.5*np.sin(11*a)+1.12*np.sin(23*a+.3)+.85*np.sin(6*a+.64)
        center = abs(a) < .074+np.maximum(0,z-148)*.0128
        arms = (abs(abs(a)-np.pi/2) < .30+np.maximum(0,163-z)*.016) & (z>151)&(z<169)
        collar = (z>170) & (abs(a)<1.094) & (abs(a)>np.maximum(.22,(174-z)*.13))
        hole = ((abs(a+2.61)<.07)&(z<142)&(z>130)) | ((abs(a-2.44)<.07)&(z<137)&(z>130))
        broken = (z<132) & (rng.random(n)<.115)
        keep=(z>=127.+rr)&~center&~arms&~hole&~broken&~collar
        for x, theta, normal in zip(p[keep],a[keep],radial[keep]):
            tangent=np.array([np.cos(theta),-np.sin(theta),0])
            slope = (-1)**row*.58+rng.uniform(-.17,.17)
            tilted=np.cos(slope)*tangent+np.sin(slope)*normal
            upright=unit(np.array([0.,0.,1.])+.13*np.sin(theta*7+z)*tangent)
            shade[rng.choice(3,p=[.68,.27,.05])].append((x,upright,tilted))
    for label,group in zip(('steel','oldsteel','silver'),shade):
        center, vertical, tilted = np.transpose(np.asarray(group),(1,0,2))
        ring_set('Alternating four-in-one chain mail',center,vertical,tilted,.874,.763,.157,m[label],'vest',sides=9,tube=5)
    for s in [-1,1]:
        a=np.linspace(s*.35,s*1.79,48)
        z=171.0-2.3*abs(a)-1.4*np.sin(a)**2
        q=rings(profile,z,a,power=.87)
        outward=np.c_[np.sin(a),np.cos(a),np.zeros_like(a)]
        q+=.95*outward
        drape_chain('Shoulder mail border',q,1.43,1.1,.74,.18,m,'vest')


def drape_chain(name, q, spacing, long, short, gauge, m, part, panels=0):
    length=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
    distance=np.linspace(0,length[-1],max(3,round(length[-1]/spacing)))
    center=np.stack([np.interp(distance,length,axis) for axis in q.T],axis=-1)
    directions=unit(np.gradient(center,axis=0))
    horizontal,vertical=axes(directions)
    angle=np.arange(len(center))*np.pi/2+.19*np.sin(np.arange(len(center))*3.81)
    rotation=np.cos(angle[:,None])*horizontal+np.sin(angle[:,None])*vertical
    return ring_set(name,center,directions,rotation,long,short,gauge,m['steel'],part,
                    sides=13,tube=6,panels=panels)


def kilt_section(fit,z,a,layer='outer'):
    q=rings(fit[layer],z,a,power=.88 if layer=='outer' else .92)
    t=np.clip((122-z)/61,0,1)
    pleat= t**.57*(.93*np.sin(22*a+.06*z)+.48*np.cos(44*a+.03*z))
    pleat*=1-.49*np.exp(-(a/.30)**2)
    q[...,0]+=pleat*np.sin(a)
    q[...,1]+=pleat*np.cos(a)
    q[...,2]+=.28*pleat
    return q


def kilt(fit,m):
    theta=np.arange(224)[None,:]*TAU/224-np.pi
    for i,layer in enumerate(('inner','outer')):
        z=np.linspace(fit[layer][0][0],fit[layer][-1][0],52)[:,None]
        q=kilt_section(fit,z,theta,layer)
        drop=2.81*np.cos(2*theta+.11)+1.59*np.cos(9*theta+i*.65)+.8*np.cos(29*theta+.65)
        drop+=.92*np.cos(57*theta)+.67*np.sin(91*theta+.82)+.55*np.sin(14*theta+.1)
        for center,width,torn in [(-2.62,.041,5.4),(-1.42,.064,8.54),(-.666,.039,5.77),(.42,.072,6.33),
                                  (1.23,.057,6.05),(2.02,.032,8.91),(2.62,.087,2.23)]:
            drop+=torn*np.exp(-((theta-center-.131*i)/width)**2)
        q[...,2]-=drop*np.exp(-((z-z[0])/(12+2*i))**2)
        ob=net('Piled tartan overkilt' if i else 'Tartan underlap and broken hem',q,m['tartan'],'kilt',panels=.58)
        ob['GarmentCode panels']=', '.join(fit[layer+'Panels'])
        modifier=ob.modifiers.new('Selvedge and turned seam allowance','SOLIDIFY')
        modifier.thickness=.00175
        modifier.use_rim_only=True
        hem=q[0]
        for j in range(0,len(hem),2):
            p=hem[j]
            t=np.linspace(0,1,8)
            length=.85+1.51*(.5+.5*np.sin(j*9.78))
            f=p+np.c_[.34*np.sin(t*3+j)*t,.38*t*np.cos(j*5.07),-length*t]
            pipe('Frayed woven hem',f,.09*(1-.66*t),m['garnet' if j%3 else 'thread'],'kilt',sides=4,panels=.58)
    for sign in [-1,1]:
        t=np.linspace(0,1,66)[:,None]
        z=50.15+72*t
        a=np.linspace(-1,1,41)[None,:]
        theta=(0 if sign==1 else np.pi)+a*(.162+.103*np.sin(np.pi*t))
        q=kilt_section(fit,np.clip(z,61,121),theta)
        q[...,2]=z-(1.28+1.57*np.cos(a*14.2)+1.14*np.sin(a*51.0))*np.exp(-(t/.11)**2)
        q[...,1]+=sign*(1.14+.74*np.sin(a*11+t*3.1))
        uv=np.stack(np.broadcast_arrays(.49+a*.05,t),axis=-1)
        apron=net('Extended torn front apron' if sign>0 else 'Extended torn rear apron',q,m['tartan'],'kilt',closed=False,
                  panels=.64,uv=uv)
        apron['GarmentCode panel']=fit['fall']


def leather_fall(name,fit,a,span,z_bottom,m,code):
    t = np.linspace(0,1,30)[:,None]
    u = np.linspace(-1,1,12)[None,:]
    z = z_bottom+(121.7-z_bottom)*t
    theta = a+u*span*(.76+.24*t)
    q = kilt_section(fit,z,theta)
    q[...,0] += (1.1+.15*np.cos(u*3.1))*np.sin(theta)
    q[...,1] += (1.28+.17*np.cos(u*3.1))*np.cos(theta)
    q[...,2] -= .54*(1-u*u)*np.exp(-(t/.14)**2)
    ob=net(name,q,m['leather'],'tasset',closed=False,panels=.41)
    ob['GarmentCode panel']=code
    modifier=ob.modifiers.new('Heavy leather thickness','SOLIDIFY')
    modifier.thickness=.0024
    modifier.use_rim_only=True
    for j in [1,10]:
        qq=q[:,j]+.19*np.c_[np.sin(theta[:,j]),np.cos(theta[:,j]),np.zeros(len(q))]
        pipe('Weathered stitched leather edges',qq,.124,m['thread'],'tasset',sides=6,panels=.41)
    pipe('Bottom edge saddle stitch',q[1]+.19*np.c_[np.sin(theta[1]),np.cos(theta[1]),np.zeros(q.shape[1])],
         .119,m['thread'],'tasset',sides=6,panels=.41)
    for row in [2,11,21,27]:
        x,y,z0=q[row,5]+[.11*np.sin(a),.22*np.cos(a),0]
        ellipsoid('Set nickel stud',(x,y,z0),(.39,.57,.36),m['steel'],'tasset',sides=13)['panelDrape']=.41


def pattern_hardware(fit,m):
    p = [(116.96,0,-.09,23.9,15.86),(117.2,0,-.09,24.33,16.28),
         (120.3,0,-.22,24.5,16.36),(123.05,0,-.41,24.1,16.41),(123.4,0,-.43,23.57,15.95)]
    shell('Broad oxhide belt',p,m['leather'],'belt',power=.87,steps=19,sides=112)['GarmentCode panel']='Leather belt'
    theta = np.arange(81)*TAU/81
    for z in [117.4,122.98]:
        q=rings(p,np.full(81,z),theta,power=.87)
        q+=.18*np.c_[np.sin(theta),np.cos(theta),np.zeros_like(theta)]
        pipe('Belt finished welt',np.vstack([q,q[0]]),.16,m['thread'],'belt',sides=7)
    for a in np.arange(-3.0,3.1,.25):
        if abs(a)>.26:
            q=rings(p,np.array(120.7),np.array(a),power=.87)
            q += .28*np.array([np.sin(a),np.cos(a),0])
            ellipsoid('Wide belt stud',q,(.58,.64,.58),m['steel'],'belt',sides=14)
    for i in range(16):
        a=i*TAU/16
        z = [75.8,88,92,96,92,98,89,84][i%8]
        span = [.135,.107,.118,.093][i%4]
        leather_fall('Hanging leather tasset',fit,a,span,z,m,fit['tassets'][i%len(fit['tassets'])])
    rose(m)
    tracery(fit,m,1)
    tracery(fit,m,-1)
    for side in [-1,1]:
        for at in [side*.68,side*2.44]:
            q=rings(p,np.array(120.10),np.array(at),power=.87)
            q += 1.24*np.array([np.sin(at),np.cos(at),0])
            ring_set('Chain belt anchor',[q],[[0,0,1]],[[np.cos(at),-np.sin(at),0]],1.68,1.06,.24,m['silver'],'belt',sides=17,tube=7)
        for i in range(2):
            q=path([(side*13.32,14.96,119.25),(side*18.87,14.58,111-2.61*i),
                    (side*22.51,12.18,108-4.9*i),(side*25.55,5.51,106-5.1*i),
                    (side*25.04,-3.17,109-4.6*i),(side*23.24,-6.9,112-2.86*i),
                    (side*16.23,-14.02,119.36)],83)
            drape_chain('Doubled belt curb chain',q,2.31,1.51,.94,.243,m,'hipchains')
    for i in range(2):
        q=path([(-14.97,-14.87,118.9),(-8.32,-17.2,114.4-2.92*i),(0,-18.52,112.6-3.5*i),
                (8.32,-17.2,114.4-2.92*i),(14.97,-14.87,118.9)],63)
        drape_chain('Hanging rear waist chain',q,2.01,1.29,.81,.224,m,'hipchains')


def rose(m):
    center=np.array([0,17.2,119.05])
    ellipsoid('Cast buckle black backing',center,(5.88,1.2,5.93),m['oldsteel'],'belt',sides=40)
    ellipsoid('Oxblood enamel inlay',center+[0,1.09,0],(4.72,.29,4.72),m['garnet'],'belt',sides=37)
    for rad,thick in [(5.75,.22),(5.18,.14),(4.79,.115),(1.04,.16)]:
        ring_set('Rose window buckle beading',[center+[0,1.35,0]],[[1,0,0]],[[0,0,1]],rad,rad,thick,m['silver'],'belt',sides=56,tube=7)
    for i in range(8):
        a=i*TAU/8
        u=np.linspace(0,1,35)
        r=1.05+3.34*np.sin(np.pi*u)**.79
        angle=a+.299*np.sin(TAU*u)*np.sin(np.pi*u)**.64
        p=center+np.c_[r*np.sin(angle),np.zeros_like(r)+1.45,r*np.cos(angle)]
        pipe('Cast petal filigree',p,.148,m['bronze'],'belt',sides=8)


def tracery(fit,m,side):
    def plaque(points):
        q=path(points,51)
        angle=(0 if side==1 else np.pi)+q[:,0]/.315/100
        surface=kilt_section(fit,np.clip(q[:,2],61,121),angle)
        q[:,1]=surface[:,1]+side*(2.05+.09*np.cos(q[:,0]))
        return q

    edges=[[(0,0,57.9),(-4.03,0,66.4),(-5.03,0,86.2),(-4.19,0,96.8),(0,0,104.2),
            (4.19,0,96.8),(5.03,0,86.2),(4.03,0,66.4),(0,0,57.9)],
           [(0,0,60.7),(-3.08,0,67),(-4.15,0,86),(-3.37,0,95.4),(0,0,102),
            (3.37,0,95.4),(4.15,0,86),(3.08,0,67),(0,0,60.7)],
           [(0,0,64),(0,0,75),(0,0,88),(0,0,104.5)],
           [(-4.36,0,73.7),(-2.47,0,74.9),(0,0,72.8),(2.47,0,74.9),(4.36,0,73.7)]]
    for s in [-1,1]:
        edges += [[(s*.23,0,69.4),(s*.25,0,83),(s*1.57,0,88.06),(s*2.6,0,85.2),(s*2.65,0,71.1)],
                  [(s*4.46,0,86.0),(s*3.23,0,88.1),(s*1.62,0,93.5),(s*2.62,0,96.7),(0,0,100.9)]]
    for i,edge in enumerate(edges):
        pipe('Cast gothic lancet on leather apron',plaque(edge),.230 if i==0 else .153,
             m['bronze' if i%2 else 'silver'],'kilt',sides=7,panels=.64)


def buckle(center, width, height, m, part, angle=0, side=1):
    x,y,z=center
    center=np.array(center)
    a=np.array([np.cos(angle),-np.sin(angle),0])
    b=np.array([0,0,1])
    u=np.arange(45)*TAU/45
    q=(center+a*(np.sign(np.sin(u))*abs(np.sin(u))**.37*width/2)[:,None]
       +b*(np.sign(np.cos(u))*abs(np.cos(u))**.37*height/2)[:,None])
    pipe('Rounded rectangular buckle',np.vstack([q,q[0]]),.247,m['bronze'],part,sides=8)
    pipe('Buckle pin',np.array([center-b*height*.49,center+b*height*.16]),.158,m['steel'],part,sides=7)


def cuffs(m):
    for side in [-1,1]:
        z=np.linspace(105.4,117.9,28)[:,None]
        a=np.arange(72)[None,:]*TAU/72-np.pi
        q=arm_surface(np.maximum(108.3,z),a)
        q[...,0]+= .51*np.sin(a)
        q[...,1]+= .51*np.cos(a)
        q[...,0]*=side
        q[...,2]=z
        net('Wide studded wrist bracer',q,m['leather'],'cuff',caps=True,reverse=side<0)['GarmentCode panel']='Wrist cuff'
        for z0 in [106.04,109.81,114.13,117.31]:
            level=arm_surface(np.full(73,max(108.3,z0)),np.linspace(-np.pi,np.pi,73))
            u=np.linspace(-np.pi,np.pi,73)
            level[:,0]=side*(level[:,0]+.56*np.sin(u))
            level[:,1]+=.56*np.cos(u)
            level[:,2]=z0
            pipe('Wrist cuff bound edge',level,.194,m['boot'],'cuff',sides=8)
        for z0 in [107.6,112.0,115.93]:
            for u in np.arange(12)*TAU/12:
                p=arm_surface(np.array(max(z0,108.3)),np.array(u))
                p+=np.array([.64*np.sin(u),.64*np.cos(u),0])
                p[0]*=side
                p[2]=z0
                ellipsoid('Glazed cuff rivet',p,(.5,.52,.52),m['steel'],'cuff',sides=12)


BOOT = [(1.5,22.1,3.18,9.07,17.84),(4.12,22.3,3.38,9.62,18.2),(5.62,22.1,3.42,9.41,17.62),
        (7.19,21.93,2.46,9.08,16.68),(9.29,21.81,.86,8.49,14.91),(12.28,21.31,-2.1,7.69,12.56),
        (15.42,21.02,-4.85,7.04,9.81),(18.2,20.98,-4.68,6.34,8.18),(22.41,20.85,-4.17,6.47,7.52),
        (28.12,20.68,-3.63,7.48,8.25),(32.18,20.63,-3.41,8.04,8.86),(34.43,20.37,-3.39,8.38,8.98)]


def boots(fit,m):
    for side in [-1,1]:
        sock=shell('Wrinkled charcoal trouser leg',fit['trousers'],m['trouser'],'trouser',
                   side=side,steps=85,sides=75,drape=1.48,power=.87)
        sock['GarmentCode panels']=', '.join(fit['legPanels'][:2] if side==1 else fit['legPanels'][2:])
        sole=[(0,22.25,3.10,9.24,17.92),(1.2,22.27,3.28,9.55,18.21),(2.86,22.31,3.52,9.69,18.47),
              (4.28,22.19,3.52,9.77,18.49),(5.06,22.22,3.54,9.61,18.14)]
        shell('Leather and rubber double outsole',sole,m['rubber'],'sole',side=side,steps=21,sides=74,power=.71)
        shell('Collapsed and creased engineering boot',BOOT,m['boot'],'boot',side=side,steps=72,sides=85,power=.81,drape=.28)
        for angle in np.arange(48)*TAU/48:
            p=rings(sole,np.array(3.98),np.array(angle),power=.71)
            p[0]*=side
            ellipsoid('Hand-welt outsole stitch',p,(.186,.179,.16),m['thread'],'sole',sides=10)
        for i in range(17):
            angle=i*TAU/17
            p=rings(sole,np.array(1.38),np.array(angle),power=.71)
            p[0]*=side
            ellipsoid('Heavy tread lug',p,(1.46,1.46,.94),m['rubber'],'sole',sides=13)
        for z in [22.48,28.53,33.46]:
            angles=np.linspace(-np.pi,np.pi,81)
            bottom=z-(2.31 if z<33 else 1.01)
            top=z+(2.31 if z<33 else 1.01)
            zz=np.linspace(bottom,top,17)[:,None]
            a=angles[:-1][None,:]
            q=rings(BOOT,zz,a,power=.88)
            q[...,0]=side*(q[...,0]+.55*np.sin(a))
            q[...,1]+=.58*np.cos(a)
            net('Wrapped boot shaft leather strap',q,m['leather'],'boot',caps=True,reverse=side<0)['GarmentCode panel']='Boot shaft wrap'
            for z0 in [bottom+.28,top-.28]:
                p=rings(BOOT,np.full(81,z0),angles,power=.88)
                p[:,0]=side*(p[:,0]+.63*np.sin(angles))
                p[:,1]+=.64*np.cos(angles)
                pipe('Boot shaft strap edge stitch',p,.116,m['thread'],'boot',sides=6)
            if z < 33:
                a0=.64
                center=rings(BOOT,np.array(z),np.array(a0),power=.88)
                center+=np.array([.88*np.sin(a0),.91*np.cos(a0),0])
                center[0]*=side
                buckle(center,4.75,3.64,m,'boot',angle=side*a0)
        a=np.linspace(-1.28,1.34,58)[None,:]
        t=np.linspace(-1,1,12)[:,None]
        z=11.8+1.86*t+2.54*np.sin(a*.92)
        q=rings(BOOT,z,a,power=.81)
        q[...,0]=side*(q[...,0]+.39*np.sin(a))
        q[...,1]+=.47*np.cos(a)
        strap=net('Fitted diagonal instep strap',q,m['leather'],'boot',closed=False,reverse=side<0)
        strap['GarmentCode panel']='Boot instep wrap'
        mod=strap.modifiers.new('Folded instep leather edge','SOLIDIFY')
        mod.thickness=.0027
        mod.use_rim_only=True
        for row in [1,-2]:
            pipe('Instep strap edge stitch',q[row]+[0,.095,.01],.098,m['thread'],'boot',sides=6)
        center=q[6,41]+[0,.62,.12]
        buckle(center,4.72,3.15,m,'boot',angle=side*.71)
        for i in range(3):
            a=np.linspace(-1.0,1.0,54)
            z=np.full_like(a,6.91+i*.98)+.12*np.cos(a*4.2+i)
            q=rings(BOOT,z,a,power=.81)
            q[:,0]=side*(q[:,0]+.115*np.sin(a))
            q[:,1]+=.24*np.cos(a)
            pipe('Burnished toe cap seam',q,.117,m['thread' if i==0 else 'leather'],'boot',sides=6)


def build(fit,m):
    vest(fit,m)
    kilt(fit,m)
    pattern_hardware(fit,m)
    cuffs(m)
    boots(fit,m)
