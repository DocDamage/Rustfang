include('measure')
part='body'
def clothing(tab,z,a,s=1,e=0,amp=2):
    x,d,w,r=interp(tab,z).transpose(0,2,1)
    n=amp*(.46*np.sin(8*a+.02*z)+.6*np.cos(.18*z+3*np.sin(a*2))+.34*np.cos(.26*z+3*np.sin(3*a)))
    return np.stack([s*(x+(w+n+e)*np.sin(a)),d+(r+n+e)*np.cos(a),z+0*a],-1)
a=np.arange(60)[None,:]*pi/30
ring=np.linspace(0,2*pi,61)[None,:]
coat=block('Coat')
z=np.linspace(148,355,91)[:,None]
p=clothing(coat,z,a,amp=2+2*g(z-311,25))
p[:,:,1]-=21*g(p[:,:,0],34)*g(z-161,33)*np.maximum(np.cos(a),0)
grid('Coverall top',p,suit)
loft('Raised collar',[(141,0,-11,29,27),(151,0,-11,35,35),(162,0,-8,39,39)],tuck)
flap('Base layer',[(-29,43,161),(29,43,161),(23,59,184),(0,67,220),(-23,59,184)],liner)
tube('Zipper',[(0,66,217),(0,65,250),(0,61,280),(0,58,317),(0,55,342)],1.3,tuck)
loft('Coverall seat',[(351,0,1,63,49),(375,0,0,70,52),(400,0,-2,79,57),(420,0,-4,83,59),(441,0,-3,74,57),(458,0,-1,34,40)],suit,fold=1)
tube('Fly',[(0,55,371),(0,57,423),(6,55,436)],1.2,tuck)
for s in [-1,1]:
    flap('Point collar',[(s*25,25,143),(s*39,46,155),(s*46,57,181),(s*30,58,172)],suit)
    tube('Facing',[(s*24,33,150),(s*29,53,172),(s*8,65,203),(0,67,219)],2.1,suit)
    box('Patch pocket',(s*41,50,267),(22,6,40),suit,4,s*.52)
    box('Flap',(s*42,54,230),(23,7,9),tuck,4,s*.52)
    box('Rear pocket',(s*43,-60,403),(20,4,20),suit,4,-s*.17)
    part='arms'
    sleeve=block('SleeveL' if s==1 else 'SleeveR')
    def cap(z,a,e=0):
        p=clothing(sleeve,z,a,s,e,1+3.2*g(z-316,27))
        p[:,:,2]-=8*np.sin(a)*g(z-290,77)
        return p
    grid('Sleeve',cap(np.linspace(176,340,64)[:,None],a),suit)
    panel('Bicep tape',cap(np.linspace(257,278,10)[:,None],ring,1.4),tape)
    for y in [310,322,333]:
        tube('Gather',cap(np.array([[y]]),ring,0)[0],3.2,suit)
    loft('Forearm',[(320,118,1,20,23),(342,119,7,21,24),(359,123,13,20,22),(390,129,24,15,18),(426,135,34,12,15)],skin,s)
    loft('Gauntlet',[(416,135,33,18,21),(421,136,34,19,22),(441,136,37,16,18),(450,136,38,18,20)],glove,s,fold=1.5)
    t=ring[0]
    tube('Leather cuff',np.c_[s*(135+18*np.sin(t)),33+21*np.cos(t),417+1.7*np.sin(t)],1.35,ochre)
    part='hands'
    loft('Hand',[(435,136,37,15,19),(449,136,39,18,23),(465,136,40,20,25),(476,136,42,17,24),(483,136,43,13,19)],glove,s)
    tube('thumb',[(s*124,51,451),(s*117,58,464),(s*114,62,482),(s*114,62,491),(s*115,61,493)],[9,8,7,5.5,3],glove)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,19)
        tube(n,np.c_[s*(134+4*k+16*t-(29+5*k)*t*t),60-12*k-2*t,468+[42,46,44,37][k]*t],(6.7-1.55*t)*np.clip(8*(1-t)+.23,0,1),glove)
    part='legs'
    leg=block('PantsL' if s==1 else 'PantsR')
    def trouser(z,a,e=0):
        return clothing(leg,z,a,s,e,1+2*g(z-585,90)+4*g(z-747,24))
    grid('Coverall leg',trouser(np.linspace(367,772,135)[:,None],a),suit)
    panel('Lower tape',trouser(np.linspace(696,722,15)[:,None],ring,1.6),tape)
    z=np.linspace(601,686,33)[:,None]
    p=trouser(z,np.linspace(-.76,.76,23)[None,:],2.2)
    panel('Knee overlay',p,web,.0045)
    for v in [p[0],p[-1],p[:,0],p[:,-1]]:tube('Reinforcement',v,.77,trim)
    box('Cargo pocket',(s*87,4,532),(15,37,44),suit,6,s*.16)
    box('Gusset flap',(s*90,6,499),(16,39,13),suit,4,s*.16)
    tube('Pocket seam',[(s*96,40,514),(s*94,42,559),(s*92,39,573)],1,tuck)
    for y in [746,758]:tube('Bunch',trouser(np.array([[y]]),ring,.1)[0],2.8,suit)
    part='body'
include('harness')

