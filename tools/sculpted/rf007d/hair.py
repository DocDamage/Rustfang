rng=np.random.default_rng(178)
ball('Grey hair',(0,-22,115),(40,22,18),hair[4])
for i in range(132):
    q=rng.uniform(-1.67,1.67)
    t=np.linspace(0,1,16)
    u=q+.059*np.sin(9*t+i)
    y=rng.uniform(108,117)+15*t+2*np.cos(t*9+i)
    tube('Curl',np.c_[42*np.sin(u),-23-(31+3*np.cos(i+t*9))*np.cos(u),y],2*np.sin(pi*t)+.03,hair[i%5])
for i in range(155):
    u=rng.uniform(-1.39,1.39)
    t=np.linspace(0,1,10)
    y=rng.uniform(116,134)+11*t
    a=u+.023*np.sin(7*t+i)
    r=np.interp(y,[115,130,143,149],[47,44,33,24])
    x=r*np.sin(a)
    d=np.interp(y,[115,130,143,149],[8,20,27,32])+(45+1.2*np.cos(i+t*6))*np.cos(a)
    tube('Chin wisp',np.c_[x,d,y],.24*np.sin(pi*t)+.016,hair[i%4])
# Tilt the sewn canvas crown toward the back.
a=np.linspace(0,100,101)[None,:]*pi/50
def crown(w,h):
    x=w*np.sin(a);v=w*1.18*np.cos(a)
    return np.stack([x-4-.13*h,v*.916+h*.40+7,-v*.40+h*.916+69-.15*x],-1)
z=np.linspace(-62,0,31)[:,None]
r=np.interp(z,[-62,-59,-53,-35,-23,-17,0],[25,39,44,47,48,49,49])+.76*np.cos(8*a+.08*z)
grid('Crown',crown(r,z),canvas)
for i in [-20,-16,-6]:
    tube('Hat band',crown(np.interp(i,[-20,-6],[49,50]),i)[0],1.13,piping)
r=np.linspace(48,76,19)[:,None]
p=crown(r,.33*(r-48)+4*np.sin(2*a+.4)*(r-48)/28)
grid('Brim',np.concatenate([p,p[::-1]+[0,0,2]]),canvas)
for j in [4,8,12,16,18]:
    tube('Brim stitch',p[j],.49 if j<18 else 1.35,piping)
for s in (-1,1):
    for u in (1.14,1.51,1.88):
        c=crown(48,-33)[0,int(s*u*50/pi)]
        ball('Grommet',c,(4,4,4),brass)
        ball('Vent',c+[s*2,0,0],(2.5,2.5,2.5),dark)



