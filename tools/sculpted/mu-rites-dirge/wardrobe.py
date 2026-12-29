"""Drape the drafted garments and build the uniform hardware in turnaround coordinates."""

import json
from math import cos, pi, sin

import numpy as np

from mesh import TAU, ball, frame, guide, material, net, paint, section, shell, spline, surface, tube
from portrait import bump


def fingers(side):
    rows = [
        [(127,40,447), (122,44,462), (120,46,473), (124,47,480)],
        [(136,43,451), (133,47,468), (133,49,479), (135,49,487)],
        [(145,41,450), (144,44,466), (143,46,477), (144,46,484)],
        [(152,34,446), (153,37,460), (151,39,470), (151,40,476)],
        [(132,30,422), (122,36,431), (115,42,443), (114,45,454)],
    ]
    return [[(side*x,d,y) for x,d,y in row] for row in rows]


def read_cut(data, name, side='left'):
    block = data['blocks'][name]
    names = block['panels'][side]
    y, x, d, aspect, arc = np.asarray(block['rows']).T
    flat = [np.asarray(data['pattern']['panels'][p]['vertices'])[1:1+len(y)] for p in names]
    w = (flat[0][:,0]+flat[1][:,0])/(2*block['quarters']*data['cm']*arc)
    sewn = block['bottom']-sum(piece[:,1]-piece[-1,1] for piece in flat)/(2*data['cm'])
    if not np.allclose(y,sewn) or min(w)<=0:
        raise ValueError('Panel dimensions do not match seam stations for '+name)
    return np.c_[y,x,d,w,w*aspect], block['power'], names


def signed(q,power):
    return np.sign(q)*abs(q)**power


def folds(h,a,creases):
    f = .67*np.sin(12*a+.034*h)+.42*np.cos(21*a-.017*h)+.62*np.sin(6*a+.008*h)
    for y, height, skew, breadth in creases:
        q = (h-y-skew*np.cos(a)-.44*skew*np.sin(2*a))/breadth
        f += height*(.72*np.exp(-(q-.66)**2)-np.exp(-(q+.22)**2))
    return f


def dyed(grid,mat,seed,distress=0,pinstripe=False,abrasion=None):
    h,w = grid.shape[:2]
    x,d,y = np.moveaxis(grid,-1,0)
    rr,cc = np.mgrid[:h,:w]
    rng = np.random.default_rng(seed)
    weave = .15*np.sin(cc*2.95+rr*.23)*np.cos(rr*1.78-.16*cc) + .14*np.cos(cc*1.02+rr*.22)
    age = .18*np.sin(.056*x+.051*y)*np.sin(.12*d+.011*y+.142*x)+.17*np.cos(.29*d+.073*y)
    wear = np.maximum(0, np.sin(.21*d-.15*y)*np.cos(.168*x+.129*y))
    shade = 1+weave+age+rng.normal(0,.13,(h,w))
    color = shade[...,None]*np.array(mat.diffuse_color[:3])
    color += (distress*(.49*wear+.34*np.maximum(0,age)+.2*rng.random((h,w))))[...,None]*[.19,.115,.065]
    if abrasion is not None:
        color += abrasion[...,None]*[.211,.142,.079]
    if pinstripe:
        stripe = np.exp(-(np.sin(x*pi/9.4)/.22)**2)*(.7+.3*np.cos(.55*y))
        color += stripe[...,None]*[.113,.070,.035]
    return color


def thickness(ob, amount=.0033):
    solid = ob.modifiers.new('Turned lining and seam allowance', 'SOLIDIFY')
    solid.thickness = amount
    solid.offset = -1
    solid.use_rim_only = True


def tie(obj, panels, profile):
    obj['cutPanels'] = ', '.join(panels)
    obj['surfaceProfile'] = profile


def plated(name,path,radius,m,part):
    return tube(name,guide(path,max(12,len(path)*4)),radius,m,part,8)


def brass_button(name, p, radius, brass, dark, part):
    x,d,y=p
    ball(name,p,(radius,.43*radius,radius),brass,part,18)
    a=np.linspace(0,TAU,24,endpoint=False)
    q=np.stack([x+.77*radius*np.cos(a),0*a+d+.33*radius,y+.77*radius*np.sin(a)],-1)
    tube(name+' edge',q,.29,dark,part,6,closed=True)
    ball(name+' center',(x,d+.48*radius,y),(.47*radius,.28,.42*radius),brass,part,12)


