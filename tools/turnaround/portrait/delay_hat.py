"""Conductor's cap, brass fittings and the Iron Express optical frame."""
import numpy as np
from kit import Grid,curve,orient,torus
from .barra_material import steel,wool
from .cut import dye,lined,path,ring
from .delay_face import depth,space
from .hitchwork import carving
from .sal import fade,g

BRASS=dye(0xab8751)
DARK=dye(0x42362e)
CLOTH=dye(0x766468)
LEATHER=dye(0x352b2e)
GILT=dye(0xb99a63)
EDGE_COLOR=dye(0x827357)


def face_piece(grid):
    grid.section='face'
    return grid


def badge(f,color,center,scope='face',weight='face',scale=1.,back=False,surface=None):
    x,y,z=center
    forward=-1 if back else 1
    def attach(u,v,delta=0):
        return (u,v,z+delta*forward if surface is None else float(surface(u,v))+delta)
    if surface is None:
        f.add(torus('Della brass drive wheel',np.array(center)*.001,[0,0,forward],.017*scale,.0027*scale,
                    seg=41,sides=8,section=scope,bones=weight,paint=GILT,crease=113))
    else:
        a=np.linspace(0,2*np.pi,29)
        wheel=[attach(x+17*scale*np.sin(k),y+17*scale*np.cos(k),3.1) for k in a]
        grid=path(f,'Della brass drive wheel',wheel,2.03*scale,GILT,weight,seg=8,n=38,up=(0,0,1),flat=.72)
        grid.section=scope
    n=7
    for i in range(n):
        a=2*np.pi*i/n+.23
        p=[attach(x+r*np.sin(a)*scale,y+r*np.cos(a)*scale,3.4 if surface else .7) for r in (2.5,16.4)]
        grid=path(f,'Della brass spoke',p,1.66*scale,color,weight,seg=7,n=4,up=(0,0,1))
        grid.section=scope
    grid=path(f,'Della brass axle hub',[attach(x,y,-1.0 if surface else -3),attach(x,y,5.3 if surface else 2.9)],
              4.4*scale,GILT,
              weight,seg=13,n=5,up=(0,1,0))
    grid.section=scope
    if back:
        return
    for sign in (-1,1):
        for j in range(3):
            t=j*5.8*scale
            delta=2.6 if surface else -2.0
            p=[attach(x+sign*14*scale,y-6.5*scale+t,delta),
               attach(x+sign*26*scale,y-9.4*scale+t,delta-.5),
               attach(x+sign*(38-3*j)*scale,y-4.5*scale+t,delta-1.6)]
            face_piece(path(f,'Della cap brass wing',p,[2.44,2.11,.40],color,weight,
                            seg=7,n=12,up=(0,0,1),flat=.62))


