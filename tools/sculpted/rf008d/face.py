include('pigment')
part='neck'
loft('Neck',[(104,0,-1,22,24),(124,0,-4,23,25),(143,0,-7,23,27),(164,0,-6,27,30),(181,0,2,32,39)],skin)
part='head'
y=np.linspace(34,140,252)[:,None];a=np.arange(332)[None,:]*pi/166
# Contour measurements taken at the temples, orbits, cheek arch, parting of lips and chin.
w,f,b=interp([(34,7,8,-11),(49,25,31,-33),(62,33,42,-42),(79,35,44,-44),(88,35,42,-43),(98,36,44,-38),(105,35,44,-31),(115,32,43,-22),(124,28,42,-13),(132,20,43,3),(137,13,42,24),(140,4,38,32)],y[:,0])[:,:,None]
x=np.sin(a)*w;c=np.cos(a);q=abs(x)
def B(px,py,rx,ry):return g(q-px,rx)*g(y-py,ry)
d=(f+b)/2+c*(f-b)/2
offset=4*B(19,98,10,9)+3.4*B(16,80,11,5)-3.2*B(16,88,11,5)+3*B(16,89,6.8,2.8)
offset+=7*B(0,95,4,10)+8*B(0,104,5.6,4.4)+5*B(6,105,3,3)-2.1*B(5,107,2.3,1.25)
offset+=2.7*B(0,117,16,8)+1.8*B(3,116,7,1.8)+2.2*B(0,121,9,2.1)-1.5*g(y-119+.008*q*q,.72)*g(q,13)
offset-=1.4*B(14,117,2,2.5)+1.3*B(0,125,10,2)
offset+=3*B(0,133,10,4)
d+=offset*np.clip(c*2,0,1)
head=grid('Tapered jaw',np.stack([x,d,y+0*x],-1),face)
blend=np.clip((c-.15)/.27,0,1)*np.clip((y-39)/12,0,1)
paint(head,np.array(face.diffuse_color[:3])*(1-blend[...,None])+project(x,np.minimum(y,138-.013*x*x))*blend[...,None])
for s in [-1,1]:
    ball('Ear',(s*36,-6,102),(6,9,12),skin)
    ball('Concha',(s*38,1,103),(3,3.5,6),ear)
    t=np.linspace(-2.1,2.45,24)
    tube('Ear rim',np.c_[s*(37+4*np.cos(t)),1+np.cos(t),101+9*np.sin(t)],1.25,skin)
    t=np.linspace(0,2*pi,28)
    ball('Stud',(s*35,2,112),(1.55,1.5,1.5),silver)
    tube('Earring',np.c_[s*(35+2.5*np.cos(t)),2+2.3*np.cos(t),118+6*np.sin(t)],.51,silver)
    ball('Earring drop',(s*35,2,124),(1.55,1.6,2.25),silver)
    ball('Catchlight',(s*16,39,88.6),(.41,.35,.37),silver)
    t=np.linspace(0,1,17)
    for j in range(4):
        tube('Brow strand',np.c_[s*(7+18*t),46-14*t**1.93,80-3.5*np.sin(t*pi)+j*.4],.2*(1-t)+.05,plum[4])

