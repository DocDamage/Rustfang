"""RF117A's oxblood leather bag. Front plate is angled out over the skirt."""
from studio import *


def build():
    calf=material('Oxblood calfskin','8F2124',.36)
    flap=material('Saddle flap','A42A2A',.38)
    edge=material('Burnished edges','54141B',.39)
    linen=material('Cream leather','F6DCB3',.55)
    welt=material('Saddle piping','C55244',.39)
    def sp(a,k):
        return np.sign(a)*abs(a)**k

    def place(u,v,h):
        return np.stack(np.broadcast_arrays(91+.908*u+.419*v+.064*h,
                           72-.419*u+.908*v+.054*h,376+h+.083*u-.14*v),axis=-1)

    a=np.linspace(0,2*pi,80,endpoint=False)[None,:]
    xx=sp(np.cos(a),.29)
    zz=sp(np.sin(a),.29)
    h=np.linspace(0,83,52)[:,None]
    w,d=interp([(0,24,6),(2,28,8),(7,29,10),(25,31,13),(56,33,16),
                  (71,34,17),(78,33,16),(82,29,12),(83,24,9)],h[:,0])[:,:,None]
    body=place(w*xx,d*zz,h)
    rings('Tapered saddle gusset',body,calf)
    for s in (-1,1):
        u=w[:,0]*s*.934
        q=d[:,0]*.985
        tube('Rolled leather piping',np.vstack((place(u,-q,h[:,0])[::-1],
             place(u,q,h[:,0]))),.82,edge)
    def panel(name,mat,hw,hh,y0,z0,slope,rad,roundness=.27,dip=0,trim=True):
        def outline(t):
            u=hw*t*sp(np.cos(a),roundness)
            y=y0+hh*t*sp(np.sin(a),roundness)
            y+=dip*(1-(u/hw)**2)*np.clip((y-y0)/hh,0,1)
            return u,y
        def surface(t,off):
            u,y=outline(t)
            return place(u,z0+slope*y+off-.8*(u/hw)**2,y)
        pts=np.concatenate([surface(t,rad*off) for t,off in
             [(.9,-1),(.98,-.73),(1,0),(.989,.67),(.96,.91),(.92,1),(.74,1.1),(.46,1.15),(.26,1.18),(.1,1.19)]])
        rings(name,pts,mat)
        if trim:
            for k,r,c in ((1,.85,edge),(.951,.32,welt)):
                p=surface(k,rad*.94)[0]
                tube(name+' welt',np.vstack((p,p[0])),r,c)
    panel('Cream inset',linen,31.6,33.5,40,10,.13,1.45)
    panel('Tabbed keeper',calf,8.5,10,37,13,.13,1.6,.56,1.8)
    panel('Curved envelope flap',flap,30.3,15,15,12.2,.17,2,.32,4.2)
    panel('Lock plate',gold,6.9,5,32,16,.17,1.3,.24,0,False)
    panel('Lock socket',edge,4.2,1.65,35,17.55,.17,.58,.52,0,False)
    panel('Turn key',gold,2.25,4.5,37.8,18.55,.17,.88,.56,0,False)

    ends=place(np.array([-23,23]),0,1)
    for p in ends:
        a0=np.linspace(0,2*pi,41)
        tube('Brass strap ring',p+[0,0,-5]+np.stack((4.1*np.cos(a0),-1.94*np.cos(a0),5*np.sin(a0)),axis=1),.99,gold)
        ball('Anchor rivet',p+[0,3,1],(2.4,2,2.4),gold)
    ctr=path([ends[0]+[0,0,-9],[72,73,346],[74,66,317],[78,69,274],
              [81,65,242],[82,53,216],[81,34,199],[80,15,190],[80,0,188],
              [80,-21,192],[81,-40,205],[84,-52,228],[89,-56,265],
              [76,-49,299],[72,-35,323],[74,-9,342],[90,47,355],ends[1]+[0,0,-9]],260)
    tangent=np.gradient(ctr,axis=0)
    tangent/=np.linalg.norm(tangent,axis=1)[:,None]
    normal=np.cross(tangent,[1,0,0])
    normal/=np.linalg.norm(normal,axis=1)[:,None]
    wide=np.cross(normal,tangent)
    pts=ctr[:,None]+4.65*xx[:,:,None]*wide[:,None]+1.22*zz[:,:,None]*normal[:,None]
    rings('Shoulder strap',pts,calf)
    for sign in (-1,1):
        tube('Strap binding',ctr+sign*4.52*wide,.63,edge)
        tube('Strap topstitch',ctr+sign*3.52*wide-1.23*normal,.21,welt)
    for idx in (3,-4):
        tube('Brass strap slider',[ctr[idx]-4.6*wide[idx],ctr[idx]+4.6*wide[idx]],1.54,gold)



