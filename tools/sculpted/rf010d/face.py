include('pigment')
part='neck'
loft('Neck',[(115,0,-11,25,28),(137,0,-9,27,30),(151,0,-8,28,30),(172,0,-3,34,39),(184,0,4,42,47)],skin)
part='head'
a=np.arange(332)[None,:]*pi/166
y=np.linspace(36,146,252)[:,None]
# Profile measurements at the brow, malar, mouth and mental prominence.
w,f,b=interp([(36,13,13,-13),(49,29,31,-35),(61,34,39,-41),(75,37,44,-45),(86,38,43,-45),(95,39,45,-44),(102,39,47,-39),(110,38,46,-34),(119,34,47,-24),(128,30,48,-10),(137,23,49,8),(143,14,45,22),(146,4,37,31)],y[:,0])[:,:,None]
x=w*np.sin(a);q=abs(x);c=np.cos(a)
def B(cx,cy,rx,ry):return g(q-cx,rx)*g(y-cy,ry)
d=(f+b)/2+(f-b)*c/2
m=5*B(22,100,12,8)+4*B(16,80,12,6)-3.7*B(16,89,11,4)+3.4*B(16,90,6,2.5)
m+=5*B(0,94,5,9)+8*B(0,101,7.1,5)+6.5*B(8,102,4,3.5)-2.7*B(6,104,2,1)
m+=5.4*B(0,116,16,8)+2.7*B(4,114,8,2.6)+3.9*B(0,121,10,2.5)-3.3*g(y-118+.008*q*q,.9)*g(q,16)
m+=4.8*B(0,134,12,6)-1.7*B(0,127,10,2)-2*B(18,116,3,4)
m-=1.3*g(q-11-.54*(y-104),1.4)*g(y-111,7)
d+=m*np.clip(c*2,0,1)
head=grid('Rounded jaw',np.stack([x,d,y+0*x],-1),face)
weight=np.clip((c-.1)/.4,0,1)*np.clip((y-49)/12,0,1)
paint(head,np.array(face.diffuse_color[:3])*(1-weight[...,None])+project(x,np.minimum(y,143-.011*x*x))*weight[...,None])
for s in [-1,1]:
    ball('Ear',(s*39,-4,111),(6,10,12),skin)
    ball('Concha',(s*41,4,111),(3,3,7),ear)
    t=np.linspace(-2.25,2.4,22)
    tube('Helix',np.c_[s*(41+4*np.cos(t)),3+2*np.cos(t),110+9*np.sin(t)],1.5,skin)
    t=np.linspace(0,2*pi,36)
    tube('Hoop',np.c_[s*(39+7*np.cos(t)),-1+6*np.cos(t),135+12*np.sin(t)],1.7,gold)
    ball('Ear stud',(s*39,0,122),(2.3,2.3,2.5),gold)
    ball('Catchlight',(s*17,39,89.4),(.42,.5,.41),chrome)
    t=np.linspace(0,1,18)
    for j in range(5):
        tube('Brow strand',np.c_[s*(7+19*t),48-15*t**1.8,77-3.3*np.sin(3.2*t)+.33*j],.15*(1-t)+.036,curl[2])

