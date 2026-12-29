include('measure')
part='torso'
def weave(x):return np.sign(x)*abs(x)**.86
polo=block('Polo')
a=np.arange(112)[None,:]*pi/56
h=np.linspace(154,368,137)[:,None]
x,d,w,r=interp(polo,h[:,0])[:,:,None]
noise=.86*np.cos(13*a+.044*h)+1.65*np.sin(a*9+.01*h)+g(h-334,20)*2.3*np.cos(.3*h+4*np.sin(3*a))
p=np.stack([(w+noise)*np.sin(a),d+(r+noise)*np.cos(a)-17*smooth(h,205,157)*np.maximum(np.cos(a),0)**4,h+0*a],-1)
# Reserve a channel for the webbing and bib layers.
p[:,:,1]*=1-.115*smooth(h,206,237)*smooth(abs(p[:,:,0]),73,52)
p[:,:,1]*=1-.065*g(h-205,28)*g(abs(p[:,:,0])-48,16)
for start,end,m in [(0,79,lemon),(79,91,tape),(91,136,lemon)]:
    grid('Polo body',p[start:end+1],m)
for s in [-1,1]:
    flap('Button down collar',[(s*x,d,h) for x,d,h in [(0,57,201),(26,26,148),(38,28,158),(47,45,190),(23,53,183)]],fluor)
    route('Collar seam',[(s*27,29,150),(s*42,39,168),(s*46,45,189),(s*24,53,183)],.83,lemon)
    tube('Polo placket',[(s*7,57,202),(s*7,63,222),(s*7,67,237)],1.1,fluor)
loft('Collar opening',[(148,0,5,26,27),(163,0,8,26,29),(180,0,15,23,31),(201,0,26,3,31)],skin)
for y,d in [(204,59),(215,64)]:
    ball('Polo button',(0,d,y),(2.3,1.18,2.3),tape)
# The overalls rise to a straight bib at front and narrower yoke at back.
for front in [True,False]:
    t=np.linspace(-1,1,92)[None,:]
    h=np.linspace(236 if front else 274,360,65)[:,None]
    w=(55+(h-236)*.15 if front else 33+(h-274)*.45)
    x=t*w
    d=(70-24*t*t+1*np.sin(t*pi*3+.02*h)+.57*np.sin(t*31))*np.where(front,1,-1)+0*x
    bib=np.stack([x,d,h+0*t],-1)
    panel('Bib',bib,duck,.005)
    for k in [1,90]:
        tube('Cover seam',bib[:,k],1.55,edge)
        tube('Bib stitching',bib[:,k]+[0,2 if front else -2,0],.49,seam)
    tube('Folded edge',bib[0],2,edge)
    tube('Centre seam',bib[:,46],1.17,edge)
# Two long canvas braces arch from breast to the back junction.
for s in [-1,1]:
    v=path([(44,58,244),(48,62,219),(54,54,193),(57,37,174),(56,-4,161),(51,-46,171),(40,-65,208),(29,-68,241),(17,-68,277)],95)
    across=np.linspace(-11,11,9)[None,:]
    x,d,z=v.T[:,:,None]
    z=z+across*.24*g(z-169,22)
    depth=d-.28*across*np.tanh(d/30)
    x=x+across
    _,mid,wi,ra=interp(polo,z.ravel()).reshape(4,*z.shape)
    limit=ra*np.sqrt(np.maximum(0.,1-(x/wi)**2))+4.1
    t=smooth(z,165,181)
    dd=np.sign(depth-mid)*np.maximum(abs(depth-mid),limit)+mid
    p=np.stack([s*x,depth*(1-t)+dd*t,z],-1)
    panel('Webbing',p,duck,.006)
    for k in [1,-2]:
        tube('Stitched edge',p[:,k]+[0,1.45,0],.63,seam)
    for xx,yy,zz,ww in [(52,61,202,13),(48,65,226,13),(45,62,236,8)]:
        points=[(s*(xx+u),yy-.24*u,zz+b) for u,b in [(-ww,0),(-ww,-4),(-ww+2,-5),(ww-2,-5),(ww,-4),(ww,4),(ww-2,5),(-ww+2,5),(-ww,4),(-ww,0)]]
        tube('Buckle',points,1.35,brass)
    ball('Stud',(s*45,65,244),(5,3,5),brass)
box('Chest pocket',(0,72,295),(42,4,37),duck,5)
box('Flap',(0,77,267),(44,4,8),duck,2)
for s in [-1,1]:
    route('Pocket seam',[(s*41,78,262),(s*41,78,317),(s*37,78,326),(s*32,78,329),(0,78,329)],.67,seam)
    ball('Rivet',(s*24,82,271),(2.75,1.35,2.75),brass)
    tube('Pencil seam',[(s*13,77,277),(s*13,77,329)],.52,seam)
