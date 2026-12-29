"""Fit and weather Static's sewn separates and strapped leather boots."""
import numpy as np

from mesh import AROUND, ellipsoid, grid, material, mesh, paint, panel, piece, pigment, smooth_profile, stitch
from rig import ANKLES, ramp


rng = np.random.default_rng(21821)


def profile(rows, y):
    return smooth_profile(rows,np.asarray(y).ravel())[:,:,0].reshape((len(rows[0])-1,)+np.shape(y))


def surface_color(p, mat, shade=1):
    x,d,y = np.moveaxis(p,-1,0)
    lines = .057*np.sin(.69*x+.49*d+.08*y)+.049*np.cos(.4*x-.34*d-.50*y)
    spots = .06*np.cos(.18*x+.39*d)*np.sin(.13*y+.12*x)+.052*rng.normal(size=x.shape)
    return pigment(mat)*(shade+lines+spots)[...,None]


def closed(rail):
    return np.vstack([rail,rail[:1]])


def moto(fit,m,trace):
    t = np.linspace(0,1,123)[:,None]
    u = np.linspace(0,1,129)[None,:]
    y = 142+t*161+0*u
    half_open = .27+.25*ramp(y,178,142)+.055*np.sin(.036*y)
    armhole = np.pi*.5-.59*ramp(y,157,179)*ramp(y,226,209)
    cx, d, w, r = profile(fit['vest'],y)

    def vest_chart(a):
        wrinkle = .9*np.cos(9*a+.087*y)+.86*np.sin(13*a-.047*y)
        return np.stack([cx+(w+wrinkle)*np.sin(a),d+(r+wrinkle)*np.cos(a),y+.26*wrinkle],-1)

    def bound(label,rail):
        trace(label,'vest',rail,m['lining'],1.02)
        visible = rail+[0,.47*np.sign(np.mean(rail[:,1])),0]
        for k in range(1,len(visible)-2,4):
            trace('Waxed thread on welt','vest',visible[k:k+3],m['linen'],.43)

    back = vest_chart(np.pi-armhole+2*armhole*u)
    v = grid('Sewn ivory moto back','vest',back,m['hide'])
    v['GarmentCode panel'] = 'Moto back'
    x, _, yy = np.moveaxis(back,-1,0)
    cx0,cy0 = 0,223
    dx,dy = x-cx0,yy-cy0
    lens = 16.5*np.maximum(0,1-(dx/40)**2)**1.23
    cover = ramp(lens-abs(dy),-.7,.85)*ramp(abs(dx),41,39)
    highlight = ramp(lens*.65-abs(dy+.65),-.6,.6)*ramp(abs(dx),34,31)
    eye_disk = ramp(np.hypot(dx,dy*.91),11.0,9.7)
    pin = .91*np.exp(-((dx-3.4)/1.4)**2-((dy+4.4)/1.48)**2)
    seal = cover*np.maximum(1-highlight,eye_disk*(1-pin))
    for i,a0 in enumerate(np.linspace(0,AROUND,15,endpoint=False)):
        c,s = np.cos(a0),np.sin(a0)
        along, off = dx*c+dy*s,-dx*s+dy*c
        start = 31+14*abs(c)+2.4*(i%2)
        end = start+14+(i%3)*4
        width = 2.45+.69*(i%2)
        shape = ramp(along,start,start+3)*ramp(along,end,end-5)
        shape *= ramp(abs(off-.024*(along-start)**2),width+.45,width-.55)
        seal = np.maximum(seal,shape)
    pigment_back = surface_color(back,m['hide'],.95)
    shade = .90+.09*np.sin(.79*x+.47*yy)
    paint(v,pigment_back*(1-seal[...,None])+seal[...,None]*pigment(m['ink'])*shade[...,None],'silk-panel')
    for rail in (back[0],back[-1],back[:,0],back[:,-1]):
        bound('Bound back panel edge',rail)

    # Narrow seam line rises from the hem and meets the horizontal back yoke.
    for j in (31,97):
        rail = back[27:,j].copy()
        rail[:,1] -= .50
        trace('Rear princess seam','vest',rail,m['lining'],.57)
    bound('Double-stitched back yoke',back[16]+[0,-.69,0])

    collar,p = piece('Turned ivory stand collar','vest',
                     [(135,0,-9,23,24),(143,0,-11,28,28),(151,0,-11,31,30),(157,0,-12,33,29)],
                     m['hide'],28,116,folds=.9,opening=[(135,.63),(157,.81)])
    collar['GarmentCode panel'] = 'Stand collar'
    for rail in (p[0],p[-1],p[:,0],p[:,-1]):
        bound('Stitched collar edge',rail)

    for side, name in ((1,'Left'),(-1,'Right')):
        pts = vest_chart(side*(half_open+(armhole-half_open)*u))
        form = pts if side>0 else pts[:,::-1]
        leather = grid('Sewn ivory moto front','vest',form,m['hide'])
        leather['GarmentCode panel'] = name+' moto front'
        wear = .88+.12*np.sin(np.pi*u)*ramp(y,299,249)+.09*np.cos(.19*y+.23*pts[...,0])
        color = surface_color(pts,m['hide'],wear)
        paint(leather,color if side>0 else color[:,::-1],'silk-panel')
        for rail in (pts[0],pts[-1],pts[:,0],pts[:,-1]):
            bound('Turned moto edge',rail)
        paths = [(19,145),(44,155),(53,168),(61,181),(52,186),(61,199),(37,224),
                 (24,246),(22,208),(20,174)]

        def fit_detail(px,py,lift):
            i = int(np.clip((py-142)*122/161,0,122))
            rail = pts[i]
            return (side*px,np.interp(px,side*rail[:,0],rail[:,1])+lift,py)

        lapel = np.array([fit_detail(x0,y0,2.3+2.8*np.sin((y0-145)*np.pi/110)) for x0,y0 in paths])
        ob = panel('Folded peaked lapel','vest',lapel,2.2,m['hide'])
        ob['GarmentCode panel'] = name+' lapel'
        bound('Lapel welt',closed(lapel+[0,2.34,0]))
        tab = np.array([fit_detail(x0,y0,3.1) for x0,y0 in [(52,159),(73,161),(85,168),(75,175),(54,169)]])
        ob = panel('Pointed shoulder tab','vest',tab,2.1,m['hide'])
        ob['GarmentCode panel'] = name+' shoulder tab'
        trace('Folded epaulet edge','vest',closed(tab+[0,2.17,0]),m['lining'],.83)
        for x0,y0,lift in [(55,176,9),(54,201,7),(42,264,3),(38,287,3),(69,167,7)]:
            p0 = fit_detail(x0,y0,lift)
            ellipsoid('Antique snap rim','vest',p0,(3.73,1.47,3.69),m['darkmetal'],18)
            ellipsoid('Rounded brass snap','vest',np.array(p0)+[0,.85,0],(2.84,1.37,2.79),m['brass'],18)
        zipper = np.array([fit_detail(x0,y0,1.26) for x0,y0 in zip(np.linspace(49,65,19),np.linspace(237,222,19))])
        trace('Moto slanted pocket opening','vest',zipper,m['lining'],1.14)
        for p0 in zipper[1::2]:
            trace('Pocket zipper tooth','vest',[p0+[-.60,.66,-.74],p0+[.61,.56,.74]],m['brass'],.35)
        tab2 = np.array([fit_detail(x0,y0,1.3) for x0,y0 in [(44,258),(66,263),(66,277),(42,274)]])
        panel('Waist adjustment tab','vest',tab2,1.5,m['hide'])
        bound('Waist tab seam',closed(tab2+[0,1.61,0]))

    a = np.linspace(0,AROUND,136,endpoint=False)[None,:]
    t = np.linspace(0,1,65)[:,None]
    top_line = 173+48*np.maximum(np.cos(a),0)**5+17*np.maximum(-np.cos(a),0)**2
    hem = 293-6.5*np.maximum(np.cos(a),0)**7
    y = top_line+(hem-top_line)*t
    x,d,w,r = profile(fit['top'],y)
    wrinkles = (1.02+.81*ramp(y,228,291))*np.sin(7*a+.106*y)+.36*np.cos(19*a+.062*y)
    inner = np.stack([x+(w+wrinkles)*np.sin(a),d+(r+wrinkles)*np.cos(a),y],-1)
    tank = grid('Cut and sewn black zip tank','vest',inner,m['denim'],True)
    tank['GarmentCode panels'] = 'Zip tank front, Zip tank back'
    paint(tank,surface_color(inner,m['denim'],.72),'denim')
    for rail in (inner[0],inner[-1]):
        trace('Folded tank welt','vest',closed(rail),m['belt'],1.23)
    rail = inner[:,0]+[0,1.10,0]
    trace('Tank zipper tape','vest',rail,m['belt'],1.72)
    for p0 in rail[1::3]:
        trace('Tank zipper oxide teeth','vest',[p0+[-1.18,.56,0],p0+[1.18,.56,.3]],m['darkmetal'],.52)
    loop = np.linspace(0,AROUND,27)
    p0 = rail[12]
    trace('Teardrop pull on tank zipper','vest',np.c_[1.75*np.sin(loop),.29*np.sin(loop),3.53*np.cos(loop)]+p0,
          m['brass'],.58)


