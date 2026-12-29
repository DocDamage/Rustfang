from studio import *
ruby=material('Garnet leather','8C1420',.31)
cord=material('Cordovan','5A0913')
pop=material('Cherry poplin','AB1723',.61)
ivory=material('Ivory bias binding','FFE5C3')
def printdots(name,p,a,r):
    x,d,y=p.transpose(2,0,1)
    row=np.floor((y+6)/22)
    dy=y+6-22*row-11
    num=np.rint(np.broadcast_to(r,y.shape)*2*pi/22)
    if 'skirt' in name:
        length=np.linalg.norm(np.diff(p[:,:,:2],axis=1,prepend=p[:,-1:,:2]),axis=2)
        arc=np.cumsum(length,axis=1)
        a=2*pi*arc/arc[:,[-1]]
        num=np.rint(num*1.21)
    u=(a*num/(2*pi)+row*.5+.05*np.sin(.11*y+3*a))%1
    dx=22*(u-.5)
    if name=='Darted bodice':
        # Correct local print scale for stretch along each dart.
        py=np.gradient(p,axis=0)/np.gradient(y,axis=0)[:,:,None]
        pu=(np.gradient(p,axis=1)-py*np.gradient(y,axis=1)[:,:,None])/(65*2*pi/p.shape[1])
        dist=np.linalg.norm(pu*dx[:,:,None]+py*dy[:,:,None],axis=2)
    else:dist=np.hypot(dx,dy)
    w=smooth(dist,6.8,.8)[...,None]


    ob=rings(name,p,material(name,'AD1622',.62),False)
    field(ob,np.repeat(w,3,axis=2))
    tree=ob.data.materials[0].node_tree
    ramp=tree.nodes.new('ShaderNodeValToRGB')
    for stop,at,tone in zip(ramp.color_ramp.elements,[.43,.56],['A51220','FFE6C6']):
        stop.position=at;stop.color=(*rgb(tone),1)
    tree.links.new(next(n for n in tree.nodes if n.type=='VERTEX_COLOR').outputs[0],ramp.inputs[0])
    tree.links.new(ramp.outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
    return ob
def body(a,y,off=0):
    a,y=np.broadcast_arrays(a,y)
    w,b,f=interp([[107,21,-32,14],[135,22,-26,20],[159,24,-23,21],[170,29,-24,24],[179,44,-29,27],[193,71,-38,40],[210,72,-47,51],[225,71,-52,57],[252,72,-56,63],[273,68,-54,63],[294,60,-49,62],[320,53,-41,64],[340,51,-42,63]],y.ravel()).reshape(3,*y.shape)
    n=np.cos(a);s=np.sin(a);x=w*s;u=abs(x)
    z=(b+f)/2+(f-b)/2*n
    front=smooth(n,.08,.61)
    z+=front*(1.6*g(y-192+.25*u,3)+.85*g(u-9-.53*(170-y),3)*g(y-161,22))
    # Paired curved volumes under the fitted fabric, fuller toward the lower pole.
    r=((u-29.5)/37.5)**2+((y-256)/np.where(y<256,49,39))**2
    cap=54+39*np.sqrt(.5*(1-r+np.hypot(1-r,.19)))-43*np.maximum(r-.93,0)
    dz=cap-z
    z+=front*.5*(dz+np.hypot(dz,11))*smooth(r,1.85,.82)
    z-=front*9*g(x,2.4+7*g(y-211,12))*g(y-236,21)
    x+=s*2.6*g(y-258,26)*smooth(n,-.2,.5)
    return np.stack((x+off*s,z+off*n,y),-1)
def build():
    a=np.linspace(-pi,pi,480,endpoint=False)[None,:]
    p=body(a,np.linspace(111,284,215)[:,None])
    rings('Throat, collarbones and décolletage',p,skin)
    top=np.interp(abs(a),[0,.18,.46,.73,.91,1.3,1.57,2.4,pi],[247,234,222,211,196,179,178,185,192])
    y=top+(338-top)*np.linspace(0,1,235)[:,None]
    p=body(a,y,2.1+1.2*np.sin(a*24+.051*y)*g(y-307,19))
    # Cloth bridges the sternum and stretches across the bust.
    # The button placket bridges the gap between the two curved panels.
    mid=p[:,:,0]
    blend=g(mid,21)*smooth(np.cos(a),.5,.95)
    bridge=64+25*g(y-257,33)
    p[:,:,1]+=blend*np.maximum(0,bridge-p[:,:,1])
    p[:,:,1]-=1.1*g(abs(mid)-41,1.5)*g(y-288,24)*smooth(np.cos(a),.4,.9)
    printdots('Darted bodice',p,a,65)
    tube('Neckline',p[0],.83,pop)
    tube('Centre seam',p[:,240],.88,cord)
    for i in [251,274,303]:
        pt=p[np.argmin(abs(y[:,240]-i)),240]
        ball('Brass setting',pt+[0,2,0],(4,2,4),gold)
        ball('Shell button',pt+[0,3.4,0],(3.1,2.1,3.1),ivory)
    for s in [-1,1]:
        q=path([[s*31,19,179],[s*49,36,192],[s*67,49,215],[s*43,82,222],[s*21,91,232],[0,90,247]])
        # Fold the collar from the neck opening out to its pointed tip.
        inner=p[0,240::s][:110]
        inner=inner[np.linspace(len(inner)-1,0,len(q)).astype(int)]
        t=np.linspace(0,1,18)[:,None,None]
        flap=inner*(1-t)+t*q+np.sin(t*pi)*[0,3,0]
        mesh('Folded lapel',flap,[(k,k+1,k+61,k+60) for k in range(17*60) if k%60!=59],pop)
        tube('Lapel piping',q,1.35,ivory)
    y=np.linspace(319,341,19)[:,None]
    belt=body(a,y,4.3)
    rings('Waist belt',belt,ruby)
    for row in [1,-2]:tube('Belt edge',belt[row],1,cord)
    tube('Buckle',path([(-10,70,330),(-10,70,319),(-8,70,317),(8,70,317),(10,70,319),(10,70,340),(8,70,342),(-8,70,342),(-10,70,340),(-10,70,330)]),1.85,gold)
    tube('Tongue',[(0,72,329),(-12,72,329)],1,gold)
    for s in [-1,1]:
        a=np.linspace(0,2*pi,168,endpoint=False)[None,:]
        for cuff in [False,True]:
            if cuff:
                y=np.linspace(329,356,45)[:,None]-10*np.sin(a)
                r=26.6+.6*np.cos((y+10*np.sin(a)-329)*.234)
                x=111+.37*(y+10*np.sin(a)-329)
                z=5
            else:
                y=np.linspace(193,353,222)[:,None]-10*np.sin(a)*smooth(np.linspace(193,353,222)[:,None],310,350)
                x,r=interp([[193,80,2],[198,79,15],[211,77,25],[240,84,26],[264,89,24],[284,94,25],[300,100,24],[317,106,23],[342,114,24],[365,124,21]],y.ravel()).reshape(2,*y.shape)
                z=4*g(y-340,60)
                r+=2.4*np.sin(.33*y+3*np.cos(a))*g(y-318,27)+1.3*np.sin(12*a)*g(y-211,17)
            p=np.stack([s*(x+r*np.sin(a)),z+(1.12 if cuff else 1.2)*r*np.cos(a),y],-1)
            printdots('Turned cuff' if cuff else 'Gathered sleeve',p,a,25)
            if cuff:
                tube('Rolled cuff edge',p[0],2.1,pop)
                tube('Cuff stitching',p[2],.61,ivory)
                tube('Inside cuff',p[-1],1.7,cord)
                rings('Cuff lining',np.stack([p[-1],p[-1]*[.82,.81,1]+[s*21,1,-2]]),cord,False)
    a=np.linspace(-pi,pi,1152,endpoint=False)[None,:]
    t=np.linspace(0,1,418)[:,None]
    y=336+t*(386-31*abs(np.sin(a))**5+3*np.sin(17*a)+1.9*np.cos(31*a))
    w=interp([[335,50],[352,66],[376,82],[416,99],[475,118],[550,145],[625,169],[685,182],[729,195]],y.ravel())[0].reshape(y.shape)
    v=a+.014*np.sin(6*a)+.005*np.cos(11*a)+.02*np.sin(9*a+3*t)
    pleat=(2+12*t**.72)*(np.sin(17*v)-.37*np.cos(34*v)+.23*np.sin(23*a+4*t))
    p=np.stack([(w+pleat)*np.sin(a)-8*t,(w*(.755+.16*(1-t)**6)+pleat)*np.cos(a)+11-13*t,y],-1)
    printdots('Gathered circle skirt',p,a,52+np.floor((y+6)/22)*0+np.round((np.floor((y+6)/22)*22-330)*.366))
    tube('Bound hem',p[-1],1.45,pop)





