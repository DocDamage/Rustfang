from math import pi, sin, cos, exp, sqrt
from brush import Brush, INK, BRASS, IVORY, blend, spline

# Width of mouth, lift at each corner, bridge projection, brow slope, fullness of cheek.
expressions={
 'pomp':(.217,.046,.094,.083,.026),'cap':(.153,-.026,.099,-.017,.017),
 'tails':(.159,.039,.054,.064,.023),'quiff':(.139,.018,.089,.052,.008),
 'helmet':(.144,-.012,.073,.079,.011),'truss':(.124,.006,.062,.031,.019),
 'curls':(.178,.051,.071,.054,.029),'fin':(.209,.061,.047,.061,.022),
 'veil':(.119,-.019,.078,-.034,-.015),'toad':(.241,.024,.032,.054,.041),
 'chef':(.147,-.023,.069,.109,.043),'horn':(.175,.024,.073,.085,.031),
 'beak':(.095,.014,.043,.124,.005),'flare':(.126,.018,.039,.058,.014),
 'hardhat':(.172,-.028,.118,-.025,.021),'rail':(.119,.007,.067,.057,.014),
 'moth':(.092,-.008,.044,-.015,.018),'rescue':(.151,.018,.05,.036,.026),
 'lure':(.225,-.022,.052,.078,.035),'drill':(.142,.011,.064,-.023,.034),
 'vault':(.145,-.026,.087,.105,.003),'prism':(.107,.003,.046,.029,.009),
 'top':(.216,.07,.078,.098,.018),
 'clown':(.213,.064,.058,-.041,.047),'harlequin':(.118,.021,.049,.019,.006)
}

def greasepaint(d,x,y,front,c):
    """The midway's make-up, painted over the skin before the features go on."""
    t=d['hat']
    if t not in ('clown','harlequin') or front<=.02:return c
    diamond=lambda q,w,h:abs(abs(x)-.181)/w+abs(y-.452)/h<1 and x*q>0
    if t=='clown':
        if ((x/.292)**2+((y-.165-.9*x*x)/.083)**2)<1:return d['jacket'] if d['alt'] else 0xb8262b
        if diamond(1,.105,.235):return 0x2f4f9c if not d['alt'] else 0x241f2c
        if diamond(-1,.105,.235):return 0xb8262b if not d['alt'] else 0x241f2c
        return c
    if x>0 and y<.9:c=blend(d['jacket'],0x000000,.12)
    if x<0 and abs(abs(x)-.181)/.052+abs(y-.27)/.13<1:c=INK
    return c

def bell(x,y,rx,ry):
    return exp(-(x/rx)**2-(y/ry)**2)

