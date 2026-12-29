"""Leon Lacquer's calibrated skull, fitted lips and five expression shapes."""
import numpy as np

from kit import Grid, orient, smooth
from .cut import mix
from .sal import fade, g

X, Y, Z = .000380, .000385, .000393
CHIN = 1.561
CONTOUR = np.array([
    (177,0,1131,1131),(195,86,1034,1249),(221,131,990,1331),(253,158,952,1389),
    (292,172,930,1424),(334,179,908,1438),(373,181,899,1447),(408,181,909,1450),
    (444,179,934,1442),(484,175,924,1428),(526,174,921,1412),(569,172,912,1373),
    (599,162,901,1333),(624,159,896,1306),(649,155,900,1276),(677,149,895,1239),
    (707,140,902,1206),(735,122,907,1131),(760,91,903,1064),(775,55,925,994),(784,0,949,949)
],float)
def space(x,y,d):
    return np.stack(np.broadcast_arrays(x*X, CHIN+(784-y)*Y, (1192-d)*Z),-1)


def profile(y):
    ys=CONTOUR[:,0]
    i=np.clip(np.searchsorted(ys,y)-1,0,len(ys)-2)
    step=ys[i+1]-ys[i]
    v=np.clip((y-ys[i])/step,0,1)
    for flat in CONTOUR.T[1:]:
        m=np.gradient(flat,ys)
        yield flat[i]+(flat[i+1]-flat[i])*smooth(v)+step*v*(1-v)*(m[i]*(1-v)-m[i+1]*v)


def lids(x):
    u=abs(x)
    v=np.clip((u-49)/87,0,1)
    bow=np.sin(v*np.pi)**.83
    y=451+5*v+1.2*np.sign(x)+4.7*g(u-59,25)
    return y-14.0*bow,y+8.6*bow


def lips(x):
    u=[-109,-92,-73,-46,-21,0,23,48,74,96,116]
    line=np.interp(x,u,[635,634,633,634,637,635,633,630,631,629,627])
    w=np.interp(x,u,[0,.4,1.8,2.4,2.9,2.75,2.1,1.4,.8,.35,0])
    return line-1.18*w,line+.99*w


def folds(x,y):
    u=abs(x)
    hi,lo=lids(x)
    nose=61*g(x-2,34)*g(y-501,80)+37*g(x-4,43)*g(y-546,29)
    nose+=16*g(u-42,18)*g(y-562,19)-15*g(u-30,16)*g(y-570,9)
    nose-=18*g(x,33)*g(y-592,20)
    brow=(12*g(u-103,57)*g(y-402+.24*(u-78),24) +9*g(u-51,45)*g(y-397,26))
    orbital=-14*g(u-98,59)*g(y-460,31)+7.3*g(y-hi+4,6)*g(u-95,48)
    orbital+=7.1*g(y-lo-5,7)*g(u-93,42)
    orbital+=1.9*g(y-hi+17,9.3)*g(u-95,38)-1.64*g(y-hi+10,3.4)*g(u-97,43)
    cheek=22*g(u-132,54)*g(y-517,58)-16*g(u-119,35)*g(y-602,53)
    cheek-=7*g(u-88-(y-565)*.30,16)*g(y-583,39)
    top,bottom=lips(x)
    lip=13*g(u,92)*g(y-616,40)+10*g(y-bottom-16,11)*g(u,62)
    chin=14*g(x+2,74)*g(y-722,49)-8*g(x,61)*g(y-687,13)
    return nose+brow+orbital+cheek+lip+chin


def depth(x,y):
    w,lo,hi=profile(y)
    c=np.sqrt(np.maximum(0,1-(x/np.maximum(w,1))**2))
    return .5*(lo+hi-(hi-lo)*c)-folds(x,y)*fade(c,.07,.83)


def eye_motion(x,y):
    u=abs(x)
    hi,lo=lids(x)
    zone=fade(u,47,57)*fade(u,139,126)*fade(y,415,442)*fade(y,488,463)
    blink=(lo-hi-.3-np.clip(y-hi,0,lo-hi))*zone
    return blink,g(y-443,24)*zone


