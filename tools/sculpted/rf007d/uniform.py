include('measure')
include('plaid')
plaid_init()
part='body'
plaid('Shirt',[(h,x,d+2,w-3,r-4) for h,x,d,w,r in block('Shirt')],1,6,2.5)
loft('Collar opening',[(139,0,2,41,46),(157,0,4,42,67),(166,0,4,40,70)],skin)
flap('Undershirt',[(-37,74,161),(37,74,161),(0,105,229)],undershirt)
def bib(z,a,off=0):
    _,d,w,r=interp(block('Bib'),z).transpose(0,2,1)
    return np.stack([(w+off)*np.sin(a),d+(r+off)*np.cos(a),z+0*a],-1)
for back in [False,True]:
    z=np.linspace(225,362,44)[:,None]
    lim=.53+.96*((z-225)/137)**1.5
    a=np.linspace(-1,1,55)[None,:]*lim+pi*back
    p=bib(z,a)
    panel('Bib',p,denim,.005)
    for v in [p[0],p[:,0],p[:,-1],p[:,27]]:
        tube('Bib seam',v,1.16,stitch)
z=np.linspace(259,328,23)[:,None];a=np.linspace(-.485,.485,33)[None,:]
p=bib(z,a,5)
panel('Front pocket',p,wash,.007)
for v in [p[0],p[-1],p[:,0],p[:,-1],p[:,9],p[:,23]]:tube('Pocket hem',v,1.1,stitch)
for s in [-1,1]:
    flap('Folded collar',[(s*39,43,144),(s*62,57,155),(s*71,74,184),(s*44,76,171),(s*28,89,199)],mat('Moss','4B4B31'))
    tube('Neck piping',[(s*37,57,150),(s*39,77,170),(s*15,94,204),(0,104,225)],2,sole)
    strap=np.array([(56,96,229),(61,89,209),(69,75,182),(76,55,164),(79,17,154),(76,-19,153),(66,-60,167),(54,-81,196),(35,-87,228)])
    p=strap[:,None,:]+np.array([[-11,0,0],[11,0,0]])[None,:,:]
    p[:,:,0]*=s
    panel('Strap',p,wash,.008)
    for v in [p[:,0],p[:,-1]]:tube('Strap edge',v,1,stitch)
    for x,d,y in [(59,93,215),(68,80,185)]:
        tube('Buckle',[(s*(x+i),d+j*.5,y-j) for i,j in [(-13,-4),(13,-4),(13,4),(-13,4),(-13,-4)]],1.6,brass)
    ball('Bib button',(s*56,98,231),(7,4,7),brass)
    ball('Rivet',(s*50,109,263),(2.6,3,3),brass)
loft('Belt',[(353,0,21,112,97),(361,0,21,115,99),(376,0,18,113,98)],wash)
loft('Seat',[(370,0,18,110,92),(397,0,15,115,94),(435,0,11,117,94),(458,0,8,110,90),(485,0,7,80,76),(497,0,5,36,45)],denim,fold=2)
tube('Fly',[(0,118,374),(0,112,405),(0,108,450),(8,97,464)],1.35,stitch)
for s in [-1,1]:
    box('Belt loop',(s*68,99,366),(4,5,15),wash,1,s*.51)
    ball('Button',(s*101,62,365),(4,4,4),brass)
    tube('Slash pocket',[(s*76,96,378),(s*90,91,401),(s*108,77,424),(s*115,55,433)],2,stitch)
    box('Rear pocket',(s*60,-85,427),(33,7,35),wash,5)
    tube('Rear seam',[(s*(60+x),-93,427+y) for x,y in [(-31,-32),(31,-32),(31,28),(0,34),(-31,28),(-31,-32)]],1.2,stitch)
    part='legs'
    loft('Cargo trouser',block('PantsL' if s==1 else 'PantsR'),denim,s,.88,7)
    box('Bellows pocket',(s*104,19,535),(21,46,50),wash,8,s*.29)
    box('Tool flap',(s*109,19,497),(21,48,14),denim,4,s*.29)
    for u in [-1,1]:
        ball('Press stud',(s*(117-10*u),19+39*u,503),(4,4,4),brass)
    tube('Gusset fold',[(s*115,66,512),(s*113,68,552),(s*113,62,582)],1.4,stitch)
    for j in range(3):
        a=np.linspace(0,2*pi,43)
        y=663+15*j+7*np.sin(3*a+j*1.63)
        tube('Bunched ankle',np.c_[s*(69+(52-j)*np.sin(a)),-14+(57-j*2)*np.cos(a),y],5,denim)
    part='arms'
    tab=block('SleeveL' if s==1 else 'SleeveR')
    plaid('Sleeve',tab,s,5,4)
    p=plaid('Folded cuff',[(303,146,-6,35,42),(310,147,-5,39,45),(330,150,-4,39,44),(341,151,-3,35,39)],s,5,1)
    for v in (p[2],p[-2]):tube('Cuff welt',v,2,stitch)
    loft('Forearm',[(332,151,-4,29,32),(350,153,1,31,33),(376,160,11,27,30),(406,169,23,21,24),(428,172,30,18,22),(443,172,36,18,22)],skin,s)
    if s==1:
        loft('Leather strap',[(410,170,26,23,26),(417,171,28,24,28),(425,172,30,22,26)],dark)
        ball('Field watch',(185,47,419),(13,10,14),metal)
        ball('Dial',(188,51,419),(11,8,11),dark)
        tube('Hands',[(189,59,413),(190,60,419),(186,60,418)],.81,stitch)
    part='hands'
    loft('Hand',[(419,172,29,17,20),(437,173,35,20,24),(453,174,39,22,28),(473,177,43,19,27),(481,178,43,15,22)],skin,s)
    for j,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,21)
        tube(n,np.c_[s*(170+5*j+24*t-(44+6*j)*t*t),63-13*j-3*t,464+[54,61,56,46][j]*t],(7-1.88*t)*np.clip(11*(1-t)+.23,0,1),skin)
    tube('thumb',[(s*161,47,440),(s*150,57,454),(s*145,63,471),(s*140,64,488),(s*138,64,493)],[11,10,9,7,4],skin)
    part='body'


