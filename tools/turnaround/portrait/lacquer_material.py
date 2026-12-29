"""Projection and textile grain for Leon's suit and road-stained robe."""
import numpy as np
from .cut import mix
from .sal import fade, g

BLACK = np.array([.158,.139,.144])
GRAPHITE = np.array([.239,.225,.220])
COPPER = np.array([.619,.356,.211])
CANVAS = np.array([.669,.564,.442])


def cloth(t,base,shade=1):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    cross=.046*np.sin(x*.61+y*.97+z*.22)**8+.054*np.cos(x*.47-y*.57+z*.52)**8
    grain=.035*np.sin(x*1.87+z*.79)*np.cos(y*2.39+x*.83)
    tint=.961+cross+grain
    return base*(shade*tint)[...,None]


def soot(t):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    random=(.61*np.sin(.33*x+.42*y)+.43*np.cos(.68*z-.77*y)+.40*np.sin(.88*x+1.1*z))
    return fade(random,.56,1.31)


def pinstripe(t,base,span=13,phase=0):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    a=t.get('a' if 'a' in t.g.attrs else 'angle')
    wander=.29*np.sin(y*.032+a*2)+.13*np.sin(y*.096)
    u=np.sin((a*span)*.5+phase+wander*.58)
    pile=.66+.29*np.sin(y*2.7+z*.35)**8
    coat=cloth(t,base)
    return mix(coat,.68*COPPER+.32*coat,fade(abs(u),.126,.024)*pile)


def canvas(t,project,stain=1):
    deposit=soot(t)*stain
    field=mix(project,COPPER,deposit*.46)
    return cloth(t,mix(field,BLACK,deposit*.19))


def skin(t,ref,arm=False):
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    a=t.get('a' if 'a' in t.g.attrs else 'angle')
    s,c=np.sin(a),np.cos(a)
    if arm:
        offset=y-977
        front=ref(429+55*s,np.clip(849+38*np.sin(offset*.010)+14*c,821,892))
        back=ref(1113+50*s,523+37*np.cos(offset*.014))
    else:
        front=ref(412+131*s,np.clip(784+(1581-y)*2.13,780,984))
        back=ref(1229+48*s,845+39*np.sin(y*.014)+19*c)
    field=mix(back,front,fade(c,-.55,.79))
    median=np.array([.491,.303,.228])
    field=mix(median,field,.72+.14*fade(c,.15,.81))
    tint=.96+.048*np.sin(x*.66+y*.73+z*.51)**11-.028*np.sin(x*.18+y*.25-z*.21)**12
    return field*tint[...,None]