def sculpt(d,size):
    a=Brush((size*d['aspect'],size,size))
    a.regions={}
    t=d['hat']
    w,smile,bridge,angle,flesh=expressions[t]
    female=t in ('tails','truss','helmet','curls','moth','rescue','lure','fin','prism','drill','rail','harlequin')
    mature=t in ('cap','helmet','hardhat','quiff','veil','drill','vault','lure','rail','pomp')
    skin=d['skin']
    rouge=blend(skin,0xc53744,.4)
    shadow=blend(skin,0x42172a,.53)
    jaw=d['jaw']
    # Build a continuous surface from chin to crown. Sculpt sockets, nasal wings,
    # cupid's bow, lower lid shelf, philtrum, temples and cheek planes in the same mesh.
    profile=list(spline([(0,.019,.037,.249),(.028,jaw*.46,.149,.196),(.135,jaw,.269,.143),
        (.245,.301+(jaw-.2)*.41,.355,.071),(.344,.369,.402,.033),(.45,.386,.447,.002),
        (.57,.394,.45,0),(.734,.388,.422,-.014),(.879,.299,.334,-.051),(.98,.147,.161,-.043),
        (1.005,.003,.004,-.04)],5))
    def relief(x,y):
        r=abs(x)
        return (bridge*(.91*bell(x,y-.297,.046,.043)+.47*bell(x,y-.374,.034,.113))+
                .029*bell(r-.044,y-.281,.024,.022)-.012*bell(x,y-.244,.041,.023)
                +flesh*bell(r-.217,y-.313,.115,.069)-.027*bell(r-.19,y-.446,.127,.067)
                +.017*bell(r-.149,y-.541,.132,.047)+.009*bell(r-.037,y-.191,.047,.022)
                +.011*bell(x,y-.145,.088,.022)-.011*bell(x,y-.115,.098,.017)
                +.012*bell(x,y-.078,.097,.042))
    def z(x,y):
        for low,high in zip(profile,profile[1:]):
            if high[0]>=y:break
        _,r,b,o=low.lerp(high,min(1,max(0,(y-low[0])/(high[0]-low[0]))))
        return o+b*sqrt(max(.001,1-(x/r)**2))+relief(x,y)
    rings=[]
    for y,r,b,o in profile:
        row=[]
        for j in range(84):
            u=2*pi*j/84
            x=r*sin(u)
            f=cos(u)
            front=min(1,max(0,f*2))
            v=o+b*f+front*relief(x,y)
            color=blend(skin,rouge,front*(.86*bell(abs(x)-.224,y-.311,.104,.052)+.72*bell(x,y-.295,.06,.051)))
            color=blend(color,shadow,front*(.82*bell(abs(x)-.168,y-.49,.143,.065)+.6*bell(x,y-.255,.055,.018)))
            color=blend(color,IVORY,front*(.18*bell(x,y-.316,.019,.021)+.11*bell(x,y-.148,.061,.009)))
            row.append(a.add((x,y,v),greasepaint(d,x,y,front,color)))
        rings.append(row)
    a.surface(rings,True)
    if t=='clown':
        a.dot(0xd22a2a,0,.318,z(0,.318)+.03,.088,.084,.08,16)
        a.dot(IVORY,-.03,.35,z(0,.318)+.096,.019,.015,.01)
    for q in (-1,1):
        a.dot(skin,.377*q,.367,0,.074,.112,.054)
        a.stroke(rouge,[(q*x,y,.052,r) for x,y,r in [(.395,.32,.001),(.427,.407,.011),(.39,.433,.007),(.37,.381,.001)]])
        if t not in ('toad','chef','beak','drill','vault','horn','hardhat','cap'):
            a.dot(BRASS,.396*q,.279,.045,.024)
            if d['alt'] or t in ('curls','quiff','prism'):
                a.stroke(BRASS,[(q*(.41+.053*sin(i*pi/8)),.185+.091*cos(i*pi/8),.048,.009) for i in range(17)],steps=1)
        if t=='helmet' and q==(1 if d['alt'] else -1):
            a.dot(INK,q*.181,.436,.397,.144,.113,.071)
            a.stroke(INK,[(q*.375,.671,.242,.019),(q*.207,.505,.464,.019),(q*.091,.373,.467,.017),(-q*.31,.24,.261,.014)])
            a.stroke(BRASS,[(q*.15,.462,.471,.004),(q*.207,.395,.464,.009)])
            continue
        eye(a,d,q,z,angle,female,mature,shadow)
        if t not in ('chef','drill','beak','toad','lure'):
            a.stroke(shadow,[(q*x,y,z(x,y)+.003,r) for x,y,r in [(.018,.272,.001),(.04,.279,.006),(.066,.275,.001)]])
        if t in ('truss','tails','rescue','pomp'):
            for j in range(8):
                x=.091+.021*j
                y=.31+.016*sin(j*13.8)
                a.dot(shadow,q*x,y,z(x,y)+.003,.004+j%3*.0015,n=6)
        if mature:
            for j in range(2):
                a.stroke(shadow,[(q*x,y,z(x,y)+.003,r) for x,y,r in [(.252,.393-j*.019,.001),
                    (.306,.39-j*.024,.004),(.337,.37-j*.022,.001)]])
    if t not in ('fin','drill','toad','beak','lure','top'):
        # A strip behind the lip ink opens with the lower lip.
        start=len(a.points)
        rows=[]
        for j in range(4):
            row=[]
            for i in range(-16,17):
                u=i/16
                x=w*u
                y=.17+smile*u*u+.009*u+(-.012+.004*j)*(1-u*u)
                row.append(a.add((x,y,z(x,y)+.006),0x551627 if j==0 else INK))
            rows.append(row)
        a.surface(rows)
        a.regions['mouth']=(start,len(a.points))
        lips=0x91243c if female else shadow
        for k in range(2):
            path=[]
            for i in range(-12,13):
                u=i/12
                x=u*w
                y=.17+smile*u*u+.009*u+(.004 if k else -.02)*(1-u*u)
                path.append((x,y,z(x,y)+.007,(.009 if k else .014)*(1-abs(u)**3)))
            first=len(a.points)
            a.stroke(INK if k else lips,path,steps=1)
            if k==0:a.regions['lip']=(first,len(a.points))
        if smile>.025:
            a.stroke(IVORY,[(x,y-.007,z(x,y)+.015,r*.86) for x,y,_,r in path],steps=1)
    if d['alt'] or t in ('pomp','helmet'):
        q=-1 if d['alt'] else 1
        for start,end in [(.638,.529),(.381,.221)]:
            path=[]
            for j in range(8):
                y=start+(end-start)*j/7
                x=.154+.19*y+.005*sin(j*1.3)
                path.append((q*x,y,z(x,y)+.004,.008*sin(j*pi/7)))
            a.stroke(0x933f47,path,steps=1)
    return a