def buckle(center, wide, tall, mat, dark, part, lean=0):
    x,d,y=center
    base=np.array([x,d,y])
    ring=np.asarray([[-.5,-.5],[-.36,-.54],[.36,-.54],[.5,-.5],[.52,-.33],[.52,.33],[.5,.5],[.36,.54],
                     [-.36,.54],[-.5,.5],[-.52,.33],[-.52,-.33]])*[wide,tall]
    x0,y0=ring.T
    path=base+np.c_[x0*cos(lean)-y0*sin(lean),np.zeros(len(ring)),y0*cos(lean)+x0*sin(lean)]
    tube('Cast rectangular buckle',path,1.22,mat,part,8,closed=True)
    tube('Buckle keeper',np.array([base+[-wide*.5,.65,0],base+[0,.8,0],base+[wide*.5,.65,0]]),.83,dark,part,7)
    tube('Buckle tongue',np.array([base+[0,.91,-tall*.46],base+[.5,1.28,.1*tall],base+[.85,1.34,.22*tall]]),
         .85,mat,part,7)


def stitch_rows(center, radii, y, edge, part, step=(.71,.84), points=72):
    a = np.arange(points)*TAU/points
    x,d = center
    w,r = radii
    q = np.stack([x+w*signed(np.sin(a),.87),d+r*signed(np.cos(a),.9),y+np.cos(a)*step[0]],-1)
    tube('Topstitched edge',q,step[1],edge,part,7,closed=True)


