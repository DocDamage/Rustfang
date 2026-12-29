"""Gus's carved granite cranium and lower jaw, common to both costumes."""
import numpy as np

from kit import Grid, orient
from .grade_stone import SILVER, face_rifts, mineral, photo_skin, space
from .muck_surface import noise
from .pigment import blend
from .sal import fade, g

PROFILE = np.array([
    (0,.15,-23,-23),(11,54,12,-64),(28,91,55,-101),(48,119,76,-115),
    (70,129,85,-120),(91,130,89,-120),(114,128,86,-118),(134,133,83,-114),
    (154,137,90,-111),(175,135,94,-108),(195,131,98,-103),(212,124,97,-99),
    (232,118,108,-94),(250,111,118,-90),(265,103,118,-88),(276,96,102,-83),
    (290,86,58,-83),(307,95,47,-90),(324,103,52,-99),(347,133,65,-107),
    (377,169,77,-120),(397,186,94,-128),
])


def profile(h):
    v,*columns = PROFILE.T
    i = np.clip(np.searchsorted(v,h)-1,0,len(v)-2)
    span = v[i+1]-v[i]
    u = np.clip((h-v[i])/span,0,1)
    for column in columns:
        slope = np.gradient(column,v)
        yield column[i]+(column[i+1]-column[i])*fade(u,0,1)+span*u*(1-u)*(slope[i]*(1-u)-slope[i+1]*u)


def eyes(side):
    return 49.2*side-1.2,121.4-.7*side,18.75,7.30


def lips(x):
    u = np.clip(abs(x+1.5)/62.,0,1)
    y = 206.24+8.4*u**1.98-.066*x+1.0*g(x+8,38)
    gap = (.69+.52*g(x,25))*(1-u*u)
    return y-gap,y+gap


def relief(x,h):
    ax = abs(x)
    nose_x = x-1.8-1.9*g(h-150,17)
    nose = 24.2*g(nose_x,16)*g(h-135,37)+34.8*g(nose_x,25)*g(h-155,19.3)
    nose += 16.4*g(abs(nose_x)-20,8.3)*g(h-161,9.73)
    nose -= 12.6*g(abs(nose_x)-17.83,5.9)*g(h-167,4.54)
    brow = 17.4*g(ax-41,29)*g(h-103+.14*(ax-41),12.1)
    brow += 8.3*g(ax-28,13)*g(h-89+.15*(ax-29),14.8)
    brow -= 19.8*g(ax-47,21)*g(h-122,12.8)
    malar = 23.6*g(ax-77,20.4)*g(h-148,21)+13.1*g(ax-92,24)*g(h-179,30)
    malar -= 6.2*g(ax-80,17.1)*g(h-184,13.7)+3.83*g(h-140+.19*(ax-50),3.4)*g(ax-55,27)
    crease = -7.9*g(ax-32-.54*(h-169),4.7)*g(h-196,28)*fade(h,161,183)
    upper,lower = lips(x)
    mouth = (4.6*g(h-upper+5.1,6.1)+5.7*g(h-lower-4.6,6.5))*g(x+2,47)
    mouth += 6.8*g(x,65)*g(h-197,23)-7.9*g(x,44)*g(h-222,7.8)
    chin = 17.6*g(x,52)*g(h-255,20.8)+10.1*g(ax-39,16)*g(h-262,18.4)
    neck = 9.8*g(ax-45-.42*(h-321),11.2)*g(h-328,53)+6.1*g(x,19)*g(h-324,25)
    return nose+brow+malar+crease+mouth+chin+neck


def depth(x,h):
    w,zf,zb = profile(h)
    c = np.sqrt(1-np.clip(x/np.maximum(.20,w),-.999,.999)**2)
    return .5*(zf+zb+(zf-zb)*c)+fade(c,.12,.80)*relief(x,h)