def head():
    arcs=np.r_[np.linspace(-np.pi,-1.43,32,endpoint=False),np.linspace(-1.43,1.43,145),
               np.linspace(1.43,np.pi,32)[1:]]
    rows=np.r_[np.linspace(177,399,32),np.linspace(404,426,10),np.arange(428,475,1.6),
               np.linspace(477,608,25),np.linspace(610,625,12),np.arange(627,649,1.4),
               np.linspace(651,769,25),775,780,784]
    a,v=np.meshgrid(arcs, rows)
    s,c=np.sin(a),np.cos(a)
    w,_,_=profile(v)
    front=fade(c,.07,.84)
    x0=w*s
    upper,lower=lips(x0)
    blendline=np.clip((v-633)/5,0,1)
    y=v+((upper-633)*(1-blendline)+(lower-638)*blendline)*g(v-635,28)*front
    w,lo,hi=profile(y)
    x=w*s-1.5*g(y-707,64)*front
    d=.5*(lo+hi-(hi-lo)*c)-folds(x,y)*front
    upper,lower=lips(x)
    slit=fade(y-upper,-.4,1.6)*fade(y-lower,.7,-1.8)*fade(abs(x),107,71)*front
    d+=29*slit
    y-=52*(1-fade(c,-.29,.80))*fade(v,568,730)*fade(v,786,769)
    jaw=fade(v,632,658)*fade(abs(x),184,85)*front+.89*fade(v,656,748)*(1-.77*front)
    jaw=np.clip(jaw,0,1)*fade(d,1336,1110)
    grid=Grid('head',space(x,y,d),wrap=True,section='face',
              bones=lambda P,part:{'face':1-jaw,'jaw':jaw},crease=157,
              attrs=dict(x=x,y=y,d=d,c=c,slit=slit))
    blink,spread=eye_motion(x,y)
    arch=g(abs(x)-105,66)*g(y-399+.18*(abs(x)-103),28)*front
    bulge=g(abs(x)-124,70)*g(y-569,48)*front
    mouth=fade(abs(x),104,60)*g(v-636,35)*front

    def morph(name,dy,dx=0,dz=0):
        grid.morph(name,np.stack(np.broadcast_arrays(dx*X,-dy*Y,dz*Z),-1))
    morph('Blink',blink*front,dz=-.035*blink*front)
    morph('Focus',.41*blink*front+13*arch-5*bulge,-8*np.sign(x)*arch,4*bulge)
    morph('Surprise',-20*arch-6*spread*front,4.4*np.sign(x)*arch)
    morph('Look',-2*spread*front,5.3*spread*front)
    morph('Shout',(12*blendline-6)*mouth,.105*x*mouth,2.7*mouth)
    return orient(grid)


def shade(ref,t,alt):
    x,y,d,c,slit=[t.get(k) for k in ('x','y','d','c','slit')]
    xx=414+x
    brow=fade(y,317,353)
    skin_x=np.clip(xx,np.interp(y,[240,350,450,550,720,800],[305,252,250,232,277,303]),
                   np.interp(y,[240,350,450,550,720,800],[566,564,574,594,546,531]))
    front=ref(skin_x,np.clip(y,242,782))
    front=mix(ref(412+95*np.sin(x*.011),320+8*np.sin(y*.04)),front,.48+.52*brow)
    inside=ref(np.clip(d,879,1156),np.clip(y,321,774))
    rear=ref(1057+44*np.sin(d*.012+y*.008),436+74*np.cos(d*.008-y*.012))
    inside=mix(inside,rear,fade(d,1149,1219))
    paint=mix(inside,front,fade(c,.26,.82))
    hi,lo=lids(x)
    lash=g(y-hi,1.55)*fade(abs(x),44,56)*fade(abs(x),137,127)*fade(c,.50,.74)
    lower=g(y-lo,2.15)*fade(abs(x),137,108)*fade(abs(x),47,60)*fade(c,.4,.76)
    paint=mix(paint,np.array([.132,.071,.054]),.74*lash+.17*lower)
    paint=mix(paint,np.array([.066,.020,.022]),fade(slit,.07,.67)*.87)
    if alt:
        trail=(.96*g(y-502-.30*(x+133),3.2)+.47*g(y-511-.27*(x+141),2.2))
        trail*=fade(x,-181,-155)*fade(x,-79,-107)*fade(c,.41,.61)
        trail*=.48+.46*np.sin(x*.63+y*.44)**4
        paint=mix(paint,np.array([.70,.599,.459]),trail)
    return paint


def portrait(add,alt):
    from .lacquer_mouth import eyes, ears
    add(head(),(5,5,1504,1014),lambda ref,t:shade(ref,t,alt))
    eyes(add)
    ears(add)
