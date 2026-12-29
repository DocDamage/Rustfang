"""Tizzy's open grin, square chin, copper aviators and layered ginger curls."""

import numpy as np

from mesh import TAU, ball, freckles, guide, material, net, paint, spline, tube


HEAD = [
    (34,4,-4,4),(40,19,-7,22),(48,28,-6,31),(58,31,-4,34),
    (68,30.9,-3,33),(77,30,0,34),(86,29,2,35),
    (94,27.5,5,34),(103,24,9,31),(111,17,13,25),
    (116,9,20,16),(118,1,26,3),
]


def curls():
    roots = [material('Tizzy | dark auburn root','79371a',.71, finish=126),
             material('Tizzy | copper foundation','8b411c',.67, finish=126),
             material('Tizzy | russet shadow','743317',.70, finish=126)]
    copper = [material('Tizzy | burnished ginger','9f5027',.67, finish=126),
              material('Tizzy | warm orange copper','a95628',.69, finish=126),
              material('Tizzy | soft bronze fibers','b66732',.68, finish=126),
              material('Tizzy | cherry-wood filaments','8d421e',.70, finish=126)]
    rng = np.random.default_rng(6107)

    def lock(path, radius, mat, count, bias):
        t = np.linspace(0, 1, len(path))
        direction = np.gradient(path,axis=0)
        direction /= np.linalg.norm(direction,axis=1)[:,None]
        axis = np.cross(direction,bias)
        axis /= np.maximum(1.e-6,np.linalg.norm(axis,axis=1))[:,None]
        outward = np.cross(direction,axis)
        angle = np.arange(15)[None,:]*TAU/15
        rad = radius[:,None]*(1+.061*np.cos(angle*7+t[:,None]*12))
        grid = path[:,None]+rad[...,None]*(np.cos(angle)[...,None]*axis[:,None]
                    + .62*np.sin(angle)[...,None]*outward[:,None])
        net('Layered copper ringlet',grid,mat,'head')
        for idx,u in enumerate(np.linspace(-.90,.91,count)):
            run = u+.048*np.sin(t*13+idx)
            drift = .635*np.sqrt(np.maximum(.02,1-run*run))
            thread = path + radius[:,None]*(run[:,None]*axis-drift[:,None]*outward)
            scale = (.10 + .13*rng.random()) * (.12+.88*np.sin(np.pi*t)**.31)
            tube('Ginger hair filament',thread,scale,copper[idx%len(copper)],'head',5)

    def scalp(a,t,lift=0):
        sector = np.abs(np.angle(np.exp(1j*a)))
        edge = np.interp(sector,[0,.22,.46,.68,.90,1.19,1.53,1.92,2.32,3.15],
                         [46,45,50,58,76,130,181,212,223,233])
        hairline = edge+(.71*np.sin(a*36)+1.67*np.sin(a*11-1)+.57*np.cos(a*61))*np.sin(t*np.pi/2)
        y = 17+t*(hairline-17)
        width,middle,deep = np.moveaxis(spline([
            (17,.36,-12,.46),(20,15,-11,19),(24,24,-10,29),(31,32,-10,33),(40,39,-12,39),
            (53,43,-14,46),(72,47,-16,50),(96,46,-19,51),(121,49,-26,47),
            (149,56,-34,44),(174,51,-40,43),(200,40,-43,41),(223,32,-45,34),(236,19,-53,13),
        ],y),-1,0)
        wave = np.sin(t*np.pi/2)*(.91*np.sin(a*27+.15*y)+.36*np.cos(a*37-.126*y))+lift
        return np.stack([(width+wave)*np.sin(a),middle+(deep+wave)*np.cos(a),y],axis=-1)

    a = np.arange(211)[None,:]*TAU/211
    t = np.linspace(0,1,133)[:,None]
    core = scalp(a,t)
    foundation = net('Copper crown and long nape mass',core,roots[0],'head',caps=False)
    foundation['surfaceProfile'] = 'hair'
    wave = .24*np.cos(a*39+.15*core[...,2])+.07*np.sin(t*532.-a*23)
    tone = np.asarray(roots[0].diffuse_color[:3])*(1+wave[...,None])
    paint(foundation,tone,795,450)

    # Fibers track the convex scalp up from a soft hairline and fan toward the temples.
    for i in range(123):
        a0 = -1.28+2.54*i/122+rng.uniform(-.011,.011)
        side = 1 if a0>-.09 else -1
        t = np.linspace(rng.uniform(.91,.999),rng.uniform(.13,.31),32)
        bend = .63*(1-t)**1.24*side+.081*np.sin(t*14+i*.41)
        path = scalp(a0+bend,t,.34+rng.uniform(.09,.48))
        u = np.linspace(0,1,len(t))
        tube('Fine swept crown fiber',path,(.10+.27*np.sin(u*np.pi)**.78),copper[i%4],'head',6)

    for layer, total in enumerate((30,36,40)):
        for k in range(total):
            heading = .84+(TAU-1.68)*(k+.4*rng.random()+.18*layer)/total
            start = rng.uniform(21,55) + 7*layer
            t = np.linspace(0,1,53)
            angle = np.abs(np.angle(np.exp(1j*heading)))
            inward = np.interp(angle,[.84,1.2,1.49,1.88,2.21,3.15], [80,127,153,198,220,247])
            end = max(start+41,inward+rng.uniform(-31,19)-7*layer)
            y = start+t*(end-start)
            width, center, deep = spline([
                (16,5,-4,7),(23,20,-10,26),(36,39,-11,43),(58,57,-12,52),
                (82,61,-15,55),(104,63,-21,56),(135,68,-33,57),
                (169,66,-39,51),(192,58,-42,49),(214,48,-46,46),(269,30,-49,31),
            ], y).T
            phase = rng.random()*TAU
            spiral = phase + t*(end-start)*rng.uniform(.121,.185)
            wave = rng.uniform(3.0,8.4)*(.35+.65*t)
            angle = heading+.14*np.sin(spiral)+.12*np.cos(np.pi*t+phase)
            fullness = 1.27*layer + wave*np.cos(spiral) + 3.1*np.sin(t*np.pi)
            w = width+fullness
            path = np.stack([w*np.sin(angle),center+(deep+fullness)*np.cos(angle),
                             y+1.1*np.sin(spiral)],axis=-1)
            thickness = rng.uniform(2.4,5.8)*np.sin(np.pi*(.13+.87*t))**.67+.043
            lock(path,thickness,roots[k%3] if layer==0 else copper[(k+layer)%4],
                 0 if layer==0 else 3+layer,[np.sin(heading),np.cos(heading),-.25])

    # Separate off-centre waves lift from the hairline and merge into the layered sides.
    for s in (-1,1):
        for k in range(17):
            slot = k/16
            root = scalp(s*(.045+slot*.88),.78+.19*rng.random(),.12)
            crest = scalp(s*(.48+slot*1.08),.41+.25*slot,2.9+3.01*np.sin(k*2.2))
            ridge = scalp(s*(.85+slot*.67),.587+.14*slot,5+1.7*np.cos(k*1.62))
            path = guide([root,crest,ridge,
                          (s*(33+17*slot),25-30*slot,47+13*slot),
                          (s*(41+17*slot),20-31*slot,67+17*slot),
                          (s*(43+10*slot),17-22*slot,92+37*slot),
                          (s*(42+12*slot),12-25*slot,113+48*slot)],61)
            t = np.linspace(0,1,len(path))
            phase = t*rng.uniform(19,31)+k*.82
            window = np.sin(np.pi*t)**.72
            path[:,0] += s*3.6*np.sin(phase)*window
            path[:,1] += 3.4*np.cos(phase)*window
            radius = rng.uniform(1.4,3.05)*window+.041
            lock(path,radius,copper[(k+1)%4],5,[s*.7,1,-.22])

    # Compact spring curls follow the dome. Their turns are staggered and have different axes.
    for i in range(106):
        heading = -np.pi+i*TAU/106+rng.uniform(-.045,.045)
        s = np.sign(np.sin(heading))
        t = np.linspace(0,1,49)
        early = rng.uniform(.13,.61)
        sweep = rng.uniform(.32,.83)
        u = np.clip(early+t*sweep,0,1.05)
        if abs(heading)<.95:
            # The front curls roll up above the brows and then out past the temples.
            u = np.clip(early+t*sweep+rng.uniform(.19,.30),0,.99)
        wave = np.sin(np.pi*t)**.74
        phase = t*rng.uniform(8.8,15.7)+rng.uniform(0,TAU)
        angular = heading+s*(.4*t)+rng.uniform(.055,.16)*np.sin(phase)*wave
        lift = 1.1+wave*(rng.uniform(2,5.8)+1.68*np.cos(phase))
        path = scalp(angular,u,lift)
        path[:,2] -= wave*(1.32+2.8*np.sin(phase-.64))
        # Rise just above the crown plane and let tapered ends disappear into adjoining locks.
        path[:,2] = np.sqrt((path[:,2]-17)**2+.61)+16.68
        radius = rng.uniform(1,2.27)*wave+.032
        lock(path,radius,copper[i%4],2,[.7*np.sin(heading),np.cos(heading),-.72])

    # Small rolls fill the volume directly over the part, where the longer locks divide.
    for sign in (-1,1):
        for i in range(26):
            t = np.linspace(0,1,44)
            depth = -19+i*1.97
            root = 2+rng.uniform(.0,4.7)
            span = rng.uniform(13,32)
            phase = t*rng.uniform(6.8,11.2)+rng.uniform(0,TAU)
            ripple = np.sin(t*np.pi)**.8
            px = sign*(root+span*t+2.55*np.sin(phase)*ripple)
            pd = depth + (12.5+.11*i)*np.sin(t*np.pi*.82) + 1.75*np.sin(phase-1.4)*ripple
            py = 18.9+.013*depth*depth+span*.34*t*t
            py += rng.uniform(.75,2.1)*np.cos(phase)*ripple - 1.43*np.sin(t*np.pi)
            py = np.maximum(17.5,py)
            path = np.column_stack((px,pd,py))
            radius = rng.uniform(1.25,2.15)*ripple+.033
            lock(path,radius,copper[(i+1)%4],3,[0,.45,-1])
    for k in range(32):
        heading = rng.uniform(.81,TAU-.81)
        t = np.linspace(0,1,50)
        side = np.sign(np.sin(heading))
        end = rng.uniform(106,242) if np.cos(heading)<-.25 else rng.uniform(81,159)
        wave = 4.3*np.sin(t*rng.uniform(12,25)+k)
        x = side*(29+38*t+wave)*abs(np.sin(heading))
        d = -17-24*t+(48+wave)*np.cos(heading)
        y = rng.uniform(32,46)+t*(end-35)
        tube('Loose copper flyaway',np.c_[x,d,y],(.14+.04*np.cos(k))*(1-.87*t),copper[k%4],'head',5)


