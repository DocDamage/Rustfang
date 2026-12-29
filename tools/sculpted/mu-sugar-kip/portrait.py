"""Model Kip's smile, facial planes, and layered blond curls from the turnaround."""
from math import pi
import numpy as np
from mesh import TAU, ball, frame, guide, material, net, paint, spline, tube

SKULL = [
    (23,2,-21,5),(30,21,-19,29),(41,30,-16,36),(52,32,-13,38),
    (63,31,-9,39),(72,33,-7,37),(80,31.5,-5,36.5),(91,29,-3,36.7),
    (99,25.5,-1,36.9),(106,21,5,32),(114,15,9,26),(118,5,11,20),
]


def build(skin, nickel):
    rng = np.random.default_rng(1228)
    inner = material('Skin | warm eye margins', '865247', .69)
    mouth = material('Smile | deep warm interior', '3d211a', .67)
    enamel = [material('Smile | warm enamel '+str(i),c,.48) for i,c in enumerate(('bfa98b','d5bfa1','d9c4a8'))]
    lash = material('Eyes | soft upper lashes', '3e2922', .52)
    white = material('Sclera | soft pearl', 'c0a99a', .36)
    iris_rim = material('Iris | dark hazel border','493b2b',.38)
    iris = material('Iris | hazel green','79704c',.33)
    iris_inner = material('Iris | radial honey','93683e',.36)
    pupil = material('Pupil | lamp black','211815',.25)
    glint = material('Corneal catchlight','f2e2cc',.25)
    brow = material('Brow | sable blond roots','584032',.63)
    fiber = material('Brow | honey brown tips','795b43',.61)
    rows = np.linspace(23,118,236)[:,None]
    a = np.arange(288)[None,:]*TAU/288
    w,c,r = np.moveaxis(spline(SKULL,rows),-1,0)
    x = w*np.sin(a)+.47*np.sin((rows-22)*.035)
    y = rows+0*a
    bearing = np.maximum(np.cos(a),0)**.91
    u = abs(x)

    def lobe(cx, cy, rx, ry):
        return bearing*np.exp(-((u-cx)/rx)**2-((y-cy)/ry)**2)

    brows = lobe(15,56.7,10.8,4.1)
    orbit = lobe(15.9,65,9.7,4.7)
    cheeks = lobe(22.2,76.5,9.6,6.4)
    cheek_hollow = lobe(23.4,93.8,6.9,8.8)
    masseter = lobe(26.3,99,6.6,5.1)
    d = c+r*np.cos(a)+3.42*brows-3.30*orbit+6.35*cheeks-1.52*cheek_hollow+2.3*masseter
    d += 7.8*lobe(0,69.8,5.35,12.9)+6.15*lobe(0,78.1,5.65,5.35)+3.7*lobe(5.35,80.5,3.8,3.35)
    d += 4.2*lobe(0,108.8,13.0,5.8)+1.55*lobe(0,93.3,13.0,7.7)
    d += .54*lobe(2.92,85.5,1.25,4.4)-.2*lobe(0,86,1.21,3.6)
    smile = 91.45-4.0*(u/15.8)**1.35+.16*np.exp(-((u-4)/2)**2)
    aperture = 1.89*np.maximum(0,1-(u/15.4)**2)**.69
    bow=.42*np.exp(-((u-3.9)/2.32)**2)-.25*np.exp(-(u/1.53)**2)
    upper = np.exp(-((y-smile+aperture+.57+bow)/1.30)**2-(u/14.15)**6)*bearing
    lower = np.exp(-((y-smile-aperture-.77)/1.73)**2-(u/14.42)**6)*bearing
    d += 1.89*upper+3.03*lower-1.30*lobe(0,101.3,10.7,3.47)
    d -= .96*np.exp(-((y-smile)/(aperture+.4))**6-(u/15.4)**8)*bearing
    nasolabial = bearing*np.exp(-((u-(7.38+(y-79)*.48))/.88)**2-((y-86)/7.4)**4)
    dimples = lobe(16.0,87.0,2.7,3.1)
    d -= .52*nasolabial+1.15*dimples
    d += .078*np.sin(x*4.8+y*3.9)*np.sin(y*8.14)*bearing
    face = net('Kip portrait',np.stack((x,d,y),-1),skin,'head')
    base = np.asarray(skin.diffuse_color[:3])
    tint = (1+.08*brows-.16*orbit+.035*cheeks-.092*cheek_hollow+
         rng.normal(0,.017,x.shape))[...,None]*base
    tint += cheeks[...,None]*[.078,.009,-.003]+lobe(0,78.6,7.3,5.6)[...,None]*[.049,-.003,-.002]
    tint -= (.42*nasolabial+dimples)[...,None]*[.046,.033,.028]
    undereye = lobe(17,69.0,11,2.32)
    tint -= undereye[...,None]*[.047,.041,.027]
    stubble = bearing*np.exp(-((y-106)/10)**4)*(1-.82*lobe(0,91,15,5))
    tint += (stubble*rng.uniform(-.027,.005,x.shape))[...,None]*[1,.67,.44]
    stain = np.minimum(.92,(.71*upper+.83*lower))
    tint = tint*(1-stain[...,None])+stain[...,None]*([.197,.052,.038]+lower[...,None]*[.13,.073,.064])
    paint(face,tint,10,178)

    quarter = a.shape[1]//4
    xx = np.c_[x[:,-quarter:],x[:,:quarter+1]]
    dd = np.c_[d[:,-quarter:],d[:,:quarter+1]]

    def point(px, py, lift=0):
        v = np.clip((py-23)*(len(rows)-1)/95,0,len(rows)-1.001)
        q = int(v)
        depth = np.interp(px,xx[q],dd[q])*(1-v+q)+np.interp(px,xx[q+1],dd[q+1])*(v-q)
        return px,depth+lift,py

    def mouth_line(u):
        return 91.45-4.0*(abs(u)/15.8)**1.35+.16*np.exp(-((abs(u)-4)/2)**2)

    def mouth_gap(u):
        return 1.89*np.maximum(0,1-(u/15.4)**2)**.69

    span = np.linspace(-15.88,15.88,108)
    net('Open smile',np.array([[point(t,mouth_line(t)+v*mouth_gap(t),.24) for t in span]
                             for v in np.linspace(-1,1,14)]),mouth,'head',wrap=False)
    for i,(l,r) in enumerate(zip([-12.65,-9.4,-5.8,-2.5,.2,3.6,7.0,10.4],
                                 [-9.4,-5.8,-2.5,.2,3.6,7.0,10.4,13.3])):
        t = np.linspace(l+.064,r-.064,11)
        toothrow = []
        for p in np.linspace(0,1,9):
            edge = mouth_line(t)-mouth_gap(t)+.18+p*mouth_gap(t)*(1.38-.31*abs(i-3.6)/3.6)
            edge -= .23*abs(2*(t-(l+r)/2)/(r-l))**4*p
            toothrow.append([point(h,v,.44+.34*np.sin(pi*p)) for h,v in zip(t,edge)])
        net('Individual upper tooth',np.array(toothrow),enamel[min(i,7-i,2)],'head',wrap=False)
    for side in (-1,1):
        t=np.linspace(12.18,16.52,25)
        corners=[point(side*p,mouth_line(p)+.13*np.maximum(p-14.3,0),.26) for p in t]
        tube('Shallow smile corner',corners,.028+.17*np.sin(np.linspace(0,pi,len(t)))**.68,mouth,'head',6)

    t = np.linspace(-1,1,63)
    for side in (-1,1):
        ball('Ear pinna',(side*31,-10.2,84.5),(5.8,7.1,12.9),skin,'head')
        ball('Ear concha',(side*35.3,-6.3,85.6),(2.3,2.0,6.6),inner,'head')
        tube('Ear helix',guide([(side*31,-7,74),(side*36,-8,75),(side*37,-6.2,80),
             (side*36.9,-4.9,89.8),(side*33.9,-4.4,94.1)],30),.93,skin,'head')
        tube('Ear antihelix',guide([(side*33.5,-4.4,79),(side*34.0,-3.2,84.4),
             (side*34.4,-4.1,89.9)],20),.57,skin,'head')
        ball('Silver ear stud',(side*34,-4,93.9),(1.25,1.05,1.25),nickel,'head',12)

        def eye(s, v, lift=0):
            return point(side*(15.25+8.67*s),64.8-.42*s-(1-s*s)*(1.79*v+.21),
                         .34+1.52*(1-v*v)*(1-s*s)+lift)

        net('Sclera',np.array([[eye(s,v) for s in t] for v in np.linspace(-1,1,21)]),
            white,'head',wrap=False)
        px,_,py = eye(-.09,.02)

        def eye_paint(xp,yp,lift):
            s = np.clip((side*xp-15.25)/8.67,-.999,.999)
            v = np.clip(((64.8-.42*s-yp)/(1-s*s)-.21)/1.79,-1,1)
            return point(xp,yp,.34+1.52*(1-v*v)*(1-s*s)+lift)

        theta = np.arange(38)*TAU/38
        for name,radius,stretch,lift,mat in (
            ('Iris limbus',3.18,.58,.18,iris_rim),('Iris',2.84,.60,.214,iris),
            ('Iris inner',1.98,.73,.255,iris_inner),('Pupil',1.36,.94,.28,pupil),
        ):
            net(name,np.array([[eye_paint(px+r*np.cos(q),py+r*stretch*np.sin(q),lift) for q in theta]
                               for r in np.linspace(.018,radius,7)]),mat,'head',caps=False)
        ball('Corneal catchlight',eye_paint(px-.79,py-.63,.33),(.198,.096,.198),glint,'head',12)
        for v in (-1,1):
            rim = np.array([eye(s,v) for s in t])
            tube('Sculpted eyelid margin',rim,np.maximum(.06,(1-t*t)*(.51 if v==1 else .33)),inner,'head',8)
        tube('Upper lash line',[eye(s,1,.20) for s in t],.08+.19*(1-t*t),lash,'head',6)
        crease = [point(side*(15.25+9.02*s),63.77-.42*s-(1-s*s)*2.82,.16) for s in t]
        tube('Upper eyelid crease',crease,.03+.13*(1-t*t),inner,'head',6)
        brow_y = lambda s: 55.72+2.6*s*s-1.04*s
        brow_x = lambda s: side*(15.15+11.8*s)
        tube('Natural brow',[point(brow_x(s),brow_y(s),.37) for s in t],
             np.interp(t,[-1,-.85,-.18,.30,.77,1],[.13,.99,1.34,1.17,.56,.04]),brow,'head',10)
        for s in np.linspace(-.94,.96,40):
            ax,ay = brow_x(s),brow_y(s)
            tube('Brow fibers',guide([point(ax,ay+.84,.52),point(ax+side*.66,ay-.14,1.18),
                 point(ax+side*1.65,ay-.82,.45)],7),.082,fiber,'head',5)
        ball('Nostril',point(side*4.97,81.56,.07),(1.60,.41,.59),inner,'head')
        tube('Lower nose wing',guide([point(side*5.8,79.7,.17),point(side*6.6,81.4,.17),
             point(side*4.3,82.8,.12)],19),.18,inner,'head',6)
    hair(rng)


