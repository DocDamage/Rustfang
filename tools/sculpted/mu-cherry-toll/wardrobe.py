"""Set Cherry's GarmentCode cuts on her rest sculpt and assemble the stage details."""
import numpy as np

from anatomy import trunk
from mesh import TAU, ellipsoid, lerp_profile, mesh, net, path, pipe, ring_set, rings, shell


def jacket_surface(profile,z,a,allowance=0):
    x,d,y=np.moveaxis(rings(profile,z,a,power=.92),-1,0)
    front=np.maximum(0,np.cos(a))
    tuck=.31*np.sin(4*a-.63*z)+.19*np.cos(8*a+.52*z)+.17*np.cos(3*a-1.03*z)
    tuck*=.50+.50*np.cos((z-124)*.089)**2
    d+=front*.46*np.exp(-((z-133.35)/4.5)**2)
    return np.stack((x+(tuck+allowance)*np.sin(a),d+(tuck+allowance)*np.cos(a),y),-1)


def chest_depth(profile,x,z,forward):
    _,_,r,_=np.moveaxis(lerp_profile(profile,z),-1,0)
    a=np.arcsin(np.clip(x/r,-.98,.98))
    if not forward:
        a=np.pi-a
    return jacket_surface(profile,z,a,.13)[...,1]


def cherries(profile,m,forward=False):
    center,h,k=(9.5,137.48,.43) if forward else (0,134.0,1.0)
    sign=1 if forward else -1

    def shape(x,z,lift=.05):
        xx,zz=np.broadcast_arrays(center+k*x,h+k*z)
        depth=chest_depth(profile,xx,zz,forward)+sign*lift
        return np.stack((xx,depth,zz),axis=-1)

    for side in (-1,1):
        a=np.linspace(0,TAU,65)[None,:]
        r=np.linspace(.014,1,23)[:,None]
        x=3.92*side+3.56*r*np.cos(a)*(1-.13*np.sin(a))
        z=-.19+3.28*r*np.sin(a)-.30*r**3*np.maximum(0,np.sin(a))*np.cos(a*2)
        q=shape(x,z,.105+.12*(1-r))
        net('Raised satin-stitched cherry fruit',q[:,:-1],m['embroidery'],'jacket',caps=True,reverse=not forward)
        pipe('Cream cherry patch perimeter',q[-1],.097*k,m['ivory'],'jacket',sides=8)
        stem=path([(side*3.59,0,1.95),(side*2.72,0,4.31),(side*1.83,0,6.11),(0,0,8.55)],52)
        pipe('Stitched stem',shape(stem[:,0],stem[:,2],.25),.17*k,m['sun'],'jacket',sides=9)
        t=np.linspace(0,1,46)[:,None]
        u=np.linspace(-1,1,25)[None,:]
        x=side*(.29+6.8*t)
        z=8.31-2.57*t+1.25*np.sin(t*np.pi)**.87*u
        leaf=shape(x,z,.18+.22*(1-u*u)*np.sin(t*np.pi))
        net('Olive thread leaf of cherry patch',leaf,m['green'],'jacket',closed=False,reverse=(side<0)==forward)
        for line in [leaf[:,0],leaf[:,-1],leaf[:,12]]:
            pipe('Contrasting satin leaf stitch',line,.074*k,m['leafLight'],'jacket',sides=7)
        highlight=path([(side*3.83-.61,0,1.65),(side*3.83-1.44,0,1.08),(side*3.83-1.87,0,.48)],22)
        pipe('Embroidered fruit highlight',shape(highlight[:,0],highlight[:,2],.26),.084*k,m['thread'],'jacket',sides=8)


