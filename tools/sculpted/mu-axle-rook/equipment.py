part='boots'
for s in [-1,1]:
    rows=[(663,99,-16,37,42),(681,99,-16,40,45),(711,100,-16,36,43),(743,101,-16,31,39),(769,103,-14,28,36),(785,104,-10,31,39),(805,107,1,33,49),(818,111,19,35,71),(825,114,25,36,78),(840,115,25,37,79)]
    loft('Boot shaft',rows,leather,s,.86,1)
    loft('Lug sole',[(836,115,25,38,80),(841,116,25,39,81),(850,116,25,39,81)],sole,s,.74)
    a=np.linspace(0,2*pi,52)
    for y in [693,838]:
        x,d,w,r=interp(rows,np.array([y]))[:,0]
        tube('Welt',np.c_[s*(x+w*np.sign(np.sin(a))*abs(np.sin(a))**.83),d+r*np.sign(np.cos(a))*abs(np.cos(a))**.83,y+0*a],1.67,seam)
    for j in range(10):box('Lug',(s*(106+2*j),-44+15*j,850),(28 if j in [0,9] else 34,6,5),sole,1.8,s*.12)
    for i in range(9):
        t=np.linspace(0,1,11);h=696+12.5*(i+t)
        x,d,w,r=interp(rows,h)
        for u in [-1,1]:
            xx=u*17*(1-2*t)
            depth=d+r*(1-abs(xx/w)**2.33)**.43+2+u
            tube('Lacing',np.c_[s*(x+xx),depth,h],1.6,wrap)
            ball('Eyelet',(s*(x[0]+xx[0]),depth[0],h[0]),(3,2.7,3),seam)
