include('measure')
include('weave')
netting=mat('Mesh sleeve','9F6446')
plaid_init()
part='body'
def buckle(x,d,y,w,h,m=gold):
    a=np.linspace(0,2*pi,38)
    tube('Square buckle',np.c_[x+w*np.sign(np.sin(a))*abs(np.sin(a))**.26,d+0*a,y+h*np.sign(np.cos(a))*abs(np.cos(a))**.26],1.85,m)
def ribbon(n,p,m,thick=.005):
    o=panel(n,p,m,thick)
    return o
loft('Midriff',[(161,0,-5,31,35),(174,0,-5,62,45),(187,0,-5,81,48),(202,0,-4,71,50),(216,0,-4,64,49),(241,0,0,62,54),(263,0,2,56,49),(280,0,2,52,44),(307,0,1,50,42),(327,0,1,54,46),(353,0,0,58,49)],skin)
ball('Navel',(0,47,328),(2.3,1,2.1),ear)
for s in [-1,1]:
    ball('Bust',(s*25,34,229),(31,28,34),skin)
a=np.linspace(-pi,pi,87)[None,:]
z=np.linspace(195,293,47)[:,None]
_,d,w,r=interp(block('Crop'),z[:,0])[:,:,None]
x=w*np.sin(a);c=np.cos(a)
p=np.stack([x,d+r*c+5*np.maximum(0,c)*g(abs(x)-25,20)*g(z-232,25),z+np.clip((246-z)/51,0,1)*(47*np.maximum(0,1-abs(x)/34)*np.maximum(0,c)+28*np.minimum(1,abs(x)/52)**4)],-1)
ribbon('Jersey crop',p,matte)
tube('Sweetheart piping',p[0],1.33,black)
tube('Elastic',p[-1],2,black)
for s in [-1,1]:
    z=np.linspace(167,310,61)[:,None];t=np.linspace(0,1,46)[None,:]
    _,d,w,r=interp(block('Moto'),z[:,0])[:,:,None]
    e=.285+.33*g(z-166,24)
    a=e+t*(pi-e);x=w*np.sin(a)
    p=np.stack([s*x,d+r*np.cos(a)+3.5*g(z-230,31)*np.maximum(0,np.cos(a)),z+2*np.cos(4*a)*g(z-299,26)],-1)
    ribbon('Moto panel',p,black,.008)
    for v in [p[:,0],p[-1],p[0]]:tube('Gold cord',v,1.24,gold)
    tube('Side binding',p[:,19],1.39,gold)
    box('Chest pocket',(s*51,55,254),(15,7,30),black,3,s*.55)
    box('Pocket flap',(s*55,61,234),(16,4,8),pad,2,s*.55)
    tube('Zip welt',[(s*42,69,242),(s*42,65,278),(s*62,52,278)],1.2,gold)
    tube('Flap cord',[(s*41,73,228),(s*67,57,234)],1.2,gold)
    ball('Stud',(s*56,65,237),(2,2,2),gold)
    tube('Lapel trim',[(s*22,66,223),(s*27,65,212),(s*56,50,207),(s*61,48,202)],1.5,gold)
    part='arms'
    plaid('Net sleeve',block('SleeveL' if s==1 else 'SleeveR'),s,5, .47)
    loft('Cuff',[(409,118,18,12,15),(414,119,19,15,17),(435,121,22,15,17),(440,122,23,13,15)],gold,s)
    t=np.linspace(0,2*pi,40)
    for y in (414,434):tube('Cuff bead',np.c_[s*(120+15*np.sin(t)),21+17*np.cos(t),y+t*0],1.26,edge)
    part='hands'
    loft('Hand',[(433,121,22,12,14),(448,122,26,13,16),(463,123,30,16,20),(476,124,32,14,19),(482,124,33,12,15)],black,s)
    tube('thumb',[(s*114,37,456),(s*109,45,467),(s*107,48,482),(s*108,47,491),(s*109,46,494)],[7,6.4,5,4,1.9],skin)
    for k,n in enumerate(['index','middle','ring','little']):
        def digit(t):return np.c_[s*(121+4*k+18*t-(28+6*k)*t*t),46-10*k+2*t,470+[40,45,42,36][k]*t]
        t=np.linspace(0,1,17)
        tube(n,digit(t),(5-.94*t)*np.clip(9*(1-t)+.19,0,1),skin)
        tube(n,digit(np.linspace(0,.21,4)),5.45,black)
        if k in [0,2]:tube(n,digit(np.linspace(.28,.38,3)),5.1,gold)
    part='body'
include('jewelry')
include('cargo')
