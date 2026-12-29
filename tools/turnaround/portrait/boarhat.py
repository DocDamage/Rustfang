"""Gino's sewn cook's toque and his low furnace helmet."""
import numpy as np

from actor import chain
from kit import torus, tube
from .cut import dye, path, ring
from .hitchwork import carving
from .sal import fade, g

BURNT=dye(0x423328)


def brass(t):
    # Fine scoring over larger heat stains. The same bake spans helmet, oven and guards.
    x,y,z=np.moveaxis(t.P*1000,-1,0)
    wave=np.sin(.086*x+.104*y)+.67*np.cos(.125*y-.122*z)+.42*np.sin(.192*x+.259*z)
    tarnish=fade(wave,.12,1.32)
    scratches=(.5+.5*np.sin(.52*x+.081*y+.33*z))**19
    pits=fade(np.sin(1.24*x+1.34*y)*np.cos(.918*y+.75*z),.76,.98)
    gold=dye(0xb58a55)(t)
    umber=dye(0x65462c)(t)
    return gold+(umber-gold)*(.65*tarnish+.24*pits)[...,None]+.054*scratches[...,None]


def millimetres(f,points):
    return [(x*.001/f.k,f.ground-y*.001/f.k,f.side-z*.001/f.k) for x,y,z in points]


def toque(f,sample):
    # A slouching dough cap on a separate short cloth chain, sewn to a fixed brow band.
    start=len(f.grids)
    bones=chain(f,['toque','fold'],'face',millimetres(f,[(0,1914,-18),(-15,2023,-26),(-89,2139,-21)]),
                'hair',-1,.48)

    def cotton(t):
        a,row=t.get('a'),t.get('v')
        source=np.interp(row,[9,45,70,111],[10,36,55,75])
        front=sample(254+np.interp(row,[15,48,80,108],[22,28,26,23])*np.sin(a),source)
        side=sample(770-22*np.cos(a),source)
        return side+(front-side)*fade(np.cos(a),-.22,.75)[...,None]

    def pleats(x,y,z,a,v):
        top=fade(y,1990,2097)
        crease=(9*np.sin(6*a+y*.024)+5*np.cos(11*a-.026*y))*top
        squeeze=(7*np.sin(a*5+y*.08)+5*np.cos(13*a-y*.04))*g(y-2028,45)
        x+=np.sin(a)*(crease+squeeze)
        z+=np.cos(a)*(crease+squeeze)
        y+=7*np.sin(3*a+.4)*top+9*np.cos(a*2)*g(y-2071,64)

    cap=ring(f,'chef toque',[(2220,-83,0,-25,-25,9),(2211,-84,44,17,-64,13),
             (2192,-88,74,44,-86,27),(2166,-83,90,65,-101,45),(2128,-72,97,84,-102,60),
             (2091,-45,91,88,-107,69),(2052,-23,81,84,-109,81),(2018,-11,78,85,-114,90),
             (1972,-2,104,108,-115,101),(1949,0,107,108,-119,111),(1946,0,86,92,-99,110)],
             bones,cotton,64,9,shape=pleats,density=1.40)
    cap.section='face'

    band=ring(f,'toque band',[(1989,-5,106,106,-117,86),(1985,-5,110,110,-121,88),
              (1955,0,112,112,-123,103),(1949,0,107,106,-117,109)],
              'face',lambda t:sample(280+32*np.sin(t.get('a')),t.get('v')),58,7,density=1.35)
    band.section='face'
    for grid in f.grids[start:]:
        grid.P[...,1]-=.033


def helmet(f,sample):
    start=len(f.grids)

    def plate(t):
        row,a=t.get('v'),t.get('a')
        s,c=np.sin(a),np.cos(a)
        src=np.interp(row,[29,51,76,100],[47,55,61,69])
        fr=sample(786+19*s,src+1.7*np.cos(4*a))
        back=sample(1323-11*s,src+13)
        shell=back+(fr-back)*fade(c,-.51,.57)[...,None]
        return .82*shell+.18*dye(0x863a34)(t)

    def beating(x,y,z,a,v):
        seam=3.1*np.cos(3*a)**10*fade(y,2041,1965)
        x+=np.sin(a)*seam
        z+=np.cos(a)*seam
        y-=7*np.sin(a)**2*g(y-1955,22)

    shell=ring(f,'furnace helmet',[(2071,0,0,-24,-24,29),(2069,0,36,9,-62,33),
        (2057,0,68,36,-95,38),(2036,0,99,76,-111,46),(1999,0,121,106,-130,56),
        (1968,0,129,115,-137,77),(1943,0,126,118,-134,96),(1935,0,115,113,-125,100)],
        'face',plate,52,7,shape=beating,density=1.51)
    shell.section='face'
    def face_z(x,y):
        return 128-.0026*x*x-.0013*(y-1982)**2

    arch=[(-105,1945),(-101,1999),(-76,2016),(-39,2030),(0,2033),(39,2030),
          (76,2016),(101,1999),(105,1945),(68,1935),(-68,1935)]
    back=carving(f,'grille backing',arch,face_z,3,'face',dye(0x2d241e),rise=5,segments=36)
    back.section='face'

    u=np.linspace(-1,1,33)
    x=104*u
    for high in (False,True):
        y=1948-9*u*u if not high else 2030-29*u*u
        z=face_z(x,y)+11
        f.add(tube('helmet brass grille frame',np.stack([x,y,z],-1)*.001,
                   np.linspace(7.6,8.1,len(x))*.001,seg=9,n=34,up=(0,0,1),flat=.58,bones='face',
                   section='face',paint=brass,crease=78))
    for i in range(-4,5):
        u=i/4
        x=u*96
        top=2027-28*u*u
        y=1947-10*u*u
        bar=path(f,'helmet brass grille bar',[(x,y,face_z(x,y)+11),(x,top,face_z(x,top)+11)],
               4.8,brass,'face',n=6,seg=8,flat=.68)
        bar.section='face'

    for q in (-1,1):
        ctr=np.array([q*125,1978,-43])*.001
        axis=[q*.97,.05,-.24]
        for name,r,minor,col in [('helmet vent body',.037,.010,BURNT),('helmet brass vent rim',.039,.0045,brass)]:
            f.add(torus(name,ctr,axis,r,minor,seg=29,sides=8,bones='face',section='face',paint=col,crease=94))
        for i in (-1,0,1):
            rail=path(f,'helmet brass vent bar',[(q*135,1978+i*15,-71),(q*140,1978+i*15,-17)],
                      4.2,brass,'face',seg=7,n=4,up=(0,1,0),flat=.57)
            rail.section='face'

    valve=ring(f,'helmet valve brass',[(2065,0,22,-8,-44,0),(2085,0,22,-8,-44,0),
        (2091,0,43,10,-61,0),(2102,0,45,10,-61,0),(2107,0,42,7,-58,0),(2109,0,0,-26,-26,0)],
        'face',brass,36,5,power=2.35)
    valve.section='face'
    for grid in f.grids[start:]:
        grid.P[...,1]-=.041
