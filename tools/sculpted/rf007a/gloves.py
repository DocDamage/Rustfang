"""Left and right gardening gauntlets. Print locations follow the curved panels."""
def gardening_gloves():
    global part
    entry=part
    skin_arm=globals().get("skin") or mat('Ochre','CE9165')
    cotton=mat('Seed cotton','D2BEA0',.84)
    suede=mat('Palm leather','75614B',.86)
    leaf=mat('Olive leaf','687046',.82)
    rose=mat('Roses','B4695A',.8)
    cord=mat('Piping','615738',.69)
    def print_panel(rows,design):
        yy=np.linspace(rows[0][0],rows[-1][0],80)
        cx,d,w,h=interp(rows,yy)[:,:,None]
        y=yy[:,None]
        a=np.arange(104)[None,:]*2*pi/104
        r=.48*np.sin(7*a+.1*y)+.57*np.cos(11*a-.19*y)
        p=np.stack([side*(cx+(w+r)*np.sin(a)),d+(h+r)*np.cos(a),y+.35*r],-1)
        ob=net('Palm',p,cotton)
        for m in [leaf,rose,suede]:ob.data.materials.append(m)
        u=np.where(a>pi,a-2*pi,a)*21
        ids=np.zeros((80,104),int)
        if rows[0][0]>425:ids[(np.sin(a+.41)<-.53)&(y>451)]=3
        for dx,dy in design:
            x=u-dx;v=y-dy
            dist=x*x+v*v
            ids[dist<(2.7+.67*np.sin(5*np.arctan2(v,x)))**2]=2
            for sign in [-1,1]:
                px=x-3.8*sign;py=v-3.8
                ids[((px+sign*py)/4.4)**2+((px-sign*py)/2.2)**2<1]=1
            ids[(abs(x+.8*np.sin(v*.38))<.77)&(v>2)&(v<8)]=1
        ob.data.polygons.foreach_set('material_index',np.r_[ids[:-1].ravel(),0,0].astype('i'))
        return p
    for side in (1,-1):
        part='arm'
        loft('Arm',[(337,133*side,10,24,30),(356,136*side,11,23,28),(378,143*side,15,21,24),(403,150*side,22,17,20),(420,153*side,26,15,18),(435,155*side,28,14,16)],skin_arm)
        p=print_panel([(414,153,25,20,23),(419,153,25,20,23),(432,155,28,17,20),(435,155,28,18,20),(439,155,28,16,18),(443,156,29,17,19)],[(k,420+(k%3)) for k in range(-62,61,15)])
        for row in (0,74):tube('Cuff',np.vstack((p[row],p[row,0])),1.27,cord,6)
        part='hands'
        print_panel([(436,155,28,16,18),(443,156,29,17,19),(450,157,31,20,22),(467,161,34,21,26),(477,163,34,20,27),(484,164,33,17,23)], [(-8,448),(6,443),(20,449),(35,445),(54,449),(-12,462),(3,460),(16,466),(31,460),(48,465)])
        for k,(name,d,L) in enumerate(zip(['index','middle','ring','little'],[53,40,27,14],[39,44,42,33])):
            pts=np.array([(side*(157+5*k+10*t-25*t*t),d-5*t,478+L*t) for t in np.linspace(0,1,16)])
            rad=np.interp(np.arange(16),[0,4,8,11,14,15],[7.7,6.95,6.5,6.7,5,2.2])
            tube(name,pts,rad,cotton,14)
            tube(name,pts[4:]-[side*2.3,1,0],rad[4:]*.8,suede,12)
            tube(name,pts[2:-1]+np.array([0,1,0])*rad[2:-1,None],.67,cord,6)
        tube('thumb',[(side*x,d,y) for x,d,y in [(149,42,454),(145,46,461),(143,48,468),(141,50,482),(140,49,490),(140,49,495)]],[11,10,8,7.5,6.9,3],cotton,14)
        tube('thumb',[(side*138,48,469),(side*137,50,481),(side*136,49,491)],[5,5,3],suede,10)
    part=entry
gardening_gloves()
