"""Fitted rider torso, rolled sleeves and practical glove cuffs."""
import numpy as np

from kit import Grid, limb_weights
from .cut import dye, lined, path, ring
from .hitchwork import bolt, buckle, carving
from .pigment import blend
from .sal import fade, g
from .switchhands import make_hands

BLACK=dye(0x312a33)
SILVER=dye(0xac9e90)
WINE=dye(0x632935)


def throat(f,ref):
    weights=limb_weights([('face',1.446,.029),('neck',1.365,.032),('chest',None,0)])
    def paint(t):
        a,row=t.get('a'),t.get('v')
        x=np.sin(a)
        front=ref(371+91*x,767+.58*(row-690)+9*x)
        side=ref(1251+27*x,748+.54*(row-690)+13*x)
        color=blend(side,front,fade(np.cos(a),-.24,.73))
        return color*(.90+.10*fade(row,709,833)[...,None])
    ring(f,'Nell neck',[(1509,0,0,-54,-54,690),(1507,0,39,33,-70,711),
        (1492,0,51,51,-73,731),(1469,0,53,53,-67,756),(1437,0,53,44,-62,789),
        (1405,0,55,54,-65,829),(1374,0,66,64,-70,863),
        (1346,0,92,77,-73,911),(1310,0,129,100,-76,958)],
        weights,paint,52,7,density=1.43)


