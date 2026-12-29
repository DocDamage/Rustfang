part='boots'
for s in [-1,1]:
    rows=[(689,80,-15,36,41),(701,81,-15,38,44),(720,81,-15,37,43),(754,82,-15,32,40),(782,83,-14,27,37),(802,84,-11,26,37),(817,86,-4,29,43),(826,89,11,30,62),(832,92,18,32,72),(840,93,20,33,76),(848,94,20,34,76)]
    def cross(y,a,add=0):
        y,a=np.broadcast_arrays(y,a)
        x,d,w,r=interp(rows,y.ravel()).reshape((4,)+a.shape)
        v=np.clip((y-800)/38,0,1)
        sn=np.sign(np.sin(a))*abs(np.sin(a))**(1-.21*v)
        cs=np.sign(np.cos(a))*abs(np.cos(a))**(1-.21*v)
        return np.stack([s*(x+(w+add)*sn+9*cs*v),d+(r+add)*cs,y],-1)
    t=np.linspace(0,2*pi,54)
    grid('Wellington',cross(np.linspace(689,848,69)[:,None],t[:-1]),gum)
    for y in [697,705,845]:tube('Rubber lip',cross(y,t,.7),1.71,sole)
    tube('Vamp',cross(806-18*np.cos(t)-6*np.cos(2*t),t,.3),1.23,gum)
    tube('Heel strip',cross(np.linspace(704,843,25),pi),1.17,sole)
    p=cross(np.linspace(842,848,9)[:,None],t[:-1],1.5)
    p[:,:,2]+=np.linspace(0,8,9)[:,None]
    grid('Outsole',p,sole)
    for j in range(10):
        box('Lug',(s*(85+2*j),-46+14.5*j,856 if j!=3 else 853),(23 if j in (0,9) else 30,6,5),sole,1.6,s*.125)
