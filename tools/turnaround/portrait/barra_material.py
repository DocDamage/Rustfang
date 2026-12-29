"""Matte military wool, scuffed leather, aged skin and Ida's retained colorways."""
import numpy as np
from kit import rim, shell
from .cut import dye, mix
from .sal import fade, g

OLIVE=np.array([.324,.306,.236])
GILT=np.array([.585,.474,.312])
MAROON=np.array([.391,.172,.156])
CREAM=np.array([.626,.539,.431])
TREAD=np.array([.281,.247,.219])
SKIN=np.array([.607,.418,.320])


def grain(t):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    fine=.71*np.sin(.63*x+.24*z-.73*y)+.58*np.cos(.57*x-.77*z+.84*y)
    grit=.37*np.sin(.27*x+.63*z-.47*y)+.22*np.cos(.12*x-.59*z+1.15*y)
    return fine+grit


def wool(t,base,shade=1):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    cross=.046*np.sin(x*.59+y*.83+z*.97)**8+.047*np.sin(x*.73-y*.61+z*.32)**8
    warp=.026*grain(t)+.025*np.cos(x*.19+y*.24)*np.sin(z*.47-x*.38)
    return base*((.963+cross+warp)*shade)[...,None]


def steel(t,base=TREAD):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    ox=.50*np.sin(.058*x+.067*y+.13*z)+.34*np.cos(.11*z-.31*y+.41*x)
    chips=.45*grain(t)+.31*np.sin(x*.64-y*.52+z*.61)
    skin=base*(.91+.19*ox+.068*chips)[...,None]
    return mix(skin,np.array([.55,.487,.392]),fade(chips,.63,1.22)*.28)


def leather(t,alt=False):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    wear=.92+.13*np.sin(y*.27+x*.097+z*.093)**6+.07*grain(t)
    raw=np.array([.260,.217,.191]) if alt else np.array([.246,.211,.188])
    return raw*wear[...,None]


def skin(t,ref,arm=False):
    angle=t.get('a' if 'a' in t.g.attrs else 'angle')
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    s,c=np.sin(angle),np.cos(angle)
    if arm:
        p=ref(348+18*np.sin(.040*x+.038*y)+12*c,645+17*np.sin(.037*y+.031*z)+12*s)
        side=ref(1088+21*np.sin(.025*y+.032*z),556+24*np.cos(.037*x-.029*y))
        strength=.25
    else:
        p=ref(380+30*s,698+13*np.cos(y*.05)+7*c)
        side=ref(1037+31*s,553+16*np.sin(y*.043)+10*c)
        strength=.38
    field=mix(side,p,fade(c,-.45,.81))
    field=mix(SKIN,field,strength+.09*fade(c,.30,.81))
    texture=.027*grain(t)+.028*np.sin(.094*x+.30*z-.066*y)*np.sin(.08*y+.066*z)
    spots=.066*fade(np.sin(.19*x+.10*y+.47*z)+np.cos(.38*x+.27*y-.19*z),1.31,1.86)
    return field*(.976+texture-spots)[...,None]


def lining(f,outer,color,depth):
    paint=dye(color)
    inner=shell(outer,depth*.001,paint=paint)
    for edge in ('bottom','top','left','right'):
        lip=rim(outer,inner,edge,paint=paint)
        lip.tags.add('lining')
        f.add(lip)
    rr=np.r_[np.arange(0,inner.P.shape[0]-1,2),inner.P.shape[0]-1]
    cc=np.r_[np.arange(0,inner.P.shape[1]-1,2),inner.P.shape[1]-1]
    cuts=np.ix_(rr,cc)
    inner.P=inner.P[cuts]
    inner.attrs={key:value[cuts] for key,value in inner.attrs.items()}
    inner.density=.32
    f.add(inner)


def body_depth(body,x,y,rear=False):
    """Project a trim piece onto the worn coat shape in bind-pose millimetres."""
    values=body.P*1000
    arc=body.attrs['a'][0]
    idx=np.where(np.cos(arc)<-.12 if rear else np.cos(arc)>.025)[0]
    x,y=np.broadcast_arrays(x,y)
    out=[]
    for u,v in zip(x.flat,y.flat):
        sides=values[::-1,idx]
        xx=np.array([np.interp(v,d[:,1],d[:,0]) for d in sides.swapaxes(0,1)])
        zz=np.array([np.interp(v,d[:,1],d[:,2]) for d in sides.swapaxes(0,1)])
        s=np.argsort(xx)
        out.append(np.interp(u,xx[s],zz[s]))
    return np.asarray(out).reshape(x.shape)