def core(f,sample,ref,alt):
    def paint(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            x=284+46*s+7*np.sign(s)*g(s,.21)
            front=sample(x,np.interp(row,[180,267,349,455],[205,274,331,394]))
            side=sample(779+16*c,np.interp(row,[180,268,351,455],[223,260,326,365]))
            rear=sample(1228-52*s,np.interp(row,[180,278,352,455],[190,247,322,365]))
            striped=fade(1-abs(s-.64-.0026*(row-252)),.94,.991)*fade(row,216,258)*fade(row,435,385)
            patch=sample(327+3*np.cos(8*a),284+4*np.sin(.14*row))
            front=blend(front,patch,striped*.92)
            return blend(blend(side,rear,fade(c,-.26,-.93)),front,fade(c,.02,.70))
        top,bottom=fade(row,225+24*c*c,235+29*c*c),fade(row,381,395)
        skin=ref(385+129*s,np.interp(row,[180,254,390,455],[836,1005,904,1017]))
        cotton=sample(346+35*s,np.interp(row,[180,254,324,390,455],[268,273,320,376,385]))
        rear=sample(1226-49*s,371+12*np.sin(a*4))
        cotton=blend(rear,cotton,fade(c,-.36,.65))
        navel=g(s,.095)*g(row-403,4.9)*fade(c,.75,.98)
        skin=skin*(1-.46*navel[...,None])
        return blend(skin,cotton,top*(1-bottom))

    def fitting(x,y,z,a,row):
        fullness=g(abs(x)-63,42)*g(y-1282,68)*fade(np.cos(a),.15,.81)
        rib=g(y-1191,69)*g(abs(x)-54,64)
        z+=15*fullness+3*rib
        z+=3*np.sin(a*6+y*.048)*g(y-1110,58)
    shoulder=[(1404,0,73,59,-65,180),(1381,0,116,77,-76,202)]
    if alt:
        shoulder=[(1419,0,56,58,-65,181),(1408,0,75,69,-70,186),
                  (1395,0,99,80,-76,194),(1380,0,120,81,-79,205)]
    ring(f,'Nell fitted bodice',shoulder+[(1351,0,135,91,-83,226),(1310,0,137,125,-90,251),(1269,0,134,129,-88,274),
         (1221,0,122,105,-83,300),(1168,0,110,84,-73,329),(1118,0,105,76,-73,352),
         (1065,0,111,70,-79,376),(1030,0,117,72,-84,390),(996,0,130,73,-96,409),
         (957,0,144,84,-103,432),(919,0,153,89,-107,455)],
         f.trunk_weights(),paint,58,10,shape=fitting,density=1.53)


def jacket(f,sample):
    tab=np.array([(1403,70,55,-78,.81,176),(1384,125,92,-91,.66,204),
         (1354,145,106,-96,.51,228),(1310,147,135,-103,.44,252),
         (1259,142,137,-102,.39,294),(1203,126,107,-96,.37,331),
         (1154,118,96,-89,.36,358),(1073,124,84,-89,.40,378)])
    r=np.linspace(0,len(tab)-1,34)
    y,w,fr,bk,start,row=[np.interp(r,np.arange(len(tab)),z)[:,None] for z in tab.T]
    u=np.linspace(0,1,65)[None,:]
    a=start+(2*np.pi-2*start)*u
    s,c=np.sin(a),np.cos(a)
    ruffle=(2.8*np.sin(8*a+y*.04)+2.0*np.cos(13*a-y*.031))*g(y-1169,186)
    x=(w+ruffle)*s
    z=.5*(fr+bk)+(.5*(fr-bk)+ruffle)*c
    # Ease the opening out over the tank top, especially at the bust and lapels.
    z+=(13+17*g(y-1289,80))*fade(c,.14,.81)
    h=y+4.3*np.sin(a*5)*g(y-1120,70)
    def paint(t):
        a,row=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        front=sample(np.where(s<0,265+16*s,411+11*s),np.interp(row,[176,252,378],[276,302,360]))
        badge_x=np.where(s<0,275+80*(abs(s)-.65),403+89*(abs(s)-.65))
        badge_y=252+1.10*(row-251)
        badge=sample(badge_x,badge_y)
        field=fade(abs(abs(s)-.65),.23,.16)*fade(abs(row-251),17,10)
        front=blend(front,badge,field)
        side=sample(810-13*c,np.interp(row,[176,260,379],[220,269,356]))
        # The back projection carries the actual stitched twin-wheel and checkered livery.
        rear=sample(1225-92*s,np.interp(row,[176,252,378],[181,257,363]))
        return blend(blend(side,rear,fade(c,-.28,-.87)),front,fade(c,.20,.73))
    weights=f.trunk_weights()
    g0=Grid('Nell riding jacket',np.stack([x,h,z],-1)*.001,bones=weights,paint=paint,
            attrs=dict(a=a,v=np.broadcast_to(row,a.shape)),tags=('lining',),density=1.75)
    f.add(g0)
    lined(f,g0,0x532b31,3.1)
    for side in (0,-1):
        seam=g0.P[:,side,:]*1000
        path(f,'Nell jacket zipper cord',seam,2.8,WINE,weights,seg=7,n=40,up=(0,0,1),flat=.67)
        zipper(f,seam,weights,False)
    path(f,'Nell jacket hem lockstitch',g0.P[-1]*1000,2.65,WINE,weights,seg=7,n=58,up=(0,1,0),flat=.74)


def zipper(f,points,bones,alt):
    p=np.asarray(points,float)
    for i in range(26):
        r=.12+i*.0318
        xyz=np.array([np.interp(r,np.linspace(0,1,len(p)),p[:,j]) for j in range(3)])
        xyz[0]+=(-1)**i*.74
        path(f,'Nell zipper steel tooth',[(xyz[0]-1.5,xyz[1],xyz[2]+1.1),
             (xyz[0]+1.5,xyz[1],xyz[2]+1.1)],1.25,SILVER,bones,seg=5,n=3,up=(0,1,0),flat=.71)
    x,y,z=p[-2]
    h=9 if alt else 10.5
    path(f,'Nell zipper steel latch',[(x-3,y+h,z+2),(x+3,y+h,z+4),(x+4,y,z+6),
         (x-3,y,z+5),(x-3,y+h,z+2)],1.4,SILVER,bones,seg=6,n=13,up=(0,0,1),flat=.65)


def neckline(f,sample,alt):
    bones=f.trunk_weights()
    if alt:
        ring(f,'Nell zipped collar',[(1429,0,55,53,-69,160),(1424,0,58,58,-73,165),
             (1410,0,62,64,-72,174),(1400,0,68,66,-71,179),(1389,0,78,70,-70,189)],
             bones,lambda t:sample(746+19*np.sin(t.get('a')),t.get('v')),45,6,power=2.25)
        buckle(f,'Nell collar steel',(1,1410,65),(10,8),bones)
        zipper(f,[(0,1387,76),(0,1330,110),(0,1280,148),(0,1220,112),(0,1168,91),
                  (0,1104,84),(0,1030,80),(0,969,89)],bones,True)
        return
    v,a=np.meshgrid(np.linspace(0,1,13),np.linspace(.55,2*np.pi-.55,61),indexing='ij')
    s,c=np.sin(a),np.cos(a)
    facing=fade(c,-.6,.7)
    x=(73+17*v+20*facing*(1-v))*s
    y=1384-25*facing+52*v
    z=-9+(67+14*v)*c+13*facing
    def paint(t):
        s=np.sin(t.get('a'))
        v=t.get('v')
        return sample(781+24*s,175+21*(1-v))
    grid=Grid('Nell stand collar',np.stack([x,y,z],-1)*.001,bones=bones,paint=paint,flip=True,
              attrs=dict(a=a,v=v),tags=('lining',))
    f.add(grid)
    lined(f,grid,0x703643,3)
    path(f,'Nell collar seam',grid.P[-1]*1000,1.6,WINE,bones,seg=6,n=40,up=(0,1,0))
    ring(f,'Nell choker',[(1420,0,56,52,-68,0),(1418,0,58,56,-71,0),
         (1401,0,58,60,-73,0),(1399,0,55,57,-69,0)],'neck',BLACK,42,5,power=2.53)
    path(f,'Nell choker silver ring buckle',[(-6,1410,60),(6,1410,60),(8,1400,63),
         (3,1394,64),(-5,1395,64),(-7,1403,63),(-6,1410,60)],1.7,SILVER,
         'neck',seg=8,n=24,up=(0,0,1),flat=.79)


def shoulders(f,sample):
    # The upper shoulder yoke spans from the chest to the clavicle so no
    # arm rotation can pull the open rim away from the torso.
    p,v=np.meshgrid(np.linspace(0,1,23),np.linspace(-1,1,31),indexing='ij')
    fr=74+9*p
    bk=-66-12*p
    for q in (-1,1):
        x=q*(66+91*p-11*abs(v)**3*p)
        y=1398+(19-32*p)*np.cos(v*np.pi*.35)+7*np.sin(p*np.pi)-9*abs(v)**2
        z=(fr+bk)*.5+(fr-bk)*.5*v
        def paint(t):
            u,s=t.get('p'),t.get('v')
            return sample(1150+22*s,209+31*u+13*s)
        def weight(P,grid,side=0 if q<0 else 1):
            x=abs(P[...,0])
            move=fade(x,.105,.152)*.49
            return {'chest':1-move,'clavicle'+str(side):move}
        grid=Grid('Nell shoulder yoke',np.stack([x,y,z],-1)*.001,bones=weight,paint=paint,
                  attrs=dict(p=p,v=v),flip=q>0,tags=('lining',),density=1.55)
        f.add(grid)
        lined(f,grid,0x552b36,2.6)


def sleeves(f,sample,ref,alt):
    make_hands(f,alt)
    for j,q in enumerate((-1,1)):
        bones=f.arm_weights(j)
        def shoulder_fit(P,grid,weights=bones):
            x,y,_=np.moveaxis(P,-1,0)
            anchor=fade(abs(x),.183,.125)*fade(y,1.317,1.405)*.94
            return {**{name:w*(1-anchor) for name,w in weights(P,grid).items()},'chest':anchor}
        x=q*167
        def skin(t):
            a,row=t.get('a'),t.get('v')
            upper=ref(247+61*np.sin(a),930-31*np.cos(a)+.23*(row-217))
            wrist=sample((146 if q<0 else 518)+16*np.sin(a),433+26*np.sin(.018*row))
            return blend(upper,wrist,fade(row,303,465))
        def wrap(t):
            a,row=t.get('a'),t.get('v')
            c,s=np.cos(a),np.sin(a)
            if alt:
                center=np.interp(row,[289,350,440,484],[748,751,758,769])
                p=sample(center+10*s,np.interp(row,[289,350,440,484],[314,370,427,485]))
                band=fade(q*s,.38,.85)*g(row-419-18*s,13)
                return blend(p,np.array([.61,.25,.22]),band*.83)
            fst=np.interp(row,[197,269,358,401],[266,290,346,373])
            cx=np.interp(row,[197,269,358,401],[242,230,209,203])
            fr=sample((cx if q<0 else 685-cx)+9*s,fst)
            side=sample(796-12*c,np.interp(row,[197,269,358,401],[228,271,326,370]))
            band=fade(q*s,.46,.84)*fade(row,212,235)*fade(row,371,347)
            return blend(fr,side,band*.83)
        if alt:
            ring(f,'Nell bared arm',[(1414,x-64*q,0,17,17,194),(1402,x-51*q,21,43,-16,202),
                 (1388,x-28*q,34,55,-31,214),(1361,x-12*q,44,64,-39,225),
                 (1327,x-4*q,43,62,-37,247),(1285,x,39,58,-35,279),(1250,x,32,50,-31,308)],
                 shoulder_fit,skin,38,8,density=1.5)
            tube=[(1283,x,42,68,-41,289),(1268,x,43,68,-44,297),(1203,x,41,62,-42,332),
                  (1161,x,39,57,-38,369),(1110,x,42,64,-41,408),(1040,x,37,58,-36,448),
                  (986,x,32,53,-34,469),(924,x,30,47,-25,484)]
        else:
            ring(f,'Nell bared arm',[(1179,x,30,47,-28,320),(1152,x,31,49,-29,340),
                 (1104,x,36,53,-33,364),(1049,x,31,49,-31,409),(996,x,26,43,-24,451),
                 (933,x,24,39,-19,493),(909,x,22,37,-17,518)],bones,skin,36,9,density=1.5)
            tube=[(1421,x-62*q,0,17,17,197),(1412,x-47*q,23,49,-29,204),
                  (1391,x-23*q,40,66,-43,224),(1344,x-3*q,47,72,-48,250),(1288,x+5*q,44,67,-45,295),
                  (1240,x+4*q,46,62,-42,328),(1193,x+2*q,44,60,-43,358),
                  (1166,x,40,57,-41,386),(1155,x,35,49,-37,401)]
        def gather(x,y,z,a,row):
            r=(2.9*np.sin(a*8+y*.063)+1.8*np.cos(a*12-y*.082))*g(y-1183,150)
            x+=r*np.sin(a);z+=r*np.cos(a)
            y+=5*np.sin(a*3)*g(y-1180,61)
        ring(f,'Nell sewn sleeve',tube,shoulder_fit if not alt else bones,wrap,39,10,shape=gather,density=1.55)
        if not alt:
            pad(f,x,1190,61,bones)
        cuff=WINE if not alt else BLACK
        ring(f,'Nell leather cuff',[(973,x,25,44,-19,0),(969,x,31,48,-22,0),
             (949,x,30,47,-23,0),(943,x,28,43,-21,0)],bones,cuff,34,6,power=2.45)
        ring(f,'Nell glove wrist gusset',[(963,x,25,45,-21,0),(940,x,26,45,-21,0),
             (916,x,24,44,-19,0),(901,x,22,41,-18,0),(888,x,18,37,-16,0)],
             bones,BLACK,30,7,power=2.51)
        bolt(f,'Nell cuff steel',x,956,50,bones,3.1)


def pad(f,x,y,z,bones):
    outline=[(x-29,y+25),(x-22,y+37),(x+20,y+36),(x+31,y+23),
             (x+28,y-19),(x+15,y-31),(x-17,y-29),(x-29,y-13)]
    contact=lambda a,b:z-.0039*(a-x)**2-.0008*(b-y)**2
    carving(f,'Nell armored pad backing',outline,contact,5,bones,BLACK,rise=3,segments=24)
    scaled=[(x+.84*(a-x),y+.88*(b-y)) for a,b in outline]
    carving(f,'Nell steel elbow cup',scaled,lambda a,b:contact(a,b)+5,4,bones,SILVER,rise=8,segments=24)
    for dx in (-17,16):
        bolt(f,'Nell pad',x+dx,y+18,z+10,bones,2.65)


def upper(f,sample,ref,alt):
    throat(f,ref)
    core(f,sample,ref,alt)
    if not alt:
        jacket(f,sample)
        shoulders(f,sample)
    neckline(f,sample,alt)
    sleeves(f,sample,ref,alt)
