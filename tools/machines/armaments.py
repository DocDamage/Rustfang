"""Articulated fictional combat equipment. +Z runs from the elbow towards the fist."""
from shell_geometry import *
from regalia import crest,mantle,skirt
from relic_edges import edges
def weapon(g,k,a,side):
    left=side==1
    def disc(c,z,y,r,x=.13):
        g.bar(c,(-.09,y,z),(x,y,z),r,n=14)
        g.hoop(E,(x,y,z),r,.032,'x',14)
        g.bar(S,(x,y,z),(x+.077,y,z),r*.37,n=8)
    def teeth(z,y,r,n,angle=0):
        for i in range(n):
            t=i*m.tau/n+angle
            g.panel(E,[(z+q*m.cos(t+u),y+q*m.sin(t+u)) for q,u in [(r*.83,-.28),(r*1.34,.16),(r*.93,.21)]],.097,.035,'x')
    def plate(points,c=P,t=.16):
        g.panel(c,points,t,0,'x',.008)
        g.pipe(E,[(t*.5+.012,y,z) for z,y in points+[points[0]]],.024,n=5)
    def edge(points,col=B):
        g.pipe(col,[(.112,y,z) for z,y in points],.035,.013)
    def fin(z,h,l,c=P):
        g.shard(c,(.01,0,z),(.02,h,z+l),.134,.118,E)
    def staff(l):
        g.bar(D,(0,0,-.21),(0,0,l),.095,n=10)
        for i in range(4):
            z=.07+i*l*.23;g.bar(E,(0,0,z),(0,0,z+.061),.116,n=10)
    g.bar(D,(0,0,-.28),(0,0,.36),.185,.15,10)
    for z in [-.21,.16]:g.bar(E,(0,0,z),(0,0,z+.077),.2,n=10)
    if k=='hellblock':
        for i in range(3 if a else 2):
            z=.03+i*.31
            g.bar(P,(0,0,z),(0,0,z+.33),.27+.036*i,.32+.04*i,8)
            g.bar(S,(0,0,z+.26),(0,0,z+.31),.337+.04*i,n=8)
        if a:
            for y in [-.25,.25]:g.pipe(E,[(0,y,.56),(0,y*1.37,1.02),(0,y*.82,1.37)],.122,.014)
        else:
            for y in [-.17,0,.17]:g.bar(S,(.185,y,.22),(.19,y,.94),.087,.073)
    elif k=='sawtooth':
        if a:
            plate([(-.2,.04),(.31,.33),(1.56,.41),(1.1,-.13),(.32,-.2)],E)
            for i in range(6):fin(.22+i*.16,-.39+i*.045,.24,E)
        else:
            disc(D,.57,0,.4);teeth(.57,0,.4,13);disc(P,.57,0,.24,.18)
    elif k in ('pallbearer','lowblow','undertow'):
        z=1.16 if a else .85
        staff(z)
        if k=='pallbearer':
            plate([(z-.42,.03),(z-.21,.39),(z+.11,.6),(z+.37,.53),(z+.52,.27),(z+.36,-.27),(z-.15,-.67),(z+.17,-.09),(z+.14,.19),(z-.07,.22)],P if a else S)
            if a:g.hoop(E,(.14,0,z-.25),.29,.044,'x');fin(.53,-.36,.31,E)
        elif k=='lowblow':
            if a:
                pts=[(0,0,.14),(0,.26,.53),(0,-.04,.89),(0,.29,1.23),(0,.17,1.51),(0,-.27,1.58),(0,-.56,1.34)]
                g.pipe(E,pts,.14,.016,9);disc(P,1.16,.24,.15)
            else:plate([(.56,.08),(.92,.19),(1.07,.04),(.94,-.27),(.46,-.59),(.74,-.15)],S)
        else:
            plate([(-.12,-.06),(.58,.14),(z,.38),(z+.39,.72),(z+.19,.04),(.71,-.16),(.15,-.18)],E if a else P)
            if a:fin(.48,.84,.4,E)
    elif k in ('gallows','skyhook'):
        staff(.94)
        if k=='gallows':
            if a:
                plate([(.53,.13),(1.32,.23),(1.49,.06),(1.42,-.52),(.76,-.54),(.72,-.27),(1.09,-.31),(1.13,-.08),(.51,-.06)],S,.23)
                for i in range(3):g.hoop(E,(.18,0,.14+i*.24),.126,.034,'x',10,1.32)
            else:g.pipe(S,[(0,0,.71),(0,0,1.13),(0,-.27,1.28),(0,-.45,1.08),(0,-.37,.78)],.12,.043)
        else:
            plate([(.44,.09),(1.54,.22 if a else .05),(1.23,-.18),(.81,-.24)],E if a else S)
            if a:
                g.pipe(P,[(0,.02,.22),(0,.46,.72),(0,.09,1.23)],.071)
                g.bar(S,(0,.04,.72),(0,.46,.72),.058)
    elif k in ('guttermaw','earthmover','frostbite'):
        z=1.01 if a else .82
        plate([(-.21,.24),(.37,.39),(z,.29),(z+.09,-.32),(.21,-.43),(-.25,-.23)],P,.3)
        if k=='guttermaw':
            for i in range(9):
                y=(i-4)*.069;g.bar(D if i%2 else E,(.04,y,z-.1),(.04,y*1.42,z+(.48 if a else .27)),.051,.031)
            if a:disc(E,.43,0,.305,.21);teeth(.43,0,.305,8)
        elif k=='earthmover':
            for i in range(5 if a else 3):
                y=.28-i*(.14 if a else .26)
                g.bar(E if a else S,(0,y,z-.09),(.04,y,z+(.4 if a else .16)),.098,.065,4)
            if a:
                for i in range(4):g.bar(B,(.172,-.27,i*.18),(.172,.27,i*.18+.25),.044,n=4)
        else:
            for i in range(6 if a else 3):fin(.03+i*.12,(i%2-.5)*.96,.73 if a else .5,B)
            for i in range(3):
                y=.26*m.sin(m.pi*i/3);v=.26*m.cos(m.pi*i/3)
                g.bar(B,(.2,-y,.42-v),(.2,y,.42+v),.026)
    elif k in ('greasetrap','iron-tithe'):
        if k=='iron-tithe' and left:
            plate([(-.25,0),(.02,.48),(.85,.45),(1.24,0),(.85,-.45),(.02,-.48)],P,.32)
            disc(E,.39,0,.29 if a else .2,.22)
            g.bar(D,(.27,0,.38),(.27,0,.85),.08,.12,5)
        elif k=='iron-tithe':
            staff(1.25)
            g.hoop(E,(0,0,.18),.37 if a else .25,.087,'x',8)
            for i in range(3 if a else 2):g.bar(E,(0,0,.78+i*.2),(0,-.48+i*.08,.78+i*.2),.112,n=4)
            if a:fin(.8,.46,.66,E)
        else:
            plate([(.04,-.18),(.21,.39),(1.22,.43),(1.35,-.13),(.77,-.32)],P if a else S,.24 if a else .13)
            edge([(.06,-.19),(.77,-.33),(1.35,-.14)])
            if a:
                for i in range(5):g.bar(B,(.15,-.18,.42+i*.15),(.15,.33,.34+i*.15),.042)
            else:g.hoop(D,(.09,.26,1.05),.084,.03,'x')
    elif k in ('tombhaul','graveworm'):
        if k=='tombhaul':
            disc(P,.65,0,.43 if a else .32,.25)
            if a:
                for i in [-1,1]:g.pipe(E,[(0,i*.2,.22),(.1,i*.46,.74),(.08,i*.37,1.29),(0,i*.19,1.54)],.16,.022)
            else:teeth(.65,0,.32,7)
        elif a:
            disc(D,.62,0,.46,.19);teeth(.62,0,.46,10)
            for i in [-1,1]:fin(.56,.42*i,.91,E)
        else:
            g.bar(S,(0,0,.22),(0,0,1.36),.39,.017,12)
            g.pipe(E,[(.39*(1-i/39)*m.cos(i*.52),.39*(1-i/39)*m.sin(i*.52),.21+i*.03) for i in range(38)],.051,.018)
    elif k in ('warbringer','backdraft','till'):
        if k=='till':
            staff(.92)
            if a:
                disc(E,1,0,.35);teeth(1,0,.35,5)
                disc(P,1,0,.22,.19)
            else:
                g.bar(P,(0,0,.74),(0,0,1.19),.21,.34,10)
                g.bar(E,(0,0,1.17),(0,0,1.28),.37,n=10)
        else:
            n=3 if a else 1
            for i in range(n):
                y=.23*(i-(n-1)*.5);l=(1.32 if k=='warbringer' else .89)-abs(y)
                r=.145 if a else .22
                g.bar(P,(0,y,-.06),(0,y,l),r,r*.76,10)
                g.bar(E,(0,y,l-.19),(0,y,l),r*1.11,n=10)
                g.bar(D,(0,y,l),(0,y,l+.019),r*.61,n=10)
            if k=='backdraft':g.hoop(E,(.17,0,.31),.44 if a else .31,.073,'x')
    elif k=='railreaper':
        staff(1.03)
        g.hoop(E if a else S,(0,0,1.1),.34 if a else .25,.106,'x',6 if a else 4)
        if a:fin(.62,.48,.88,E);fin(.62,-.48,.88,E)
    elif k=='machwraith':
        staff(.72)
        if a:
            g.hoop(E,(0,0,.97),.43,.055,'x',16)
            for s in [-1,1]:fin(.81,.48*s,.86,E)
        else:fin(.53,0,1.03,E)
    else:
        # Blacktop, Skidrift, Skyreaver, Prismwrit.
        if k=='blacktop':
            plate([(-.16,.12),(.74,.12),(1.64,.32),(1.43,.09),(.51,-.08),(-.11,-.08)],E if a else S)
            g.bar(E,(0,-.32,.34),(0,.32,.34),.071)
            if a:fin(.41,-.34,.84,E)
        elif k=='prismwrit':
            for i in range(5 if a else 2):g.shard(P if i%2 else E,(0,0,.11),(.18*m.sin(i),.29*(i-2 if a else i-.5),1.58-.13*i),.15,.11,B)
        elif k=='skyreaver':
            plate([(-.23,.1),(.63,.31),(1.69,.11),(1.22,-.09),(.13,-.11)],P)
            if a:fin(.12,.58,1.04,E);fin(.11,-.39,.91,E)
        elif k=='skidrift':
            plate([(-.25,-.03),(.09,.24),(1.37,.04),(.6,-.23),(.39,-.09)],P)
            if a:fin(.21,.56,1.02,E)
        else:raise ValueError(k)
