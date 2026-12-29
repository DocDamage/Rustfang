part='head'
profile=[(1627,9,60,14),(1633,39,57,43),(1647,65,37,68),(1670,73,15,84),(1696,75,0,97),(1720,77,-4,97),(1740,79,-6,97),(1770,79,-8,99),(1795,80,-9,98),(1815,75,-10,90),(1833,63,-11,75),(1849,44,-10,54),(1857,24,-10,29),(1860,1,-10,1)]
def contour(x,z):
    u=abs(x)
    return (9*g(u-47,23)*g(z-1738,18)-11*g(u-34,21)*g(z-1763,11)
       +10*g(u-32,28)*g(z-1781,9)+14*g(u,11)*g(z-1754,29)
       +26*g(x,15)*g(z-1737,11)+11*g(u-15,8)*g(z-1733,7)
       +4*g(x,29)*g(z-1705,15)-3*g(u-35,6)*g(z-1696,18)
       -1.7*g(u-6,1.8)*g(z-1788,10)-1.2*g(z-1803-.001*x*x,1.7)*g(x,44))
def front(x,z):
    w,c,r=interp(profile,np.array(z).ravel()).reshape(3,*np.array(z).shape)
    return c+r*np.sqrt(np.clip(1-(x/w)**2,0,1))+contour(x,z)
a=np.arange(192)[None,:]*pi/96
z=np.linspace(1627,1861,185)[:,None]
w,c,r=interp(profile,z[:,0])[:,:,None]
x=w*np.sin(a)
d=c+r*np.cos(a)+contour(x,z)*(np.cos(a)>0)
o=grid('Cranium jaw and cheek planes',np.stack([x,d,z+0*x],-1),skin)
# Full close-cut beard, receding to the temples.
a=np.linspace(-1.42,1.42,129)[None,:];t=np.linspace(0,1,56)[:,None]
top=1668+9*g(a,.17)+12*g(abs(a)-.55,.1)+69*abs(a/1.42)**3
z=1627+2*abs(a)+t*(top-1627)
w,c,r=interp(profile,z.ravel()).reshape(3,*z.shape)
x=w*np.sin(a);d=c+r*np.cos(a)+contour(x,z)
beard=mat('Cropped beard','1D1718',.72)
rng=np.random.default_rng(112)
q=3+2*(1-t)+rng.normal(0,.7,x.shape)
grid('Beard',np.stack([x+q*np.sin(a),d+q*np.cos(a),z-2*(1-t)],-1),beard,False)
white=mat('Sclera','D6B9A0');iris=mat('Chestnut','4B2D1B',.3);ink=mat('Pupil','0A0707',.22)
lip=mat('Lip','8C4938')
for s in (-1,1):
    ball('Ear',(s*78,1,1718),(15,16,31),skin)
    ball('Concha',(s*82,13,1719),(8,6,19),shade)
    a1=np.linspace(-2.6,2.7,23)
    tube('Helix',np.stack([s*(81+9*np.cos(a1)),16+0*a1,1719+24*np.sin(a1)],-1),3,skin)
    ball('Nostril',(s*15,111,1729),(4,3,1.8),shade)
    u=np.linspace(-1,1,38)
    x=s*(35+17*u);mid=1762+.65*u
    top=mid+6*(1-u*u);low=mid-4*(1-u*u)
    z=low+(top-low)*np.linspace(0,1,12)[:,None]
    d=front(x,z)+4*(1-u*u)
    grid('Eye',np.stack([x+0*z,d,z],-1),white,False)
    def line(n,x,z,depth,rad,m):
        tube(n,np.stack([x,front(x,z)+depth,z],-1),rad,m)
    line('Upper eyelid',x,top,3.6*(1-u*u),1.55,shade)
    line('Lower eyelid',x,low,3.5*(1-u*u),1.15,skin)
    line('Socket',x,top+5,0,.72,shade)
    f=float(front(34,np.array(1763)))+4
    ball('Iris',(s*34,f,1763),(5.6,2.3,5.1),iris)
    ball('Pupil',(s*34,f+2,1763),(3.6,1.6,3.6),ink)
    ball('Glint',(s*34-1.4,f+3.6,1765),(1,1,1),white)
    x=s*(35+25*u)
    line('Brow',x,1779-4*u*u+2*u,1.5,4.1-3*u*u-u,hair)
    v=np.linspace(0,1,33)
    line('Moustache',s*(2+39*v),1719-8*v-29*v**4,2,3.5+3*np.sin(pi*v),hair)
u=np.linspace(-1,1,49)
x=u*31
z=1699-4*u*u
line('Upper lip',x,z+4-1.5*g(u,.18),2,4.5-4*u*u,lip)
line('Lower lip',x,z-4,2,5-4.5*u*u,mat('Lip highlight','A75F4D'))
line('Lip line',x,z,5,1.3-.8*u*u,shade)
