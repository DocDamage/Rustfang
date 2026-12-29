include('pigment')
part='neck'
loft('Neck',[(89,0,1,25,28),(124,0,-2,27,31),(151,0,-3,31,36),(174,0,-3,48,45)],skin)
part='head'
# rows measured against right-facing profile relative to x=670
a=np.arange(332)[None,:]*pi/166
y=np.linspace(29,139,252)[:,None]
w,f,b=interp([(29,14,20,-22),(42,29,40,-34),(54,32,46,-40),(66,32,48,-42),(74,31,45,-42),(85,32,47,-40),(93,31,46,-37),(103,31,49,-30),(114,29,54,-22),(125,26,58,1),(133,18,54,19),(139,5,43,34)],y[:,0])[:,:,None]
x=w*np.sin(a);c=np.cos(a);q=abs(x)
d=(f+b)/2+(f-b)/2*c
def bell(cx,cy,rx,ry):return g(q-cx,rx)*g(y-cy,ry)
rel=4*bell(20,85,11,8)+4*bell(14,69,11,3)-3*bell(14,75,10,4)+3*bell(14,75,6,2.5)
rel+=9*bell(0,81,4,13)+10*bell(0,88,6,5)+8*bell(6,90,3.5,3)-2*bell(5,92,2,1)
rel+=7*bell(0,101,16,6)-4*bell(0,105,12,1)+4*bell(0,107,11,2)+8*bell(0,125,23,13)
rel+=np.clip((y-96)/17,0,1)*(.6*np.sin(a*56+.34*y)+.45*np.cos(a*82-.15*y))
d+=rel*np.clip(c*2,0,1)
head=grid('Weathered jaw',np.stack([x,d,y+0*x],-1),face)
blend=np.clip((c-.08)/.38,0,1)*np.clip((y-44)/8,0,1)
under=np.where(((y>101)|(q>28))[...,None],hair[0].diffuse_color[:3],face.diffuse_color[:3])
paint(head,under*(1-blend[...,None])+project(x,np.minimum(135-.008*x*x,y))*blend[...,None])
for s in [-1,1]:
    ball('Auricle',(s*32,4,88),(6,9,13),skin)
    ball('Concha',(s*34,10,87),(3,3.5,7),hair[1])
    t=np.linspace(-2,2.6,19)
    tube('helix',np.c_[s*(33+4*np.cos(t)),9+2*np.cos(t),88+10*np.sin(t)],1.2,skin)
    t=np.linspace(0,1,16)
    for j in range(5):
        xx=5+19*t
        tube('Brow strand',np.c_[s*xx,52-13*t**1.9,69-2*np.sin(t*3.7)+j*.5],.17*(1-t)+.055,hair[j%2])
    for j in range(8):
        tube('Whisker',np.c_[s*(1+17*t),56+1.3*np.sin(pi*t)-10*t*t,98+.54*j+6*t**2],.22*(1-t)+.05,hair[j%4])
    ball('Catchlight',(14*s,46,74.8),(.38,.47,.35),helmet)


