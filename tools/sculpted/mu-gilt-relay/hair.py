rng=np.random.default_rng(919)
# Clipped undercut with a hard diagonal part.
a=np.arange(82)[None,:]*pi/41
t=np.linspace(0,1,41)[:,None]
c=np.cos(a)
u=-1.54+t*(1.82-.98*c-.115*np.sin(a))
p=np.stack([39*np.cos(u)*np.sin(a),-9+47*np.cos(u)*c,77+48*np.sin(u)],-1)
grid('Undercut',p,brown)
ball('Root bed',(0,-16,51),(37,37,23),roots)
q=np.linspace(.68,2.76,36)
tube('Parting',np.c_[35*np.sin(q),-9+42*np.cos(q),57+4*np.cos(2*q)],1,skin)
def wave(path,r,m):
    knots=np.arange(len(path))
    t=np.linspace(0,len(path)-1,len(path)*4)
    p=interp(np.c_[knots,path],t).T
    u=t/(len(path)-1)
    tube('Wave',p,r*(.02+1.18*np.sin(pi*u)**.62)*(1-u**3)+.055,m)
for i in range(73):
    depth=rng.uniform(-42,28);x=rng.uniform(-4,4)
    back=max(0,-depth)*.35
    strand=[(30+x,depth,52),(19+x,depth,32+back),(0+x,depth,25+back),(-21+x,depth-3,33+back),(-38+x,depth+4,48+back),(-48+x,depth+6,63+back),(-42+x,depth+8,82+back)]
    wave(strand,rng.uniform(1.9,4.6),hair[rng.integers(5)])
for j in range(52):
    x=rng.uniform(-6,5);d=rng.uniform(-4,8);h=rng.uniform(-4,9)
    path=[(10+x,25+d,51),(11+x,39+d,30+h),(x-5,41+d,24+h),(x-17,43+d,34+h),(x-26,41+d,54+h),(x-51,34+d,67+h),(x-55,29+d,80+h),(x-45,24+d,93+h),(-51+x,18+d,109+h)]
    wave(path[:rng.integers(6,10)],rng.uniform(1.1,3.2),hair[rng.integers(5)])
for j in range(35):
    x=rng.uniform(-24,27)
    wave([(x,-44,62),(x+5,-54,46),(x,-48,38),(x-19,-39,33),(x-18,-29,53)],rng.uniform(1.2,3.5),hair[j%5])

for i in range(28):
    x=rng.uniform(-5,6);d=rng.uniform(-15,20)
    wave([(-9+x,4+d,39),(-27+x,8+d,43),(-51+x,10+d,53),(-55+x,9+d,76),(-46+x,5+d,85),(-43+x,3+d,103)],rng.uniform(.7,2.7),hair[i%5])

for j in range(32):
    d=rng.uniform(-40,-18)
    wave([(-5,d+8,36),(-25,d,28),(-42,d,41),(-49,d+4,58),(-36,d+8,73)],rng.uniform(1.4,4.3),hair[j%5])
for j in range(27):
    d=rng.uniform(-37,19)
    wave([(26,d,52),(30,d+4,41),(17,d+6,29),(-4,d+8,27),(-22,d+9,42)],rng.uniform(1.4,3.1),hair[j%5])