def coat(data, materials):
    broad, lapel, brass, patina, stitch, lime, under = materials
    rows,power,panels=read_cut(data,'Broadcloth')
    h=np.linspace(rows[0,0],rows[-1,0],244)[:,None]
    q=np.linspace(0,1,472)[None,:]
    opening = .45+.19*np.exp(-((h-124)/86)**2)-.095*np.exp(-((h-364)/137)**2)
    a=opening+q*(TAU-2*opening)
    vent=np.maximum(0,(h-479)/195)**.85*.084
    a+=np.sign(q-.5)*vent*np.exp(-((q-.5)/.074)**2)
    x,d,w,r=np.moveaxis(spline(rows,h),-1,0)
    f=folds(h,a,[(196,2.65,18,9),(288,1.81,-12,12),(352,2.15,13,11),(409,2.4,17,14)])
    f+=np.maximum(0,(h-408)/266)*(3.84*np.cos(a*14+.018*h)+1.45*np.sin(a*22-.007*h))
    x=(w+f)*signed(np.sin(a),power)
    d=d+(r+f)*signed(np.cos(a),power)
    rag=(5.3*np.cos(22*a+.7)+3.49*np.sin(51*a+.2)+3.2*np.cos(93*a-.7))
    rag+=15*np.maximum(0,np.sin(67*a-.12))**9
    drop_side=12.8*np.sin(a)**2+11.4*np.clip(-np.cos(a),0,1)-27*np.maximum(0,np.cos(a))**3
    fringed=rag+drop_side-15.9
    y=h+fringed*np.clip((h-568)/106,0,1)**2.9+.36*f
    grid=np.stack([x,d,y],-1)

    rng=np.random.default_rng(1102)
    hole=np.full(x.shape,99.0)
    for where, uh, wq, wy in [
        (.065,638,.009,13),(.133,657,.004,17),(.194,663,.008,23),(.227,641,.004,6),
        (.297,650,.005,13),(.362,664,.007,21),(.439,646,.006,10),(.474,664,.014,29),
        (.521,662,.011,27),(.56,648,.005,9),(.647,663,.009,30),(.731,652,.006,15),
        (.789,665,.006,18),(.837,637,.008,16),(.885,657,.004,10),(.935,639,.009,16),
    ]:
        shape=((q-where)/wq)**2+((h-uh)/wy)**2
        rough=.19*np.cos(472*q*2.07+.14*h)+.16*np.sin(472*q*.51-.36*h)
        hole=np.minimum(hole,shape+rough)
    valid=(hole[:-1,:-1]+hole[1:,1:])*.5>1
    valid[:,235] &= h[:-1,0]<482
    count=grid.shape[1]
    faces=[(i*count+j,i*count+j+1,(i+1)*count+j+1,(i+1)*count+j)
           for i,j in zip(*np.nonzero(valid))]
    dress=surface('Broadcloth coat',grid,faces,broad,'coat')
    tie(dress,[*panels,*data['blocks']['Broadcloth']['panels']['right']],'broadcloth')
    thickness(dress,.004)
    edge_heat=np.maximum(0,1-np.abs(hole-1.3)*.34)*.82+np.clip((h-597)/84,0,1)*(.3+.38*np.cos(61*a+.025*h)**2)
    edge_heat+=.27*np.maximum(0,1-q*45)+.24*np.maximum(0,1-(1-q)*45)
    color=dyed(grid,broad,909,.18,abrasion=edge_heat)
    # Embroidered spectrogram, stitched across the skirt of the assembled coat.
    wave_h=549+1.6*np.sin(TAU*q*7)
    frequency=(np.sin(538*q)+.6*np.sin(743*q+.22)+.52*np.sin(1233*q-.5))
    focus=.48+.4*np.cos(53*q+.44)**6+1.31*np.cos(24*q+.1)**14
    signal=wave_h+frequency*11*focus
    glyph=np.exp(-((y-signal)/1.11)**2)+.32*np.exp(-((y-wave_h)/.75)**2)
    pigment=np.minimum(1,glyph*.99)*(.86+.14*rng.random(x.shape))
    color=(1-pigment[...,None])*color+pigment[...,None]*np.array(lime.diffuse_color[:3])
    paint(dress,color,424,230,False)
    # A thin raised thread follows the same signal through the skirt weave.
    for start,end in ((3,233),(239,468)):
        waveform=[]
        for j in range(start,end):
            py=signal[0,j]
            k=int(np.argmin(abs(grid[:,j,2]-py)))
            p=grid[k,j]+[.78*np.sin(a[k,j]),.78*np.cos(a[k,j]),0]
            p[2]=py
            waveform.append(p)
        tube('Raised sampler waveform stitching',np.asarray(waveform),.68,lime,'coat',7)

    def point(px,py,rear=False,lift=0):
        offset=(py-rows[0,0])*(len(h)-1)/(rows[-1,0]-rows[0,0])
        i=int(np.clip(offset,0,len(h)-2))
        b=np.clip(offset-i,0,1)
        idx=np.arange(117,355) if rear else (np.arange(117,-1,-1) if px>=0 else np.arange(354,472))
        rows_ = [grid[j,idx] for j in (i,i+1)]
        depths = [np.interp(-px if rear or px>=0 else px, -row[:,0] if rear or px>=0 else row[:,0], row[:,1])
                  for row in rows_]
        return np.array([px,(1-b)*depths[0]+b*depths[1]+(-lift if rear else lift),py])

    for side,column in [(1,0),(-1,-1)]:
        edge=grid[:,column]
        top=edge[(h[:,0]>185)&(h[:,0]<660)]
        tube('Edge piping',top+[side*.41,1.25,.05],1.22,patina,'coat',8)
        tube('Coat edge fine gilt',top+[side*2.21,1.8,.09],.62,brass,'coat',7)
        tube('Coat facing topstitch',top+[side*4.5,1.18,.09],.49,stitch,'coat',7)
        for py in (254,283,314,344,378,420,459,501,545,592,631):
            i=np.argmin(abs(edge[:,2]-py))
            px,depth,y0=edge[i]
            p=point(px+side*9,py,lift=2.7)
            p[1]=max(p[1],depth+1.5)
            brass_button('Coat shank button',p,3.43,brass,patina,'coat')

        # Fold over the breast and the high collar closes onto the back neck.
        def breast_path(points):
            curve=guide(points,65)
            return np.array([point(side*q,py,lift=extra) for q,py,extra in curve])
        start=breast_path([(39,112,2),(48,133,4),(53,156,6),(49,178,5),(45,212,3),(42,237,1)])
        end=breast_path([(68,107,4),(64,131,7),(84,157,9),(90,182,13),(66,206,9),(44,237,2)])
        t=np.linspace(0,1,31)[:,None,None]
        strokes=start[None]+t*(end-start)[None]+np.sin(pi*t)*[0,5,1]
        rev=net('Deep notched lapel',strokes,lapel,'body',False)
        thickness(rev,.0044)
        tie(rev,[f'Notched lapel {"left" if side>0 else "right"}'],'broadcloth')
        tube('Lapel brass binding',end+[0,1.5,0],1.12,brass,'body',9)
        tube('Lapel inner topstitch',.88*end+.12*start+[0,2.2,0],.56,stitch,'body',7)
        brass_button('Lapel button',point(side*82,186,lift=15.5),2.88,brass,patina,'body')

        # Long flap pockets follow the waist curve.
        pocket_top=np.array([point(side*x,346+(x-78)*.13,lift=2.2) for x in np.linspace(78,114,32)])
        pocket_bottom=pocket_top+[side*1,2,17]
        v=np.linspace(0,1,13)[:,None,None]
        ob=net('Hip welt pocket',pocket_top[None]+v*(pocket_bottom-pocket_top)[None],under,'body',False)
        thickness(ob,.004)
        tube('Pocket lower piping',pocket_bottom+[0,.9,0],.91,patina,'body',7)
        for dx in (4,30):
            px=side*(78+dx)
            brass_button('Pocket shank',point(px,358+dx*.13,lift=4.6),2.23,brass,patina,'body')

    # Standing collar cut drops lower at the back and flares to a rounded point.
    a=np.linspace(.72,TAU-.72,148)[None,:]
    t=np.linspace(0,1,39)[:,None]
    in_front=np.maximum(0,np.cos(a))
    edge_h=69+22*in_front+.6*np.cos(11*a)
    base_h=126+11*in_front
    wide=50+(28+9*in_front)*t
    deep=59+(14+3*in_front)*t
    x=wide*np.sin(a)
    d=-7+deep*np.cos(a)+1.9*np.sin(pi*t)*np.cos(7*a)
    collar=np.stack([x,d,base_h+(edge_h-base_h)*t],-1)
    high=net('Standing faceguard collar',collar,lapel,'neck',False)
    thickness(high,.0045)
    tie(high,['Standing collar left','Standing collar right'],'broadcloth')
    paint(high,dyed(collar,lapel,813,.21),433,743,False)
    tube('Standing collar upper binding',collar[-1],1.28,brass,'neck',9)
    tube('Standing collar rolled topstitch',collar[-3]+[0,-.51,.4],.54,stitch,'neck',8)
    tube('Standing collar seat seam',collar[0],1.03,patina,'neck',8)

    # Back stay with bar tacks, the descending closure above the center vent,
    # and two stitched storm flaps at the edge of the embroidered tower.
    for height, half in ((314,54),(369,19)):
        t=np.linspace(-1,1,63)
        upper=np.array([point(half*s,height-(24 if half==54 else 31),True,3.2) for s in t])
        lower=np.array([point(half*s,height+(2.8 if half==54 else 36),True,3.4) for s in t])
        panel=net('Rear waist stay' if half>20 else 'Rear vent tab',
                  upper[None]+np.linspace(0,1,22)[:,None,None]*(lower-upper)[None],lapel,'body',False)
        thickness(panel,.003)
        for edge in (upper,lower):
            tube('Rear stay stitched edge',edge+[0,-.7,0],.88,patina,'body',7)
        for px in (-half+6,half-6):
            p=np.array(point(px,height-3,True,4.1))
            ball('Reverse brass stud',p,(3.25,1.76,3.25),brass,'body',18)
    for py in (342,366,392,420,451,479):
        ball('Reverse closure',point(0,py,True,3.3),(3.32,1.58,3.32),brass,'body',18)
    for side in (-1,1):
        start=guide([point(side*35,144,True,2),point(side*64,141,True,2),point(side*91,167,True,2),
                     point(side*107,196,True,2)],43)
        end=guide([point(side*38,224,True,3),point(side*60,229,True,3),point(side*87,255,True,3),
                   point(side*105,241,True,3)],43)
        flap=net('Rear storm yoke',start[None]+np.linspace(0,1,32)[:,None,None]*(end-start)[None],lapel,'body',False)
        thickness(flap,.0033)
        tie(flap,[f'Storm yoke {"left" if side>0 else "right"}'],'broadcloth')
        tube('Storm yoke gimp',end+[0,-.6,0],.97,patina,'body',8)
    radio(lambda x,y: point(x,167+y,True,1.9),1.0,brass,lime,'body')