def hair(rng):
    tones = ['65503c','826746','9e7d53','ba9462','cfa775','dfbb8c','ecd4ac','f4e2bd']
    pigments = [material(f'Hair | blonde tone {i}',color,.53+.045*(i<2)) for i,color in enumerate(tones)]
    for mat in pigments:
        mat.node_tree.nodes.get('Principled BSDF').inputs['Anisotropic'].default_value = .38

    a = np.arange(156)[None,:]*TAU/156
    t = np.linspace(0,1,83)[:,None]
    bearing = abs(np.arctan2(np.sin(a),np.cos(a)))
    edge = np.interp(bearing,[0,.28,.62,.98,1.51,2.15,pi],[42,41,48,56,94,118,147])
    shape = [(13,2,-15,5),(22,18,-16,29),(34,32,-18,44),(47,39,-17,49),
             (63,42,-16,49),(80,40,-16,48),(98,38,-17,50),(125,36,-19,53),(148,33,-21,56)]

    def scalp(a,y):
        w,c,r = np.moveaxis(spline(shape,y),-1,0)
        ripple=.72*np.sin(37*a+.22*y)+.54*np.sin(15*a-.038*y)
        return np.stack(((w+ripple)*np.sin(a),c+(r+ripple)*np.cos(a),y+0*a),-1)

    edge += 1.89*np.sin(13*a)+1.20*np.sin(24*a-.3)
    y = 13+t*(edge-13)
    cap = net('Scalp shadow',scalp(a,y),pigments[2],'head',caps=False)
    shade = .55+.23*np.sin(11*a-.087*y)+.13*np.cos(53*a+.37*y)+rng.uniform(-.14,.14,y.shape)
    base = np.asarray(pigments[1].diffuse_color[:3])
    light = np.asarray(pigments[4].diffuse_color[:3])
    paint(cap,base+shade[...,None]*(light-base),10,438)

    def lock(points, radius, tone, part, seed, strands=6):
        path = guide(points,76 if points[-1][2]>154 else 50)
        t = np.linspace(0,1,len(path))
        width = radius*np.interp(t,[0,.085,.21,.55,.73,.93,1],[.07,.62,.96,1,.83,.37,.021])
        width *= 1+.11*np.sin(t*29+seed)
        basis,normal = frame(path)
        phase = np.arange(12)[None,:]*TAU/12
        profile = 1+.116*np.cos(4*phase+t[:,None]*9+seed)
        shape = np.cos(phase)[...,None]*basis[:,None]+.69*np.sin(phase)[...,None]*normal[:,None]
        net('Blonde curl',path[:,None]+(width[:,None]*profile)[...,None]*shape,pigments[tone],part)
        for i in range(strands):
            phase = i*TAU/strands+.26*np.sin(t*14+seed)+rng.uniform(-.28,.28)
            step = width*(1.023+.076*np.sin(4*phase+t*9+seed))
            strand = path+step[:,None]*(np.cos(phase)[:,None]*basis+.69*np.sin(phase)[:,None]*normal)
            length = rng.uniform(.12,.39)*(np.sin(pi*t)**.41+.081)
            shade = int(np.clip(tone+rng.choice([-2,-1,0,1,1,2]),0,len(pigments)-1))
            tube('Blonde strand',strand,length,pigments[shade],part,5)
        if seed%3 == 1:
            spin = (2.0+seed*.1)+t*13
            offset = (width+2*np.sin(t*pi))[:,None]*(np.cos(spin)[:,None]*basis+np.sin(spin)[:,None]*normal)
            tube('Fine curl',path+offset,(.13+.11*np.sin(t*pi))*np.sin(t*pi)**.34+0.02,pigments[5],part,5)

    # Each row is swept away from the part with offset roots and alternating hooks.
    for i in range(75):
        u=np.linspace(0,1,19)
        end_a=(i+.5)*TAU/75
        move=.33*np.sin(end_a)+.14*np.sin(i*2.41)
        a=end_a+move*(1-u)+(.06+.047*np.cos(i))*np.sin(u*(10+i%5)+i*.7)*np.sin(u*pi)
        end_y=float(np.interp(abs(np.arctan2(np.sin(end_a),np.cos(end_a))),
             [0,.36,.68,1.07,1.72,2.29,pi],[39,48,55,75,114,153,173]))
        y=13+rng.uniform(2,19)+(end_y-13)*u**1.27
        y=np.minimum(147,y)
        q=scalp(a,y)
        depth=(1.3+3.9*np.sin(u*pi)**.5)*(1+.45*np.sin(u*(15+i%4)+i*.37))
        q[:,:2]+=depth[:,None]*np.c_[np.sin(a),np.cos(a)]
        q[:,1]-=8*np.exp(-((q[:,2]-75)/23)**2)*np.maximum(0,np.cos(a))
        q[:,2]+=.59*np.sin(i*5.2+u*14)
        lock(q.tolist(),1.26+1.6*np.sin(end_a*.5)**2+rng.uniform(0,.75),3+i%5,'head',i+101,3)

    for i in range(39):
        j = (i+.45)/39*2-1
        s = 1 if j>0 else -1
        n = abs(j)
        spread = 21+rng.uniform(-7,13)
        finish = 224+61*n+rng.uniform(-39,35)
        u = np.linspace(0,1,21)
        x = 3.9+63*j*np.sin(u*pi*.56)+s*spread*u**1.24+7.4*np.sin((18+n*9)*u+i*.65)*np.sin(u*pi*.7)
        d = 18-76*np.sin(np.minimum(.67,u*2.44)*pi*.7)-28*u+9.6*np.sin(23*u+i*.7)*np.sin(u*pi*.69)
        d += 13*np.sin(i*3.93)*u**1.45-8.8*np.sin(pi*u)
        y = 17+9*n+(finish-17-9*n)*u**1.45-2*np.sin(8*u+.18*i)*np.sin(u*pi)
        lock(np.c_[x,d,y].tolist(),3.5+1.8*(1-n)+rng.uniform(-.6,.6),2+i%5,'rear hair',i+44,5)

    for side in (-1,1):
        for i in range(32):
            j = i/31
            x0 = (4 if side>0 else 1)+side*(1+5.2*j)
            phase = i*.61+side
            l = rng.uniform(-2.1,3.6)
            d = -35+68*j
            path = [(x0,d*.74,21+20*j), (x0+side*(7+8*j),d-1,13+17*j+l),
                    (side*(18+15*j),d+6,14+13*j+3*np.sin(phase)),
                    (side*(31+14*j),d+9,25+20*j),(side*(42+13*j),d+5,41+27*j),
                    (side*(42+9*j+5*np.cos(phase)),d-8+6*np.sin(phase),56+37*j),
                    (side*(48+11*j),d-12+8*np.cos(phase),69+52*j),(side*(49+19*j),d-12,99+68*j)]
            path=np.asarray(path,dtype=float)
            path[:,0] += s*4.5*np.exp(-((path[:,2]-86)/38)**2)
            path[:,1] -= 19*np.exp(-((path[:,2]-76)/32)**2)
            lock(path.tolist(),1.90+1.69*j,2+i%6,'head',i+18,5)
        for i in range(22):
            j=i/21
            t = np.linspace(0,1,20)
            finish = 145 + 105*j+rng.uniform(-17,37)
            phase=j*9+side*.9
            x = side*(35+18*j+16*t+(3.7+5.0*j)*np.sin(t*(18+6*j)+phase)*(.4+.60*t))
            d = -27+49*j+17*np.sin(t*pi*.9)-(26-13*j)*t
            d += (4.3+3.2*j)*np.cos(t*(21+7*j)+phase)
            y = 50+19*j+(finish-50-19*j)*t
            x += side*6*np.exp(-((y-92)/49)**2)
            d -= 25*np.exp(-((y-87)/38)**2)
            lock(np.c_[x,d,y].tolist(),2.15+2.2*j,2+i%5,'front hair',i+28,5)
        for i in range(26):
            j=i/25
            y=33+144*j
            d=-40+19*np.cos(j*9.1)+6*np.sin(i*7.5)
            x=side*(29+32*np.sin(j*pi*.68)+5.6*np.cos(i*4.63))
            path=guide([(x-side*8,d+4,y+3),(x+side*3,d,y-5),(x+side*10.4,d-4,y+1),
                        (x+side*12,d-9,y+12),(x+side*9,d-11,y+23),
                        (x+side*13,d-10,y+34)],31)
            t=np.linspace(0,1,len(path))
            tube('Fine curl',path,.06+rng.uniform(.18,.41)*np.sin(t*pi)**.7,pigments[3+i%4],
                 'head' if y<100 else 'front hair',6)

