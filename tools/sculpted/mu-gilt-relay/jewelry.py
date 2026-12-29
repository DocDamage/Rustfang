# The earcups tilt forward around the collarbone.
a=np.linspace(-2.32,2.32,58)
p=np.c_[48*np.sin(a),-47*np.cos(a),150+9*(1-np.cos(a))]
q=np.array([[0,0,-9],[0,0,9]])
ribbon('Monitor band',p[:,None,:]+q[None,:,:],black,.012)
for side in [-1,1]:tube('Headband piping',p+[0,0,side*9],1.45,gold)
box('Brand plate',(0,-48,150),(13,2,4.4),gold,1)
a=np.linspace(0,2*pi,51)
for s in [-1,1]:
    axis=np.array([s*.75,.66,0])
    mid=np.array([s*31,41,168])
    def ring(t,r):return mid+axis*t+np.c_[.66*r*np.sin(a),-s*.75*r*np.sin(a),r*np.cos(a)]
    for label,x,w,r,m in [('Cushion',-8,8,19,pad),('Driver',1,6,21,black),('Enamel',8,4,19,gold),('Cover',12,3,16,black)]:
        grid(label,np.array([ring(x+w*sin(u),r*(.82+.18*cos(u))) for u in np.linspace(-1.54,1.54,12)]),m)
    tube('Earcup rim',ring(15,13),1,gold)
    ball('Medallion',mid+axis*15,(3,3,3),gold)
    for j in range(10):
        ball('Neck chain',(s*1.57*j,38-.03*j*j,174-.07*j*j),(1.3,1.28,1.34),edge)
# Raised winged radio mast embroidery follows the rounded back panel.
def logo(points):
    x,y=np.array(points).T
    _,d,w,r=interp(block('Moto'),y)
    return np.c_[x,d-r*np.sqrt(np.clip(1-(x/w)**2,0,1))-2.6,y]
for s in [-1,1]:
    for j in range(4):
        x=np.linspace(15+2*j,55-5*j,12)
        t=np.linspace(0,1,len(x))
        y=219+8*j-14*t*t+3*np.sin(t*pi)
        tube('Wing',logo(np.c_[s*x,y]),.56+3.1*np.sin(t*pi)**.78,edge)
    tube('Mast',logo([(0,221),(s*9,245),(s*19,279),(0,277)]),1.75,gold)
    for j in range(3):
        tube('Girder',logo([(0,231+j*16),(s*(8+j*4),244+j*15)]),1.33,edge)
    tube('Bolt',logo([(s*25,190),(s*15,202),(s*20,202),(s*11,210)]),1.61,gold)
tube('Aerial',logo([(0,217),(0,276)]),1.55,gold)
a=np.linspace(0,2*pi,36)
tube('Broadcast',logo(np.c_[7*np.sin(a),217+7*np.cos(a)]),2,edge)