def radio(place, scale, gold, olive, part):
    """Signal arcs and tower truss, following the curved cloth."""
    def path(layout,color,width=.69):
        curve=guide(layout,max(12,len(layout)*7))
        samples=np.array([place(x*scale,y*scale) for x,y in curve])
        tube('Radio tower embroidery' if color==gold else 'Broadcast arc embroidery',samples,width,color,part,7)
    path([(-31,124),(-18,81),(-8,43),(0,7),(7,43),(18,83),(31,124)],gold,1.03*scale)
    for i,(y,w) in enumerate(((25,4.1),(41,8.5),(60,13),(80,18.3),(100,24),(124,31))):
        if i:
            yp,wp=prev
            path([(-wp,yp),(w,y)],gold,.83*scale)
            path([(wp,yp),(-w,y)],gold,.83*scale)
            path([(-w,y),(w,y)],gold,.54*scale)
        prev=(y,w)
    a=np.linspace(0,TAU,36,endpoint=False)
    core=np.array([place(6*scale*sin(t),6*scale*cos(t)) for t in a])
    tube('Radio tower transmitter',core,.94*scale,gold,part,7,closed=True)
    for side in (-1,1):
        for r in (18,32,45):
            a=np.linspace(-1.02,1.02,30)
            path([(side*(r*cos(t)+.5),r*sin(t)) for t in a],olive,1.27*scale)


