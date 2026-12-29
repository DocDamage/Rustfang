loft('Seat',[(338,0,0,58,48),(358,0,0,64,51),(381,0,-1,77,58),(404,0,-2,90,64),(431,0,-3,99,68),(449,0,-4,84,62),(461,0,-3,39,44)],pant,fold=1.4)
loft('Belt',[(337,0,0,60,51),(344,0,0,63,53),(357,0,0,66,54),(360,0,0,67,55)],black,e=.88)
buckle(0,57,349,13,10)
tube('Prong',[(-12,57,349),(0,57,349)],1.46,gold)
tube('Fly',[(0,57,361),(0,64,398),(0,66,418),(9,66,424)],.92,dark)
for s in [-1,1]:
    box('Loop',(s*39,46,352),(6,6,15),flapmat,1,s*.45)
    part='legs'
    z=np.linspace(347,803,140)[:,None]
    a=np.arange(66)[None,:]*pi/33
    x,d,w,r=interp(block('PantsL' if s==1 else 'PantsR'),z[:,0])[:,:,None]
    phase=.142*z+3.15*np.cos(a*2+.019*z)+1.6*np.sin(a*3+.07*z)
    f=(1.3+2.8*g(z-585,85)+7*g(z-755,40))*(.49*np.sin(6*a+.034*z)+.71*np.sin(phase)+.38*np.cos(2*phase))
    f-=5*g(z-355,27)+4*g(z-505,45)
    p=np.stack([s*(x+(w+f)*np.sin(a)),d+(r+f)*np.cos(a),z+0*a],-1)
    grid('Parachute trouser',p,pant)
    tube('Inseam',p[:,49],1.1,dark)
    box('Bellows bag',(s*111,-10,571),(24,41,51),flapmat,8,s*.24)
    box('Storm flap',(s*116,-7,528),(25,47,17),pant,4,s*.24)
    for j in [-1,1]:
        ball('Snap',(s*138,-7+j*31,531),(3,3,3),gold)
    tube('Piping',[(s*105,35,544),(s*104,37,599),(s*128,24,606)],1.6,dark)
    u=np.linspace(-9,9,5)[None,:]
    for b in [1,-1]:
        knots=[(354,39,46),(390,52,65),(433,61,75),(483,66,76),(551,68,70),(609,73,64)]
        z=np.linspace(354,609,33)[:,None]
        x,d=interp(knots,z[:,0])[:,:,None]
        ribbon('Drop strap',np.stack([s*(x+u),b*(d-.18*u+1)-2,z+0*u],-1),strap,.005)
        for x,d,y in [(53,69,399),(67,77,496)]:
            box('Keeper',(s*x,d*b-2,y),(11,6,9),black,2)
            buckle(s*x,b*(d+6)-2,y,12,9)
        for i in range(7):
            y=420+28*i
            x,d=interp(knots,np.array([y]))[:,0]
            ball('Grommet',(s*x,b*(d+2)-2,y),(1.7,1.6,1.7),black)
    z=np.linspace(528,727,32)[:,None]
    x,d=interp([(528,138,8),(597,138,12),(658,134,12),(727,146,18)],z[:,0])[:,:,None]
    ribbon('Side drop',np.stack([s*(x+u*.35),d-u*.86,z+0*u],-1),strap,.005)
    part='body'