def build_jacket(fit,m):
    profile=fit['jacket']
    a=np.linspace(-np.pi,np.pi,113,endpoint=False)[None,:]
    t=np.linspace(0,1,91)[:,None]
    open_neck=146-7.9*np.maximum(0,np.cos(a))**3
    z=116.42+(open_neck-116.42)*t
    q=trunk(z,a)
    q[...,0]+=.25*np.sin(a)
    q[...,1]+=(.30+.19*np.cos(42*t+3*a)*np.exp(-3*t))*np.cos(a)
    net('Ivory cotton scoop-neck tank',q,m['ivory'],'torso')['GarmentCode panel']='Stretch cotton underlayer'
    pipe('Tank neckline binding',np.r_[q[-1],q[-1,:1]],.114,m['lace'],'torso',sides=9)
    pipe('Tank bottom binding',np.r_[q[0],q[0,:1]],.143,m['ivory'],'torso',sides=9)

    t=np.linspace(0,1,100)[:,None]
    u=np.linspace(0,1,149)[None,:]
    z=119.2+(151.8-119.2)*t
    mouth=.50-.22*np.sin(np.pi*t)+.29*t**4
    a=mouth+(TAU-2*mouth)*u
    q=jacket_surface(profile,z,a)
    net('Leather crop shell | two fronts and back',q,m['leather'],'jacket',closed=False,
        uv=np.stack(np.broadcast_arrays(u,t),-1))['GarmentCode panels']='Left jacket front, Right jacket front, jacket back'
    for side,col in ((1,0),(-1,-1)):
        line=q[:,col].copy()
        line[:,1]+=.096
        pipe('Bound open front with metal zipper tape',line,.169,m['darkRed'],'jacket',sides=9)
        teeth=line[2:-13:2].copy()
        teeth[:,1]+=.122
        teeth[:,0]-=.054*side
        ring_set('Individual zipper links',teeth,np.tile([1,0,0],(len(teeth),1)),np.tile([0,0,1],(len(teeth),1)),
                 .097,.101,.046,m['gold'],'jacket',sides=7,tube=5)
        bottom=line[5]+[0,.36,0]
        ring_set('Brass zipper pull',[bottom],[(0,0,1)],[(1,0,0)],.47,.18,.081,m['gold'],'jacket',sides=12,tube=7)
        lapel=np.array([[3.59,5.60,150.1],[7.52,7.58,147.29],[7.63,9.23,144.93],
                       [11.84,6.60,146.28],[9.21,4.82,150.0],[5.82,3.87,151.98]])
        lapel[:,0]*=side
        mesh('Notched raised lapel',lapel,[(0,1,5),(1,4,5),(1,3,4),(1,2,3)],m['leather'],'jacket')
        pipe('Topstitched lapel edge',path(lapel[[0,5,4,3,2,1,0]],59),.121,m['thread'],'jacket',sides=8)
        for sx,sz in [(13.3,123.43),(10.4,145.90)]:
            d=chest_depth(profile,sx*side,sz,True)
            ellipsoid('Brass snap cap',(side*sx,d+.3,sz),(.36,.23,.37),m['chrome'],'jacket',16)
        x=side*np.linspace(11.86,14.49,30)
        z=np.linspace(132.3,125.13,30)
        d=chest_depth(profile,x,z,True)+.134
        pocket=np.c_[x,d,z]
        pipe('Slanted jacket slash-pocket piping',pocket,.161,m['darkRed'],'jacket',sides=9)
        pipe('Slanted brass zipper teeth',pocket+[0,.14,0],.068,m['gold'],'jacket',sides=7)
    z=np.linspace(119.18,122.18,18)[:,None]
    a=np.linspace(.54,TAU-.54,105)[None,:]
    net('Jacket rib hem',jacket_surface(profile,z,a,.22),m['brick'],'jacket',closed=False)['GarmentCode panel']='Jacket rib hem'
    z=np.linspace(150.55,152.96,20)[:,None]
    a=np.linspace(1.07,TAU-1.07,91)[None,:]
    stand=jacket_surface(profile,z,a,.17)
    net('Short standing back collar',stand,m['leather'],'jacket',closed=False)['GarmentCode panel']='Stand collar and lapel'
    pipe('Fine collar roll edge',stand[-1],.087,m['darkRed'],'jacket',sides=7)
    cherries(profile,m)
    cherries(profile,m,True)
    for side in (-1,1):
        sleeve(fit,m,side)