def sleeves(data,side,materials):
    broad,_,brass,patina,stitch,lime,under=materials
    rows,power,panels=read_cut(data,'Full sleeves','left' if side>0 else 'right')
    h=np.linspace(rows[0,0],rows[-1,0],120)[:,None]
    a=np.arange(180)[None,:]*TAU/180
    x,d,w,r=np.moveaxis(spline(rows,h),-1,0)
    lap=folds(h,a,[(190,1.77,18,15),(226,3.15,-17,12),(258,2.18,16,12.8),
                   (288,5.73,-22,11.4),(303,2.6,18,7.1),(331,4.29,-19,12.5),
                   (378,2.79,14,11.7),(400,1.2,-7,8)])
    xx=side*(x+(w+lap)*signed(np.sin(a),power))
    dd=d+(r+lap*.79)*signed(np.cos(a),power)
    yy=h+.87*lap+.8*np.cos(a)+7.3*np.sin(a)*np.exp(-((h-154)/17)**2)
    grid=np.stack([xx,dd,yy],-1)
    ob=net('Gathered broadcast sleeve',grid,broad,'sleeve')
    thickness(ob,.0042)
    tie(ob,[*panels,f'Cuff facing {"left" if side>0 else "right"}'],'broadcloth')
    shade=dyed(grid,broad,107+side,.22,abrasion=.12*np.cos(13*a-.018*h)**2)
    paint(ob,shade,22 if side>0 else 218,500)

    def at(ang,py,lift=0):
        position=(ang%TAU)/TAU*180
        j=int(position)%180
        f=position-int(position)
        along=grid[:,j]*(1-f)+grid[:,(j+1)%180]*f
        u=np.array([np.interp(py,along[:,2],along[:,k]) for k in range(3)])
        return u+np.array([side*sin(ang),cos(ang),0])*lift

    radio(lambda x,y: at(pi/2+x/53,189+y,1.11),.66,brass,lime,'sleeve')
    for angle in (.7,2.83,4.56):
        seam=np.array([at(angle,y,1.0) for y in np.linspace(157,400,97)])
        tube('Sleeve triple needle seam',seam,.48,stitch,'sleeve',7)
    for y0 in (364,373,397,405):
        idx=np.argmin(abs(h[:,0]-y0))
        ring=grid[idx]
        tube('Cuff heavy stitched round',ring,.65,stitch,'sleeve',7,closed=True)
    idx=np.argmin(abs(h[:,0]-352))
    belt=grid[idx-4:idx+5].copy()
    belt[:,:,1]+=2.8*np.cos(a)
    belt[:,:,0]+=side*3.2*np.sin(a)
    band=net('Cuff strap in bridle leather',belt,under,'sleeve',True,False)
    thickness(band,.0037)
    for edge in (belt[0],belt[-1]):
        tube('Cuff strap topstitch',edge,.63,stitch,'sleeve',7,closed=True)
    buckle(at(.36,352,5.3),23,17,brass,patina,'sleeve',side*.16)
    for y0 in (367,398):
        ball('Cuff rivet',at(-.29,y0,1.4),(2.2,1.7,2.2),patina,'sleeve',14)
    epaulet=np.array([at(.28,y,3.5) for y in np.linspace(141,174,20)])
    edge_l=epaulet+[side*1.5,0,4.7]
    edge_r=epaulet+[side*14,0,-.8]
    shoulder=net('Rolled shoulder epaulet',edge_l[None]+np.linspace(0,1,12)[:,None,None]*(edge_r-edge_l)[None],
                 under,'sleeve',False)
    thickness(shoulder,.005)
    for edge in (edge_l,edge_r):
        tube('Epaulet cord',edge+[0,1,.1],.85,brass,'sleeve',7)
    for py in (145,156,168):
        ball('Epaulet cast button',at(.35,py,4)+(side*7,1,1),(2.7,1.8,2.7),brass,'sleeve',16)


