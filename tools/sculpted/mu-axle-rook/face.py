include('pigment')
part='neck'
loft('Neck',[(78,0,-4,30,34),(102,0,-5,37,43),(123,0,-4,42,53),(140,0,-1,58,59),(158,0,1,86,57),(188,0,2,94,60)],skin)
part='head'
a=np.arange(332)[None,:]*pi/166
y=np.linspace(20,111,252)[:,None]
w,f,b=interp([(20,2,0,-5),(22,12,14,-20),(27,21,22,-32),(33,28,30,-41),(41,33,37,-49),(49,35,40,-53),(57,36,39,-54),(65,36,42,-53),(73,37,42,-49),(82,38,42,-43),(91,37,43,-30),(100,32,44,-13),(106,24,43,8),(111,7,34,25)],y[:,0])[:,:,None]
x=w*np.sin(a);q=abs(x);c=np.cos(a)
def B(cx,cy,rx,ry):return g(q-cx,rx)*g(y-cy,ry)
m=4*B(21,62,10,8)+6.5*B(14,46,12,5)-4*B(14,53,10,4)+2.2*B(14,53,5,2.3)
m+=8*B(0,56,5,9)+11*B(0,63,6,4.4)+5.6*B(7,64,3.8,3)-2*B(6,66,2,1)
m+=5*B(0,77,17,7)+2.5*B(0,84,10,2.8)-2*g(y-80-.009*q*q,1)*g(q,14)
m+=5*B(0,98,13,7)-1.7*B(0,89,10,2)+3*B(26,86,9,11)
m-=1.5*B(4,43,1,5)+.53*B(0,37,22,1)
d=(f+b)/2+(f-b)*c/2+m*np.clip(c*2,0,1)
head=grid('Power jaw',np.stack([x,d,y+0*x],-1),face)
mix=np.clip((c-.09)/.44,0,1)*np.clip((y-31)/6,0,1)
colors=np.array(face.diffuse_color[:3])*(1-mix[...,None])+project(x,np.minimum(y,108-.013*x*x))*mix[...,None]
# Three racing stripes on the curved scalp, continuing down the back of his skull.
mark=((q<4.4)|((q>12)&(q<20)))&(((y<34)&(c>=0))|((c<0)&(y<98)))
paint(head,np.where(mark[...,None],np.array(ink.diffuse_color[:3]),colors))
for s in [-1,1]:
    ball('Ear',(s*37,-6,75),(6.6,10,13),skin)
    ball('Concha',(s*39,1,74),(3.5,4,7),shade)
    t=np.linspace(-2.3,2.5,20)
    tube('Helix',np.c_[s*(39+4*np.cos(t)),2+2*np.cos(t),74+10*np.sin(t)],1.48,skin)
    ball('Catchlight',(s*15,36,52.5),(.31,.32,.31),metal)

