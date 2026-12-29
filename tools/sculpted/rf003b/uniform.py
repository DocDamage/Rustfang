part='torso'
# Polo cross sections from the raised collar through the tucked waistband.
a=np.arange(168)[None,:]*pi/84
z=np.linspace(165,370,156)[:,None]
w,c,r=interp([[165,29,0,26],[177,48,1,37],[190,83,0,45],[203,86,1,49],[220,79,5,55],[242,78,11,65],
             [260,77,13,69],[282,76,11,66],[311,70,2,56],[327,70,1,55],[343,76,0,58],[355,71,-1,54],[370,63,0,52]],z[:,0])[:,:,None]
x=w*np.sin(a);front=np.maximum(np.cos(a),0)
folds=1.25*np.sin(11*a+.037*z)+.62*np.cos(22*a-.008*z)
folds+=g(z-339,19)*(2.8*np.sin(.31*z+3*np.sin(3*a))+1.15*np.sin(.68*z+4*np.cos(4*a)))
folds+=3.2*g(z-312,27)*np.cos(.23*z+abs(x)*.15)*g(abs(x)-50,19)
folds*=1-.66*g(z-252,34)*front
d=c+(r+folds)*np.cos(a)+4.8*g(abs(x)-31,26)*g(z-258,25)*front-3*g(x,6)*g(z-247,26)*front
# Open the neckline around the throat, tapering into the placket.
yoke=smooth(z,208,165)*front**5
d-=yoke*(25+4*g(x,5))
grid('Polo torso',np.stack([x+folds*np.sin(a),d,z+0*x],-1),polo)
for s in [-1,1]:
    flap('Polo points',[(s*x,d,z) for x,d,z in [(0,52,207),(24,23,154),(34,16,162),(46,43,196),(23,49,188)]],polo)
    route('Collar edge',[(s*25,27,155),(s*34,30,167),(s*45,44,195)],1,welt)
    route('White piping',[(s*39,26,178),(s*57,27,184),(s*72,23,189),(s*85,16,194)],1.76,silver)
loft('Throat at collar',[(151,0,-1,22,23),(165,0,1,24,27),(177,0,8,23,30),(189,0,21,15,29),(204,0,30,3,25)],skin)
for y,d in [(205,55),(219,61)]:
    ball('Button',(0,d,y),(2.9,1.4,2.9),metal)
    ball('Buttonhole',(0,d+1.6,y),(1.3,.6,1.3),dark)
for s in [-1,1]:
    tube('Placket',[(s*8,52,202),(s*7,61,221),(s*7,68,232)],.77,welt)
part='waist'
loft('Seat',[(354,0,0,71,56),(386,0,-3,81,59),(416,0,-7,96,67),(445,0,-8,105,72),(465,0,-8,98,66),(480,0,-3,61,36)],woven,e=.88)
loft('Duty belt',[(354,0,0,78,58),(359,0,0,80,61),(380,0,0,82,63),(385,0,0,81,62)],leather,e=.83)
box('Buckle',(3,65,374),(16,4,15),metal,3)
box('Buckle tongue',(3,70,374),(12,2,11),leather,2)
box('Pin',(-6,73,374),(7,1,1.3),metal)
for s in [-1,1]:
    box('Belt loop',(47*s,55,370),(6,5,18),polo,2,.35*s)
    box('Back pocket',(s*48,-68,424),(26,6,26),woven,5,-s*.27)
    box('Back flap',(s*48,-73,405),(28,6,7),welt,3,-s*.27)
    part='arms'
    loft('Forearm',[(253,96,0,18,22),(283,101,0,23,27),(314,106,0,21,22),(335,114,-1,23,25),
                    (354,120,1,25,25),(381,132,8,21,23),(411,142,17,16,18),(436,147,26,13,16),(453,149,27,12,16)],skin,s)
    a=np.arange(64)[None,:]*pi/32
    z=np.linspace(190,281,57)[:,None]
    x,w,r=interp([[190,84,2,4],[199,85,11,19],[217,87,19,30],[248,94,25,31],[269,99,27,30],[281,101,26,29]],z[:,0])[:,:,None]
    n=(.75*np.cos(9*a)+1.4*np.sin(4*a+.11*z))*g(z-252,32)
    p=np.stack([s*(x+(w+n)*np.sin(a)),(r+n)*np.cos(a),z-8*np.sin(a)*smooth(z,210,277)],-1)
    grid('Sleeve',p,polo)
    for j in [-2,-7]:
        tube('Hem seam',np.vstack([p[j],p[j,0]]),.88,welt)
    part='legs'
    # Bias folds above the knee, compressed fabric falls onto each shoe.
    a=np.arange(80)[None,:]*pi/40;z=np.linspace(399,821,193)[:,None]
    x,c,w,r=interp([[399,47,-1,38,48],[423,49,-6,51,60],[458,52,-8,54,68],[485,53,-7,54,66],
        [537,57,-4,51,60],[591,64,3,44,52],[628,69,11,43,53],[659,74,4,43,49],[696,75,0,41,47],
        [729,76,-2,41,46],[763,77,0,39,46],[782,78,2,40,47],[795,79,3,36,42],[818,80,2,31,37],[821,80,1,29,35]],z[:,0])[:,:,None]
    t=z-8*np.sin(a)-5*np.cos(2*a+.02*z)+s*2
    n=(3.5*np.sin(8*a+z*.024)+1.1*np.sin(16*a-.02*z))*g(z-525,128)
    n+=(4.6*np.sin(t*.21+np.sin(a)*3.6)+2.2*np.cos(.34*t+2*np.cos(a)))*g(z-637,39)
    n+=(4*np.sin(t*.31+np.cos(3*a))+1.8*np.sin(t*.65))*g(z-785,24)
    n+=2.3*np.sin(.22*t+2*np.sin(3*a))*g(z-458,27)
    p=np.stack([s*(x+(w+n)*np.sin(a)),c+(r+n)*np.cos(a),z+2*np.cos(2*a+z*.02)],-1)
    for start,end,m in [(0,137,woven),(137,151,silver),(151,192,woven)]:
        grid('Cargo leg',p[start:end+1],m)
    tube('Side seam',p[:,20,:],1,welt)
    box('Thigh gusset',(s*96,23,528),(16,28,52),woven,7,s*.54)
    box('Cargo flap',(s*96,34,491),(17,24,13),polo,4,s*.54)
    ball('Pocket snap',(s*90,58,495),(2,1.8,2),metal)
    part='waist'