def sleeve(fit,m,side):
    profile=fit['sleeve']

    def surface(z,a,pad=0):
        q=rings(profile,z,a,power=.95)
        h=q[...,2]
        pleats=(.43*np.sin(1.52*h+2.2*a)+.22*np.cos(2.33*h-3.1*a))*np.exp(-((h-116)/11)**2)
        pleats+=.21*np.sin(4.1*a+.73*h)*np.exp(-((h-134)/22)**2)
        q[...,0]=(q[...,0]+(pad+pleats)*np.sin(a))*side
        q[...,1]+=(pad+pleats)*np.cos(a)
        return q

    z=np.linspace(106,151.2,91)[:,None]
    a=np.linspace(-np.pi,np.pi,82,endpoint=False)[None,:]
    q=surface(z,a)
    net('Bunched racing leather sleeves',q,m['leather'],'sleeve',caps=True,reverse=side<0)['GarmentCode panel']='cut-and-sew sleeve'
    t=np.linspace(0,1,99)[:,None]
    u=np.linspace(0,1,40)[None,:]
    a=1.11+(u-.5)*(1.96-.45*t**6)+.17*t**3
    z=109.8+(150.57-109.8)*t
    panel=surface(z,a,.174)
    uv=np.stack(np.broadcast_arrays(u,t),-1)
    net('Three-column canvas checker outer sleeve insert',panel,m['checker'],'sleeve',closed=False,uv=uv,
        reverse=side<0)['GarmentCode panel']='checker insert'
    for line in (panel[:,0],panel[:,-1]):
        pipe('Double-stitch outer sleeve tape',line,.091,m['ivory'],'sleeve',sides=7)
    z=np.linspace(105.81,110.3,27)[:,None]
    cuff=surface(z,np.linspace(-np.pi,np.pi,88,endpoint=False)[None,:],.12)
    net('Stretch rib knit red cuff',cuff,m['brick'],'cuff',caps=True,reverse=side<0)['GarmentCode panel']='ribbed cuff'