def build(skin):
    lip = material('Tizzy | warm brown upper lip','a35c46',.57,finish=190)
    lower = material('Tizzy | rosy lower lip','b4735e',.55,finish=190)
    mouth = material('Tizzy | warm mouth interior','3e1915',.51)
    gums = material('Tizzy | muted gum line','935959',.56)
    enamel = material('Tizzy | warm ivory enamel','ead6b4',.30,coat=.13,finish=254)
    dark = material('Tizzy | nostril recess','764235',.65,finish=190)
    ear_warm = material('Tizzy | ear cartilage','a9684e',.64,finish=190)
    amber = material('Tizzy | mirrored gold aviator lenses','925a22',.21,.66,.37,finish=254)
    gold = material('Tizzy | gold-filled aviator frames','dcaa57',.28,.84,.2)
    bridge = material('Tizzy | warm gold arm hardware','a4773e',.32,.71)
    lens_top = material('Tizzy | amber studio reflection','d39849',.25,.52,.28,finish=254)

    rows,sides = 188,224
    y = np.linspace(HEAD[0][0],HEAD[-1][0],rows)[:,None]
    a = np.arange(sides)[None,:]*TAU/sides
    w,d,r = np.moveaxis(spline(HEAD,y),-1,0)
    x = w*np.sin(a)
    f = np.maximum(0,np.cos(a))**.49

    def pad(px,py,sx,sy):
        return f*np.exp(-((abs(x)-px)/sx)**2-((y-py)/sy)**2)

    d = d+r*np.cos(a)
    cheek = pad(19,81,10.2,9.0)
    eye = pad(15,69,9,5)
    d += 6.7*cheek - 3.7*eye + 3.2*pad(17,61.5,11,6.5)
    d += 4.75*pad(23,100,6,6) + 5.4*pad(0,107,13,5.4)
    d += 7.3*pad(0,73,4.6,11) + 9.2*pad(0,79.6,5.2,6.6)
    d += 5.47*pad(4.1,83.1,4.1,3.7) + 3.20*pad(0,87.2,12,6.1)
    d += 1.3*pad(2.6,87.1,1.6,3.6) - .74*pad(0,88.4,1.45,3.33)
    d += .12*f*np.sin(x*3.1-d*4.65)*np.cos(y*4.3+x*1.9)
    for side in (-1,1):
        smile_fold = abs(x)-(9+.9*(y-83))
        d -= .67*pad(15,88,5,9)*np.exp(-(smile_fold/1.19)**2)*(side*x>=0)
    grid = np.stack([x,d,y+0*a],axis=-1)
    face = net('Freckled smiling portrait',grid,skin,'head')
    face['surfaceProfile'] = 'skin'
    tone = freckles(grid,skin,1692, .51+.6*cheek+.51*pad(0,80,11,9))
    tone += cheek[...,None]*[.068,.007,-.005]
    tone += eye[...,None]*[-.077,-.028,-.02]
    tone += pad(0,82,8,5)[...,None]*[.052,-.015,-.015]
    tone += pad(0,102,20,6)[...,None]*[-.018,-.016,-.013]
    paint(face,tone,12,130)

    quarter = sides//4
    front_x = np.c_[x[:,-quarter:],x[:,:quarter+1]]
    front_d = np.c_[d[:,-quarter:],d[:,:quarter+1]]

    def fit(px,py,lift=0):
        index = np.clip((py-HEAD[0][0])*(rows-1)/(HEAD[-1][0]-HEAD[0][0]),0,rows-1.01)
        i = int(index)
        u = index-i
        depth = np.interp(px,front_x[i],front_d[i])*(1-u)+np.interp(px,front_x[i+1],front_d[i+1])*u
        return (px,depth+lift,py)

    for side in (-1,1):
        ball('Ear concha', (side*29.4,-6.1,82),(4.65,7.3,10.65),skin,'head',25)
        tube('Ear helix',guide([(side*29.5,-1.5,73),(side*33.2,-3.8,73),
                                (side*34.6,-4.9,79),(side*33.2,-3,87),
                                (side*30,0,89)]),1.1,skin,'head',9)
        ball('Ear inner fold',(side*32.15,-.3,81.7),(1.41,2.31,4.77),ear_warm,'head',16)
        ball('Nostril shadow',fit(side*4.45,84.6,.31),(1.26,.96,.56),dark,'head',18)

    def mouth_edge(u):
        top = 92.57-2.85*u*u+.75*u**4+.35*np.cos(u*13)*np.exp(-(u/.26)**2)
        bottom = 97.59-6.85*u*u-.42*u
        return top,bottom

    u = np.linspace(-1,1,65)
    net('Open smile',np.array([[fit(15.15*k,(1-v)*mouth_edge(k)[0]+v*mouth_edge(k)[1],1.1)
                                for k in u] for v in np.linspace(0,1,12)]),mouth,'head',wrap=False)
    for which,mat in enumerate((lip,lower)):
        pts = [fit(k*15.25,mouth_edge(k)[which], 1.52) for k in u]
        width = (.58+.38*which+.17*np.cos(u*7))*(1-u*u)**.6+.045
        tube('Sculpted smiling lip',pts,width,mat,'head',12)
    gum_points = [fit(k*13.4,mouth_edge(k*.885)[0]+.35,1.28) for k in u]
    tube('Gum behind upper incisors',gum_points,.65,gums,'head',8)
    # Contiguous enamel with shallow scallops between raised crowns.
    u = np.linspace(-.924,.921,119)
    v = np.linspace(0,1,13)
    tooth_edges = np.array([-.847,-.672,-.47,-.237,0,.237,.46,.662,.829])
    interstice = np.exp(-((u[:,None]-tooth_edges)/.016)**2).max(axis=1)
    crowns = np.asarray([[fit(k*15.15,mouth_edge(k)[0]+.48+t*(2.88*(1-.71*k*k)-.39*seam),
                              1.49+.53*np.sin(t*np.pi)-.33*seam)
                          for k,seam in zip(u,interstice)] for t in v])
    upper_teeth = net('Continuous sculpted upper enamel',crowns,enamel,'head',wrap=False)
    color = np.asarray(enamel.diffuse_color[:3])
    tint = 1-.082*interstice[None,:]-.21*v[:,None]**6-.12*(1-v[:,None])**5
    upper_teeth['surfaceProfile'] = 'eye'
    paint(upper_teeth,tint[...,None]*color,12,377,wrap=False)

    for s in (-1,1):
        phase = np.arange(100)*TAU/100
        center = 15.9
        x = center+(12.6+1.02*np.cos(phase)-1.0*np.sin(2*phase))*np.cos(phase)
        y = 69+(6.6+1.34*np.cos(phase)+.65*np.sin(phase))*np.sin(phase)+1.18*np.cos(phase)

        def aviator(xx,yy,r):
            depth = 40.9-.011*(xx-9)**2+.65*(1-r*r)-.09*(yy-67)
            return np.stack(np.broadcast_arrays(s*xx,depth,yy),axis=-1)

        lens = net('Rounded gold aviator lens',np.asarray([
            aviator(center+u*(x-center),69+u*(y-69),u) for u in np.linspace(.008,1,19)
        ]),amber,'head',caps=False)
        tint = np.clip(.52+.32*np.cos(phase)[None,:]-.37*np.sin(phase)[None,:]*np.linspace(.008,1,19)[:,None],0,1)
        shade = np.asarray(amber.diffuse_color[:3])
        reflection = np.asarray(lens_top.diffuse_color[:3])
        lens['surfaceProfile'] = 'eye'
        paint(lens,shade+tint[...,None]*(reflection-shade)*.61,12 if s<0 else 128,341)
        rim = aviator(np.r_[x,x[0]],np.r_[y,y[0]],1)
        tube('Gold aviator wire frame',rim,.71,gold,'head',11,closed=True)
        tube('Hinged aviator temple',guide([(s*27.8,37.7,65.4),(s*30.9,27,64.6),(s*31.9,14,66.3),
                                            (s*32.6,2.1,69.1),(s*31,-7.2,75.5)]),.59,bridge,'head',10)
        ball('Gold hinge cap',(s*28.34,37.65,65.55),(1.05,.79,.78),gold,'head',14)
    tube('Upper bridge',guide([(-7.2,40.6,63.5),(-3,41.5,60.95),(0,42,60.5),(3,41.5,60.95),(7.2,40.6,63.5)]),.59,gold,'head',9)
    tube('Nose bridge',guide([(-4.9,40.9,69),(-2.5,44.3,67.6),(0,45.3,67.3),(2.5,44.3,67.6),(4.9,40.9,69)]),.56,gold,'head',9)
    curls()
