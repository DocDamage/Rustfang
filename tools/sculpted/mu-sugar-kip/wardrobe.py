"""Fit Kip's sewn panels and assemble the costume and hands."""
import json
from math import pi
import numpy as np
from mesh import TAU, ball, guide, material, net, paint, section, shell, spline, surface, tube


def fingers(s):
    return [np.array([(s*x,d,y) for x,d,y in path]) for path in [
        [(130,17,430),(131,18,445),(129.2,20,456),(125.5,22.4,465)],
        [(135.5,8.9,432),(137.2,10.4,448),(136.5,13.3,460),(133,16.7,469)],
        [(139.6,.5,432),(142,1.8,446),(142.1,5.1,455),(139.6,9,462)],
        [(141.4,-7,429),(144.8,-5,442),(145.1,-2.2,449),(143.2,1.4,455)],
        [(126,17.5,413),(122,22.8,424),(118.2,26.1,434),(119.6,28.5,441)],
    ]]


def patch_star(name, project, size, mat, part, trim=None, phase=0):
    a = np.arange(10)*pi/5+phase
    edge = np.c_[np.sin(a),-np.cos(a)]*np.where(np.arange(10)%2,.4,1)[:,None]
    scale = np.linspace(.004,1,10)
    q = scale[:,None,None]*edge[None,:,:]*size
    net(name,project(q[...,0],q[...,1],.31),mat,part,caps=False)
    if trim is not None:
        q = np.vstack((edge,edge[0]))*size
        path = []
        for start,stop in zip(q[:-1],q[1:]):
            path.extend(start+(stop-start)*np.linspace(0,1,12,endpoint=False)[:,None])
        path.append(path[0])
        q = np.asarray(path)
        tube(name+' stitched piping',project(q[:,0],q[:,1],.74),.32,trim,part,6)


