part='boots'
for s in (-1,1):
    foot=[(757,81,-15,21,28),(773,81,-15,24,31),(801,83,-13,22,31),(818,86,-4,25,40),(830,89,13,28,57),(836,91,22,31,69),(849,92,23,31,72),(854,92,23,31,72)]
    loft('Boot upper',foot,boot,s,.81)
    loft('Outsole',[(845,92,23,32,73),(850,92,23,33,74),(858,92,23,33,74)],sole,s,.78)
    a=np.linspace(0,2*pi,45)
    tube('Rand',np.c_[s*(92+32*np.sign(np.sin(a))*abs(np.sin(a))**.78),23+73*np.sign(np.cos(a))*abs(np.cos(a))**.78,a*0+847],1.4,rope)
    for i in range(8):
        box('Lug',(s*(84+2*i),-40+18*i,861),(24 if i in [0,7] else 29,7,5),sole,1.8)
    for i in range(7):
        t=np.linspace(0,1,10);h=773+7.2*(i+t)
        x,d,w,r=interp(foot,h)
        for u in [-1,1]:
            xx=u*14*(1-2*t)
            depth=d+r*(1-abs(xx/w)**2.47)**.405+2+1.55*u
            tube('Lacing',np.c_[s*(x+xx),depth,h],1.36,glove)
            ball('Eyelet',(s*(x[0]+xx[0]),depth[0],h[0]),(2.6,2.2,2.6),brass)