def denim_surface(fit,side,y,a,lift=0):
    y,a = np.broadcast_arrays(y,a)
    center,d,w,r = profile(fit['leg'],np.clip(y,325,678))
    wrinkle = (.9+1.25*ramp(y,439,667))*(.54*np.sin(8*a+.073*y)+.46*np.sin(6*a-.125*y))
    crease = 1.5*np.cos(.26*y+1.9*np.sin(a))*ramp(y,519,586)*ramp(y,670,631)
    x_leg = center+(w+wrinkle+lift)*np.sin(a)
    d_leg = d+(r+wrinkle+crease+lift)*np.cos(a)
    angle = np.clip((a+np.pi*.5)*.5,0,np.pi)
    _,d0,w0,r0 = profile(fit['seat'],np.clip(y,320,441))
    x_hip = (w0+lift)*np.sin(angle)
    d_hip = d0+(r0+lift)*np.cos(angle)
    leg = ramp(y,386,445)
    return np.stack([side*(x_hip*(1-leg)+x_leg*leg),d_hip*(1-leg)+d_leg*leg,y+.55*wrinkle*leg],-1)


def jeans(fit,m):
    a = np.linspace(-np.pi*.5,np.pi*1.5,167)[None,:]
    y = np.linspace(322,676,181)[:,None]
    hole_sets = {
        -1: [(466,-.08,.83,8.5),(509,.11,.66,4.4),(531,.09,.85,8.5),
             (555,.06,.72,6.6),(599,-.03,.77,10.1)],
        1: [(535,-.06,.86,8.8),(554,-.06,.68,6.3),(601,-.03,.80,10.4)],
    }
    for side,name in ((-1,'Right'),(1,'Left')):
        coords = denim_surface(fit,side,y,a)
        rows,cols = coords.shape[:2]
        middle_y,middle_a = (y[1:]+y[:-1])*.5,(a[:,1:]+a[:,:-1])*.5
        tear = np.zeros((rows-1,cols-1),bool)
        for at,angle,w,h in hole_sets[side]:
            ua = (middle_a-angle)/w
            uy = (middle_y-at)/h
            tear |= (abs(ua)**3+abs(uy)**2)<(1+.055*np.cos(ua*17+uy*9+at))**2
            tt = np.linspace(0,AROUND,84)
            fray = 1+.064*np.sin(tt*19+at)+.027*np.sin(tt*29)
            edge_a = angle+w*fray*np.sign(np.sin(tt))*abs(np.sin(tt))**(2/3)
            edge_y = at+h*fray*np.cos(tt)
            rail = denim_surface(fit,side,edge_y,edge_a,.33)
            stitch('Torn denim raw edge','denim',rail,.55,m['twill'],7)
            stitch('Exposed discolored weft','denim',rail-[0,.06,.47],.26,m['shred'],6)
            for j in range(0,len(tt)-1,7):
                q0 = rail[j]
                shift = np.array([rng.uniform(-1.7,2.4),rng.uniform(.11,1.11),rng.uniform(-1,4.1)])
                stitch('Fuzz at knee tear','denim',[q0,q0+shift*.6,q0+shift],[.23,.15,.035],m['shred'],5)
            for j in range(2):
                aa = np.linspace(angle-w*.97,angle+w*.97,45)
                yy = at+(-1 if j else 1)*(h*.49+.92*np.sin(5*aa+at))
                strand = denim_surface(fit,side,yy,aa,.38-.39*np.sin(5*aa))
                stitch('Loose horizontal knee weft','denim',strand,.31,m['twill'] if j else m['denim'],6)
        f = [(i*cols+j,i*cols+j+1,(i+1)*cols+j+1,(i+1)*cols+j) for i in range(rows-1) for j in range(cols-1) if not tear[i,j]]
        if side < 0:
            f = [q[::-1] for q in f]
        ob = mesh('Sewn ripped black denim','denim',coords,f,m['denim'])
        ob['GarmentCode panels'] = name+' denim front, '+name+' denim back'
        wear = .82+.23*ramp(np.cos(a),-.1,.94)+.08*np.cos(.14*y)
        paint(ob,surface_color(coords,m['denim'],wear),'denim')
        under = denim_surface(fit,side,np.linspace(448,622,65)[:,None],np.linspace(-1.13,1.13,66)[None,:],-2.8)
        under = under if side>0 else under[:,::-1]
        ob = grid('Skin behind torn jeans','denim',under,m['skin'])
        paint(ob,surface_color(under,m['skin'],.82),'silk-panel')
        for theta in (1.46,4.49):
            yy = np.linspace(324,674,125)
            for da,rad in [(0,.67),(.037,.37)]:
                stitch('Double-run denim leg seam','denim',denim_surface(fit,side,yy,theta+da,.79),rad,m['twill'],7)
        for theta in (-.47,.45):
            tt = np.linspace(0,1,61)
            rail = denim_surface(fit,side,337+37*tt,theta+.72*tt**.53,1.13)
            stitch('Pocket opening denim welt','denim',rail,1.0,m['twill'],8)
        yy = np.linspace(329,422,75)
        fly = denim_surface(fit,side,yy,-1.44+.32*ramp(yy,387,422),1.23)
        stitch('Fly seam','denim',fly,.85,m['twill'],7)


