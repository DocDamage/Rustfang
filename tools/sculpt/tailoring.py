from math import sin,cos,pi,exp
from brush import blend,INK,BRASS,IVORY

def cut(part,p,c,d):
    x,y,z=p
    if part=='face':return p,c
    s=d['skin']
    t=d['hat']
    v=0
    if part.startswith('arm'):
        v=.052*exp(-((y+.197)/.061)**2)-.085*exp(-((y+.27)/.035)**2)
        if z>0:v+=.049*exp(-((y+.152)/.052)**2)
    elif part.startswith('leg'):
        v=.066*exp(-((y+.148)/.11)**2)-.063*exp(-((y+.288)/.043)**2)
    elif part.startswith('hand'):
        v=.091*exp(-((y+.107)/.051)**2)-.065*exp(-((y+.219)/.04)**2)
    elif part=='chest' and t in ['truss','tails','moth','rail','prism','fin','curls','rescue','helmet']:
        z+=.028*exp(-((abs(x)-.078)/.071)**2-((y-.392)/.069)**2)*max(0,min(1,z/.115))
        v=-.058*exp(-((y-.18)/.058)**2)
    if c!=s and part.startswith(('chest','arm','leg','shin')):
        band=sin(y*83+x*32+sin(z*36)*1.7)
        v+=.023*band
        if band<-.38:c=blend(c,INK,(-band-.38)*.28)
    return (x*(1+v),y,z*(1+v)),c

# Crown, parting, outer edge, fringe length, sweep. Curves are head-local.
bangs={
 'pomp':(1.26,.12,.415,.695,-.18),'tails':(.935,-.24,.367,.479,.225),
 'quiff':(1.04,.23,.409,.466,-.29),'truss':(.793,.165,.362,.574,-.237),
 'fin':(1.13,.282,.468,.465,-.362),'veil':(.981,-.177,.377,.486,.131),
 'horn':(1.166,.021,.166,.659,-.101),'beak':(1.087,-.046,.369,.603,.161),
 'flare':(1.04,-.245,.424,.491,.226),'moth':(.936,.144,.385,.516,-.245),
 'rescue':(1.069,-.041,.318,.618,.18),'prism':(1.023,.172,.361,.413,-.245),
 'drill':(.823,.167,.423,.598,-.117),'curls':(.978,.185,.371,.561,-.142),
}
def groom(a,d):
    t=d['hat']
    alt=d['alt']
    h=d['hair']
    g=d['glint']
    if t in bangs:
        y,part,width,tip,flow=bangs[t]
        if alt:part,flow=-part,-flow
        for i in range(-5,6):
            f=i/5
            end=f*width
            m=end*.84+part*.15
            v=.49-.185*f*f
            bottom=tip+.081*(sin(i*3.79)+1)+.035*abs(f)
            start=max(bottom+.059,y-.115*abs(f))
            mid=(bottom+start)*.5
            tone=blend(h,g,.12+.115*cos(i*7.42))
            curve=[(part*.58+f*.167,start,.224,.024),(m-flow*.26,mid+.04,v-.037,.068),
                   (m,mid-.031,v,.049),(end+flow*.35,bottom,v-.011,.001)]
            a.stroke(tone,curve,.55,5,8)
            x=m-flow*.26
            a.stroke(blend(g,IVORY,.19),[(x-.012,mid+.081,v-.04,.001),(x+.006,mid+.046,v+.005,.012),
                                          (m+.012,mid-.008,v+.036,.001)],.28,4)
            a.stroke(INK,[(x-.047,mid+.046,v-.006,.001),(m-.047,mid-.024,v+.012,.006),
                         (end+flow*.35,bottom,v-.011,.0001)],.47,4)
    if t in ('beak','flare','veil','moth','prism','tails','truss','fin','rescue','curls','rail','quiff'):
        for q in (-1,1):
            for i in range(4):
                end= -.473 if t in ('veil','moth','prism') else .027
                path=[(q*.247,.827,.108-i*.099,.06),(q*(.384+i*.021),.503,.136-i*.119,.078),
                      (q*(.408+i*.029),.242,.112-i*.154,.048),
                      (q*(.324+.074*i),end+.074*sin(i*5),.19-.189*i,.001)]
                a.stroke(blend(h,g,i*.077),path,.8,5,8)
                a.stroke(g,[(x+q*r*.82,y,z+r*.43,r*.098) for x,y,z,r in path],.42,5)
    if t in ('pomp','cap','hardhat','vault','quiff','veil'):
        for q in (-1,1):
            for i in range(12):
                x=.04+i*.022
                y=.116-.041*cos(i*.26)
                z=.405-x*x*1.08
                a.stroke(blend(h,g,.2*(i%3)),[(q*x,y,z,.006),(q*(x+.013),y-.048,z-.019,.001)],steps=2)
    if t in ('fin','toad','lure','top'):
        w=.203 if t=='fin' else .219 if t=='top' else .341
        z=.479 if t=='fin' else .466 if t=='top' else .541
        for i in range(-6,7):
            x=i*w/6
            y=.23-.017*abs(i)/6
            a.stroke(IVORY,[(x,y,z,.022),(x*.982,y-.034,z+.013,.014),
                     (x*.96,y-(.088 if i%3 else .116),z+.015,.0005)],.76,2)
    if t in ('helmet','cap','hardhat','rail','top','chef'):
        z={'cap':.507,'helmet':.508,'rail':.511,'hardhat':.476,'top':.489,'chef':.476}[t]
        y=.816 if t!='chef' else .897
        for q in (-1,1):
            for j in range(3):
                x=.05+j*.049
                a.stroke(BRASS,[(q*x,y-.051,z-x*x,.005),(q*(x+.047),y-.018,z-x*x,.016),
                         (q*(x+.089),y+.027,z-x*x-.01,.001)])
        a.dot(INK,0,y,z+.012,.049,.064,.018)
        a.dot(d['iris'],0,y,z+.026,.032,.044,.018)
        a.dot(IVORY,-.013,y+.021,z+.042,.009)
    if alt:
        for q in (-1,1):
            a.stroke(BRASS,[(q*.397,.285,.058,.009),(q*.419,.208,.064,.007),(q*.42,.153,.067,.005)])
            a.stroke(g,[(q*.42,.166,.067,.001),(q*.42,.111,.067,.037),(q*.42,.019,.067,.001)],.81,2,4)