def shape(shell,k,a):
    g=Forge(shell['scale']);role=shell['role']
    if role=='Mantle':mantle(g,k,a,shell['side'])
    if role=='Crest':crest(g,k,a)
    if role=='Weapon':weapon(g,k,a,shell['side'])
    if role=='Skirt':skirt(g,k,a)
    return g.finish()

def working_head(k,a,name):
    """Ornaments that follow the actual moving/breakable signature bones."""
    g=Forge(1)
    if a:edges(g,k,name)
    if name=='clubHead':
        if a:
            for s in [-1,1]:
                g.panel(P,[(s*.09,.48),(s*.41,.71),(s*.46,1.24),(s*.2,1.07),(s*.06,1.15)],.23)
                g.pipe(E,[(s*.1,.48,.13),(s*.41,.71,.13),(s*.46,1.24,.13)],.04)
        else:
            for y in [.65,.94,1.09]:g.bar(S,(0,y,0),(0,y+.075,0),.245,.225,8)
    if name=='frostbite_relicUnit':
        for i in range(5 if a else 2):
            y=.16+i*.165
            g.shard(E if a else P,(0,y,0),(-.31-i*.037,y+.47,.01),.103,.065,B)
        if a:g.shard(B,(0,.63,0),(.14,1.35,.01),.16,.066)
    if name=='railreaper_relicUnit':
        g.hoop(E,(0,1.16,0),.29 if a else .185,.066,n=6 if a else 4)
        if a:
            for s in [-1,1]:g.shard(P,(s*.14,1.01,0),(s*.4,1.57,0),.122,.091,E)
    if name=='iaidoUnit':
        if a:
            g.panel(P,[(-.11,.23),(-.42,1.54),(-.23,2.09),(.06,1.27),(.05,.41)],.085)
            g.pipe(E,[(-.1,.22,.05),(-.42,1.54,.05),(-.23,2.09,.05)],.046,.012)
        else:g.hoop(S,(0,.18,0),.24,.041,'y',8)
    if name=='javelinUnit':
        if a:
            for s in [-1,1]:
                g.pipe(E,[(0,1.73,0),(s*.34,1.98,0),(s*.42,2.32,0),(s*.26,2.74,0)],.093,.006)
        else:g.shard(P,(0,1.83,0),(0,2.74,0),.24,.09,B)
    if name.startswith('scrapUnit'):
        for i in range(9 if a else 5):
            t=i*m.tau/(9 if a else 5);r=.62 if a else .49
            g.shard(E if a else S,(.32*m.cos(t),.32*m.sin(t),0),(r*m.cos(t+.22),r*m.sin(t+.22),0),.08,.06)
    if name=='moonBlade':
        g.hoop(E,(0,0,0),.22 if a else .14,.031,'x')
    return g.finish()
