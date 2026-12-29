def star(x,d,h,theta,r,patch=True):
    def pos(u,v,q):
        slope=(.37*v-.24*u*u)*r if abs(theta)>1 else 0
        return [x+r*u*cos(theta)+(q+slope)*sin(theta),d-r*u*sin(theta)+(q+slope)*cos(theta),h+r*v]
    if patch:
        for size,q,m in [(1,0,welt),(.92,1.7,white)]:
            flap('Roundel',[pos(size*sin(t),size*cos(t),q) for t in np.arange(32)*pi/16],m)
    for k in range(3):
        a=k*pi/3
        flap('Medical emblem',[pos(u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),3+k*.12) for u,v in [(-.16,-.77),(.16,-.77),(.16,.77),(-.16,.77)]],blue if patch else white)
    tube('Staff',[pos(0,-.62,4),pos(0,.58,4)],1,white if patch else blue)
    tube('Serpent',[pos(.12*sin(t*3*pi),.84*t-.42,5) for t in np.linspace(0,1,24)],.6,white if patch else blue)
part='torso'
star(46,58,222,.56,16)
part='waist'
box('Medic pack',(-88,55,419),(32,20,38),leather,9,-.37)
box('Medic pocket',(-91,71,418),(28,12,35),pouch,8,-.37)
a=np.linspace(0,2*pi,65)
sp=lambda v:np.sign(v)*abs(v)**.39
tube('Red binding',np.stack([-92+24*sp(np.sin(a)),81+9*sp(np.sin(a)),418+32*sp(np.cos(a))],-1),1.7,zipper)
box('Red zipper',(-92,82,401),(22,2,2),zipper,1,-.37)
box('Pull tab',(-65,88,408),(2,2,5),metal)
star(-93,83,424,-.37,17,False)
for s in [-1,1]:
    part='arms'
    star(109*s,6,228,1.30*s,16)
    if s==1:
        loft('Watch strap',[(418,144,20,17,21),(431,147,23,17,21)],rubber)
        ball('Watch case',(157,35,424),(11,6,13),metal)
        ball('Watch dial',(157,40,424),(10,4,11),leather)
        tube('Clock hands',[(153,45,417),(157,45,424),(153,45,426)],.65,white)
    loft('Glove cuff',[(431,146,23,14,18),(436,147,25,15,19),(441,148,26,14,17),(450,148,27,15,18)],nitrile,s,1,1)
    part='hands'
    loft('Hand',[(436,146,24,13,17),(452,148,28,14,18),(464,150,31,17,21),(477,151,34,17,22),(485,152,35,13,19),(490,152,36,8,17)],nitrile,s,.92,.84)
    for k,n in enumerate(['index','middle','ring','little']):
        t=np.linspace(0,1,15)
        length=[42,48,46,37][k]
        p=np.stack([s*(151+3*k+(8+3*k)*t-(19+4*k)*t*t),50-10*k+5*t-3*t*t,479+t*length],-1)
        tube(n,p,np.interp(t,[0,.31,.5,.6,.82,.92,1],[5.9,5.6,5,5.1,4.4,4,1.6]),nitrile)
    tube('thumb',path([(s*141,43,464),(s*135,47,476),(s*133,53,484),(s*133,53,494),(s*135,53,500)],16),
        np.interp(np.linspace(0,1,16),[0,.55,.87,1],[8,6.5,5.8,2]),nitrile)
    part='boots'
    loft('Workshoe',[(793,80,1,23,29),(810,81,1,26,33),(827,82,7,26,43),(840,85,21,28,59),(852,89,28,31,69),(868,90,30,33,72)],pouch,s,.74)
    loft('Foam band',[(859,90,29,33,73),(869,90,29,34,74),(873,90,29,33,73)],metal,s,.69)
    loft('Traction sole',[(869,90,29,34,74),(875,90,29,34,74),(880,90,29,32,73)],rubber,s,.69)
    for j in range(4):
        for a in [-1,1]:
            tube('Lace',[(s*85+a*15,45+8*j,816+6*j),(s*85,55+8*j,818+6*j),(s*85-a*15,51+8*j,822+6*j)],1.54,metal)
            ball('Eyelet',(s*85+a*15,45+8*j,816+6*j),(2,2,2),rubber)
    for j in range(3):
        flap('Foot reinforcement',[(s*(108+x),d+j*11,z) for x,d,z in [(0,-1,823),(1,7,823),(13,41,859),(13,30,859)]],leather)