def trim(a,d):
    t=d['hat']
    c=d['trim'] if d['alt'] else BRASS
    j=d['jacket']
    w=d['waist']
    # Fitted closures and insignia at each costume's actual surface depth.
    if t in ('veil','top','rail'):
        for q in (-1,1):
            a.stroke(c,[(q*.15,.514,.136,.001),(q*.114,.448,.181,.006),(q*.018,.217,.163,.002)])
            for i in range(6):
                x=.121-i*.015
                a.dot(c,q*x,.446-i*.031,.18-i*.004,.004)
        a.dot(INK,0,.484,.185,.029,.036,.023)
        a.dot(d['iris'],0,.484,.204,.016,.021,.01)
    elif t in ('truss','rescue','hardhat'):
        for q in (-1,1):
            x=.088 if t=='truss' else .138 if t=='rescue' else .194
            z=.158 if t=='truss' else .149 if t=='rescue' else .249
            for j in range(3):
                y=.353+j*.037
                a.stroke(IVORY,[(q*(x-.021),y,z,.003),(q*x,y+.014,z+.006,.005),(q*(x+.021),y,z,.003)])
            a.stroke(INK,[(q*x,.441,z,.003),(q*x,.308,z+.004,.006),(q*x*.75,.164,z-.044,.001)])
    elif t in ('tails','flare','fin','beak','prism','moth'):
        for q in (-1,1):
            x=d['shoulder']
            for i in range(3):
                y=.311+i*.039
                a.stroke(d['glint'],[(q*.047,y,.163,.001),(q*x*.54,y+.034,.143,.009),
                         (q*x*.844,y+.091,.076,.001)],.35)
        if t=='moth':
            for q in (-1,1):
                for i in range(5):
                    a.stroke(IVORY,[(q*.185,.522,-.144,.001),(q*(.346+i*.037),.724,-.155,.005),
                                     (q*(.489+i*.041),.918,-.217,.001)])
    elif t in ('helmet','lure','vault','curls','quiff'):
        z={'helmet':.152,'lure':.239,'vault':.236,'quiff':.154,'curls':.181}[t]
        for i in range(15):
            u=i/14
            a.dot(c,.012+.191*u,.453-.077*sin(pi*u)+u*.052,z-.112*u**3,.007)
        for q in (-1,1):
            a.stroke(c,[(q*.035,.448,z,.004),(q*.017,.436,z+.005,.009),(0,.391,z,.001)])
    elif t in ('cap','drill','toad','chef'):
        z={'cap':.218,'drill':.264,'toad':.295,'chef':.26}[t]
        for i in range(9):
            x=(i-4)*.018
            a.stroke(c,[(x,.209,z-x*x,.0025),(x+.009,.207,z-x*x,.0025)])
        for q in (-1,1):
            a.dot(c,q*.084,.225,z-.019,.011,.012,.009)
    elif t in ('pomp','horn'):
        for q in (-1,1):
            for i in range(3):
                x=.048+i*.027
                z=.184 if t=='pomp' else .22
                a.stroke(blend(d['skin'],0x721b24,.42),[(q*x,.452,z-.008,.001),
                     (q*(x+.038),.398,z+.006,.005),(q*(x+.086),.368,z-.011,.001)])
    if t in ('clown','harlequin'):
        # A pleated ruff, and pompoms down the front.
        n=22
        big=1. if t=='clown' else .72
        for i in range(n):
            u=2*pi*i/n
            x,z=sin(u),cos(u)
            tone=IVORY if i%2 or t=='clown' else c
            a.stroke(tone,[(x*.1,.545,z*.1-.01,.03),(x*.2*big,.553+.018*(i%2),z*.19*big-.01,.043*big),
                (x*.29*big,.512+.03*(i%2),z*.27*big-.01,.012)],.45,4,7)
        depth=max(.17,.232*d['width'])
        for i in range(3):
            for k in range(5):
                a.dot((d['trim'],c,IVORY)[i%3],.018*cos(k*1.257),.39-i*.105+.018*sin(k*1.257),depth-.006*i,.026,.026,.022,8)
    if d['alt']:
        q=-1 if d['style']%2 else 1
        x=d['shoulder']*.823*q
        for i in range(4):
            a.stroke(d['trim'] if i%2 else j,[(x,.484,-.117,.058),
                (x+q*.123,.543-i*.046,-.176,.053),(x+q*(.28-i*.025),.63-i*.092,-.308,.001)],.34,4,7)