def wrap(fit,m,trace,buckle):
    width = np.linspace(0,1,177)[None,:]
    t = np.linspace(0,1,105)[:,None]
    dark = pigment(material('Tartan near-black yarn','242621',.84))
    dyed = pigment(m['plaid'])
    olive = pigment(material('Olive twill transposed yarn','514e23',.84))
    yellow = pigment(material('Faint tartan pinstripe','a28e3f',.84))
    for layer,cut in enumerate(fit['wrap']):
        a = cut['arc'][0]+(cut['arc'][1]-cut['arc'][0])*width
        aa = a+.123*t*np.sin(a*1.3)+.049*np.sin(a*3)*t*t
        aa += .35*t**1.65*(ramp(width,.23,0)-ramp(width,.78,1))
        gathered = cut['gather']*(.62*np.cos(a*11+t*4)+.37*np.sin(a*17-t*5))
        folds = (4+gathered)*np.sin(np.pi*t*.87)
        tails = profile([(u,l) for u,l in zip(np.linspace(0,1,5),cut['tails'])],width)[0]
        rag = (2.8*np.sin(width*128+layer)+2.2*np.sin(width*317)+5.1*np.sin(width*61)) * t**7
        fall = cut['top']+t*tails+rag+5*np.sin(a*2.8)*np.sin(np.pi*t)
        grow = cut['flare']*t**.80
        edge = 4.6 if layer==0 else 0
        x = (67+edge+grow+folds)*np.sin(aa)
        depth = -14+(53+edge+grow+folds)*np.cos(aa)
        # The split tails clear the outer knees as the cloth and denim share leg weights.
        x += 10.4*np.sin(a)*ramp(fall,398,603)
        depth -= (5+11*t)*ramp(-np.cos(a),.25,.92)
        p = np.stack([x,depth,fall],-1)
        ob = grid('Draped acid tartan wrap','plaid',p,m['plaid'])
        ob['GarmentCode panel'] = cut['name']
        v0 = width*(12.2+.8*layer)+.4*np.sin(np.pi*t)+.13*layer
        v1 = .29+(fall-cut['top'])/22.3+.39*np.cos(a*2.14)-.33*t*np.sin(a*4)
        v0,v1 = np.broadcast_arrays(v0,v1)
        a0 = ramp(np.sin(AROUND*v0),-.25,.12)[...,None]
        a1 = ramp(np.sin(AROUND*v1),-.25,.12)[...,None]
        weave = dark*(1-a0)*(1-a1)+olive*(a0*(1-a1)+a1*(1-a0))+dyed*a0*a1
        line = (.16*np.power(np.maximum(0,np.cos(2*AROUND*v0)),12)+
                .13*np.power(np.maximum(0,np.cos(2*AROUND*v1)),12))[...,None]
        pilling = .87+.19*np.sin(v0*144+v1*201)+.10*np.sin(v0*72-v1*45)+.079*rng.normal(size=x.shape)
        rgb = ((1-line)*weave+line*yellow)*pilling[...,None]
        paint(ob,rgb,'silk-panel')
        # Bias-cut hem has thread tails rather than an uninterrupted solid edge.
        for j in range(2,p.shape[1]-2,3):
            point = p[-1,j]
            len_fray = 2.6+rng.uniform(0,14)*(rng.random()>.36)
            tail = point+[rng.uniform(-3,3),rng.uniform(-1.6,1.6),len_fray]
            trace('Unraveled tartan hem','plaid',[point,p[-1,j]*.43+tail*.57,tail],
                  m['plaid'] if j%2 else m['denim'],[.59,.40,.075])
        for rail in (p[:,0],p[:,-1]):
            trace('Rolled plaid bias seam','plaid',rail,m['twill'],.81)

    for level in (0,1):
        a = np.linspace(0,AROUND,152,endpoint=False)[None,:]
        t = np.linspace(0,1,19)[:,None]
        y = (334+22*level)+(9+9*level)*t+4.9*np.sin(a)*(2*level-1)
        _,d,w,r = profile(fit['seat'],y)
        form = np.stack([(w+1.5+2.6*level)*np.sin(a),d+(r+2+1.7*level)*np.cos(a),y],-1)
        ob = grid('Fitted black leather belt','belt',form,m['belt'],True)
        ob['GarmentCode panel'] = 'Waistband'
        paint(ob,surface_color(form,m['belt'],.97),'leather')
        for rail in (form[0],form[-1]):
            trace('Scuffed belt border','belt',closed(rail),m['twill'],.69)
        for a0 in np.linspace(-1.26,1.26,10):
            y0 = 340+25*level+np.sin(a0)*4.9*(2*level-1)
            _,d0,w0,r0 = profile(fit['seat'],y0)
            cx = (w0+4)*np.sin(a0)
            if level==1 and 0 < cx < 19:
                continue
            t = np.linspace(0,AROUND,22)
            dd = d0+(r0+3.3)*np.cos(a0)
            trace('Belt brass eyelet','belt',np.c_[cx+1.93*np.sin(t),dd+.86*np.sin(a0)*np.sin(t),y0+1.9*np.cos(t)],
                  m['brass'],.56)
        for a0 in (1.08,2.15,3.5,4.33,5.29):
            y0 = 341+23*level+5*np.sin(a0)*(2*level-1)
            _,d0,w0,r0 = profile(fit['seat'],y0)
            cx,dd = (w0+4.5)*np.sin(a0),d0+(r0+4.9)*np.cos(a0)
            q = np.array([(cx-2.9,dd,y0-7.7),(cx+2.9,dd,y0-7.7),(cx+2.9,dd,y0+7.1),(cx-2.9,dd,y0+7.1)])
            panel('Waist belt loop','belt',q,1.43,m['denim'])

    buckle('belt',(12.5,38.7,364),27.5,26,-.29)
    ellipsoid('Jeans waist button','belt',(3,26,332),(3.06,1.75,3.1),m['brass'],16)
    for run in (0,1):
        for j,t in enumerate(np.linspace(0,1,11 if run==0 else 9)):
            x = -60+(38+9*run)*t
            d = 25+8*np.sin(np.pi*t)+2.3*run
            y = 371+(18-7*run)*t+(51-12*run)*np.sin(np.pi*t)**1.18
            a = np.linspace(0,AROUND,23)
            dx,dy = 3.5*(1-.53*abs(t-.5)),5.1
            points = np.c_[x+dx*np.sin(a)*(1-.53*(j%2)),d+2.10*np.sin(a)*(j%2),y+dy*np.cos(a)]
            trace('Hanging hip chain link','belt',points,m['edge'] if j%2==0 else m['brass'],.74)


