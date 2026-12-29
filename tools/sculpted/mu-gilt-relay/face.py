include('pigment')
part='neck'
loft('Neck',[(95,0,-7,24,25),(119,0,-8,24,26),(136,0,-11,23,28),(157,0,-9,26,31),(178,0,-6,40,37),(192,0,-2,55,43)],skin)
part='head'
a=np.arange(332)[None,:]*pi/166
y=np.linspace(31,126,252)[:,None]
# Left-facing profile depth is measured from column 1113.
w,f,b=interp([(31,12,15,-22),(41,23,29,-34),(52,31,40,-43),(66,34,44,-48),(76,35,42,-46),(85,36,46,-42),(93,35,46,-36),(103,32,48,-28),(113,29,46,-13),(120,24,47,8),(124,15,46,22),(126,5,41,34)],y[:,0])[:,:,None]
x=w*np.sin(a);q=abs(x);c=np.cos(a)
def B(cx,cy,rx,ry):return g(q-cx,rx)*g(y-cy,ry)
shape=4.6*B(23,86,10,7)+4*B(16,68,9,4)-4*B(16,78,12,5)+3*B(16,78,7,3)
shape+=6*B(0,84,4,10)+7.3*B(0,90,5.9,4.4)+6*B(6,91,3.5,2.8)-2*B(5,93,2,1)
shape+=4.5*B(0,102,13,7)+2.8*B(4,100,6,2.5)+3.5*B(0,105,9,2)-2.3*g(y-103-.008*q*q,.87)*g(q,13)
shape+=4*B(0,118,10,5)-1.6*B(0,111,10,2)-2*B(14,104,3,3)
d=(f+b)/2+(f-b)*c/2+shape*np.clip(c*2,0,1)
head=grid('Heart jaw',np.stack([x,d,y+0*x],-1),face)
mix=np.clip((c-.12)/.36,0,1)*np.clip((y-36)/12,0,1)
paint(head,np.array(face.diffuse_color[:3])*(1-mix[...,None])+project(x,np.minimum(y,124-.011*x*x))*mix[...,None])
for s in [-1,1]:
    ball('Auricle',(s*35,-5,101),(6,10,13),skin)
    ball('Concha',(s*37,2,101),(3,3.5,7),ear)
    t=np.linspace(-2.3,2.35,19)
    tube('Ear edge',np.c_[s*(37+3.5*np.cos(t)),3+2*np.cos(t),100+9*np.sin(t)],1.45,skin)
    t=np.linspace(0,2*pi,44)
    tube('Creole',np.c_[s*(35+9.6*np.cos(t)),1+11*np.cos(t),131+17.8*np.sin(t)],1.05,gold)
    ball('Stud',(s*35,0,113),(2.35,2,2.4),gold)
    # The amber tint and eye detail are baked from the portrait. Metal frames stand proud of the face.
    xx=17+14*np.cos(t)
    tube('Rim',np.c_[s*xx,49-.017*xx*xx,78+9.5*np.sin(t)-.11*(xx-17)],.98,gold)
    tube('Temple',[(s*31,33,76),(s*35,27,74),(s*38,8,78),(s*38,-6,86),(s*38,-10,93)],1.2,black)
    ball('Hinge',(s*33,30,75),(2,2,1.75),gold)
    t=np.linspace(0,1,18)
    for j in range(5):
        tube('Brow strand',np.c_[s*(7+19*t),47-14*t*t,67-3.6*np.sin(3*t)+j*.36],.18*(1-t)+.045,brown)
tube('Bridge',[(-4,49,77),(-2,50,75),(2,50,75),(4,49,77)],1,gold)