def vest(data,pin,brass,patina,stitch):
    linen=material('Dirge | unbleached black shirt linen','211c19',.84)
    shell('Black dress shirt beneath waistcoat',[
        (116,0,-3,32,42),(129,0,0,45,54),(151,0,3,64,60),(177,0,4,81,65),
        (217,0,4,92,72),(257,0,4,95,74),(318,0,2,91,71),(376,0,2,89,69),
    ],linen,'body',.87,1.12,sides=72,levels=57)
    rows,power,panels=read_cut(data,'Pinstripe waistcoat')
    h=np.linspace(rows[0,0],rows[-1,0],110)[:,None]
    a=np.arange(238)[None,:]*TAU/238
    x,d,w,r=np.moveaxis(spline(rows,h),-1,0)
    f=folds(h,a,[(203,1.12,15,12),(288,1.36,-7,13),(341,1.54,8,10)])
    front=np.maximum(0,np.cos(a))
    y=h+75*np.exp(-((x+w*np.sin(a))/23)**2)*front**2*np.exp(-((h-125)/64)**2)
    x=x+(w+f)*signed(np.sin(a),power)
    d=d+(r+f)*signed(np.cos(a),power)
    y -= np.clip((h-300)/63,0,1)*front**1.5*(19*np.exp(-(x/8)**2)+5*np.cos(x*.16))
    grid=np.stack([x,d,y],-1)
    ob=net('Vertical pinstripe waistcoat',grid,pin,'body',True,False)
    thickness(ob,.003)
    tie(ob,[*panels,*data['blocks']['Pinstripe waistcoat']['panels']['right']],'pinstripe')
    paint(ob,dyed(grid,pin,804,.11,True),15,637)
    tube('Waistcoat gold edge',grid[-1],.78,stitch,'body',7,closed=True)
    def center(q,py,extra=0):
        i=int(np.clip((py-125)/238*109,0,109))
        if q<0:
            idx=np.arange(180,238)
            xx=np.append(grid[i,idx,0],0)
            dd=np.append(grid[i,idx,1],grid[i,0,1])
        else:
            xx,dd=grid[i,:58,0],grid[i,:58,1]
        return np.array([q,np.interp(q,xx,dd)+extra,py])
    for py in (224,254,282,316):
        brass_button('Waistcoat buttons',center(7.7,py,1.9),3.45,brass,patina,'body')
    for sy in (5,11):
        tube('Waistcoat button stand',np.array([center(sy,y,1) for y in np.linspace(217,347,80)]),.54,stitch,'body',7)
    for s in (-1,1):
        h=np.linspace(343,489,78)[:,None]
        t=np.linspace(0,1,105)[None,:]
        xf=5+56*t
        shape=(h-343)/146
        ease=folds(h,t*pi,[(404,2.24,8,10),(457,1.7,-8,9)])
        skirt_grid=np.stack(np.broadcast_arrays(s*(xf+1.6*np.sin(8*t+shape*3)),85-37*t*t+ease,
                                                h-shape**4*(10*t+5*t*t)), -1)
        skirt=net('Split pinstripe waistcoat skirt',skirt_grid,pin,'coat',False)
        thickness(skirt,.003)
        tie(skirt,[f'Split pinstripe skirt {"left" if s>0 else "right"}'],'pinstripe')
        paint(skirt,dyed(skirt_grid,pin,192+s,.2,True),22 if s>0 else 141,865,False)
        tube('Pinstripe split edge',skirt_grid[:,0]+[0,1,0],.42,stitch,'coat',7)

    previous=guide([center(9.3,347,4),center(18,378,8),center(31,409,12),
                    center(47,397,9),center(54,341,0)],77)
    for i,q in enumerate(previous[::3]):
        a=np.linspace(0,TAU,26,endpoint=False)
        ring=q+np.c_[2.7*np.cos(a)*(.42 if i%2 else 1),
                     2.7*np.cos(a)*(.9 if i%2 else .29),3.5*np.sin(a)]
        tube('Pocket watch swag chain',ring,.62,brass,'body',7,closed=True)
    for i,q in enumerate(guide([center(51,369,8),(48,89,407),(46,93,442)],30)[::2]):
        a=np.linspace(0,TAU,24,endpoint=False)
        tube('Pocket watch drop chain',q+np.c_[2.3*np.cos(a)*(.54 if i%2 else 1),
                                             2.3*np.cos(a)*(.9 if i%2 else .43),3.61*np.sin(a)],
             .61,brass,'body',7,closed=True)
    p=(47,92.7,457)
    ball('Pocket watch | brass case',p,(13.2,4.52,14.3),brass,'body',32)
    ball('Pocket watch | face',np.asarray(p)+[0,4,0],(10.4,1.21,11.35),patina,'body',32)
    ball('Pocket watch | etched dial',np.asarray(p)+[0,5,0],(9.3,.42,10.15),brass,'body',32)
    for i in range(12):
        a=i*TAU/12
        q=np.asarray(p)+[8.1*sin(a),5.39,8.8*cos(a)]
        ball('Pocket watch | hour marks',q,(.46,.2,.82),patina,'body',10)
    plated('Pocket watch | hands',[(51,98.2,454),(47,98.25,457),(46,98.2,451)],.43,patina,'body')