def finish(name,a,d):
    q=-1 if name.endswith('0') else 1
    if name=='chest':
        trim(a,d)
    elif name.startswith('hand'):
        r=d['arm']
        c=d['trim'] if d['alt'] else d['jacket']
        for j in range(4):
            z=(j-1.5)*.029
            a.stroke(INK,[(q*.046,-.291,z,.01),(q*.049,-.323,z,.014),(q*.009,-.361,z,.011),
                           (-q*.038,-.333,z,.005)],.87,3)
            a.dot(c,q*.052,-.311,z,.009,.012,.011)
        for j in range(5):
            u=j*.37-.74
            a.dot(BRASS,q*cos(u)*max(.059,r*.83),-.216,sin(u)*.059,.0045)
    elif name.startswith('leg'):
        r=d['thigh']
        for i in range(8):
            y=-(.083+i*.021)*d['legs']
            x=q*(1.003-i*.014)*r
            a.stroke(blend(d['trim'],INK,.32),[(x,y,.029,.0018),(x,y-.009,.031,.0018)],steps=1)
    elif name.startswith('arm') and d['hat'] in ('horn','fin','toad','pomp','hardhat','beak','truss','vault'):
        r=d['arm']
        for i in range(3):
            a.stroke(blend(INK,d['skin'],.3),[(q*r*.23,-.11-i*.019,r,.001),(q*r*.77,-.127-i*.019,r*.74,.006),
                (q*r*.96,-.096-i*.021,r*.27,.001)])
