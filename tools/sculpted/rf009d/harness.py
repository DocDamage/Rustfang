def clip(x,d,y,w,h,phi=0,m=silver):
    a=np.linspace(0,2*pi,35)
    u=w*np.sign(np.sin(a))*abs(np.sin(a))**.42
    v=h*np.sign(np.cos(a))*abs(np.cos(a))**.42
    tube('Adjustment slide',np.c_[x+u*cos(phi)-v*sin(phi),0*a+d,y+v*cos(phi)+u*sin(phi)],2.2,m)
def webbing(p,name):
    panel(name,p,web,.012)
    for q in [p[:,0],p[:,-1]]:tube('Bound edge',q,1.4,trim)
part='body'
loft('Lumbar harness',[(327,0,0,68,56),(338,0,0,72,61),(361,0,0,72,60),(373,0,0,74,60)],web,e=.9)
loft('Waist strap',[(347,0,0,74,63),(357,0,0,75,64),(370,0,0,75,64)],trim,e=.9)
for s in [-1,1]:
    paths=[(55,56,340),(50,55,309),(46,56,273),(47,62,236),(51,57,199),(55,49,176),(56,28,161),(56,2,157),(54,-31,154),(49,-59,166),(34,-71,188),(13,-78,220),(8,-73,240),(15,-65,272),(24,-59,310),(33,-56,340)]
    u=np.arange(len(paths));t=np.linspace(0,len(paths)-1,77)
    x,d,y=interp(np.c_[u,paths],t)[:,:,None]
    w=np.linspace(-10,10,7)[None,:]
    p=np.stack([s*(x+w),d-.52*w*np.sign(d)*g(x-53,14)*np.clip(abs(d)/25,0,1),y+w*.21*g(y-160,20)],-1)
    webbing(p,'Shoulder web')
    for x,d,y,phi in [(47,67,222,.12),(52,60,181,.13),(48,64,259,0),(55,58,328,-.15)]:
        box('Keeper',(s*x,d-4,y),(13,6,8),web,2,s*.38)
        clip(s*x,d+3,y,12,6,s*phi,silver if y==222 else trim)
    box('Belt keeper',(s*33,62,358),(4,6,13),web,2,s*.38)
    box('Side stay',(s*68,34,372),(10,9,27),web,3,s*.83)
    a=np.linspace(0,2*pi,49)
    tube('Hip ring',np.c_[s*(72+10*np.cos(a)),41+7*np.cos(a),351+17*np.sin(a)],3.2,brass)
    # Parked braided rope and two-handed gate hooks.
    for j in [0,1]:
        x=s*(85+11*np.cos(a)+7*np.sin(a))
        d=39+15*np.cos(a)+4*j
        z=421+59*np.sin(a)+5*j
        tube('Lanyard',np.c_[x,d,z],3.8,rope)
        tube('Braid',np.c_[x+3.5*np.sin(37*a),d+3.5*np.cos(37*a),z],.71,tuck)
    hook=[(72,65,359),(81,66,370),(89,65,388),(100,66,415),(99,66,425),(93,67,431),(85,68,432),(79,68,428),(74,66,416),(70,66,396),(69,65,387)]
    tube('Snap hook',[(s*x,d,z) for x,d,z in hook],4.6,brass)
    tube('Hook gate',[(s*69,65,392),(s*74,66,364)],3,silver)
    tube('Lock sleeve',[(s*70,66,386),(s*72,66,372)],4.5,brass)
    tube('Belay link',np.c_[s*(69+6*np.cos(a)),57+9*np.cos(a),351+16*np.sin(a)],2.8,brass)
    part='legs'
    a=np.linspace(0,2*pi,72)[:,None]
    v=np.linspace(-11,11,7)[None,:]
    p=np.stack([s*(45+44*np.sin(a)+0*v),-3+69*np.cos(a)+0*v,436-39*np.sin(a)+v],-1)
    webbing(p,'Thigh web')
    clip(s*31,67,449,12,8,-s*.81)
    clip(s*55,67,393,13,8,-s*.42)
    tube('Connector',[(s*60,54,367),(s*57,58,392),(s*68,57,421)],10,web)
    part='body'
box('Sternum web',(0,65,242),(46,5,9.5),web,2)
box('Buckle back',(0,70,242),(13,3,10),trim,2)
clip(0,73,242,12,11)
clip(0,67,359,14,13)
tube('Latch',[(-13,68,360),(-4,68,360)],1.6,silver)
box('Dorsal anchor',(0,-77,229),(17,6,23),web,5)
clip(0,-84,229,15,17,0,brass)
tube('Dorsal D ring',np.c_[14*np.cos(a[:,0]),-82+0*a[:,0],218+18*np.sin(a[:,0])],2.7,silver)

