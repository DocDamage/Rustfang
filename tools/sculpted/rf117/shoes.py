"""RF117A lower legs and ankle-strap patent court shoes."""
from studio import *

def build():
    patent=material('Carmine patent','A61120',.19)
    welt=material('Wine edge paint','541015',.35)
    leather=material('Natural sole','511E16',.56)
    rubber=material('Heel tips','281717',.54)
    a=np.arange(52)[None,:]*pi/26
    c,s=np.cos(a),np.sin(a)
    def sp(q,e):
        return np.sign(q)*abs(q)**e
    for side,base in [(-1,-85),(1,67)]:
        yaw=.15 if side<0 else .18
        def pt(u,d,y):
            return np.stack(np.broadcast_arrays(base+side*(u+yaw*(d+21)),d,y),-1)
        # y, outward drift relative to ankle, half-width, Achilles, shin
        leg=[(560,-34,44,-54,41),(630,-25,33,-42,28),(663,-21,30,-44,21),
            (698,-16,32,-52,11),(720,-11,29,-53,8),(735,-9,26,-51,6),
            (751,-6,21.7,-47,4),(774,-2.8,17.4,-42,1),(794,-.6,14.6,-41,-1),
            (809,0,14,-41,-1),(821,0,15.5,-44,1),(831,0,15.4,-46,3),
            (842,1,15,-45,7.5),(850,2,14.4,-32,11),(860,3,14.6,-19,15),
            (868,5,16.1,-9,18),(874,7,17.4,-2,23),(880,6,16,4,28),(888,8,12,12,37),(892,11,9,18,29)]
        y=np.linspace(560,892,229)[:,None]
        shift,w,b,f=interp(leg,y[:,0])[:,:,None]
        d=(f+b)/2+(f-b)/2*s
        u=shift+c*w+1.3*c**5*g(y-821-3*c,6)+1.3*g(y-728,31)*s*c
        d+=1.2*g(c+.14,.24)*s**5*g(y-767,42)
        d-=1.1*g(c,.2)*np.maximum(0,-s)**4*g(y-799,23)
        rings('Calf, malleoli and instep',np.stack([base+side*u,d,y+0*c],-1),skin)
        # Narrow folded strap
        rim=[]
        for z,e in [(805.3,.2),(805.5,1),(806,1.35),(811,1.35),(811.6,1),(811.8,.1),(811.3,-.6),(805.6,-.6),(805.3,.2)]:
            rim.append(np.stack([base+side*(14.6+e)*c, -21+(21+e)*s,z+.7*s],-1)[0])
        rings('Folded ankle band',np.array(rim),patent,False)
        for edge in [rim[1],rim[4]]:
            tube('Burnished edge',np.vstack([edge,edge[0]]),.34,welt)
        t=np.linspace(0,2*pi,65)
        tube('Gilt buckle',np.stack([base+side*(16.5+.22*np.cos(t)),-24+5.6*sp(np.cos(t),.38),808.5+3.7*sp(np.sin(t),.38)],-1),.84,gold)
        tube('Tongue',[(base+side*17,-25,808.5),(base+side*17,-18,808.5)],.65,gold)
        tube('Heel keeper',[pt(5,-43,809),pt(6,-44,817),pt(7,-47,826)],2.2,patent)
        # Profile stations from heel counter through vamp to pointed toe
        shoe=[(-58,.8,838,841),(-56,8,829,848),(-50,14,820,850),(-45,16,816,852),
            (-41,17.3,819,854),(-30,17.8,837,859),(-20,17.3,853,868),
            (-10,17.7,866,882),(0,20.3,875,893),(12,21.5,878,896),
            (22,21.3,875,896),(31,19.8,876,895.6),(46,15,880.5,894.3),(57,10,884,893),(63,5.6,887,892),(65,.45,890,891)]
        d=np.linspace(-58,65,165)[:,None]
        w,h,l=interp(shoe,d[:,0])[:,:,None]
        center=6*g(d+49,19)-3*smooth(d,20,65)
        rings('Patent counter, waist and toe box',pt(center+w*sp(c,.79),d,(h+l)/2+(l-h)/2*sp(s,.82)),patent)
        for sign in [-1,1]:
            tube('Binding',pt(center+.88*w*sign,d,.82*h+.18*l).reshape(-1,3)[:106],.59,patent)
        rings('Outsole edge',pt(center+.88*w*sp(c,.68),d,l-1.1+2.95*sp(s,.5)),welt)
        rings('Leather outsole',pt(center+.79*w*sp(c,.66),d,l+1.15+.78*sp(s,.44)),leather)
        y=np.linspace(842,896,60)[:,None]
        w,k,r=interp([(842,12,-42,14),(849,12,-41,14.5),(856,8,-44,9),
                      (866,5,-46,5.6),(881,3.3,-47,3.6),(896,3,-47,3.2)],y[:,0])[:,:,None]
        rings('Curved high heel',pt(6+w*c,k+r*s,y),patent)
        rings('Heel lift',pt(6+3.15*c,-47+3.35*s,np.array([[895],[898]])),rubber)


