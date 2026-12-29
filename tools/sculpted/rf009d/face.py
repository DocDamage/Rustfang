include('pigment')
part='neck'
loft('Throat',[(95,0,-7,21,23),(117,0,-7,24,27),(135,0,-9,26,28),(152,0,-7,29,32),(173,0,0,34,46)],skin)
part='head'
a=np.arange(332)[None,:]*pi/166;y=np.linspace(28,126,252)[:,None]
# Relative to x=680 on the right-facing profile.
w,f,b=interp([(28,15,16,-18),(39,27,29,-30),(51,31,39,-39),(63,32,42,-42),(72,33,43,-43),(79,33,40,-42),(87,34,44,-39),(96,32,44,-36),(105,30,45,-26),(114,28,43,-9),(118,24,44,5),(124,15,43,26),(126,4,39,32)],y[:,0])[:,:,None]
x=w*np.sin(a);q=abs(x);c=np.cos(a)
def B(cx,cy,rx,ry):return g(q-cx,rx)*g(y-cy,ry)
shape=4*B(21,87,10,7)+4*B(13,70,11,4)-3.4*B(14,76,10,4)+3*B(14,77,5.7,2.6)
shape+=7.5*B(0,84,4.6,10)+8.6*B(0,92,6,4.4)+5.3*B(6,93,3.2,3)-2.3*B(5,95,2,1.2)
shape+=2.5*B(0,102,12,6)+1.8*B(4,102,6,2)+2*B(0,106,8,2)-2.2*g(y-104+.006*q*q,1)*g(q,14)
shape+=4*B(0,117,13,5)-2*B(0,110,10,2)-2*B(16,103,3,3)
d=(f+b)/2+(f-b)*c/2+shape*np.clip(2*c,0,1)
head=grid('Square jaw',np.stack([x,d,y+0*x],-1),face)
mix=np.clip((c-.12)/.32,0,1)*np.clip((y-37)/12,0,1)
paint(head,np.array(face.diffuse_color[:3])*(1-mix[...,None])+project(x,np.minimum(y,125-.013*x*x))*mix[...,None])
for s in (-1,1):
    ball('Pinna',(s*34,0,93),(6,9,12),skin)
    ball('Concha',(s*36,6,94),(3,3,6),ear)
    t=np.linspace(-2.4,2.4,21)
    tube('Ear edge',np.c_[s*(36+4*np.cos(t)),6+2*np.cos(t),92+9*np.sin(t)],1.4,skin)
    ball('Catchlight',(s*14,39,76.4),(.32,.3,.3),silver)
    t=np.linspace(0,1,17)
    for i in range(5):
        tube('Brow strand',np.c_[s*(6+18*t),47-13*t**1.9,70-1.8*np.sin(3.3*t)+i*.34],.17*(1-t)+.035,inks[3])