def pants(fit,m):
    a=np.linspace(-np.pi,np.pi,126,endpoint=False)[None,:]
    hip=[(90.2,0,-1.56,21.1,10.48),(94.1,0,-1.5,21.25,10.7),(96.1,0,-1.4,21.24,11.1),(100,0,-1.04,19.9,10.27),
         (105.1,0,-.78,18.03,9.55),(109.3,0,-.7,16.52,8.84),(110.9,0,-.79,16.2,8.64)]
    lowest=90.25+8.65*np.abs(np.sin(a))**.58
    t=np.linspace(0,1,65)[:,None]
    z=lowest+(110.9-lowest)*t
    q=rings(hip,z,a,power=.86,drape=.17)
    q[...,1]-=(1-t)**3*.47*np.cos(a)
    net('Continuous high-rise rear seat and front fly',q,m['black'],'hip')
    z=np.linspace(94.7,106.9,57)
    x=.77*(1-(z-105.6)**2/140)
    d=chest_depth(hip,x,z,True)+.17
    pipe('Curved sewn fly line',np.c_[x,d,z],.084,m['shade'],'hip',sides=8)
    shell('Black belt binding with raised grain',[(107,0,-.79,16.99,9.38),(111.45,0,-.79,16.03,8.80)],m['shade'],'belt',sides=114,steps=17,power=.86)
    for z in (107.28,111.14):
        edge=rings(hip,np.full(119,z),np.linspace(-np.pi,np.pi,119),power=.84)
        edge[:,0]*=1.04
        edge[:,1]*=1.066
        pipe('Belt edge rolled stitch',edge,.104,m['black'],'belt',sides=8)
    buckle(m)
    waist_ribbon(m)
    profile=fit['leg']

    def leg(z,a,side,pad=0):
        q=rings(profile,z,a,power=.88)
        x,d,h=np.moveaxis(q,-1,0)
        shape=(.53*np.sin(.53*h+4.1*a+.53*np.sin(.12*h))+.39*np.cos(.79*h-5.1*a)+.22*np.sin(1.08*h+8.3*a))
        shape*=np.interp(h,[18,23,37,58,81,105],[.30,1.74,1.46,.62,1.09,.5])
        q[...,0]=(x+(shape+pad)*np.sin(a))*side
        q[...,1]=d+(shape+pad)*np.cos(a)
        return q

    for side in (-1,1):
        z=np.linspace(17.9,104.6,154)[:,None]
        q=leg(z,a,side)
        net('Baggy ripstop leg with compressed knee and ankle folds',q,m['black'],'trouser',caps=True,reverse=side<0
            )['GarmentCode panels']='tearaway front, tearaway back'
        z=np.linspace(18.75,106.8,122)[:,None]
        w=np.linspace(-1,1,19)[None,:]
        aa=1.03+w*(.25+.20*np.exp(-((z-20)/7)**2))
        z=np.minimum(z,104.58)
        stripe=leg(z,aa,side,.21)
        stripe[-4:,:,2]+=np.linspace(0,2.2,4)[:,None]
        net('Red tearaway side snap placket',stripe,m['leather'],'trouser',closed=False,reverse=side<0
            )['GarmentCode panel']='snap placket'
        for row in (0,-1):
            line=stripe[:,row].copy()
            line[:,0]+=.019*side
            pipe('Placket topstitch',line,.070,m['thread'],'trouser',sides=7)
        for height in np.linspace(23.8,102.31,12):
            point=leg(np.array(height),np.array(1.025),side,.38)+[side*.12,.079,0]
            ellipsoid('Brushed steel tearaway snap',point,(.262,.339,.349),m['chrome'],'trouser',16)
        shell('Cinch knit at ankle',[(16.7,17.55,-2.22,4.27,4.65),(20.38,17.34,-1.82,4.62,4.78)],
              m['black'],'trouser',side=side,sides=58,steps=23,power=.89)
        rear_pocket(side,hip,m)


def buckle(m):
    z=109.14
    panel=np.array([[-3.61,8.81,z-1.85],[3.61,8.81,z-1.85],[3.61,8.81,z+1.85],[-3.61,8.81,z+1.85]])
    mesh('Brass rectangular buckle face',panel,[(0,1,2,3)],m['gold'],'belt')
    # Sample straight rails separately to avoid interpolation overshoot on long segments.
    for side in (-1,1):
        pipe('Raised buckle perimeter rail',np.array([[-3.42,9.01,z+side*1.85],[0,9.01,z+side*1.85],[3.42,9.01,z+side*1.85]]),.16,m['sun'],'belt',sides=10)
        pipe('Raised buckle vertical side',np.array([[side*3.52,9.01,z-1.79],[side*3.6,9.01,z],[side*3.52,9.01,z+1.79]]),.17,m['sun'],'belt',sides=10)
        ellipsoid('Cherry relief on buckle',(side*1.15,9.12,z-.43),(.57,.24,.52),m['sun'],'belt',17)
        stem=path([(side*1.11,9.22,z-.11),(side*.88,9.24,z+.62),(0,9.21,z+.94)],32)
        pipe('Engraved buckle stem',stem,.082,m['darkRed'],'belt',sides=7)
    for x in (-11.9,-5.0,5.0,11.9):
        y=8.77*np.sqrt(1-(x/16.8)**2)
        pipe('Wide belt loop',np.array([[x,y,105.95],[x,y+.34,109],[x,y-.1,111.72]]),.43,m['black'],'belt',sides=9)