def cap(f,sample,alt):
    a,v=np.meshgrid(np.linspace(-np.pi,np.pi,69),np.linspace(0,1,30))
    s,c=np.sin(a),np.cos(a)
    peak=fade(c,-.36,.97)
    base=1854+17*peak
    if alt:
        taper=np.interp(v,[0,.17,.39,.61,.81,1],[.89,.95,1.16,1.02,.58,0])
        x=117*taper*np.sign(s)*abs(s)**.89
        cap_depth=np.interp(v,[0,.18,.39,.61,.81,1],[.89,.98,1.00,.95,.60,0])
        z=-2+(134+11*peak*g(v-.64,.29))*cap_depth*c+9*v*v
        lift=v**.86
        y=base*(1-lift)+1980*lift+(9.8*peak-8.3*s*s)*g(v-.53,.22)*(1-v)
    else:
        taper=np.cos(v*np.pi/2)**.79
        flare=20*g(v-.42,.27)
        x=(96+flare)*taper*s
        z=-2+(115+flare+18*peak*g(v-.53,.32))*taper*c+11*v*v
        y=base+(112+16*peak)*np.sin(v*np.pi/2)**.79
    def cloth(t):
        arc,height=t.get('a'),t.get('v')
        pigment=np.array([.246,.284,.315]) if alt else np.array([.374,.155,.166])
        tint=sample(229+8*np.sin(arc*2.5+height*1.8),39+12*height)
        fold=.91+.13*g(height-.48,.26)+.061*np.cos(arc*3.09-height*2.5)
        return wool(t,.83*pigment+.17*np.minimum(tint,.52),fold)
    body=f.add(orient(Grid('Della peak wool crown',np.stack([x,y,z],-1)*.001,wrap=True,
                           section='face',bones='face',paint=cloth,attrs={'a':a,'v':v},density=1.38,crease=137)))
    face_piece(path(f,'Della sewn crown brim',body.P[12 if alt else 13]*1000,1.5,
                    EDGE_COLOR if alt else CLOTH,'face',seg=7,n=60,up=(0,1,0)))
    if alt:
        for k in (-7,34):
            face_piece(path(f,'Della peaked crown top seam',body.P[13:,k]*1000,1.38,CLOTH,'face',
                            seg=7,n=25,up=(0,0,1),flat=.62))
    def seat_band(x,y,z,a,v):
        s,c=np.sin(a),np.cos(a)
        y+=9*fade(c,-.5,.95)
        if alt:
            x+=(8+4*fade(y,1867,1886))*s
            z+=(8+4*fade(c,-.37,.89))*c

    band=ring(f,'Della cap leather band',[(1882,0,100,120,-120,0),(1878,0,101,124,-123,0),
                (1860,0,102,123,-124,0),(1855,0,99,120,-122,0)],'face',LEATHER,62,6,
              shape=seat_band,density=1.43)
    face_piece(band)
    for row in (0,-1):
        face_piece(path(f,'Della cap brass band' if row==0 else 'Della cap seam',band.P[row]*1000,
                        1.65,GILT if row==0 else LEATHER,'face',seg=7,n=49,up=(0,1,0)))
    v,a=np.meshgrid(np.linspace(0,1,17),np.linspace(-1.30,1.30,60),indexing='ij')
    c,s=np.cos(a),np.sin(a)
    root=10*alt*(1-v)
    points=np.stack([(101+root+(15 if alt else 12)*v)*s,1861+9.1*c-13*v-3*v*v,2+(119+root+46*v)*c],-1)
    brim=f.add(orient(Grid('Della leather cap bill',points*.001,section='face',bones='face',
                paint=lambda t:steel(t,np.array([.136,.114,.113])),density=1.53,crease=137,tags=('lining',))))
    lined(f,brim,0x342c2f,2.5)
    face_piece(path(f,'Della bill leather welt',points[-1],1.65,LEATHER,'face',seg=7,n=51,up=(0,1,0)))
    center=1911 if alt else 1910
    shell=body.P[:,np.cos(body.attrs['a'][0])>.20]*1000

    def front(u,v):
        u,v=np.broadcast_arrays(u,v)
        depth=[]
        for x0,y0 in zip(u.flat,v.flat):
            ys=np.array([np.interp(x0,row[:,0],row[:,1]) for row in shell])
            zs=np.array([np.interp(x0,row[:,0],row[:,2]) for row in shell])
            depth.append(np.interp(y0,ys,zs))
        return np.reshape(depth,u.shape)

    z=float(front(0,center))
    outline=[(-31,center-6),(-22,center+13),(0,center+20),(19,center+14),(33,center-5),(0,center-20)]
    face_piece(carving(f,'Della crest brass base',outline,lambda x,y:front(x,y)-1.4,
                       2.0,'face',DARK,1.0,31))
    badge(f,BRASS,(0,center,z),scale=.74 if alt else .75,surface=front)
    for q in (-1,1):
        local=q*1.15
        j=int(np.argmin(abs(band.attrs['a'][0]-local)))
        axis=np.array([np.sin(local),.12,np.cos(local)])
        p=band.P[2,j]+axis*.0032
        f.add(torus('Della cap brass screw',p,axis,.0052,.00145,
                    seg=21,sides=7,section='face',bones='face',paint=BRASS,crease=113))


def hardware(f,alt):
    # Seat the trace and pins on the curved cheekbone.
    anchors=np.array([(125,418),(135,442),(142,475),(136,504),(130,521),(126,538)])
    xx,yy=anchors.T
    line=space(xx,yy,depth(xx,yy)-4.6)*1000
    face_piece(path(f,'Della brass cheek trace',line,[1.1,1.5,1.31,1.31,1.45,.7],BRASS,'face',
                    seg=9,n=32,up=(0,0,1),flat=.61))
    for i in (0,2,4):
        p=line[i]
        f.add(torus('Della brass cheek pin',p*.001,[.65,.02,.76],.0035,.0011,seg=20,sides=7,
                    section='face',bones='face',paint=GILT,crease=107))
    if not alt:
        return
    x,y=85,361
    eye=space(x,y,depth(x,y)-38.7)
    n=np.array([.191,.06,.980])
    for delta,radius,tube in [(1.3,.0208,.00140),(.2,.0188,.00183),(-.9,.0201,.00161)]:
        f.add(torus('Della optical brass rim',eye+.001*delta*n,n,radius,tube,
                    seg=47,sides=8,section='face',bones='face',paint=BRASS,crease=115))
    p=eye*1000+np.array([19.8,-.5,-2])
    links=curve([p,(p[0]+11,p[1]-21,p[2]-2),(72,p[1]-73,p[2]-17),
                 (69,p[1]-111,p[2]-28),(55,1642,47)],31)
    face_piece(path(f,'Della optical brass temple brace',[(p[0]-2,p[1]+3,p[2]),(p[0]+8,p[1]+7,p[2]-4),
                     (p[0]+14,p[1]+12,p[2]-16),(p[0]+18,p[1]+14,p[2]-28)],
                     [1.58,1.6,1.12,.61],BRASS,'face',seg=8,n=17,up=(0,1,0),flat=.71))
    for i,center in enumerate(links):
        axis=[.40,.11,.91] if i%2==0 else [.92,.10,.37]
        f.add(torus('Della optical chain',center*.001,axis,.0035,.00076,
                    seg=14,sides=6,squash=.78,section='face',bones='face',paint=GILT,crease=111))
