part='boots'
for s in [-1,1]:
    loft('Gum boot',[(699,71,-14,39,46),(713,71,-14,41,48),(736,71,-14,39,46),(774,72,-14,34,43),(799,73,-12,30,40),(820,76,-8,31,42),(834,80,9,33,61),(842,84,17,35,76),(858,85,17,36,78)],olive,s,.83)
    loft('Heel sole',[(852,85,17,37,79),(861,86,17,38,80),(867,86,17,37,79)],sole,s,.74)
    a=np.linspace(0,2*pi,56)
    for y,w,r,d in [(711,41,48,-14),(720,41,48,-14),(855,37,79,17)]:
        x=71 if y<800 else 86
        tube('Boot rim',np.c_[s*(x+w*np.sign(np.sin(a))*abs(np.sin(a))**.83),d+r*np.sign(np.cos(a))*abs(np.cos(a))**.83,y+0*a],2,sole)
    tube('Rubber guard',np.c_[s*(73+31*np.sin(a)),-11+41*np.cos(a),813-16*np.cos(a)],1.8,olive)
    for j in range(8):box('Tread',(s*(76+2*j),-49+18*j,866),(28 if j in [0,7] else 33,7,5),sole,2)

