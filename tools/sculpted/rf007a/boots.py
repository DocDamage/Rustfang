"""RF007A. Calf-length wellingtons with a raised toe, reinforced counter and a muddy heel."""
part='boots'
def garden_boot(s):
    gum=mat('Loden rubber','41412D',.39)
    edging=mat('Raised weld','55513B',.47)
    welt=mat('Edge binding','2C291F',.56)
    sole=mat('Mud tread','48392B',.68)
    mud=mat('Dried soil','826749',.7)
    rows=[(692,66,-5,39,46),(701,66,-5,39.5,46),(731,66,-4,36,44),
          (764,66,-3,31,39),(786,66,0,27,36),(800,67,3,26,38),
          (813,68,10,27,47),(819,71,24,29,63),(824,73,31,31,71),
          (833,74,35,32,75),(842,74,35,32,75),(850,74,35,32,74)]
    def surface(y,a,pad=0):
        y,a=np.broadcast_arrays(y,a)
        x,d,r,f=interp(rows,y.ravel()).reshape((4,)+y.shape)
        amount=np.clip((y-794)/39,0,1)
        u=sp(np.sin(a),1-.25*amount)
        v=sp(np.cos(a),1-.25*amount)
        return np.stack([s*(x+8*v*amount+(r+pad)*u*(1+.081*v*amount)),d+(f+pad)*v,
                         y-6*np.clip((y-834)/13,0,1)*np.maximum(0,v)**4],-1)
    a=np.linspace(0,2*pi,52)
    net('Shaft',surface(np.linspace(692,850,65)[:,None],a[:-1]),gum)
    tube('Rolled edge',surface(703,a),2,welt)
    tube('Back pull seam',surface(np.linspace(703,807,25),pi),1.25,edging)
    tube('Fused reinforcement',surface(799-15*np.cos(a)-6*np.cos(2*a),a),1.25,edging)
    t=np.linspace(-1.12,1.12,35)
    tube('Toe cap join',surface(822+15*t*t,t),1,edging)
    tube('Moulded rand',surface(844,a,.8),1.7,welt)
    tube('Tan welt',surface(846,a,.9),1.2,mud)
    p=surface(np.linspace(844,850,7)[:,None],a[:-1],1.2)
    v=np.clip((p[:,:,1]-56)/58,0,1)
    p[:,:,2]+=np.linspace(0,8,7)[:,None]*(1-.27*v)
    net('Sole',p,sole)
    for j in range(11):
        d=-32+13*j
        h=863-7*max(0,(d-70)/30)**2-(4 if j in [3,4] else 0)
        width=[40,52,55,52,56,61,65,66,64,58,42][j]
        box('Grip',(s*(66+.109*(d+32)),d,h-5),(width,10,10),sole,1.6,s*.11)
    rng=np.random.default_rng(777+s)
    for j in range(22):
        y=rng.choice([rng.uniform(706,797),rng.uniform(825,841)])
        p=surface(y,rng.uniform(-pi,pi),.18)
        ball('Loam',p,(rng.uniform(.45,1.48),.78,rng.uniform(.4,1.35)),mud,8)
for side in [-1,1]:garden_boot(side)

