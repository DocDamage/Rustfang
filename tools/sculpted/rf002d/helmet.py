part='head'
def dome(t,a):
    x=np.sin(t)*54*np.sin(a)
    d=np.sin(t)*58*np.cos(a)
    return np.stack([x,d-3,60-54*np.cos(t)+31-.345*d],-1)
a=np.arange(80)[None,:]*pi/40
grid('Enamel shell',dome(np.linspace(.01,pi/2,32)[:,None],a),white)
for r,y,m in [(1,0,ink),(.993,-3,white)]:
    q=np.linspace(.72,1,8)[:,None]
    x=74*q*np.sin(a);d=81*q*np.cos(a)
    p=np.stack([r*x,d-3,91+y-.345*d+7*q*q],-1)
    ribbon('Brim',p,m)
    if m==ink:tube('Rubber binding',np.vstack([p[-1],p[-1,0]]),2.3,ink)
t=np.linspace(1.32,1.502,5)[:,None]
ribbon('Helmet band',dome(t,a)*[1.015,1.015,1],orange)
for v in np.arange(8)*pi/4:
    tube('Rib',dome(np.linspace(.01,1.54,30),v),1.86,white)
for k,m in enumerate([ink,orange,white]):
    flap('Captain shield',[(x*(1-.126*k),52+2*k+.31*(y-47),47+(y-47)*(1-.13*k)) for x,y in [(-26,66),(-24,34),(0,20),(24,34),(26,66)]],m)
for v in np.arange(4)*pi/2:
    tube('Cross',[(0,60,46),(11*sin(v),60+3*cos(v),46+11*cos(v))],[2,4],seam)
ball('Helmet medallion',(0,61,46),(6,2,6),metal)
for s in [-1,1]:box('Clip',(s*51,14,79),(4,7,8),black)