def boots(m,trace,buckle):
    for side,ankle in zip((1,-1),ANKLES):
        x0 = abs(ankle[0])
        calf = [(649,x0-6,-8,23.1,27.6),(661,x0-5,-8,24.7,28.9),
                (681,x0-4,-9,23.5,26.5),(711,x0-3,-8,21.0,23.2),
                (737,x0-2,-7,19,24.6),(764,x0-1,-6,18.5,23),
                (784,x0,-4,18.2,26.9),(805,x0,-4,21.3,28.7),
                (826,x0,-2,24.2,32.3)]
        ob,p = piece('Knee boot leather shaft','boot',calf,m['boot'],81,96,sign=side,folds=2.3,section=.93)
        paint(ob,surface_color(p,m['boot'],.89),'leather')
        top_band = [(649,x0-6,-8,24.1,28.8),(657,x0-6,-8,25,30),
                    (666,x0-5,-8,24.5,29.1)]
        _,border = piece('Folded boot shaft lip','boot',top_band,m['belt'],19,71,sign=side,section=.87)
        for rail in (border[0],border[-1]):
            trace('Shaped boot upper piping','boot',closed(rail),m['twill'],.65)
        for j in (25,50,71):
            trace('Boot shaft leather seam','boot',p[:,j]*[1.003,1.007,1],m['twill'],.56)
        for height,width in [(671,17),(705,16),(735,16),(763,15)]:
            c,d,w,r = profile(calf,height)
            c,d,w,r = float(c),float(d),float(w),float(r)
            t = np.linspace(-np.pi,np.pi,85)
            yy = height+2.05*np.sin(t)+.84*np.cos(2*t)
            rail = np.c_[side*(c+(w+2.67)*np.sin(t)),d+(r+2.46)*np.cos(t),yy]
            strap = np.stack([rail+[0,0,-7.05],rail+[0,0,7.05]])
            grid('Cross calf leather buckle strap','boot',strap,m['belt'])
            for edge in strap:
                trace('Strap edge and stitching','boot',edge,m['twill'],.69)
                for point in edge[1::6]:
                    ellipsoid('Tiny strap stitch','boot',point, (.50,.50,.40),m['shred'],9)
            buckle('boot',(side*(c+3),d+r+4.64,height),width,12.3,side*.12)
            for theta in (-.64,-.93,.73):
                point = (side*(c+(w+3.11)*np.sin(theta)),d+(r+2.91)*np.cos(theta),height+1.9*np.sin(theta))
                ellipsoid('Calf strap rivet','boot',point,(1.41,.81,1.33),m['brass'],12)

        outsole = [(-35,13.8,817,851),(-31,21.3,803,854),(-22,24,793,856),
                   (-10,24.7,790,856),(6,23,794,844),(21,24,803,843),
                   (36,29,808,855),(50,30.6,806,857),(63,25.8,812,858),
                   (72,13.7,817,857),(75,1.3,821,850)]
        d = np.linspace(-35,75,69)[:,None]
        a = np.linspace(0,AROUND,80,endpoint=False)[None,:]
        w,top,bottom = profile(outsole,d)
        toe = side*x0+.035*side*d+(w*np.sin(a))*.94
        footprint = bottom-11-(bottom-11-top)*np.maximum(0,np.cos(a))**.68
        q = np.stack([toe,d+0*a,footprint],-1)
        ob = grid('Sculpted broad toe box and heel','boot',q,m['boot'],True,True)
        paint(ob,surface_color(q,m['boot'],.93),'leather')
        for at in (-20.0,32.0,47.0):
            j = int(np.clip((at+35)*68/110,0,68))
            trace('Toe cap seam and heel counter','boot',q[j]+[0,0,-.53],m['twill'],.66)

        # Build the sole edge as a continuous welt, with independently molded lug blocks.
        t = np.linspace(0,AROUND,132,endpoint=False)
        sl = np.cos(t)
        edge_d = 20+55*sl
        edge_x = side*x0+(24.5+5.4*sl)*np.sign(np.sin(t))*abs(np.sin(t))**.68+.028*side*edge_d
        z0 = 827.9+.9*np.sin(3*t)
        body = np.array([np.c_[edge_x,edge_d,z0],np.c_[edge_x*1.003,edge_d+sl*.71,z0+7.3],
                         np.c_[edge_x,edge_d,z0+13.4]])
        grid('Heavy molded rubber platform','boot',body,m['sole'],True,True)
        trace('Boot leather welt','boot',closed(body[0]),m['lining'],.82)
        trace('Welt stitch line','boot',closed(body[0]+[0,0,2.22]),m['twill'],.56)
        for j in range(0,len(t),6):
            next_j = (j+4)%len(t)
            r = np.array([body[1,j],body[1,next_j],body[1,next_j],body[1,j]])
            r[2:,0] = side*x0+(r[2:,0]-side*x0)*.70
            r[2:,1] = 20+(r[2:,1]-20)*.84
            heel = edge_d[j] < 10
            front = edge_d[j] > 19
            z = 858.5 if heel or front else 845.5
            bottom = r.copy()
            bottom[:,2] = z
            obj = grid('Deep segmented sole lug','boot',np.stack([r,bottom]),m['sole'],True,True)
            bevel = obj.modifiers.new('Cast lug corner','BEVEL')
            bevel.width = .0009
            bevel.segments = 2

        u = np.linspace(0,np.pi,52)
        instep = np.c_[side*x0+22*np.cos(u),21+8*side*np.cos(u),
                       815-21.1*np.sin(u)**.82]
        trace('Angled instep strap','boot',instep,m['belt'],4.15)
        trace('Instep strap bound edge','boot',instep+[0,1.16,-2.6],m['twill'],.58)
        buckle('boot',(side*(x0+8),28.3,794),15,13.4,-side*.61)