def waist_ribbon(m):
    knot=(12.4,8.9,104.8)
    ellipsoid('Red silk waist tie knot',knot,(.87,.56,.83),m['silk'],'hip',18)
    for side in (-1,1):
        t=np.linspace(0,1,40)[:,None]
        a=np.linspace(-1,1,18)[None,:]
        center=path([knot,(12.7+side*.88,9.85,101.2),(13.35+side*1.17,11.5,96.41),
                     (14.16+side*1.48,12.13,90.65+(1-side)*2.2)],40)
        q=center[:,None,:]+np.stack(np.broadcast_arrays((.84+.39*np.sin(np.pi*t))*a,
                  .30*(1-a*a)+.21*np.sin(5*t+3*a),.64*a*t**3),axis=-1)
        net('Front hip silk ribbon tail',q,m['silk'],'trouser',closed=False)['GarmentCode panel']='Ponytail silk bow'


def rear_pocket(side,hip,m):
    u=np.linspace(0,1,25)[None,:]
    t=np.linspace(0,1,23)[:,None]
    x=side*(5.0+9.7*u)
    z=(96.1+1.48*np.abs(2*u-1))*(1-t)+(105.32-.91*u)*t
    xx=np.broadcast_to(x,z.shape)
    d=chest_depth(hip,xx,z,False)-.69
    q=np.stack((xx,d,z),axis=-1)
    net('Oversized back slash pocket',q,m['shade'],'hip',closed=False,reverse=side<0)['GarmentCode panel']='jean pocket'
    for b in (q[:,0],q[:,-1],q[0],q[-1]):
        pipe('Bound back pocket seam',b,.079,m['black'],'hip',sides=7)


def footwear(m):
    sole_profile=[(0,17.6,4.79,5.44,13.45),(.52,17.61,4.71,5.62,13.63),(1.5,17.63,4.63,5.67,13.74),
                  (4.05,17.65,4.56,5.51,13.71),(4.77,17.65,4.55,5.23,13.43)]
    upper=[(4.62,17.66,4.47,5.14,13.2),(5.8,17.65,4.4,5.06,13.08),(7.5,17.55,3.7,4.8,12.49),
           (9.65,17.48,1.94,4.41,10.81),(11.89,17.37,-.75,4.14,8.0),(14.24,17.38,-1.7,4.04,5.93),
           (17.09,17.44,-2.16,4.14,5.04),(19.02,17.45,-2.2,4.17,4.79)]
    a=np.linspace(-np.pi,np.pi,82,endpoint=False)[None,:]
    for side in (-1,1):
        shell('Chunky cream raised platform cupsole',sole_profile,m['sole'],'sole',side=side,steps=25,sides=96,power=.60)
        for section in ((.16,.87),(3.14,3.51)):
            z=np.linspace(*section,5)[:,None]
            q=rings(sole_profile,z,a,power=.60)
            q[...,0]=(17.64+(q[...,0]-17.64)*1.019)*side
            q[...,1]=4.63+(q[...,1]-4.63)*1.013
            net('Molded sidewall rubber stripe',q,m['gum'],'sole',reverse=side<0)
        for depth in np.linspace(-6.8,15.75,11):
            rail=5.21*max(0,1-abs((depth-4.7)/14.1)**3)**.34
            for outward in (-1,1):
                x=side*(17.6+outward*rail)
                pipe('Outsole cut tread groove',np.array([[x,depth,.19],[x+.03*outward,depth,1.25],[x-.10*outward,depth,2.05]]),
                     .112,m['gum'],'sole',sides=8)
        q=rings(upper,np.linspace(4.62,19.02,65)[:,None],a,power=.67)
        q[...,0]*=side
        net('Cream high-top sneaker quarter and tongue',q,m['ivory'],'boot',caps=True,reverse=side<0)
        u=np.linspace(0,1,43)[None,:]
        v=np.linspace(0,1,37)[:,None]
        for start,end,bottom,top,label in [(-1.11,1.11,4.64,7.62,'Curved red toe bumper'),
            (1.30,4.98,4.70,11.69,'Red stitched heel overlay'),(-3.09,3.09,16.19,19.19,'Red high-top ankle collar')]:
            aa=start+(end-start)*u
            z=bottom+(top-bottom)*v+.36*v*np.cos(aa*3)
            z=np.clip(z,4.65,19.02)
            q=rings(upper,z,aa,power=.67)
            q[...,0]=(q[...,0]+.16*np.sin(aa))*side
            q[...,1]+=.15*np.cos(aa)
            net(label,q,m['leather'],'boot',closed=False,reverse=side<0)
            pipe('Cream shoe overlay topstitch',q[-2],.062,m['ivory'],'boot',sides=7)
        for edge in (-1,1):
            z=np.linspace(7.63,16.85,34)[:,None]
            aa=edge*(.385+.34*u)
            q=rings(upper,z,aa,power=.67)
            q[...,0]=(q[...,0]+.146*np.sin(aa))*side
            q[...,1]+=.147*np.cos(aa)
            net('Red cut eyestay overlay',q,m['leather'],'boot',closed=False,reverse=side*edge<0)
        eyelets=[]
        for z in np.linspace(8.36,16.10,7):
            row=[]
            for edge in (-1,1):
                point=rings(upper,np.array(z),np.array(edge*.55),power=.67)
                point[0]=side*(point[0]+edge*.09)
                point[1]+=.233
                row.append(point)
                ring_set('Punched eyelet with brass rim',[point],[(1,0,0)],[(0,.59,.807)],.225,.202,.07,m['chrome'],'boot',sides=12,tube=6)
            eyelets.append(row)
        for (left,right),(upper_left,upper_right) in zip(eyelets[:-1],eyelets[1:]):
            for start,end in ((left,upper_right),(right,upper_left)):
                bow=(start+end)/2+[0,.43,.20]
                pipe('Crossed flat cotton sneaker lace',path([start,bow,end],25),.133,m['lace'],'boot',sides=8)
        tongue=eyelets[-1][0]*.5+eyelets[-1][1]*.5+[0,.65,1.6]
        ellipsoid('Red tongue label',tongue,(1.26,.27,.83),m['leather'],'boot',17)
        for x in (-.42,.42):
            ellipsoid('Cherry on tongue label',tongue+[x,.26,-.08],(.27,.08,.27),m['lace'],'boot',12)


