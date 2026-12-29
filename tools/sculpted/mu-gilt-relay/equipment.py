part='boots'
for s in [-1,1]:
    shoe=[(777,87,-12,21,30),(792,88,-12,27,37),(805,89,-10,27,39),(815,91,-5,27,45),(825,93,10,29,60),(832,95,18,31,69),(840,96,19,33,71),(848,97,19,34,72)]
    loft('Sneaker',shoe,black,s,.81)
    loft('Platform',[(842,97,19,34,72),(847,97,19,35,74),(857,97,19,35,74),(860,97,19,34,73)],cream,s,.77)
    loft('Tread',[(857,97,19,34,73),(861,97,19,34,73),(863,97,19,33,72)],matte,s,.78)
    a=np.linspace(0,2*pi,47)
    tube('Gold welt',np.c_[s*(96+34*np.sign(np.sin(a))*abs(np.sin(a))**.8),19+72*np.sign(np.cos(a))*abs(np.cos(a))**.8,842+0*a],2,gold)
    box('Tongue',(s*87,24,800),(14,5,16),gold,4)
    for j in range(4):
        t=np.linspace(0,1,10);y=800+6.6*(j+t)
        x,d,w,r=interp(shoe,y)
        for u in [-1,1]:
            q=u*14*(1-2*t)
            depth=d+r*(1-abs(q/w)**2.47)**.405+2+u
            tube('Laces',np.c_[s*(x+q),depth,y],1.8,cream)
    for u in [-1,1]:
        flap('Gold flash',[(s*(89+u*27),-12,804),(s*(89+u*27),7,806),(s*(95+u*32),32,842),(s*(96+u*34),9,842)],gold)
