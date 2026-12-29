rng=np.random.default_rng(717)
for s in [-1,1]:
    for i in range(13):
        t=np.linspace(0,1,16)
        tube('Eyebrow',np.c_[s*(4+24*t),47-15*t**2,47-6*np.sin(t*pi)+i*.41],(.54+.2*np.sin(pi*t))*(1-t**4)+.04,whisk[i%3])
    knots=[(0,1,47,74),(1,11,51,73),(2,21,48,79),(3,33,41,90),(4,48,35,96),(5,60,28,93),(6,68,24,82),(7,67,22,73),(8,62,23,67)]
    t=np.linspace(0,8,47)
    x,d,y=interp(knots,t)
    rad=np.interp(t,[0,1,2,3,4,5,6,7,8],[4,6,7,7,5,4,2.7,1.5,.05])
    tube('Handlebar',np.c_[s*x,d,y],rad,whisk[0])
    for j in range(25):
        a=j*2.4+.33*t
        offset=rad*np.sin(a)
        depth=rad*np.cos(a)
        nx=np.gradient(y);ny=-np.gradient(x);le=np.hypot(nx,ny)
        tube('Whisker',np.c_[s*(x+nx/le*offset),d+depth,y+ny/le*offset],rad*.096+.03,whisk[j%4])
