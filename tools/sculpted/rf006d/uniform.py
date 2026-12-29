include('measure')
part='body'
loft('Sweatshirt',[(h,x,d,w-2,r-3) for h,x,d,w,r in block('Sweat')],plum,fold=3)
loft('Ribbed waist',[(391,0,0,89,73),(400,0,0,92,74),(412,0,0,89,72)],cuff)
loft('Hood',[(130,0,-40,45,23),(143,0,-44,58,34),(169,0,-56,65,42),(193,0,-73,45,27),(213,0,-84,8,10)],plum,fold=4)
flap('Shirt',[(-21,54,156),(21,54,156),(0,72,180)],helmet)
for s in [-1,1]:
    tube('Folded hood',[(0,66,179),(s*25,55,167),(s*49,28,155),(s*55,-12,145),(s*38,-51,142),(0,-67,141)],[4,10,13,15,12,11],plum)
    tube('Drawcord',[(s*16,65,170),(s*15,73,179),(s*16,78,221)],1.7,cuff)
    tube('Ferrule',[(s*16,78,217),(s*16,78,223)],1.75,brass)
    def sheet(z,t,off=0):
        _,d,w,r=interp(block('Vest'),z).transpose(0,2,1)
        edge=.235+.36*np.clip((252-z)/92,0,1)
        a=edge+t*(pi-edge)
        noise=1.4*np.sin(17*a+.033*z)+.9*np.sin(.145*z+3*np.cos(4*a))
        return np.stack([s*(w+noise+off)*np.sin(a),d+(r+noise+off)*np.cos(a),z+0*a],-1)
    z=np.linspace(161,399,86)[:,None];t=np.linspace(0,1,77)[None,:]
    p=sheet(z,t);panel('Vest shell',p,vest)
    for v in [p[:,0,:],p[-1,:,:],p[0,:,:]]:tube('Binding',v,1.6,fold)
    for y in [283,330]:panel('Reflective tape',sheet(np.linspace(y,y+21,12)[:,None],t,1.15),stripe)
    for reverse in [0,1]:
        z=np.linspace(165,284,45)[:,None]
        _,d,w,r=interp(block('Vest'),z).transpose(0,2,1)
        a=np.arcsin((55+np.linspace(-9,9,10)[None,:])/w)
        if reverse:a=pi-a
        e=.235+.36*np.clip((252-z)/92,0,1)
        panel('Reflective sash',sheet(z,(a-e)/(pi-e),1.1),stripe)
    for x,y,d,w,h in [(59,253,65,18,26),(62,354,70,24,31)]:
        box('Gusset',(s*x,d,y),(w,8,h),vest,4,s*.56)
        box('Pocket flap',(s*(x+5),d+8,y-h+7),(w,4,8),vest,2,s*.56)
        ball('Snap',(s*(x+8),d+12,y-h+8),(2,2,2),brass)
        tube('Tuck',[(s*(x+6),d+7,y-h+12),(s*(x+5),d+8,y+h-2)],.7,stit)
    part='arms'
    sleeve=block('SleeveL' if s==1 else 'SleeveR')
    loft('Sleeve',sleeve,plum,s,fold=4)
    for j in range(4):
        a=np.linspace(0,2*pi,45);y=276+13*j+7*np.sin(2*a+.73*j)
        x,d,w,r=interp(sleeve,y)
        tube('Bunched cloth',np.c_[s*(x+w*np.sin(a)),d+r*np.cos(a),y],4.5,plum)
    loft('Wrist ribbing',[(322,126,-6,28,31),(332,128,-3,28,29),(343,130,0,25,26)],cuff,s)
    loft('Forearm',[(326,128,0,21,21),(346,130,1,23,24),(369,137,6,20,23),(402,148,15,15,17),(427,152,21,13,16),(443,153,24,14,17)],skin,s)
    if s==1:
        loft('Watch band',[(409,150,17,17,20),(414,151,18,17,21),(423,152,20,17,20)],dark)
        ball('Chronograph',(165,30,415),(9,12,12),dark)
        ball('Glass',(169,35,415),(6,8,9),fold)
        tube('Hour hand',[(172,41,410),(174,42,415),(169,41,414)],.6,helmet)
    part='hands'
    loft('Hand',[(425,152,21,13,15),(441,153,25,18,20),(456,154,28,18,21),(470,155,29,16,21),(476,156,30,12,16)],skin,s)
    for k,name in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,15)
        tube(name,np.c_[s*(153+4*k+(13+k)*t-(29+4*k)*t*t),45-10*k+3*t,462+[42,47,44,37][k]*t],(5.5-.97*t)*np.clip(7*(1-t)+.17,0,1),skin)
    tube('thumb',[(s*145,38,443),(s*139,47,456),(s*135,51,474),(s*132,50,482),(s*132,49,485)],[8,7,5.5,5,2],skin)
    part='body'
loft('Trouser seat',[(386,0,0,80,59),(424,0,0,90,66),(457,0,1,94,68),(479,0,1,75,59),(491,0,0,36,40)],navy,fold=2)
tube('Fly',[(0,69,403),(0,71,458),(12,67,469)],1.1,stit)
for s in [-1,1]:
    box('Back pocket',(s*46,-68,434),(25,6,23),navy,3,-s*.3)
    part='legs'
    loft('Cargo trouser',block('PantsL' if s==1 else 'PantsR'),navy,s,.93,5.2)
    box('Utility pocket',(s*93,19,517),(16,34,44),navy,5,s*.29)
    box('Utility flap',(s*96,20,483),(17,36,12),fold,4,s*.29)
    ball('Stud',(s*89,57,486),(2.4,2,2.4),brass)
    box('Kneepad',(s*68,53,621),(26,10,38),fold,9)
    box('Kneepad insert',(s*68,61,621),(23,6,34),dark,5)
    a=np.linspace(0,2*pi,48)
    tube('Reinforcement',np.c_[s*(68+24*np.sign(np.sin(a))*abs(np.sin(a))**.54),64+0*a,621+34*np.sign(np.cos(a))*abs(np.cos(a))**.54],.75,stit)
    part='body'


