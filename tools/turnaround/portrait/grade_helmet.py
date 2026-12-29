"""A ribbed quarry hardhat and the Excavator's joined bucket-shell helmet."""
import numpy as np

from kit import Grid
from .cut import lined, mix, path
from .grade_kit import BRASS, DARK, OCHRE, STEEL, alloy, bolt, metal
from .sal import fade, g


def metal_line(f,name,points,radius,hue=STEEL):
    line = path(f,name,points,radius,alloy(hue), 'face',n=len(points),seg=6)
    line.section = 'face'
    return line


def sleeve_shell(f,name,points,angle,row,alt,flip=False):
    def painted(t):
        a,v = t.get('a'),t.get('v')
        x,y,z = np.moveaxis(t.P*1000,-1,0)
        color = metal(t,OCHRE*(.97 if alt else 1.05),True)
        if not alt:
            mark = .81*(g(a-.132,.034)+g(a,.041)+g(a+.139,.036))*fade(v,.28,.36)*fade(v,.74,.65)
            color = mix(color,metal(t,DARK*.76),mark*fade(np.cos(a),.63,.94))
        worn_edge = .31*g(v-.96,.026)*(.37+.66*np.cos(73*a+11*v)**4)
        scratches = .17*g(np.sin(.103*y+.34*x+.033*z),.095)*fade(np.sin(.014*x-.065*z),.19,.91)
        return mix(color,metal(t,STEEL),worn_edge+scratches)

    mesh = Grid(name,points*.001,bones='face',section='face',paint=painted,flip=flip,crease=118,
                attrs=dict(a=angle,v=row),density=1.28,tags=('lining',))
    f.add(mesh)
    lined(f,mesh,0x493a29,4.1 if alt else 3.4)
    return mesh


def brim(f,alt):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,66),np.linspace(0,1,14))
    c,s = np.cos(a),np.sin(a)
    x = (134+17*v+7.3*fade(c,.31,-.67))*s-3.0
    z = -17+(115+v*(23+39*fade(c,.12,.97)))*c
    lift = 28*g(a-.83,.48)-13*g(a+.93,.62)
    y = (1678 if alt else 1677)+v*((.23 if alt else 1.)*lift+10.4*fade(c,.12,.87))+3.8*np.sin(a+.5)
    p = np.stack([x,y,z],-1)
    p[:,-1] = p[:,0]
    sleeve_shell(f,'Grade hardhat brim',p,a,v,alt)
    metal_line(f,'Grade bound hardhat rim',p[-1]+[0,.88,0],2.71,OCHRE*.68)
    for i in (11,17,26,40,50,57):
        at = p[6,i]
        bolt(f,'Grade brim rivet',at+[0,1.7,0],2.9,'face',axis=(0,1,0),section='face',hue=BRASS*.84)


def crown(f):
    a,v = np.meshgrid(np.linspace(-np.pi,np.pi,54),np.linspace(0,1,20))
    c,s = np.cos(a),np.sin(a)
    radius = np.sin(np.pi*.52*np.maximum(.006,v))**.68
    ribs = sum((g(a-k,.047) for k in (-2.47,-1.52,-.67,0.,.75,1.56,2.49)),np.zeros_like(a))
    ribs *= 3.7*fade(v,.14,.38)*fade(v,1,.89)
    x = (133*radius+ribs)*s-3
    z = -22+(112*radius+ribs)*c
    y = 1675+138*(1-v*v)**.77+4.1*s*v+2.1*c*v
    p = np.stack([x,y,z],-1)
    p[:,-1] = p[:,0]
    sleeve_shell(f,'Grade ochre safety shell',p,a,v,False)
    for i in (9,17,26,34,42,50):
        bolt(f,'Grade shell stud',p[-4,i]+2.1*np.array([s[-4,i],.1,c[-4,i]]),
             3.2,'face',axis=(s[-4,i],.1,c[-4,i]),hue=BRASS,section='face')


def bucket_shell(f):
    for side in (-1,1):
        u,v = np.meshgrid(np.linspace(0,1,25),np.linspace(0,1,22))
        a = side*(.12+2.89*u)
        c,s = np.cos(a),np.sin(a)
        outward = 139*np.sin(.5*np.pi*(.18+.82*v))**.66
        width = 11.8+outward
        ridge = 6.3*(g(u-.13,.021)+g(u-.63,.030))*fade(v,.09,.41)
        x = side*10.2+(width+ridge)*s
        z = -19+((.39+.61*v**.79)*(127+24*fade(c,.03,.81))+ridge)*c
        y = 1689+136*(1-v**1.79)+15.6*fade(u,.93,.11)*v-5.7*fade(u,.28,.75)*v+4.3*np.sin(a*2.1)
        p = np.stack([x,y,z],-1)
        sleeve_shell(f,'Grade loader helmet plate',p,a,v,True,side<0)
        for line in (p[:,0],p[:,-1],p[-1]):
            metal_line(f,'Grade rolled steel helmet flange',line+[0,1.1,1.2],2.82,OCHRE*.71)
        for i,j in ((16,3),(16,11),(18,19),(17,23),(11,3)):
            normal = np.array([s[i,j],.18,c[i,j]])
            bolt(f,'Grade shield fastener',p[i,j]+1.25*normal,4.13,'face',axis=normal,section='face',hue=STEEL)
    x,h = np.meshgrid(np.linspace(-50,50,19),np.linspace(1709,1761,9))
    z = 113-10.7*(x/50.)**2-13.1*fade(h,1709,1761)
    a = .75*x/50.
    v = (h-1709)/52.
    p = np.stack([x,h,z],-1)
    sleeve_shell(f,'Grade recessed helmet bridge',p,a,v,True,True)
    metal_line(f,'Grade steel bridge gasket',p[1],2.74,DARK)
    for x in (-36,35):
        bolt(f,'Grade saddle fastener',(x,1734,104),4.2,'face',section='face')

    a,t = np.meshgrid(np.linspace(-np.pi,np.pi,54),np.linspace(0,1,10))
    s,c = np.sin(a),np.cos(a)
    x = (138.1+10.6*t)*s
    z = -19+(118.4+11.0*t+15*fade(c,.26,.88))*c
    y = 1678+33.1*t+6.2*fade(c,.39,.93)*(1-t)+4.9*np.sin(2*a)*t
    p = np.stack([x,y,z],-1)
    p[:,-1] = p[:,0]
    sleeve_shell(f,'Grade steel hat suspension seat',p,a,t,True,True)
    metal_line(f,'Grade helmet stitched gasket',p[1]+[0,1.1,1.2],2.06,DARK)


def helmet(f,alt):
    brim(f,alt)
    if alt:
        bucket_shell(f)
    else:
        crown(f)
