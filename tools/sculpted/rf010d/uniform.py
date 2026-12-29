include('measure')
include('plaid')
plaid_init()
part='body'
plaid('Body check',block('Shirt'),1,6.3,2)
flap('V neckline',[(-28,17,155),(28,17,155),(34,57,186),(0,81,228),(-34,57,186)],skin)
for s in [-1,1]:
    flap('Collar',[(s*27,29,152),(s*49,44,166),(s*47,56,194),(s*32,57,181)],accent)
    tube('Collar piping',[(s*27,21,154),(s*34,59,184),(s*19,72,204),(0,82,229)],2.15,black)
tube('Button tab',[(0,82,229),(0,88,254)],3,accent)
ball('Top button',(0,86,241),(2.6,1.8,2.6),chrome)
a=np.arange(86)[None,:]*2*pi/86
def bib(z,a,extra=0):
    c=np.cos(a)
    z=z+(np.maximum(0,-c)*19+np.sin(a)**2*41)*g(z-251,54)
    _,d,w,r=interp(block('Bib'),z).transpose(0,2,1)
    noise=(1.15+2.8*g(z-347,32))*(.45*np.sin(a*6-.044*z)+.7*np.cos(.143*z+2.9*np.cos(3*a))+.31*np.cos(.266*z+np.sin(6*a)))
    return np.stack([(w+noise+extra)*np.sin(a),d+(r+noise+extra)*np.cos(a),z],-1)
z=np.linspace(251,474,98)[:,None]
p=bib(z,a)
grid('Chest wader',p,suit)
tube('Top bead',np.vstack((p[0],p[0,0])),2,seam)
tube('Front weld',p[:,0],1.4,seam)
tube('Back weld',p[:,43],1.3,seam)
z=np.linspace(289,350,25)[:,None]
p=bib(z,np.linspace(-.537,.537,30)[None,:],5)
panel('Waterproof pocket',p,suit,.009)
for v in [p[0],p[-1],p[:,0],p[:,-1]]:
    tube('Pocket welded band',v,1.75,seam)
    tube('Seal',v+[0,1.6,0],.56,suit)
p=bib(np.linspace(290,305,9)[:,None],np.linspace(-.54,.54,28)[None,:],9)
panel('Storm flap',p,suit,.005)
tube('Storm edge',p[-1],1,seam)
for s in [-1,1]:
    knots=[(56,87,272),(57,77,242),(59,67,214),(60,52,186),(59,32,174),(58,0,169),(57,-43,173),(54,-65,192),(49,-70,230),(43,-65,264),(42,-60,299)]
    x,d,h=interp(np.c_[np.arange(len(knots)),knots],np.linspace(0,10,67))[:,:,None]
    u=np.linspace(-10,10,8)[None,:]
    p=np.stack([s*(x+u),d-u*.52*np.tanh(d/22),h+.23*u*g(h-173,16)],-1)
    panel('Webbing',p,black,.009)
    for v in [p[:,0],p[:,-1]]:tube('Selvedge',v,1,black)
    for x,d,h in [(58,85,230),(47,-73,246)]:
        t=np.linspace(0,2*pi,38)
        xx=13*np.sign(np.sin(t))*abs(np.sin(t))**.35
        yy=7*np.sign(np.cos(t))*abs(np.cos(t))**.35
        box('Slider',(s*x,d-.9*np.sign(d),h),(12,3,8),black,2,s*np.sign(d)*.46)
        tube('Steel frame',np.c_[s*(x+xx),d+np.sign(d)*(5-xx*.45),h+yy+.16*xx],1.43,chrome)
    part='arms'
    plaid('Sleeve',block('SleeveL' if s==1 else 'SleeveR'),s,4,4)
    plaid('Roll',[(303,119,-5,32,39),(314,121,-3,34,41),(329,126,0,34,35),(338,127,1,30,31)],s,4,2)
    loft('Forearm',[(323,126,0,23,27),(343,130,6,26,28),(363,137,14,23,24),(387,145,22,19,21),(407,151,25,16,19)],skin,s)
    loft('Rubber cuff',[(383,147,19,23,26),(391,149,22,23,26),(409,154,27,20,22),(422,157,30,17,20),(432,158,33,19,21),(444,160,36,16,20)],glove,s,fold=2.5)
    t=np.linspace(0,2*pi,42)
    tube('Rolled rim',np.c_[s*(147+23*np.sin(t)),19+26*np.cos(t),384+0*t],1.45,cuff)
    part='hands'
    loft('Hand',[(428,158,33,16,19),(447,160,37,19,23),(463,162,41,21,26),(478,162,43,19,25),(486,163,44,15,22)],glove,s,.94,.86)
    tube('thumb',[(s*150,49,449),(s*143,57,465),(s*141,62,482),(s*141,61,490),(s*142,60,494)],[10,8,7,6,2.4],glove)
    for j,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,19)
        tube(n,np.c_[s*(160+4*j+15*t-(26+6*j)*t*t),63-13*j-3*t,468+[51,56,53,45][j]*t],(7.1-1.77*t)*np.clip(9*(1-t)+.21,0,1),glove)
    part='legs'
    tab=block('PantsL' if s==1 else 'PantsR')
    z=np.linspace(402,702,112)[:,None]
    x,d,w,r=interp(tab,z[:,0])[:,:,None]
    # Deep diagonal compression folds radiating out of the knees and ankles.
    phase=.093*z+1.84*np.cos(2*a+.021*z)+.8*np.sin(3*a+s)
    fold=(1.6+4.3*g(z-565,52)+6.2*g(z-644,57))*(.71*np.sin(phase)+.33*np.sin(2*phase-.8)+.26*np.cos(5*a+.034*z))
    fold-=14*np.clip((457-z)/55,0,1)
    fold-=5*g(z-574,35)
    p=np.stack([s*(x+(w+fold)*np.sin(a)),d+(r+fold)*np.cos(a),z+0*a],-1)
    grid('Wader leg',p,suit)
    tube('Lateral weld',p[:,21],1.15,seam)
    part='body'