def trousers(data,side,cloth,stitch):
    rows,power,panels=read_cut(data,'Gathered trousers','left' if side>0 else 'right')
    h=np.linspace(rows[0,0],rows[-1,0],108)[:,None]
    a=np.arange(164)[None,:]*TAU/164
    f=folds(h,a,[(434,2.6,20,19),(511,2.45,-22,14),(575,4.4,21,13),(627,4.2,-19,9),
                 (655,5.2,16,9),(675,5.82,11,7),(692,6.4,-9,5),(703,4.5,18,7)])
    x,d,w,r=np.moveaxis(spline(rows,h),-1,0)
    grid=np.stack([side*(x+(w+f)*signed(np.sin(a),power)),d+(r+f)*signed(np.cos(a),power),
                   h+.75*f+9*np.exp(-((h-533)/55)**2)*np.cos(a)],-1)
    pants=net('Gathered worsted trousers',grid,cloth,'legs')
    tie(pants,panels,'worsted')
    paint(pants,dyed(grid,cloth,90+side,.18),24 if side>0 else 200,751)
    for i in (41,123):
        tube('Trouser leg welt',grid[:,i]+[side*(.43 if i==41 else -.43),0,.08],.54,stitch,'legs',7)


def boots(side,leather,heel,rubber,stitch,brass,patina):
    x=side*74
    rows=[(699,x,0,28,33),(706,x,0,31,36),(725,x,0,30,33),(743,x,-1,28,29),
          (759,x,-2,26,28),(782,x,-3,25,28),(800,x,1,27,36),(811,x,13,28,49),
          (821,x,18,34,57),(833,x,20,35,62),(837,x,20,35,62)]
    boot=shell('Harness boot sewn leather',rows,leather,'boots',.79,1.26,sides=94,levels=72)
    h=np.linspace(699,837,72)[:,None]
    a=np.arange(94)[None,:]*TAU/94
    paint(boot,dyed(section(rows,h,a,.79,1.26),leather,713+side,.32),409 if side>0 else 516,801)
    sole=[(824,x,19,35.8,61),(832,x,19,38.3,64),(840,x,19.5,40.3,65.8),(851,x,19.5,40.2,65.4),
          (856,x,19.5,39.8,65.1)]
    shell('Boot layered lug sole',sole,heel,'boots',.75,.26,sides=88,levels=22)
    a=np.arange(88)[None,:]*TAU/88
    for py in (830,834,838):
        ring=section(sole,np.array([[py]]),a,.75,.1)[0]
        tube('Stitched boot welt',ring, .65 if py==838 else .79,stitch,'boots',8,closed=True)
    for i in range(20):
        a=i*TAU/20
        px=x+38*signed(sin(a),.75)
        d=19.5+61.4*signed(cos(a),.75)
        rr=[(842,px,d,4.5,5),(852,px,d,4.5,5.4),(856.7,px,d,4.2,4.7)]
        shell('Discrete boot tread block',rr,rubber,'boots',.51,sides=16,levels=4)
    for py,w,r,d in ((722,32,35,0),(755,29,32,-1),(785,27,34,1)):
        strap=[(py-6,x,d,w,r),(py-3,x,d,w+1.4,r+1.8),
               (py+4,x,d,w+1.4,r+2),(py+7,x,d,w,r)]
        shell('Crossed boot harness strap',strap,heel,'boots',.83,.17,sides=66,levels=15)
        for t in (-5.4,6.1):
            stitch_rows((x,d),(w+.51,r+1.5),py+t,stitch,'boots',(.53,.48),58)
        buckle((x+side*7,d+r+3.1,py),20,15,brass,patina,'boots',side*.17)
    seam=guide([(x-17,56,815),(x-17,66,824),(x-17,73,830),(x-17,77,834)],26)
    for sign in (-1,1):
        band=(seam-[x,0,0])*[sign,1,1]+[x,0,0]
        tube('Boot toe cap seam',band,.49,stitch,'boots',7)
        back=guide([(x+sign*15,-31,714),(x+sign*14,-30,739),(x+sign*12,-30,770),
                    (x+sign*16,-31,803),(x+sign*25,-28,824)],46)
        tube('Stitched heel counter',back,.53,stitch,'boots',7)


