for s in (1,-1):
    part='arms'
    loft('Glove gauntlet',[(432,176,24,18.7,23),(436,177,26,20,23),(445,178,27,18,21),(455,179,29,19,23),(461,180,32,18,22)],glove,s,1,1.45)
    part='hands'
    loft('Hand',[(447,178,28,16,20),(460,180,30,18,24),(480,183,38,20,28),(494,183,38,17,27),(500,183,39,9,23)],glove,s,.87,1.15)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,16)
        x=178+3*k+(9+4*k)*t-(22+4*k)*t*t
        y=55-12.5*k+3*t
        z=487+[49,54,51,43][k]*t
        tube(n,np.stack([s*x,y,z],-1),np.interp(t,[0,.28,.53,.64,.82,.94,1],[7.8,7.4,6.8,7,6.2,5.4,1]),glove)
    tube('thumb',path([(s*x,y,z) for x,y,z in [(172,50,467),(160,60,486),(156,64,504),(154,62,510)]],20),np.interp(np.linspace(0,1,20),[0,.33,.65,.9,1],[11,9,7.7,6,2]),glove)
    part='boots'
    # Dress boots with a raised heel, slightly outward turnout, toe cap and derby facings.
    def last(x,y,z):
        return np.stack([s*(101+x+.179*(y+12)),y,z],-1)
    t=np.arange(64)[None,:]*pi/32
    def sp(v,e):return np.sign(v)*abs(v)**e
    for n,m,e,tab in [
      ('Sole',rubber,.69,[(860,6,31,75),(864,6,33,78),(875,6,34,79),(881,6,31,76)]),
      ('Oxford',leather,.79,[(796,-16,22,29),(817,-14,24,34),(831,-10,28,44),(842,-3,30,61),(850,6,31,72),(858,7,32,76),(865,6,32,75)])]:
        z=np.linspace(tab[0][0],tab[-1][0],39)[:,None]
        c,w,r=interp(tab,z[:,0])[:,:,None]
        y=c+r*sp(np.cos(t),e)
        x=w*sp(np.sin(t),e)*(1-.14*g(y+14,23))
        p=last(x,y,z+0*t-3*g(y-84,12))
        grid(n,p,m)
        if n=='Sole':tube('Welt',np.vstack([p[8],p[8,0]]),1.6,black)
    for k in range(3):
        for j in [-1,1]:
            route('Derby lace',[(s*(108+14*j),27+6*k,822+5*k),(s*110,35+6*k,823+5*k),(s*(108-13*j),32+6*k,827+5*k)],1.52,black)
    t=np.linspace(-pi/2,pi/2,25)
    tube('Toe seam',last(28*np.sin(t),54+0*t,861-14*np.cos(t)),1,black)