box('Tab',(26,78,289),(10,1,5),lace,1)
for i in range(6):box('Tab stitch',(20+i*2,79.25,290),(.58,.3,1.4),edge,.26)
part='waist'
loft('Trouser seat',[(343,0,-2,66,56),(369,0,-2,73,61),(409,0,-2,84,66),(440,0,0,91,68),(462,0,1,89,67),(482,0,2,76,52),(494,0,2,34,39)],duck,e=.9)
loft('Waistband',[(351,0,0,73,63),(355,0,0,75,65),(372,0,0,77,65),(377,0,0,75,63)],duck,e=.9)
for hh in [355,373]:
    a=np.linspace(0,2*pi,84)
    tube('Waist seam',np.stack([76*weave(np.sin(a)),65*weave(np.cos(a)),hh+0*a],-1),.63,seam)
route('Fly stitch',[(19,65,376),(20,68,420),(16,69,444),(0,70,453)],.82,seam)
for s,side in [(1,'L'),(-1,'R')]:
    box('Keeper',(s*39,60,367),(4,4,14),duck,1,s*.27)
    ball('Waist button',(s*67,35,363),(3.7,2.9,3.7),brass)
    route('Hip topstitch',[(s*46,55,375),(s*62,48,402),(s*84,28,428)],1,seam)
    box('Seat pocket',(s*38,-57,431),(29,12,35),duck,5,-.33*s)
    box('Seat flap',(s*38,-66,404),(30,4,9),duck,4,-.33*s)
    tube('Rear stitch',[(s*x,-70+(x-36)*.34,z) for x,z in [(10,395),(9,454),(28,464),(60,457),(65,395)]],.79,seam)
    part='arms'
    tab=block('Sleeve'+side)
    a=np.arange(64)[None,:]*pi/32
    h=np.linspace(185,289,68)[:,None]
    x,d,w,r=interp(tab,h[:,0])[:,:,None]
    tuck=np.cos(11*a+.018*h)+.86*np.sin(6*a+.084*h)
    p=np.stack([s*(x+(w+tuck)*np.sin(a)),d+(r+tuck)*np.cos(a),h-8*np.sin(a)*smooth(h,201,269)],-1)
    for j,k,m in [(0,45,lemon),(45,57,tape),(57,67,lemon)]:
        grid('Sleeve',p[j:k+1],m)
    for row in [45,57,65]:tube('Roll seam',np.vstack([p[row],p[row,0]]),.6,fluor)
    loft('Forearm',[(263,105,-10,15,18),(286,107,-9,20,24),(315,112,-3,20,22),(333,119,1,23,24),
      (350,123,4,24,26),(376,131,11,22,23),(410,141,18,17,19),(435,144,24,12,15)],skin,s)
    part='legs'
    tab=block('Pants'+side)
    h=np.linspace(400,790,186)[:,None];a=np.arange(88)[None,:]*pi/44
    x,d,w,r=interp(tab,h[:,0])[:,:,None]
    x-=8*smooth(h,461,400)
    phase=h-13*np.sin(a)*np.cos(.008*h)+6*np.sin(2*a+.9*s)
    n=1.35*np.cos(10*a+.04*h)+1.2*np.sin(6*a+.006*h)
    n+=3.44*g(h-613,36)*np.sin(.203*phase+3.05*np.cos(3*a))+2.34*g(h-499,38)*np.sin(.19*phase+2*a)
    n+=4.8*g(h-766,19)*np.cos(.29*phase+2.73*np.sin(a*3))
    n*=1-.8*g(h-717,36)
    p=np.stack([s*(x+(w+n)*np.sin(a)),d+(r+n)*np.cos(a),h+4*np.cos(2*a+np.sin(.03*h))],-1)
    for j,k,m in [(0,134,duck),(134,143,fluor),(143,153,tape),(153,162,fluor),(162,185,duck)]:
        grid('Cargo trouser',p[j:k+1],m)
    for row in [134,143,153,162]:
        tube('Tape seam',np.vstack([p[row],p[row,0]]),.66,fluor)
    tube('Outseam',p[:134,22],.78,seam)
    box('Cargo pocket',(s*90,12,549),(20,44,51),duck,5,s*.29)
    box('Flap',(s*93,18,506),(17,48,17),duck,4,s*.29)
    tube('Utility pocket welt',[(s*x,d,h) for x,d,h in [(69,69,496),(69,65,589),(88,62,595),(105,48,593),(113,28,505)]],1,seam)
    ball('Snap',(s*87,60,518),(3,1.7,3),brass)
    part='waist'
