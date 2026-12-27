"""Sheet-specific roof ornaments, changing shoulder assemblies and folding flanks."""
from shell_geometry import *
def crest(g,k,a):
    def disk(c,y,r,h):g.bar(c,(0,y,0),(0,y+h,0),r,n=16)
    def horns(x,h,r=.1,c=E):
        for s in [-1,1]:
            g.pipe(c,[(s*.09,.03,0),(s*x*.72,h*.28,.03),(s*x,h*.67,0),(s*x*.94,h,-.14)],r,.009)
    def spikes(count,h,x,c=E):
        for i in range(count):
            t=2*i/(count-1)-1
            g.shard(c,(t*.24,0,0),(t*x,h*(1-.31*abs(t)),-.26),.13,.085,B)
    disk(D,-.12,.26,.16);disk(E,.03,.27,.045)
    if k=='hellblock':
        # Deck aerofoil with raised end fences folds over the helmet.
        span=.69 if a else .51
        for s in (-1,1):
            g.bar(D,(s*.17,0,0),(s*.32,.22,-.16),.065)
            g.panel(E if not a else P,[(-.39,.15),(-.48,.45 if a else .28),(.07,.23),(.14,.09)],.07,s*span,'x')
        g.panel(P,[(-.38,.25),(-.36,.32),(.09,.2),(.12,.15)],span*2,-.0,'x')
        g.bar(E,(-span,.31,-.36),(span,.31,-.36),.036)
        if a:spikes(3,.43,.37,P)
    elif k=='pallbearer' or k=='till':
        if k=='pallbearer' and a:
            spikes(5,.93,.45,P);g.hoop(E,(0,.28,.1),.23,.04)
        else:
            disk(D,.05,.48,.064);g.bar(P if k=='till' else D,(0,.1,0),(0,.54,0),.26,.35,16)
            disk(E,.18,.3,.08);disk(E,.53,.37,.04)
            if k=='till':
                if a:
                    for i in range(7):
                        x,z=m.sin(i*m.tau/7),m.cos(i*m.tau/7)
                        g.shard(E,(.25*x,.46,.25*z),(.44*x,.86,.44*z),.12,.09,B)
                        g.dome(B,(.44*x,.86,.44*z),(.058,)*3)
                else:g.shard(E,(.19,.2,.14),(.7,.7,-.17),.15,.065)
    elif k=='greasetrap':
        disk(P,.03,.32,.28)
        if a:
            for i in range(12):
                x,z=m.sin(i*m.tau/12),m.cos(i*m.tau/12)
                g.bar(E,(.27*x,.22,.27*z),(.39*x,.68,.39*z),.046)
            disk(D,.63,.43,.08);disk(E,.71,.46,.055);disk(P,.76,.39,.07)
        else:
            for i in range(7):g.dome(B,(.3*m.sin(i*m.tau/7),.43,.24*m.cos(i*m.tau/7)),(.2,.24,.24))
            g.dome(B,(0,.55,0),(.33,.23,.29))
    elif k in ('railreaper','gallows','undertow'):
        if k=='undertow' and a:
            g.panel(D,[(-.66,.41),(-.35,.31),(0,.6),(.35,.31),(.66,.41),(.37,.01),(-.37,.01)],.32)
            g.pipe(B,[(-.66,.41,.16),(-.35,.31,.16),(0,.6,.16),(.35,.31,.16),(.66,.41,.16)],.032)
        elif k=='gallows' and not a:
            for s in [-1,1]:g.bar(B,(s*.24,.05,0),(s*.24,.28,0),.13,.105)
        elif k=='undertow':horns(.42,.55)
        else:
            disk(P,.07,.35,.2);disk(E,.27,.42,.055)
            g.dome(D,(0,.1,.19),(.43,.045,.41))
            if k=='gallows':disk(D,.06,.56,.055)
            if a:g.shard(E,(0,.08,.32),(0,.49,.31),.14,.08,B)
    elif k in ('machwraith','prismwrit','frostbite','graveworm','backdraft','skidrift','sawtooth','skyreaver'):
        if k=='machwraith' and a:g.hoop(E,(0,.55,0),.68,.042,'y')
        if k=='graveworm' and not a:horns(.46,.49,.13)
        elif k=='sawtooth':
            g.panel(P,[(-.69,.04),(-.88,.83 if a else .54),(-.36,.57 if a else .32),(.36,0)],.16,0,'x')
            g.pipe(E,[(-.08,.04,-.67),(-.08,.83 if a else .54,-.88),(-.08,.57 if a else .32,-.36),(-.08,.01,.36)],.033)
        else:
            spikes((7 if a else 3) if k in ('frostbite','prismwrit') else (5 if a else 3),.85 if a else .49,.62 if a else .32,P if k not in ('backdraft','skyreaver') else E)
    elif k=='guttermaw' and a:
        for i in range(7):
            x,z=m.sin(i*m.tau/7),m.cos(i*m.tau/7)
            g.shard(E,(.23*x,.07,.23*z),(.56*x,.71,.56*z),.18,.12)
            g.dome(B,(.56*x,.71,.56*z),(.066,)*3)
        g.hoop(E,(0,.23,0),.4,.06,'y')
    elif k=='tombhaul':
        if a:
            g.panel(E,[(-.35,0),(-.33,.62),(-.18,.77),(.18,.77),(.33,.62),(.35,0)],.23,0,'z',.02)
            for y in [.26,.51]:g.hoop(D,(0,y,.13),.12,.032)
        else:horns(.62,.43,.15)
    elif k in ('skyhook','earthmover','warbringer','blacktop','guttermaw'):
        for s in [-1,1]:
            width=.76 if a else .49
            g.panel(E,[(s*x,y) for x,y in [(0,0),(.25,.07),(width,.64 if a else .38),(width*.45,.49 if a else .22),(.08,.16)]],.12)
        if a:g.shard(B,(0,.01,.07),(0,.68,.02),.16,.082,E)
    elif k=='lowblow':spikes(5 if a else 3,.55 if a else .3,.49,E)
    else:horns(.69 if a else .41,.63 if a else .36,.13)