def jewelry(m):
    centers=path([(-5.25,2.12,151.45),(-5.9,3.82,149.86),(-4.2,5.45,148.38),(0,6.16,147.08),
                  (4.36,5.47,148.23),(5.88,3.88,149.83),(5.17,2.09,151.47)],25)
    tangents=np.gradient(centers,axis=0)
    tangents/=np.linalg.norm(tangents,axis=1,keepdims=True)
    out=np.cross(tangents,[0,1,0])
    out/=np.linalg.norm(out,axis=1,keepdims=True)
    out[::2]=[0,1,0]
    ring_set('Interlinked flat gold Cuban chain',centers,tangents,out,.55,.39,.139,m['gold'],'neck',sides=13,tube=8)
    for side in (-1,1):
        a=np.linspace(0,TAU,17,endpoint=False)
        center=np.c_[side*(29.65+1.99*np.sin(a)),4.67+2.16*np.cos(a),96.44+.17*np.sin(a)]
        flat=np.c_[np.cos(a)*side,-np.sin(a),np.zeros_like(a)]
        cross=np.c_[np.sin(a)*side,np.cos(a),np.zeros_like(a)]
        cross[::2]=[0,0,1]
        ring_set('Gold curb-link bracelet',center,flat,cross,.49,.31,.128,m['gold'],'cuff',sides=13,tube=8)
        for name,x,d,z in [('ring',31.17,5.75,87.48),('index',28.12,7.24,87.06)]:
            ring_set('Cast gold finger ring',[(side*x,d,z)],[(1,0,0)],[(0,1,0)],.74,.64,.124,m['gold'],name,sides=17,tube=8)
            ellipsoid('Small raised signet',(side*x,d-.67,z),(.55,.22,.46),m['sun'],name,14)


def build(fit,m):
    build_jacket(fit,m)
    pants(fit,m)
    footwear(m)
    jewelry(m)
