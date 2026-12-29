part='boots'
for s in [-1,1]:
    rows=[(742,85,-15,22,30),(750,85,-14,26,34),(766,85,-14,26,35),(790,85,-9,24,38),(806,87,-4,25,45),(815,90,8,26,57),(823,93,19,29,70),(835,95,22,30,74),(844,95,22,30,74)]
    loft('Shaft',rows,work,s,.8)
    loft('Boot strap',[(755,85,-14,26,36),(761,85,-14,28,37),(770,85,-14,27,36)],black,s,.82)
    loft('Welt',[(837,95,22,30,74),(843,95,22,32,76),(850,95,22,32,76)],pad,s,.79)
    box('Tongue',(s*85,20,770),(15,5,27),pad,3)
    for j in range(9):
        box('Sole',(s*(86+2*j),-43+16*j,852),(22 if j in [0,8] else 27,8,6),black,2)
    for j in range(6):
        y=767+8*j
        for u in [-1,1]:
            t=np.linspace(0,1,9)
            x,d,w,r=interp(rows,y+8*t)
            q=u*(1-2*t)*15
            line=d+r*(1-abs(q/w)**2.5)**.4+2+2*u
            tube('Lacing',np.c_[s*(x+q),line,y+8*t],1.4,gold)
            ball('Eyelet',(s*(x[0]+q[0]),line[0],y),(2.8,2.5,2.5),steel)
    t=np.linspace(-1.2,1.2,39)
    tube('Toe seam',np.c_[s*(94+29*np.sin(t)),18+70*np.cos(t),824+10*t*t],1,stitch)