def mantle(g,k,a,side):
    width=.93 if a else .71
    def tier(y,x,w,depth=.5,c=P):
        g.arch(c,[(-.24+x,y-.04,depth*.64,0,.22),(.12+x,y+.06,depth,0,.3),(.41+x,y,depth*.98,-.04,.36),(w+x,y-.15,depth*.83,-.09,.35)])
    if k in ('skidrift','skyreaver','machwraith','sawtooth','frostbite','prismwrit','lowblow'):
        tier(.17,0,.45,.38)
        n={'frostbite':5,'skyreaver':3,'sawtooth':2,'machwraith':3,'prismwrit':4,'lowblow':2,'skidrift':2}[k] if a else (3 if k=='frostbite' else 1)
        for i in range(n):
            x=(1.39 if k=='skyreaver' else 1.06 if a else .78)-i*.083
            y=(.73 if k in ('frostbite','skidrift','prismwrit') else .38 if a else .21)-i*.24
            z=(-1.1 if a else -.71)+i*.11
            g.shard(P if i%2==0 else E,(0,.09-i*.10,.28),(x,y,z),.27,.17,B if i%2 else E)
            if a:g.shard(E,(.21,.02-i*.12,.18),(x+.06,y-.075,z-.13),.105,.08,B)
        if k=='machwraith':g.hoop(E if a else S,(.41,-.04,0),.54 if a else .42,.065,'x')
        if k=='prismwrit':g.hoop(E,(.4,.21,-.23),.69 if a else .48,.05,'z')
    elif k=='tombhaul' and a:
        tier(.18,0,.54)
        for i in range(4):
            z=.48-i*.29
            g.pipe(E,[(-.2,.14,z),(.11,.43,z),(.59,.36,z),(.89,.06,z),(.97,-.35,z),(.76,-.55,z)],.144,.048,9)
    elif k=='pallbearer':
        tier(.23,0,width,.48)
        g.pipe(E,[(-.15,.19,.3),(.26,.39,.43),(.68,.28,.37),(width,.04,.27)],.048)
        for i in range(3 if a else 1):
            x=.25+i*.26
            g.bar(S,(x,.04,.2),(x,.55-.08*i,.2),.043)
            g.shard(E,(x,.37-.08*i,.2),(x,.81-.08*i,.2),.074,.074)
        if a:g.hoop(E,(.38,-.12,.5),.19,.033)
    elif k=='skyhook':
        tier(.13,0,.57)
        pts=[(-.13,.28,.48),(.98,.16,.48),(.63,-.49,.48),(-.13,.28,.48)] if a else [(-.13,.26,.48),(.68,.16,.48),(.57,-.35,.48),(-.13,-.26,.48),(-.13,.26,.48)]
        g.pipe(E if a else P,pts,.08,n=5);g.bar(S,pts[1],pts[-2],.044)
        g.bar(E,pts[0],pts[2],.055)
    elif k in ('gallows','undertow'):
        tier(.21,0,.59)
        r=.55 if a else .39
        g.bar(D,(.3,0,0),(.64,0,0),r*.94,n=16)
        for x in [.52,.68]:g.hoop(E if a else S,(x,0,0),r,.053,'x',16)
        for i in range(5 if k=='gallows' else 8):
            t=i*m.tau/(5 if k=='gallows' else 8)
            g.bar(E if a else S,(.68,0,0),(.68,r*m.sin(t),r*m.cos(t)),.093,.021)
        if a and k=='undertow':g.shard(E,(.25,.19,0),(.68,.91,-.61),.21,.09)
    elif k=='hellblock' and a and side>0:
        tier(.31,0,.81,.59)
        for i in range(4):
            for j in range(4):
                x=-.02+i*.178;z=-.39+j*.194;y=.406-max(0,x-.11)*.222
                g.panel(B if (i+j)%2==0 else D,[(x,z),(x+.18,z),(x+.18,z+.196),(x,z+.196)],.053,y,'y')
    elif k=='railreaper':
        tier(.15,0,.6)
        g.bar(D,(.46,.13,.14),(.46,.13,.46),.19,n=12)
        g.bar(B,(.46,.13,.45),(.46,.13,.51),.135,n=12)
        if a:g.shard(E,(.18,.07,.12),(1.35,.91,-.5),.23,.11,B)
        else:g.bar(S,(.33,.12,-.09),(.33,.61,-.09),.071)
    elif k=='till':
        tier(.24,0,width)
        for i in range(6):
            x=-.095+i*.162
            g.bar(E if a or i%2 else B,(x,.09,.45),(x,-.52-(i%2)*.12,.48),.067,.046)
    else:
        n=3 if a and k not in ('earthmover','greasetrap','guttermaw') else 2 if k in ('blacktop','backdraft','warbringer','iron-tithe') else 1
        for i in reversed(range(n)):tier(.29-i*.24,i*.105,width-.08*i,.51-i*.026,E if a and k in ('backdraft','iron-tithe') and i%2==0 else P)
        if k in ('earthmover','greasetrap','warbringer','blacktop','hellblock','guttermaw'):
            for i in range(3 if not a else 5):
                x=.02+i*.14
                g.bar(E if k!='hellblock' else S,(x,.17,.51),(x+.1,-.085,.51),.042,n=5)
        if k=='greasetrap' and a:
            # Twin kiln flues. The outer elbows clear the cab in vehicle form.
            for z,h in [(-.34,1.11),(.14,.87)]:
                g.pipe(D,[(.38,.07,z),(.92,.31,z),(1.06,h,z)],.18,.14,10)
                for y in [.4,.55,h]:
                    g.bar(E,(.94+.13*(y-.4),y-.04,z),(.95+.13*(y-.4),y+.055,z),.195,n=10)
                g.bar(P,(1.06,h-.02,z),(1.1,h+.21,z),.2,.23,10)
                g.bar(D,(1.1,h+.205,z),(1.1,h+.224,z),.179,n=10)
            g.arch(P,[(.47,.14,.42,0,.4),(.88,.21,.54,0,.51),(1.36,.04,.45,0,.62)])
            for i in range(5):
                g.bar(B,(1.39,-.46,-.31+i*.15),(1.39,-.06,-.31+i*.15),.044)
        if k=='guttermaw' and a:
            for i in range(4):g.shard(E,(.12+i*.17,.04,.16),(.31+i*.19,.69,-.56),.113,.085)
        if k=='graveworm':
            g.hoop(E,(.34,.08,.54),.19,.035)
            if a:g.shard(E,(.29,.1,-.12),(.84,.82,-.46),.23,.2)
        if k=='tombhaul':g.hoop(S,(.43,.03,-.02),.47,.09,'x')
def skirt(g,k,a):
    long=k in ('pallbearer','blacktop','railreaper','till')
    count=3 if a else 2 if long else 1
    length=(1.76 if a else 1.32) if long else (1.2 if a else .89)
    for i in range(count):
        u=i/count;h=length*(1-u*.62);w=.41-u*.14;d=.04+i*.085
        pts=[(-w*.58,.09),(w*.58,.09),(w,-h*.8),(.09,-h),(-w*.89,-h*.77)]
        if k in ('till','guttermaw','greasetrap'):pts=[(-.29,.11),(.29,.11),(w,-h*.91),(.2,-h),(-.22,-h),(-w,-h*.91)]
        g.panel(P if i!=1 or k not in ('iron-tithe','backdraft','tombhaul') else E,pts,.126,d,'x',.009)
        g.pipe(E,[(d+.071,y,z) for z,y in pts[1:]],.029,n=5)
        for z in (-.16,.16):g.bar(S,(d+.064,-.018,z),(d+.099,-.018,z),.043,n=6)
    if k in ('pallbearer','iron-tithe','lowblow','prismwrit','till'):
        g.shard(B,(d+.09,0,0),(d+.095,-h*.81,0),.077,.049,E)
