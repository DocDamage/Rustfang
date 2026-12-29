include('pigment')
part='neck'
loft('Neck',[(104,0,3,31,37),(131,0,3,35,40),(154,0,6,42,48),(181,0,11,58,60)],skin)
part='head'
y=np.linspace(32,154,252)[:,None];a=np.arange(332)[None,:]*pi/166
w,f,b=interp([(32,18,31,-9),(49,34,43,-29),(66,41,45,-32),(73,41,44,-36),(85,44,49,-40),(94,45,50,-39),(105,46,51,-43),(119,47,55,-36),(130,44,66,-26),(142,34,61,-8),(151,19,53,16),(154,4,44,31)],y[:,0])[:,:,None]
x=np.sin(a)*w;c=np.cos(a)
q=abs(x)
def B(px,py,rx,ry):return g(q-px,rx)*g(y-py,ry)
d=(f+b)/2+c*(f-b)/2
smile=y+3*g(q,10)
extra=7*B(22,85,11,8)+5*B(12,65,13,5)-4*B(15,72,11,3)+2*B(15,73,5,2)
extra+=7*B(0,77,6,10)+13*B(0,87,8,5)+7*B(8,89,4,3)-2*B(7,92,3,1)
extra+=7*B(0,98,20,6)+4*B(0,111,12,2)-4*g(smile-108,2)*g(q,15)+4*B(0,132,23,16)
extra-=3*B(21,104,3,4)
extra-=g(y-79-.006*(q-15)**2,1)*g(q-15,10)
d+=extra*np.clip(c*2,0,1)
beard=(y>113-.016*q*q)&(c>.03)
d+=beard*(.51*np.sin(67*a+.74*y)+.48*np.sin(115*a-.46*y))
head=grid('Broad jaw',np.stack([x,d,y+0*x],-1),face)
blend=np.clip((c-.11)/.38,0,1)*np.clip((y-39)/11,0,1)
under=np.where(beard[...,None],hair[0].diffuse_color[:3],face.diffuse_color[:3])
paint(head,under*(1-blend[...,None])+project(x,np.minimum(y,150-.011*x*x))*blend[...,None])
for s in (-1,1):
    ball('Ear',(s*42,-8,98),(8,12,15),skin)
    t=np.linspace(-2,2.48,26)
    tube('Outer ear',np.c_[s*(46+3*np.cos(t)),9*np.cos(t)-7,98+11*np.sin(t)],1.9,skin)
    ball('Concha',(s*48,-7,98),(2.2,5,7),face)
    t=np.linspace(0,1,17)
    for j in range(8):
        tube('Brow strand',np.c_[s*(7+18*t),52-14*t*t,64-4*np.sin(3*t)+.29*j],.12*(1-t)+.015,hair[4])
    for j in range(14):
        tube('Moustache',np.c_[s*(2+26*t),57-18*t*t,96+.31*j+2*np.sin(pi*t)-1.5*t],.18*np.sin(pi*t)+.015,hair[j%4])
    ball('Catchlight',(16*s,46,72.4),(.29,.35,.25),undershirt)