def head():
    a = np.r_[np.linspace(-np.pi,-1.19,23,endpoint=False),np.linspace(-1.19,1.19,111),
              np.linspace(1.19,np.pi,23)[1:]]
    v = np.unique(np.r_[np.linspace(0,102,24),np.linspace(103,147,18),np.linspace(150,187,13),
                        np.linspace(188,223,26),np.linspace(224,295,25),np.linspace(296,397,22)])
    a,v = np.meshgrid(a,v)
    s,c = np.sin(a),np.cos(a)
    front = fade(c,.12,.80)
    w,_,_ = profile(v)
    upper,lower = lips(w*s)
    rim = fade(v,204.94,209.1)
    mouth = face_band(w*s,v)*front
    h = v+((upper-204.94)*(1-rim)+(lower-209.1)*rim)*mouth
    w,zf,zb = profile(h)
    x = w*s
    z = .5*(zf+zb+(zf-zb)*c)+relief(x,h)*front
    hole = fade(v,202.9,206.6)*fade(v,211.2,207.4)*fade(abs(x+1),62.8,49)*front
    z -= 48*hole
    for side in (-1,1):
        cx,cy,rx,ry = eyes(side)
        u = (x-cx)/(rx+6.4)
        d = u*u+((h-cy+2.01*u*side)/(ry+5.4))**2
        z -= 10.6*fade(d,1.20,.08)*front
    cut,_ = face_rifts(x,h,z,c)
    z -= 2.21*cut
    micro = .78*noise(x,h,z,.171)+.48*noise(x,h,z,.382)
    z += micro*c*fade(v,8,35)
    x += s*micro
    h -= 28*fade(c,.79,-.14)*fade(v,175,235)*fade(v,326,260)
    neck = fade(v,258,322)
    chest = fade(v,325,397)
    jaw = np.maximum(rim*face_band(x,v)*front*.81,fade(v,188,258)*fade(z,-32,83))*fade(v,316,264)
    j = jaw*(1-neck)

    def weight(_,__):
        return {'face':(1-jaw)*(1-neck),'jaw':j,'neck':neck*(1-chest),'chest':neck*chest}

    m = Grid('head',space(x,h,z),wrap=True,section='face',bones=weight,crease=169,
             attrs=dict(x=x,h=h,z=z,c=c,v=v,p=hole))
    eye = g(abs(x)-49.2,32)*g(h-122,17)*front
    brow = g(abs(x)-43,37)*g(h-103,16)*front
    for name,dx,dy,dz in (
        ('Blink',0,3.2*eye,-1.7*eye),('Focus',-2.1*np.sign(x)*brow,3.3*brow,2.2*brow),
        ('Surprise',0,-7.3*brow-3.0*eye,1.35*brow),('Look',1.17*eye,0,0),
        ('Shout',.059*x*g(v-207,26)*front,
         (19.1*rim-10.2*(1-rim))*g(v-206,26)*fade(abs(x),67,38)*front,
         2.8*g(v-194,22)*front),
    ):
        m.morph(name,np.stack(np.broadcast_arrays(dx,-dy,dz),-1)*.001)
    return orient(m)


def face_band(x,h):
    return fade(abs(x),72,47)*fade(h,163,197)*fade(h,247,220)


def color(ref,t,alt):
    x,h,z,c,p = [t.get(k) for k in ('x','h','z','c','p')]
    base = photo_skin(ref,x,h,z,c,alt)
    base = blend(base,mineral(x,h,z,alt),.45*fade(c,.25,-.97)*fade(h,278,364))
    front = fade(c,.23,.8)
    upper,lower = lips(x)
    lip = (.44*g(h-upper+2.6,3.1)+.49*g(h-lower-3.2,4.2))*g(x+2,52)*front
    base = blend(base,np.array([.400,.289,.264]),lip)
    brow_u = np.clip((abs(x)-14)/81,0,1)
    brow_h = 108-17*np.sin(.78*np.pi*brow_u)-.062*(abs(x)-42)
    brow = g(h-brow_h,4.4)*fade(abs(x),10,17)*fade(abs(x),98,85)*front
    hair = SILVER*(.82+.13*np.cos(x*.89+h*2.67))[...,None]
    base = blend(base,hair,.72*brow)
    socket = g(abs(x)-50.3,22.7)*g(h-124.2,10.1)
    base *= 1-(.147*socket*front)[...,None]
    nostril = g(abs(x-2.2)-17.7,5.5)*g(h-167.8,3.8)*front
    base = blend(base,np.array([.066,.039,.027]),.84*fade(nostril,.07,.99))
    return blend(base,np.array([.076,.031,.037]),.98*fade(p,.12,.75))


def portrait(add,alt):
    from .grade_features import face_parts
    add(head(),(5,5,1301,1013),lambda ref,t: color(ref,t,alt))
    for grid,rect,paint in face_parts(alt):
        add(grid,rect,paint)
