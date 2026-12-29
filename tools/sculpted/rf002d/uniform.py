part='coat'
loft('Polo',[(181,0,0,29,31),(205,0,0,71,50),(267,0,2,80,68),(350,0,3,68,57),(389,0,0,69,57)],navy)
loft('Belt',[(369,0,0,76,63),(397,0,0,79,65)],black,e=.75)
box('Buckle',(0,65,383),(15,4,16),metal)
box('Inset',(0,70,383),(12,2,12),rubber)
loft('Waist',[(385,0,0,82,60),(445,0,0,98,69),(478,0,0,93,60),(510,0,-2,39,33)],coat)
def stripe(name,z,center):
    return [orange,tape,orange][min(2,int((z-center+21)/14))]
# Open curved front to the turnout coat. Each band follows the cloth folds.
for s in [-1,1]:
    part='coat'
    a=np.linspace(0,1,61)[None,:]
    for l,h,m in [(185,289,coat),(289,303,orange),(303,316,tape),(316,331,orange),(331,426,coat),(426,440,orange),(440,454,tape),(454,467,orange),(467,475,fold)]:
        z=np.linspace(l,h,max(6,int((h-l)*.48)))[:,None]
        w,r=interp([[185,41,49],[202,78,64],[231,96,74],[279,92,82],[334,88,72],[393,104,76],[460,119,82],[475,118,80]],z[:,0])[:,:,None]
        start=np.arcsin(np.clip((28+5*g(z-445,78)+12*g(z-201,24))/w,0,1))
        t=start+a*(pi-start)
        noise=2*np.sin(9*t+.015*z)+1.7*np.sin(14*t-.011*z)+1.6*np.cos(.068*z+3*np.cos(4*t))
        p=np.stack([s*(w+noise)*np.sin(t),(r+noise)*np.cos(t),z+1.4*np.cos(5*t)],-1)
        ribbon('Shell panel',p,m)
        tube('Zip',p[:,0,:],2.1,black)
        tube('Edge stitch',p[:,1,:],.68,fold)
        if m==orange:tube('Tape seam',p[0],.55,seam)
    flap('Storm collar',[(s*x,d,z) for x,d,z in [(26,73,245),(33,64,188),(34,30,159),(78,41,191),(49,65,207)]],coat)
    tube('Collar welt',[(s*x,d,z) for x,d,z in [(26,73,245),(33,64,188),(34,30,159),(78,41,191),(49,65,207)]],1.55,fold)
    for x,d,z in [(58,66,271),(81,59,383)]:
        box('Pocket flap',(s*x,d,z),(19,8,12),coat,3,s*.59)
        ball('Rivet',(s*x,d+10,z+3),(2,2,2),metal)
    part='arms'
    def sleeve(z):return interp([[207,77,0,4,10],[225,88,0,24,37],[260,97,1,31,44],[307,111,2,33,42],[339,126,2,34,43],[393,146,13,31,36],[435,158,24,29,35],[451,159,24,21,23]],z)
    a=np.arange(56)[None,:]*pi/28
    for l,h,m in [(207,277,coat),(277,290,orange),(290,303,tape),(303,317,orange),(317,378,coat),(378,391,orange),(391,404,tape),(404,418,orange),(418,434,coat),(434,449,black)]:
        z=np.linspace(l,h,max(5,(h-l)//2))[:,None]
        x,d,w,r=sleeve(z[:,0])[:,:,None]
        n=(.7+2.65*g(z-348,29))*np.sin(.3*z+2.4*np.sin(a)+np.sin(4*a))+1.2*np.cos(9*a)
        p=np.stack([s*(x+(w+n)*np.sin(a)),d+(r+n)*np.cos(a),z-11*np.sin(a)*np.clip((z-218)/49,0,1)],-1)
        grid('Sleeve',p,m)
    part='hands'
    loft('Hand',[(432,158,24,13,17),(456,161,26,17,21),(476,163,31,17,23),(487,164,33,11,21)],skin,s)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,10)
        tube(n,np.stack([s*(159+3*k+9*t-20*t*t),49-11*k+t*2,479+(44-3*k)*t],-1),np.linspace(6.4,3.4,10),skin)
    tube('thumb',[(s*x,d,z) for x,d,z in [(151,44,464),(145,53,481),(143,56,497)]],[9,7,4],skin)
    part='legs'
    loft('Trousers',[(437,52,0,46,49),(497,57,0,56,71),(569,65,7,58,64),(622,73,8,51,63),(686,83,5,52,60),(739,94,0,48,59),(802,103,1,46,58),(824,104,0,34,45)],coat,s,.86,4)
    box('Bellows',(s*98,47,538),(22,20,49),coat,6,s*.61)
    box('Flap',(s*91,69,500),(24,7,15),fold,5,s*.61)
    # Follow the moving trouser folds with a flexible leather facing.
    a=np.linspace(-.96,.96,19)[None,:]
    u=np.linspace(-1,1,23)[:,None]
    z=648+54*u*(1-.23*a**6)
    x,d,w,r=[np.interp(z,[569,622,686,739],c) for c in
             ([65,73,83,94],[7,8,5,0],[58,51,52,48],[64,63,60,59])]
    pad=np.stack([s*(x+(w+6)*np.sign(a)*abs(np.sin(a))**.86),d+(r+7)*np.cos(a)**.86,z],-1)
    ribbon('Knee reinforcement',pad,black)
    for h,m in [(724,orange),(741,tape),(758,orange)]:
        loft('Reflector',[(h,94+(h-724)*.13,0,52,66),(h+17,96+(h-724)*.13,0,52,66)],m,s,.84)
    part='boots'
    loft('Boot',[(789,103,0,33,41),(829,104,4,34,45),(844,108,24,36,68),(856,110,28,39,76),(864,110,28,40,76)],black,s,.79)
    loft('Sole',[(859,110,28,40,77),(873,110,28,40,77)],rubber,s,.65)
    for h in [820,826,832,838]:
        tube('Bootlace',[(s*97,47+h-820,h),(s*111,52+h-820,h+2),(s*124,47+h-820,h+4)],1.5,rubber)

part='coat'
for s in [-1,1]:
    flap('Polo collar',[(s*x,d,z) for x,d,z in [(0,59,221),(29,45,182),(42,51,218),(19,58,211)]],navy)
    tube('Collar return',path([(s*37,32,167),(s*42,2,171),(s*41,-43,179),(s*20,-53,180),(0,-56,181)]),11,coat)
    tube('Topstitch',path([(s*38,42,166),(s*44,2,163),(s*41,-43,168),(s*20,-53,169),(0,-56,170)]),1.7,fold)
for h in [222,234]:
    ball('Polo button',(0,59,h),(2,1.5,2),black)