def build(file, skin, nickel):
    rng = np.random.default_rng(5826)
    blocks = json.loads(file.read_text())['blocks']
    pink = material('Jacket | lacquered raspberry leather','a91752',.41,.08,.17)
    edge = material('Jacket | darker folded leather','80183b',.35,.07,.24)
    sew = material('Jacket | blush topstitch','d77d91',.54)
    lining = material('Jacket | zebra satin ivory','dfcbb6',.46)
    zebra = material('Jacket | dark zebra stripes','2d2329',.47)
    ivory = material('Trousers | warm off-white denim','ded0bf',.67)
    seam = material('Trousers | putty topstitch','ac9785',.60)
    appliqué = material('Appliqué | lipstick pink','bb2256',.47,.03,.15)
    teal = material('Scarf | peacock silk','187e80',.36,.14,.14)
    teal_shadow = material('Scarf | folded teal silk','18505a',.49)
    teal_trim = material('Scarf | emerald topstitch','5ab2a9',.48)
    black = material('Belt | stained dark brown leather','342a24',.58)
    sole = material('Boot | dark stacked heel foundation','43332a',.48)
    boot = material('Boot | pearl nappa leather','e3d4be',.34,.04,.24)
    nail = material('Skin | translucent buff manicure','bd9685',.43,coat=.09)
    skin_rgb = np.asarray(skin.diffuse_color[:3])

    neck = [(100,0,-12,20,25),(118,0,-15,21,29),(137,0,-13,25,33),(151,0,-11,33,38),
            (176,0,-8,62,43),(203,0,-7,76,47),(233,0,-6,73,49),(260,0,-8,68,44),
            (296,0,-10,65,40),(327,0,-11,67,39),(361,0,-11,72,43)]
    h = np.linspace(neck[0][0],neck[-1][0],165)[:,None]
    a = np.arange(180)[None,:]*TAU/180
    torso = section(neck,h,a)
    x,d,y = np.moveaxis(torso,-1,0)
    front=np.maximum(0,np.cos(a))
    def lobe(tx,ty,rx,ry):
        return front*np.exp(-((abs(x)-tx)/rx)**2-((y-ty)/ry)**2)
    collarbone=front*np.exp(-((y-171-.21*abs(x))/5.3)**2-((abs(x)-36)/29)**2)
    pectoral=lobe(27,213,26,24)
    abs_forms = .68*lobe(12,242,11.8,11)+.64*lobe(11,265,11.0,10.3)+.49*lobe(10,287,9.4,9.6)
    sternum = lobe(0,230,3.1,33)
    abdominal_line = lobe(0,275,2.94,38)
    navel=lobe(.02,307,2.25,3.25)
    d += 1.75*collarbone+8.1*pectoral+7.6*abs_forms-1.72*sternum-.72*abdominal_line-2.12*navel
    d += 2.3*lobe(12,143,5.0,25)
    chest = net('Neck and chest',torso,skin,'neck')
    color = skin_rgb*(1+.073*pectoral+.034*abs_forms-.18*navel+rng.normal(0,.017,d.shape))[...,None]
    color += pectoral[...,None]*[.022,-.003,-.005]-sternum[...,None]*[.022,.014,.007]
    paint(chest,color,321,178)
    ball('Navel indentation',(0,28.4,307),(1.7,.41,1.22),material('Skin | navel crease','83543e',.67),'body',12)

    rows = blocks['jacket']['rows']
    angles = np.array(blocks['jacket']['front_angles'])
    height = np.linspace(rows[0][0],rows[-1][0],95)[:,None]
    lane = np.linspace(0,1,141)[None,:]
    opening = np.interp(height,np.array(rows)[:,0],angles)
    bearing = opening+lane*(TAU-2*opening)

    def jacket_point(y,a,lift=0):
        q = section(rows,y,a,power=.9,folds=1.63)
        q[...,0] += lift*np.sin(a)
        q[...,1] += lift*np.cos(a)
        return q

    jacket = net('Pink motorcycle jacket',jacket_point(height,bearing),pink,'body',wrap=False)
    jacket['GarmentCode panels']=', '.join(blocks['jacket']['panels'])
    jacket['surfaceProfile']='leather'
    pigments = np.asarray(pink.diffuse_color[:3])
    color = pigments*(1+.079*np.sin(bearing*12+height*.15)+.044*np.sin(bearing*23+height*.49)+
                       rng.normal(0,.027,bearing.shape))[...,None]
    paint(jacket,color,519,178,wrap=False)
    for y,mat,w in ((329,edge,2.5),(324,sew,.32),(313,edge,.96)):
        a = np.linspace(np.interp(y,np.array(rows)[:,0],angles),TAU-np.interp(y,np.array(rows)[:,0],angles),117)
        tube('Bound jacket hem',jacket_point(y,a,1.23),w,mat,'body',8)

    for s,side in ((1,'Left'),(-1,'Right')):
        yy = np.linspace(147,331,86)
        aa = s*np.interp(yy,np.array(rows)[:,0],angles)
        tube('Rolled opening edge',jacket_point(yy,aa,1.38),1.39,edge,'body',9)
        tube('Opening zipper piping',jacket_point(yy,aa+s*.035,2.2),.48,nickel,'body',7)
        for y in np.arange(211,329,2.65):
            a = s*(np.interp(y,np.array(rows)[:,0],angles)+.04)
            q = jacket_point(y,a,2.37)
            ball('Zipper tooth',q,(.73,.41,.47),nickel,'body',8)
        ball('Zipper pull',jacket_point(284,s*.57,4),(.87,1.42,2.85),nickel,'body',10)
        # The sleeve cap stays with the arm while the facings stay on the bodice.
        sleeve_rows = np.array(blocks['sleeve']['rows'])
        sleeve_rows[:,1] *= s
        sleeve_h = np.linspace(sleeve_rows[0,0],sleeve_rows[-1,0],65)[:,None]
        sleeve_a = np.arange(90)[None,:]*TAU/90
        sleeve_grid = section(sleeve_rows,sleeve_h,sleeve_a,.91,folds=3.4)
        sleeve = net('Gathered jacket sleeve',sleeve_grid,pink,'arm')
        sleeve['GarmentCode panels']=', '.join(p for p in blocks['sleeve']['panels'] if p.startswith(side))
        sleeve['surfaceProfile']='leather'
        color = pigments*(1+(.048+.039*np.sin(sleeve_h*.045))*np.sin(sleeve_a*20+sleeve_h*.185)+
                            rng.normal(0,.022,sleeve_grid.shape[:2]))[...,None]
        paint(sleeve,color,683 if s==1 else 795,178)
        a = np.linspace(0,TAU,79)
        for y,mat,w in ((326,edge,2.65),(321,sew,.39),(313,edge,1.75),(178,sew,.45)):
            q = section(sleeve_rows,y,a,.91,folds=3.4)
            tube('Rolled sleeve cuff and seam',q,w,mat,'arm',8)
        for y in (318,326):
            ball('Cuff snap',section(sleeve_rows,y,s*.87,.91,3.4)+[s*1.72,1.12,0],
                 (2.4,1.8,2.3),nickel,'arm',10)

        py = np.linspace(157,229,63)[:,None]
        t = np.linspace(0,1,61)[None,:]
        x_near = np.interp(py,[157,177,227],[51,36,30])
        x_far = np.interp(py,[157,171,186,228],[60,76,61,41])
        xx = x_near+t*(x_far-x_near)
        collar_a = s*np.arcsin(np.clip(xx/np.interp(py,np.array(rows)[:,0],np.array(rows)[:,3]),0,.98))
        lapel_grid = jacket_point(py,collar_a,2.73)
        lapel_grid[...,0] = xx*s
        lapel = net('Lapel | ivory zebra facing',lapel_grid,lining,'body',wrap=False)
        lapel['GarmentCode panel'] = side+' zebra facing'
        for i in range(9):
            k = np.linspace(0,1,31)
            zz = 158+7.8*i+5.5*np.sin(k*pi*.91+i*.63)+5.5*k
            coords=[]
            for offset in (0,3.39,4.18):
                z = np.minimum(229,zz+offset*(.39+.61*np.sin(pi*k)**.46))
                lx=np.interp(z,[157,177,227],[51,36,30])
                rx=np.interp(z,[157,171,186,228],[60,76,61,41])
                x=lx+k*(rx-lx)
                a=s*np.arcsin(np.clip(x/np.interp(z,np.array(rows)[:,0],np.array(rows)[:,3]),0,.98))
                points=jacket_point(z,a,3.11)
                points[:,0]=s*x
                coords.append(points)
            net('Satin zebra stripe',np.asarray(coords),zebra,'body',wrap=False)
        boundary=np.concatenate((lapel_grid[:,0],lapel_grid[-1],lapel_grid[::-1,-1],lapel_grid[0,::-1]))
        tube('Lapel piping',boundary,.85,lining,'body',8)
        pocket = jacket_point(np.linspace(244,299,36),s*np.linspace(.72,.61,36),1.84)
        tube('Inset breast pocket',pocket,1.57,edge,'body',8)
        tube('Pocket zipper',pocket+[0,.41,0],.51,nickel,'body',7)
        for y,a in ((238,.63),(247,.88),(267,.81),(295,.81),(317,.66),(316,1.06),(196,1.12),(186,1.29)):
            ball('Jacket nickel snap',jacket_point(y,s*a,2.5),(1.65,1.24,1.72),nickel,'body',10)
        shoulder = guide([(s*53,21,152),(s*68,22,152),(s*85,22,154),(s*100,17,162)],38)
        tube('Studded epaulette',shoulder,4.39,edge,'shoulder',10)
        for q in shoulder[3::6]:
            ball('Silver shoulder stud',q+[0,1.4,-3.1],(3.3,3.1,3.05),nickel,'shoulder',10)

        arm_profile = [(283,112,1,19,24),(309,118,3,17.5,22),(330,121,5,17,21),
                       (350,124,5,14.9,18),(375,128,7,11.6,14),(399,128,8,10,12),(406,129,9,9,12)]
        arm = np.array(arm_profile)
        arm[:,1] *= s
        fore = shell('Forearm',arm,skin,'arm',.94,1.0,36,47)
        for i in range(4):
            path = guide([(s*(121+2.4*i),19,334+i*3),(s*(122+1.8*i),20,352+i*2),
                          (s*(126+1.7*i),17,383)],26)
            tube('Forearm tendon',path,.59-.087*i,skin,'arm',7)
        band = np.array([(378,127,8,12.4,15.3),(385,128,8,12.75,14.3),
                         (399,128,8,11.8,13),(405,128,8,10.5,12.3)])
        band[:,1] *= s
        shell('Stacked leather wrist cuff',band,black,'arm',.89,.30,37,19)
        grid=np.linspace(0,TAU,12,endpoint=False)
        for y in (382,390,398):
            tube('Bound wrist cuff row',section(band,y,np.linspace(0,TAU,60),.89),.91,black,'arm',8)
            for a in grid+.17*(y-382):
                q=section(band,y,a,.89)+[np.sin(a)*.95,np.cos(a)*.95,0]
                ball('Wrist cuff silver dome',q,(1.50,1.58,1.38),nickel,'arm',9)
        palm=[(397,128,8,9.8,11.4),(407,130,8,12.0,12.6),
              (420,133,8,12.6,13.5),(429,135,7,11.15,12.8),(435,136,6,8.49,10.35)]
        palm=np.asarray(palm)
        palm[:,1] *= s
        shell('Palm',palm,skin,'hands',.97,.52,38,41)
        for label,path,width in zip(('Index','Middle','Ring','Little','Thumb'),fingers(s),(4.20,4.37,3.91,3.40,4.86)):
            q=guide(path,38)
            t=np.linspace(0,1,len(q))
            radius=width*np.interp(t,[0,.17,.34,.51,.67,.82,.93,1],[.98,1,.86,.87,.68,.64,.55,.13])
            tube(label+' digit',q,radius,skin,'hands',12)
            p=q[-5]+[s*.12,1.80,-.55]
            ball(label+' nail',p,(.85,1.24,2.21),nail,'hands',12)

    def back_star(x,y,lift):
        w=np.interp(y,np.array(rows)[:,0],np.array(rows)[:,3])
        a=np.pi-np.arcsin(np.clip(x/w,-.99,.99))
        q=jacket_point(y,a,lift)
        q[...,0]=x
        return q

    patch_star('Large teal jacket back star',lambda x,y,lift: back_star(x,y+237,lift),52,teal,'body',lining)
    for y in (169,184,200,278,300,317):
        for x in np.arange(-64,65,14):
            if abs(x)<36 and 183<y<293:
                continue
            ball('Back panel rhinestone',back_star(x,y,1.49),(1.68,1.29,1.65),nickel,'body',10)

    # Wrap the scarf in layered folds with a loop and a weighted silk tail.
    scarf = [(122,0,-11,23.2,30.7),(130,0,-12,23.9,34.2),(140,0,-12,25.5,34.9),(146,0,-11,27.5,34)]
    neck_wrap = shell('Peacock silk neck wrap',scarf,teal,'neck',.96,1.38,74,38)
    neck_wrap['GarmentCode panel']='Teal neck wrap'
    q=np.linspace(0,TAU,99)
    for index in range(3):
        y=127+6*index+2.1*np.sin(q+.76)+1.3*np.cos(2*q+.80)
        tube('Silk fold',section(scarf,y,q,.96,1.38)+np.c_[.93*np.sin(q),.93*np.cos(q),np.zeros_like(q)],
             .74,teal_shadow if index==1 else teal_trim,'neck',7)
    knot = ball('Silk scarf double knot',(26,20,143),(8.2,6.2,8.4),teal,'neck')
    t=np.linspace(0,1,72)[:,None]
    u=np.linspace(-1,1,22)[None,:]
    x=26+9*t+3.2*np.sin(pi*1.5*t)+u*(5.4+6*np.sin(pi*t))*(1-.82*t**5)
    z=25+14*t+4.2*u*u+2.08*np.sin(u*11+t*3)
    y=141+83*t+u*(4*t**3)
    tail=net('Hanging silk scarf tail',np.stack((x,z+0*x,y),-1),teal,'neck',wrap=False)
    tail['GarmentCode panel']='Long hanging scarf tongue'
    for j in (0,5,13,-1):
        tube('Scarf edge and fold',np.stack((x,z+0*x,y),-1)[:,j]+[0,.55,0],
             .38,teal_shadow if j in (5,13) else teal_trim,'neck',6)
    for l in (42,52):
        q=np.linspace(-1,1,62)
        xy=np.c_[l*q,45+7*np.sqrt(np.maximum(0,1-q*q)),156+(32 if l==42 else 49)*np.sqrt(1-q*q)]
        for index,k in enumerate(np.arange(1,len(q)-1,2)):
            tube('Neck chain link',xy[k]+np.c_[1.44*np.cos(np.linspace(0,TAU,15)),
                 .65*np.sin(np.linspace(0,TAU,15))*((-1)**index),1.33*np.sin(np.linspace(0,TAU,15))],.29,nickel,'neck',6)
    tube('Pendant drops',guide([(0,52,201),(0,53,208),(1,52,214)],23),.58,nickel,'neck',7)
    tube('Pendant crossbar',guide([(-2,52,208),(0.5,53,208),(3,52,208)],15),.58,nickel,'neck',7)

    pelvis=[(346,0,-9,79,54),(366,0,-10,88,58),(391,0,-13,91,60),(420,0,-11,91,56),(437,0,-9,83,53)]
    for a in (0,pi):
        yy=np.linspace(351,409 if a==0 else 425,57)
        tube('Fly and seat topstitch',section(pelvis,yy,a,.93)+[.28,np.cos(a)*.70,0],.42,seam,'pelvis',7)
    belt=[(332,0,-9,74,46),(336,0,-9,78,50),(348,0,-9,79,51),(358,0,-10,82,52)]
    shell('Metal studded belt',belt,black,'body',.93,.39,86,27)
    bangle=np.arange(45)*TAU/45
    for y in (336,347,354):
        for a in bangle:
            if min(a,TAU-a)<.38:
                continue
            p=section(belt,y,a,.93,.39)+[.65*np.sin(a),.65*np.cos(a),0]
            ball('Double-row belt stud',p,(1.54,1.35,1.37),nickel,'body',9)
    oval=np.linspace(0,TAU,65)
    tube('Rectangular nickel belt buckle',np.c_[14*np.sign(np.sin(oval))*abs(np.sin(oval))**.41,
         46+np.cos(2*oval)*.55,346+9*np.sign(np.cos(oval))*abs(np.cos(oval))**.40],1.61,nickel,'body',9)
    tube('Buckle tongue',guide([(-9,48,345),(1,48,346),(11,47,345)],22),.95,nickel,'body',7)

    for si,s in enumerate((1,-1)):
        denim=np.asarray(blocks['denim']['rows'])
        denim[:,1] *= s

        def crotch_y(a):
            return 418-8*np.cos(a)+9*np.maximum(0,-np.sin(a))

        def seat_point(y,a):
            q=section(pelvis,y,a,.93)
            q[...,0]=s*np.maximum(0,q[...,0])
            return q

        def pants_point(y,a,lift=0):
            local=s*a
            crotch=crotch_y(local)
            bottom=section(denim,y,a,.93,1.63)
            roll=np.exp(-((y-579)/39)**2)
            bottom[...,1]+=roll*(1.52*np.sin(y*.37+a*3.9)+.61*np.cos(a*8.5+y*.62))
            taper=np.clip((y-631)/56,0,1)*.49
            cx,cd=np.moveaxis(spline(denim,y),-1,0)[:2]
            bottom[...,0]=cx+(bottom[...,0]-cx)*(1-taper)
            bottom[...,1]=cd+(bottom[...,1]-cd)*(1-taper)
            start=seat_point(crotch,local)
            scale=np.clip((y-crotch)/61,0,1)
            scale=scale*scale*(3-2*scale)
            q=np.where((y<crotch)[...,None],seat_point(y,local),
                       start+(bottom-start)*scale[...,None])
            q[...,2]=y
            q[...,0]+=lift*np.sin(a)
            q[...,1]+=lift*np.cos(a)
            return q

        a_upper=np.linspace(0,pi,62)[None,:]
        t=np.linspace(0,1,37)[:,None]
        hip_y=346+t*(crotch_y(a_upper)-346)
        upper=seat_point(hip_y,a_upper)
        a=np.arange(122)[None,:]*TAU/122
        t=np.linspace(0,1,97)[:,None]
        dy=crotch_y(a)+t*(691-crotch_y(a))
        grid=pants_point(dy,a*s)
        rows,sides=grid.shape[:2]
        hip_rows,hip_sides=upper.shape[:2]
        points=np.concatenate((grid.reshape(-1,3),upper[:-1].reshape(-1,3)))
        faces=[(i*sides+j,i*sides+(j+1)%sides,(i+1)*sides+(j+1)%sides,(i+1)*sides+j)
               for i in range(rows-1) for j in range(sides)]
        faces.append(tuple(range((rows-1)*sides,rows*sides)))
        for i in range(hip_rows-1):
            row=rows*sides+i*hip_sides
            next_row=row+hip_sides if i<hip_rows-2 else 0
            for j in range(hip_sides-1):
                faces.append((row+j,row+j+1,next_row+j+1,next_row+j))
        leg=surface('Ivory denim leg',points,faces,ivory,'legs')
        leg['GarmentCode panels']=', '.join(p for p in blocks['denim']['panels'] if p.startswith(('Left','Right')[si]))

        for which in (1,-1):
            yy=np.linspace(436 if which==-1 else 365,674,95)
            ang=which*s*pi/2
            tube('Double stitched jeans seam',pants_point(yy,ang,1.00),.48,seam,'legs',6)
        for rear in (False,True):
            def project(x,y,lift):
                yy=y+472
                a=np.arcsin(np.clip(x/39,-.95,.95))
                a=(pi-a) if rear else a
                return pants_point(yy,a,lift+.77)
            patch_star('Pink thigh star',project,28.1,appliqué,'legs',lining,.13*s)
        for y in np.arange(444,652,16):
            def project(x,local_y,lift):
                return pants_point(y+local_y,s*pi/2-(x/31),lift+1.09)
            patch_star('Outer seam pink star',project,7.2,appliqué,'legs')

        for j in range(2):
            a=np.linspace(np.radians(18+18*j),np.radians(108+14*j),78)*s
            y=np.linspace(351,392,78)+(29+22*j)*np.sin(np.linspace(0,pi,78))
            p=pants_point(y,a,2.6)
            for i in range(0,len(p),3):
                q=p[i]
                t=np.linspace(0,TAU,13)
                delta=np.c_[2.67*np.cos(t),(.92 if i%2 else 1.57)*np.sin(t),2.39*np.sin(t)]
                tube('Alternating waist chain link',q+delta,.67,nickel,'legs',7)

        bootrows=np.asarray(blocks['boot shaft']['rows'])
        bootrows[:,1] *= s
        t=np.linspace(0,1,57)[:,None]
        a=np.arange(91)[None,:]*TAU/91
        top=653+30*abs(np.cos(a))**2.8
        grid=section(bootrows,np.clip(top+(781-top)*t,663,781),a,.93,1.30)
        grid[...,2]+=np.minimum(0,top-663)*((1-t)**3)
        shaft=net('Boot shaft',grid,boot,'boots')
        shaft['GarmentCode panels']=', '.join(p for p in blocks['boot shaft']['panels'] if p.startswith(('Left','Right')[si]))
        tube('Piped scalloped boot rim',np.vstack((grid[0],grid[0][:1])),1.21,lining,'boots',8)
        for a0 in (0,pi):
            outline=np.array([[-.67,679],[0,705],[.67,679],[.34,716],[0,752],[-.34,716]])
            samples=np.concatenate([p+(np.arange(10)/10)[:,None]*(q-p)
                for p,q in zip(outline,np.roll(outline,-1,axis=0))])
            t=np.linspace(.004,1,20)[:,None,None]
            a,y=np.moveaxis([0,721]+t*(samples-[0,721]),-1,0)
            a+=a0
            q=section(bootrows,y,a,.93,1.30)+np.stack((1.63*np.sin(a),1.63*np.cos(a),0*a),-1)
            net('Boot hot pink chevron',q,appliqué,'boots',caps=False)
            tube('Chevron stitched outline',np.vstack((q[-1],q[-1,:1])),.32,lining,'boots',6)

        ankle_x=82*s
        depth=np.linspace(-37,70,66)[:,None]
        outline=[(-37,4,792,797),(-33,14,783,802),(-24,19,765,805),(-9,19,761,808),
                 (2,20,774,815),(17,23,798,826),(38,24,809,830),(57,17,812,831),(70,1,822,829)]
        wide,upper,lower=np.moveaxis(spline(outline,depth),-1,0)
        theta=np.arange(72)[None,:]*TAU/72
        mid=(upper+lower)/2
        foot=np.stack((ankle_x+wide*np.sin(theta)+.085*s*(depth+8),depth+0*theta,
                       mid+(lower-upper)/2*np.sign(np.cos(theta))*abs(np.cos(theta))**.72),-1)
        net('Heeled foot',foot,boot,'boots')
        strip=np.linspace(-2,70,38)[:,None]
        wid,_,bot=np.moveaxis(spline(outline,strip),-1,0)
        a=np.arange(39)[None,:]*TAU/39
        welt=np.stack((ankle_x+(wid+.22)*np.sin(a)+.085*s*(strip+8),strip+0*a,
                       bot-1.03+2.1*np.cos(a)),-1)
        net('Boot sole welt',welt,sole,'boots')
        heel=[(791,ankle_x,-22,16,13.2),(799,ankle_x,-23,14,12),(815,ankle_x,-24,9,10),
              (829,ankle_x,-25,7.1,8.1),(835,ankle_x,-25,7.3,8.3)]
        shell('Separate stacked heel',heel,boot,'boots',.58,.20,33,25)
        shell('Heel rubber tip',[(830,ankle_x,-25,7.4,8.3),(835,ankle_x,-25,7.48,8.4)],sole,'boots',.58,0,27,7)
        tube('Boot toe cap stitch',guide([(ankle_x-19,34,820),(ankle_x-12,39,813),
             (ankle_x,42,810),(ankle_x+13,38,814),(ankle_x+20,33,822)],32),.49,seam,'boots',7)