def eye(a,d,q,z,angle,female,mature,shadow):
    start=len(a.points)
    h=d['eye']*.94+.009
    t=d['hat']
    def bounds(u):
        y=.439+(u-.5)*d['slant']*.76
        return y-h*.75*sin(pi*u)**.72,y+h*.94*sin(pi*u)**.75
    def point(u,y,offset=0):
        x=.049+.258*u
        lo,hi=bounds(u)
        return (q*x,y,z(x,y)+.008+offset+.034*sin(pi*u)*max(0,1-((y-(hi+lo)*.5)/h)**2))
    rows=[]
    for j in range(9):
        row=[]
        for i in range(29):
            u=i/28
            lo,hi=bounds(u)
            row.append(a.add(point(u,lo+(hi-lo)*j/8),blend(IVORY,0x8b637f,max(0,(j-5)*.19))))
        rows.append(row)
    a.surface(rows,reverse=q<0)
    pupil=len(a.points)
    iris=d['iris']
    radius=min(.067,h*.72)
    for r,color,pad in [(1.04,INK,.004),(.88,iris,.008),(.52,INK,.013)]:
        rings=[]
        for j in range(7):
            row=[]
            for i in range(25):
                u=.474+(i/12-1)*radius*r/.258
                lo,hi=bounds(u)
                length=sqrt(max(0,1-(i/12-1)**2))*h*r
                y=.449+(j/3-1)*length
                y=max(lo,min(hi,y))
                c=blend(color,INK,max(0,(y-.417)/h*.77))
                if color==iris:c=blend(c,IVORY,max(0,(.423-y)/h*.72))
                row.append(a.add(point(u,y,pad),c))
            rings.append(row)
        a.surface(rings,reverse=q<0)
    for j in range(6):
        u=.474+(j-2.5)*radius*.19/.258
        a.dot(iris,*point(u,.439-h*(.53+.04*cos(j)),.016),.0035,n=5)
    a.dot(0xffffff,*point(.474-q*.083,.445+h*.241,.019),.014,.014,.006)
    a.dot(IVORY,*point(.474+q*.08,.44-h*.32,.018),.005)
    lashes=len(a.points)
    top=[]
    under=[]
    for i in range(21):
        u=i/20
        lo,hi=bounds(u)
        top.append((*point(u,hi,.014),.002+.016*sin(u*2.2)))
        if i>6:under.append((*point(u,lo,.011),.006*u))
    top.append((q*.351,top[-2][1]+.037,z(.351,top[-2][1]+.037)+.028,.0001))
    a.stroke(INK,top,steps=2)
    a.stroke(INK,under,steps=1)
    if female:
        for i in range(3):
            x,y,v,_=top[16+i]
            a.stroke(INK,[(x,y,v,.008),(x+q*.037,y+.033+i*.007,v-.019,.001)])
    brow_start=len(a.points)
    brow=[]
    for i in range(11):
        u=i/10
        x=.056+u*.274
        y=.53+h*.386+angle*(u-.24)+.027*sin(pi*u)
        brow.append((q*x,y,z(x,y)+.011,(.016 if female else .028)*sin((.16+u*.84)*pi)**.53))
    a.stroke(d['hair'] if mature and t!='helmet' else INK,brow)
    a.regions[q]=(start,pupil,lashes,brow_start,len(a.points))
    if mature:
        a.stroke(shadow,[(q*x,y,z(x,y)+.004,r) for x,y,r in [(.101,.38,.001),(.198,.351,.005),(.251,.369,.001)]])
