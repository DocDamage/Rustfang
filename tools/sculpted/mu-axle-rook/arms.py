def piston(path_map,hue,detail,label):
    for s in [-1,1]:
        def place(x,y):
            return [s*(x+y)*.707,(y-x)*.707]
        for x0,x1,y0,y1 in [(-3,3,-20,30),(-12,12,-35,-20),(-7,7,30,35)]:
            X=np.linspace(x0,x1,8)[None,:];Y=np.linspace(y0,y1,13)[:,None]
            panel(label,path_map(np.stack(place(X,Y),-1).reshape(-1,2)).reshape(13,8,3),hue,.0012)
        for y in [-32,-29]:
            tube(label,path_map(np.array([place(x,y) for x in range(-11,12,2)])),.88,detail)
def arm(s):
    tab=[(157,101,-5,8,13),(166,107,-6,23,29),(182,111,-6,32,42),(199,115,-6,35,45),(214,119,-5,34,44),(227,124,-4,37,46),(245,130,-4,39,46),(264,137,-6,35,41),(279,143,-7,30,35),(296,149,-4,32,36),(316,155,4,34,36),(340,161,15,31,31),(363,164,21,22,22),(401,166,30,17,18)]
    def surface(y,a,e=0):
        y,a=np.broadcast_arrays(y,a)
        x,d,w,r=interp(tab,y.ravel()).reshape(4,*y.shape)
        flex=g(y-248,24)*np.cos(2*a)*2.1+g(y-310,30)*np.sin(3*a+.02*y)*1.2
        return np.stack([s*(x+(w+e+flex)*np.sin(a)),d+(r+e+flex)*np.cos(a),y],-1)
    grid('Bicep',surface(np.linspace(157,401,105)[:,None],np.arange(73)[None,:]*2*pi/73),skin)
    # Checkerboard on his right, crossed pistons on his left.
    if s<0:
        for i in range(5):
            for j in range(5):
                if (i+j)%2==0:
                    p=surface(np.linspace(176+j*14,190+j*14,6)[:,None],np.linspace(.36+i*.4,.76+i*.4,7)[None,:],.43)
                    panel('Checker tattoo',p,ink,.00023)
    else:
        piston(lambda uv:surface(208+uv[:,1],1.20+.024*uv[:,0],.91),ink,shade,'Piston tattoo')
    rng=np.random.default_rng(189)
    for j in range(42):
        y=rng.uniform(291,343);a=rng.uniform(-.67,2.5);t=np.linspace(0,1,5)
        tube('Arm hair',surface(y+12*t,a+.09*np.sin(t*pi),.3),.31*(1-t)+.02,shade)
    loft('Wrist tape',[(353,163,19,26,28),(364,165,23,26,28),(385,166,27,23,24),(401,166,30,22,23)],wrap,s,fold=1.4)
    for j in range(6):
        a=np.linspace(0,2*pi,33)
        y=357+7.75*j+3*np.sin(a+j)
        tube('Tape edge',np.c_[s*(165+(26-j*.67)*np.sin(a)),21+2*j+(28-j)*np.cos(a),y],1.1,wrap)
    loft('Wrist',[(387,166,27,19,20),(405,166,30,20,22),(413,166,33,19,23)],skin,s)
for s in [-1,1]:
    part='arms';arm(s)
    part='hands'
    loft('Hand',[(395,166,29,18,21),(407,166,32,22,26),(426,165,38,24,29),(439,165,40,21,27),(446,163,41,15,23)],skin,s)
    tube('thumb',[(s*151,47,406),(s*140,56,420),(s*133,62,435),(s*128,62,448),(s*128,61,451)],[11,10,8.5,7,3],skin)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,18)
        tube(n,np.c_[s*(160+5*k+21*t-(38+6*k)*t*t),61-14*k+2*t,430+[45,50,46,39][k]*t],(7.6-1.7*t)*np.clip((1-t)*8+.24,0,1),skin)
part='body'


