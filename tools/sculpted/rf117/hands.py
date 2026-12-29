"""RF117A • relaxed hands and three nested bangles, sculpt coordinates in sheet pixels."""
from studio import *


def _curve(controls, steps):
    """A smooth path through the authored wrist, joint and fingertip stations."""
    q = np.asarray(controls, float)
    p = np.vstack((2*q[0]-q[1], q, 2*q[-1]-q[-2]))
    u = np.arange(steps)[:, None] / steps
    parts = [b + .5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(-a+3*b-3*c+d)))
             for a,b,c,d in zip(p,p[1:],p[2:],p[3:])]
    return np.vstack((*parts, q[-1]))


def build():
    nails = material('Rosewater manicure', 'C77F71', .28)
    border = material('Antique gold inner rim', 'A45C18', .34, .88)
    arm = [
        # Down the sleeve from the elbow: outward, forward, down, half width, half depth
        (116,  3, 327, 16,   16),
        (120,  5, 340, 19,   18),
        (123,  8, 353, 20.7, 19.6),
        (128, 11, 366, 20.8, 20.1),
        (134, 16, 379, 19.6, 19.6),
        (143, 22, 399, 17.4, 18.5),
        (151, 29, 419, 14.6, 16.8),
        (157, 35, 437, 12.7, 15.5),
        (160, 39, 450, 11.9, 14.9),
        (161, 41, 458, 11.8, 15.7),
        (162, 43, 465, 13.0, 17.6),
        (164, 45, 475, 13.4, 19.4),
        (166, 47, 485, 12.5, 19.7),
        (168, 48, 494, 10.4, 19.3),
        (168, 48, 500,  8.6, 18.4),
        (168, 48, 504,  5.9, 16.8),
        (168, 48, 506,  2.1, 14.2)]
    # MCP, proximal and distal joints, pad, free edge. Slightly different bends
    # let the index and middle fingers overlap in front and read separately in profile.
    digits = {
        'Index': [(168,60,488,5.8),(169,62.5,500,5.65),(168.8,63.4,514,4.75),
                  (168.2,63.2,518,4.95),(165.4,62,526,4.35),(161.6,60.4,533,4),
                  (160.1,59.6,535.6,3.35),(159.2,59,537.2,1.87),(158.7,58.8,537.8,.5)],
        'Middle':[(169,52.7,488,6.8),(172,52.8,501,5.9),(171,53.1,516,4.85),
                  (170.4,53,520,5.05),(165,51.5,529,4.4),(158.8,50,538,3.95),
                  (156.2,49.3,541,3.3),(155,49,542.5,1.8),(154.6,48.7,543,.45)],
        'Ring':  [(169,43,488,6.4),(172,42.5,500,5.6),(171,42.4,514,4.6),
                  (170,42.3,518,4.82),(164.5,41,527,4.1),(159,40.2,534.5,3.74),
                  (156.3,39.8,537.6,3.23),(155,39.5,539,1.78),(154.5,39.3,539.5,.4)],
        'Little':[(168,35,487,5.6),(170.5,33.2,498,4.95),(169.8,32,509,4.2),
                  (169.1,32,512,4.28),(165.4,31,519,3.7),(161.5,30.8,525.7,3.4),
                  (159.6,30.6,528.6,2.9),(158.7,30.5,529.6,1.55),(158.2,30.5,530,.36)],
        'Thumb': [(159,54,468,7.6),(157,59,477,7.3),(155.5,63.6,485,6.2),
                  (152.5,66,492,5.25),(152,67.5,500,4.9),(152.5,68,507,4.45),
                  (153,67.8,511,4.05),(153.5,67.6,513.4,2.4),(153.8,67.4,514,.6)]
    }
    for side in [-1,1]:
        suffix = ' L' if side==1 else ' R'
        def shape(name,p,mat,closed=False):
            h,w,_ = p.shape
            faces = [(j*w+k,j*w+(k+1)%w,((j+1)%h)*w+(k+1)%w,((j+1)%h)*w+k)
                     for j in range(h if closed else h-1) for k in range(w)]
            if not closed:
                faces += [tuple(reversed(range(w))),tuple(range((h-1)*w,h*w))]
            if side<0:
                faces = [face[::-1] for face in faces]
            xyz = p.reshape(-1,3)*[side,1,1]
            mesh(name+suffix,xyz.tolist(),faces,mat)

        x,f,y,r,d = _curve(arm,6).T[:,:,None]
        a = np.arange(64)[None,:]*2*pi/64
        ca,sa = np.cos(a),np.sin(a)
        back = np.clip(ca,0,1)
        tendon = sum(np.exp(-((d*sa-offset)/1.92)**2) for offset in [-14,-5,5,14])
        lift = .66*tendon*back*np.exp(-((y-488)/16)**2)
        fore = np.exp(-((y-385)/25)**2)
        px = x+r*ca+lift+.98*fore*ca*np.cos(2*a-.65)-.14*d*sa*np.clip((y-418)/60,0,1)
        pf = f+d*sa+fore*.96*np.cos(3*a)
        py = y+back*1.2*np.sin(a)*np.exp(-((y-495)/17)**2)
        shape('Forearm and palm',np.stack([px,pf,py],-1),skin)

        for name,knots in digits.items():
            curve = _curve(knots,6)
            path,r = curve[:,:3],curve[:,3]
            t = np.gradient(path,axis=0)
            t /= np.linalg.norm(t,axis=1)[:,None]
            normal = [-.19,.98,0] if name=='Thumb' else [1,.07,0]
            b = np.cross(t,normal)
            b /= np.linalg.norm(b,axis=1)[:,None]
            n = np.cross(b,t)
            def section(theta,idx):
                return np.cos(theta)*n[idx,None,:] + np.sin(theta)*b[idx,None,:]
            theta = (np.arange(24)*2*pi/24)[None,:,None]
            idx = np.arange(len(path))
            radius = r[:,None,None]*(1+.085*np.cos(theta)**2)
            shape(name,path[:,None,:]+radius*section(theta,idx),skin)
            # A curved nail plate, its short lower lip wrapped over the fingertip.
            idx = np.arange(29,45)
            u = np.linspace(-1,1,len(idx))
            angle = (.78*(1-.36*u**6))[:,None,None]*np.linspace(-1,1,13)[None,:,None]
            plate = section(angle,idx)*(r[idx,None,None]*(1+.085*np.cos(angle)**2)+.14)
            pts = path[idx,None,:]+plate
            shape(name+' nail',np.concatenate([pts,pts[:,::-1,:]-.38*n[idx,None,:]],axis=1),nails)

        for j,(level,rad) in enumerate([(-4.25,1.95),(0,2.2),(4.35,1.9)]):
            a = (np.arange(72)*2*pi/72)[:,None]
            v = (np.arange(14)*2*pi/14)[None,:]
            rw = rad*(1+.032*np.cos(a*36)) if j==1 else rad
            dx = (14.65+rw*np.cos(v))*np.cos(a)
            df = (17.7+rw*np.cos(v))*np.sin(a)
            ring = np.stack([160+.24*level+dx,40+.22*level+df,
                             454+level-.25*dx-.23*df+rw*np.sin(v)],axis=-1)
            shape('Gold bangle '+str(j+1),ring,gold,True)
            if j==1:
                for h in (-1.25,1.25):
                    rim = ring[:,0,:].copy()
                    rim[:,2]+=h
                    rim[:,0]*=side
                    tube('Incised rim'+suffix,np.vstack((rim,rim[0])),.26,border,sides=6)