def hands(side,skin,silver):
    palm=[(397,side*147,8,16.9,20.2),(410,side*146,11,16.2,19.3),
          (424,side*142,17,17.7,18),(436,side*139,26,19,15.2),
          (446,side*138,30,17.1,12.6),(452,side*139,34,12.7,10.2)]
    shell('Palm',palm,skin,'hands',.8,1.27,sides=66,levels=46)
    mat=material(f'Dirge | nail {"left" if side>0 else "right"}','9e6c57',.61,coat=.13)
    knuckle=material(f'Dirge | knuckle shade {"left" if side>0 else "right"}','754432',.71)
    for i,(name,curve) in enumerate(zip(('Index','Middle','Ring','Little','Thumb'),fingers(side))):
        end=4.3 if i<3 else 3.8
        path=guide(curve,39)
        t=np.linspace(0,1,len(path))
        rad=np.interp(t,[0,.25,.41,.56,.75,.89,.96,1],[end+1.1,end+.7,end+.46,end+.8,
                                                  end-.16,end-.56,end-1.05,.4])
        tube(name+' finger',path,rad,skin,'hands',18)
        axis,normal=frame(path)
        for u in (.46,.63):
            j=int(u*(len(path)-1))
            a=np.linspace(-.64,.5,18)
            row=path[j]+(rad[j]+.12)*(np.sin(a)[:,None]*axis[j]+np.cos(a)[:,None]*normal[j])
            tube(name+' knuckle crease',row,.22,knuckle,'hands',6)
        if i in (0,1,2):
            j=12+i%2
            a=np.linspace(0,TAU,26,endpoint=False)
            for k in (-2,0,2):
                row=path[j+k]+(rad[j+k]+.7)*(np.sin(a)[:,None]*axis[j+k]+np.cos(a)[:,None]*normal[j+k])
                tube(name+' oxidised silver ring',row,.84 if k==0 else .53,silver,'hands',8,closed=True)
        nail=path[-5]+[side*rad[-5]*.53,rad[-5]*.65,.5]
        ball(name+' fingernail',nail,(2.45,.82,3.02),mat,'hands',15)


def build(pattern,skin):
    data=json.loads(pattern.read_text())
    broad=material('Dirge | weathered black broadcloth','332c28',.87)
    lapel=material('Dirge | faded lapel leather','392f28',.72,coat=.03)
    brass=material('Dirge | scuffed coat brass','b99158',.47,.73)
    patina=material('Dirge | oxidised brass and piping','735335',.66,.52)
    stitch=material('Dirge | tobacco topstitch','99714a',.82)
    lime=material('Dirge | olive green embroidery','b3bb3f',.79)
    under=material('Dirge | bridle leather and shadow lining','2a211c',.68,coat=.065)
    pin=material('Dirge | black pinstripe twill','352c27',.86)
    cloth=material('Dirge | gathered worsted','2c2420',.92)
    leather=material('Dirge | broken-in boot leather','362a24',.64,coat=.084)
    heel=material('Dirge | stacked treated welt leather','312722',.82)
    rubber=material('Dirge | dusted boot rubber','261f1b',.89)
    silver=material('Dirge | hand-beaten silver','ac9e8d',.48,.78)
    for mat in (broad,pin,cloth):
        bump(mat,496,.00043,.38,(1.2,1.2,.86))
    for mat in (leather,lapel,under):
        bump(mat,233,.00056,.39,(1.08,1.18,1))
    mats=(broad,lapel,brass,patina,stitch,lime,under)
    coat(data,mats)
    vest(data,pin,brass,patina,stitch)
    for side in (-1,1):
        sleeves(data,side,mats)
        trousers(data,side,cloth,stitch)
        boots(side,leather,heel,rubber,stitch,brass,patina)
        hands(side,skin,silver)
