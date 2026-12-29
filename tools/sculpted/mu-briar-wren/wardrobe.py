"""Fit Wren's stitched linen, suede jacket, denim flares and tooled boots."""
from math import pi

import numpy as np

from face import NECK
from geometry import cubic, ellipsoid, grid, loft, loft_points, material, mesh, rgb, solidify, tube
from groom import sweep
from rig import ramp


def sew(cuts, skin):
    suede = material('Chestnut split suede','744626',.82,grain=.132)
    yoke = material('Sueded saddle yoke','84502c',.77,grain=.112)
    suede_edge = material('Suede turned edges','9a6336',.76,grain=.075)
    fringe = [material(f'Raw-cut fringe shade {i}',color,.79,grain=.076)
              for i,color in enumerate(['ad7342','955e33','bc824b','aa7448','a76b3f'])]
    linen = material('Oatmeal woven linen','e9dcc0',.80,grain=.087)
    linen_seam = material('Turned linen edge','cbbc9e',.76,grain=.063)
    button = material('Ivory corozo','cdbb99',.46,grain=.045)
    denim = material('Dark indigo denim twill','262832',.87,grain=.144)
    denim_seam = material('Indigo pressed seams','3a3941',.82,grain=.109)
    stitching = material('Saddle tan thread','a47749',.73,grain=.044)
    thread = [material(f'Embroidery {name}',color,.72,grain=.055)
              for name,color in [('bark','9d6935'),('stem','bf8c48'),('leaf','d6a15a'),
                                 ('umber','7e3c1f'),('rust','c36a31'),('apricot','ea9750')]]
    sterling = material('Hand engraved oxidized silver','9c9690',.40,.76,grain=.072)
    bright = material('Buffed sterling engraving','cec4b7',.33,.79,grain=.039)
    turquoise = material('Mottled teal turquoise','41828d',.41,.07,grain=.123,coat=.29)
    belt = material('Oiled brown bridle leather','422717',.61,grain=.107)
    boot = material('Rubbing brown boot leather','533320',.58,grain=.096,coat=.12)
    toe = material('Polished saddle toe','64422d',.55,grain=.085,coat=.19)
    sole = material('Stacked leather heel','35261e',.77,grain=.067)

    for mat, spectrum, scale in [
        (suede,('63391f','8b5733'),127),(yoke,('704326','956034'),146),
        (denim,('1e222b','333642'),205),(linen,('ccbea2','e9ddc6'),231),
        (boot,('422b1e','64442b'),145),(turquoise,('2c6470','639e9e'),51),
    ]:
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        shader = nodes['Principled BSDF']
        shader.inputs['Specular IOR Level'].default_value = .28
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = scale
        noise.inputs['Detail'].default_value = 3.0
        links.new(next(n for n in nodes if n.type == 'TEX_COORD').outputs['Object'],noise.inputs['Vector'])
        fiber = nodes.new('ShaderNodeValToRGB')
        for element, color in zip(fiber.color_ramp.elements,spectrum):
            element.color = (*rgb(color),1)
        links.new(noise.outputs['Fac'],fiber.inputs['Fac'])
        links.new(fiber.outputs['Color'],shader.inputs['Base Color'])

    def wrinkles(h,a,w,d):
        wrinkle = .0018*np.sin(9*a+45*h)+.0013*np.sin(19*a-86*h)
        return w+wrinkle,d+1.1*wrinkle,h+.0012*np.sin(9*a-17*h)

    def shirt(h,a):
        h,a = np.broadcast_arrays(h,a)
        q = loft_points(cuts['Shirt'],1.114+.321*h,a,wrinkles)
        front = np.clip(np.cos(a),0,1)
        q[...,2] -= .084*(front**9)*h**4
        return q

    u = np.linspace(0,1,45)[:,None]
    a = np.linspace(0,2*pi,93,endpoint=False)[None,:]
    p = shirt(u,a)
    solidify(grid('Linen button shirt',p,linen,'chest',wrap=True),.002)
    tube('Folded linen neckline',np.r_[p[-1],p[-1,:1]],.0016,linen_seam,'chest',8)
    button_h = np.linspace(0,.85,38)
    for off in [-.008,.008]:
        q = shirt(button_h,off/.130)
        q[:,1] += .0023
        tube('Shirt front placket seam',q,.00107,linen_seam,'chest',7)
    for h in np.linspace(.084,.769,6):
        x,d,z = shirt(h,.005)
        ellipsoid('Corozo shirt button',(x+.002,d+.003,z),(.0047,.0021,.0047),button,'chest',18,12)
        for dz in (-.0013,.0013):
            ellipsoid('Button stitch hole',(x+.002,d+.005,z+dz),(.00061,.0003,.00061),linen_seam,'chest',10,8)
    for s in (-1,1):
        anchors = np.array([[s*.012,0,1.348],[s*.035,0,1.451],
                            [s*.063,0,1.425],[s*.054,0,1.382]])
        a = np.linspace(0,1,17)
        edge = anchors[0]+a[:,None]*(anchors[1]-anchors[0])
        out = anchors[3]+a[:,None]*(anchors[2]-anchors[3])
        p = edge[None]+a[:,None,None]*(out-edge)[None]
        x,h = p[...,0],p[...,2]
        _,nd,nw,nr = np.moveaxis(cubic(NECK,h),-1,0)
        neck = nd+nr*np.sqrt(np.maximum(0,1-(x/nw)**2))
        hu = np.clip((h-1.114)/.321,0,1)
        for iteration in range(8):
            width = cubic(cuts['Shirt'],1.114+.321*hu)[...,2]
            theta = np.arcsin(np.clip(x/width,-1,1))
            hu = np.clip(hu+(h-shirt(hu,theta)[...,2])/.321,0,1)
        front = shirt(hu,theta)
        covered = ramp(front[...,2],h-.010,h-.001)
        p[...,1] = neck+covered*np.maximum(front[...,1]-neck,0)+.003
        p[...,1] += .004*np.sin(a[:,None]*pi)*np.sin(a[None,:]*pi)
        solidify(grid('Linen spread collar',p,linen,'chest',reverse=s<0),.0031)
        tube('Collar edge stitch',np.r_[p[:,-1],p[-1,::-1],p[::-1,0]],.0012,linen_seam,'chest',8)

    def shell(h,a,offset=0):
        q = loft_points(cuts['Suede'],h,a,wrinkles)
        q[...,0] += offset*np.sin(a)
        q[...,1] += offset*np.cos(a)
        q[...,2] -= .024*ramp(h,1.392,1.447)*np.clip(np.cos(a),0,1)
        return q

    h = np.linspace(1.101,1.447,56)[:,None]
    limit = .43+.48*ramp(h,1.352,1.447)-.11*ramp(h,1.101,1.213)
    v = np.linspace(0,1,112)[None,:]
    a = limit+(2*pi-2*limit)*v
    p = shell(h,a)
    solidify(grid('Cropped open suede jacket',p,suede,'chest'),.004)
    for edge in (p[0],p[:,0],p[:,-1],p[-1]):
        tube('Folded suede edge',edge,.0023,suede_edge,'chest',9)
    for angle in [1.18,2.48,3.81,5.07]:
        h = np.linspace(1.109,1.363,32)
        tube('Suede princess seam',shell(h,angle,.0018),.00145,suede_edge,'chest',7)
    for height in (1.116,1.135):
        a = np.linspace(.46,2*pi-.46,84)
        tube('Cropped jacket hem topstitch',shell(height,a,.002),.0009,stitching,'chest',7)

    def sleeve(side,h,a,offset=0):
        p = loft_points(cuts['Sleeve'],h,a,wrinkles)
        p[...,0] = side*(p[...,0]+offset*np.sin(a))
        p[...,1] += offset*np.cos(a)
        return p

    def leaf(name, map_point, x, h, tx, th, width, mat, rig):
        u = np.linspace(0,1,12)
        length = np.hypot(tx,th)
        shift = np.sin(u*pi)**.82 * width
        xx = x+u*tx
        hh = h+u*th
        p = np.stack([map_point(xx-shift*th/length,hh+shift*tx/length),
                      map_point(xx,hh),
                      map_point(xx+shift*th/length,hh-shift*tx/length)],1)
        p[:,1] += .0008*(p[:,1]-p[:,0]+p[:,1]-p[:,2]) / .01
        grid(name,p,mat,rig)
        tube('Gold leaf vein',map_point(xx,hh,.0009),.00052,thread[2],rig,5)

    def rose(map_point, x, h, size, rig):
        for ring, count in enumerate((7,5,4)):
            for j in range(count):
                center = 2*pi*(j/count + ring*.11)
                t = np.linspace(-1,1,17)
                theta = center+t*3.83/count
                r = size*(1-.24*ring)*(.79+.19*np.cos(pi*t*.5))
                inside = r*(.62-.06*np.cos(2*t*pi))
                p = np.stack([map_point(x+inside*np.cos(theta),h+inside*np.sin(theta),.0002+.0008*ring),
                              map_point(x+r*np.cos(theta),h+r*np.sin(theta),.0010+.0008*ring)],1)
                grid('Rose satin stitched petal',p,thread[4 if ring!=1 else 3],rig)
                tube('Rose raised petal border',p[:,1],.00101*size/.025,thread[5],rig,6)
        t = np.linspace(0,3.1*pi,32)
        r = size*np.linspace(.04,.27,len(t))
        tube('Rose center spiral',map_point(x+r*np.cos(t),h+r*np.sin(t),.0035),.00124*size/.025,thread[5],rig,6)

    # The suede yoke follows the envelope of the arms and upper body between the neck opening and the fringe seam.
    for side, s in enumerate((1,-1)):
        tag = f'arm {side}'
        # A tailored long sleeve with reinforced barrel cuffs.
        h = np.linspace(.936,1.422,54)[:,None]
        a = np.linspace(0,2*pi,54,endpoint=False)[None,:]
        p = sleeve(s,h,a)
        solidify(grid('Suede sleeve',p,suede,tag,wrap=True,reverse=s<0),.0031)
        for height in (.939,.964,.971):
            a = np.linspace(0,2*pi,47)
            tube('Sleeve cuff topstitch',sleeve(s,height,a,.0027),.00142,suede_edge,tag,7)
        button_at = sleeve(s,.950,1.48,.0038)
        ellipsoid('Cuff brass stud',button_at,(.0038,.0032,.0041),sterling,tag,18,12)
        loft('Revealed wrist',[[.869,s*.224,.024,.020,.030],[.906,s*.221,.019,.023,.025],
                              [.949,s*.214,.010,.026,.028]],skin,tag,detail=(18,30))
        a = np.linspace(0,2*pi,48)
        for z in (.898,.924):
            tube('Bracelet rolled rim',np.c_[s*.222+.027*np.sin(a),.016+.029*np.cos(a),0*a+z],
                 .0015,bright,f'palm {side}',8)
        h = np.linspace(.899,.923,6)[:,None]
        p = np.stack([s*.222+.028*np.sin(a[None,:])+0*h,
                      .016+.030*np.cos(a[None,:])+0*h,h+0*a[None,:]],-1)
        solidify(grid('Wide engraved silver wrist cuff',p,sterling,f'palm {side}'),.0021)
        a = np.linspace(0,2*pi,102)
        tube('Wrist cuff scroll line',np.c_[s*.222+.0286*np.sin(a),.016+.0306*np.cos(a),
                                          .911+.007*np.sin(12*a)],.0007,bright,f'palm {side}',6)

        for rear in (False,True):
            direction = -1 if rear else 1
            yoke_rig = f'yoke {side}'
            def yoke_point(x,h,lift=0):
                x,h = np.broadcast_arrays(x,h)
                _,d,w,depth = np.moveaxis(cubic(cuts['Suede'],h),-1,0)
                body_d = direction*d+depth*np.sqrt(np.maximum(0,1-(x/w)**2))
                # The armhole continues through the shoulder cape.
                cx,sd,sw,sr = np.moveaxis(cubic(cuts['Sleeve'],h),-1,0)
                arm_d = direction*sd+sr*np.sqrt(np.maximum(0,1-((x-cx)/sw)**2))
                arm_d -= .16*ramp(abs(x-cx),sw*.77,sw*1.13)
                d = np.maximum(body_d,arm_d)+.006+lift
                return np.stack([s*x,direction*d,h],-1)

            v = np.linspace(0,1,59)
            u = np.linspace(0,1,25)[:,None]
            x = (0 if rear else .044)+(.206 if rear else .162)*v
            lower = 1.324+.042*np.sin(pi*v)**1.39-.023*v**5
            top = 1.447-.092*v**2.9-.011*(not rear)
            p = yoke_point(x+0*u,lower+u*(top-lower))
            solidify(grid('Scalloped embroidered suede yoke',p,yoke,yoke_rig,reverse=s*direction>0),.0020)
            for dh in (0,.005):
                tube('Yoke piping',yoke_point(x,lower+dh,.00095),.00133,suede_edge,yoke_rig,8)
            for j,f in enumerate(np.linspace(.014,.986,29)):
                x0 = np.interp(f,v,x)
                z0 = np.interp(f,v,lower)
                depth = yoke_point(x0,z0)[1]
                u0 = np.linspace(0,1,15)
                length = .101+.035*f+.009*np.sin(j*2.8)
                x1 = x0+.004*np.sin(1.61*j)*u0
                z1 = z0-length*u0
                drape = yoke_point(x1,z1,.002)
                drape[:,1] = direction*np.maximum(direction*drape[:,1],direction*depth-.019*u0)
                sweep('Yoke individual suede fringe',drape,.00235-.00019*u0,.48,fringe[j%5],yoke_rig,7)

            def embroider(x,h,lift=0):
                return yoke_point(x,h,.0021+lift)
            bx = .127 if rear else .153
            bz = 1.392 if rear else 1.402
            rose(embroider,bx,bz,.025,yoke_rig)
            for j,(dx,dz,tx,th) in enumerate([
                (-.020,-.015,-.024,-.005),(-.024,.006,-.021,.014),
                (-.008,.020,-.018,.014),(.013,-.017,.009,-.016),
                (.024,-.015,.017,-.002),(.018,.011,.008,.011)]):
                leaf('Yoke gold embroidered leaf',embroider,bx+dx,bz+dz,tx,th,.0042,thread[j%3],yoke_rig)

        for j in range(18):
            h0 = 1.305-.015*j
            angle = 1.33+.23*np.sin(j*.33)
            u = np.linspace(0,1,13)
            p = sleeve(s,h0-(.105+.029*(j/17)+.011*np.cos(j))*u,angle+.115*u,.0040+.0034*u)
            p[:,0] += s*(.016*u+.0025*np.sin(pi*u))
            sweep('Outside sleeve suede fringe',p,.00193-.00024*u,.49,fringe[j%5],tag,6)

    fork = .908
    start = -.69
    span = pi-2*start

    def waist(h,a,offset=0):
        def folds(z,t,w,d):
            width = .0013*np.cos(6*t)*np.sin(45*z)
            depth = .0015*np.cos(11*t)*np.cos(46*z)
            return w+width,d+depth,z
        p = loft_points(cuts['Waist'],h,a,folds)
        p[...,0] += offset*np.sin(a)
        p[...,1] += offset*np.cos(a)
        return p

    def jeans(side,h,a,offset=0):
        h,a = np.broadcast_arrays(h,a)
        local = np.mod(a-start,2*pi)
        outside = local <= span+1e-9
        taper = ramp(h,.827,fork)[...,None]
        source = loft_points(cuts['Jeans'],h,a,wrinkles)
        source[...,0] += offset*np.sin(a)
        source[...,1] += offset*np.cos(a)
        angle = pi*np.minimum(1,local/span)
        target = waist(h,angle,offset)
        inner = (local-span)/(2*pi-span)
        front_d = waist(h,0,offset)[...,1]
        rear_d = waist(h,pi,offset)[...,1]
        target[...,0] = np.where(outside,target[...,0],0)
        target[...,1] = np.where(outside,target[...,1],rear_d+(front_d-rear_d)*inner)
        result = source*(1-taper)+taper*target
        result[...,0] *= side
        return result

    def cut_leg(side,tag):
        outer_cuts, inner_cuts = 55, 29
        outer = np.linspace(start,start+span,outer_cuts)
        inner = np.linspace(start+span,start+2*pi,inner_cuts+1)[1:-1]
        angles = np.r_[outer,inner]
        h = np.linspace(.074,fork,82)[:,None]
        lower = jeans(side,h,angles[None,:])
        upper = jeans(side,np.linspace(fork,1.139,28)[1:,None],outer[None,:])
        rows,width = lower.shape[:2]
        faces = [(i*width+j,i*width+(j+1)%width,(i+1)*width+(j+1)%width,(i+1)*width+j)
                 for i in range(rows-1) for j in range(width)]
        above = [np.arange(outer_cuts)+(rows-1)*width]
        above += [np.arange(outer_cuts)+rows*width+i*outer_cuts for i in range(len(upper))]
        faces.extend((a[j],a[j+1],b[j+1],b[j]) for a,b in zip(above,above[1:]) for j in range(outer_cuts-1))
        if side < 0:
            faces = [f[::-1] for f in faces]
        solidify(mesh('Continuous flared denim',np.r_[lower.reshape(-1,3),upper.reshape(-1,3)],
                      faces,denim,tag),.0021)

    for i,s in enumerate((1,-1)):
        tag = f'leg {i}'
        cut_leg(s,tag)
        for z in (.086,.095,.106):
            a = np.linspace(0,2*pi,70)
            tube('Flare double turned hem',jeans(s,z,a,.0016),.0010,stitching,tag,7)
        h = np.linspace(.087,.966,84)
        for a0 in (1.13,1.20):
            tube('Denim longitudinal topstitch',jeans(s,h,a0,.0013),.0010,stitching,tag,7)

        def embroider(x,h,lift=0):
            width = cubic(cuts['Jeans'],h)[...,3]
            a = .68+np.asarray(x)/width
            return jeans(s,h,a,.0022+lift)

        def vine(t):
            return .013*np.sin(4.4*pi*t)-.018+.017*t, .117+.421*t
        t = np.linspace(0,1,57)
        x,z = vine(t)
        tube('Gold lower leg climbing stem',embroider(x,z),.00140-.00034*t,thread[1],tag,8)
        for j,t0 in enumerate(np.linspace(.04,.95,16)):
            x,z = vine(t0)
            direction = 1 if j%2 else -1
            l = .012+.019*(1-t0)+.008*np.cos(5*t0)**2
            leaf('Gold denim vine leaf',embroider,x,z,direction*l,.010+.022*np.sin(pi*t0)**2,
                 .0036+.0020*(1-t0),thread[1+j%2],tag)
        for t0,extent in [(0.31,.033),(.62,.014)]:
            x,z = vine(t0)
            rose(embroider,x-.010,z,extent,tag)
        boot_shape = [[.020,s*.156,.041,.048,.134],[.034,s*.156,.042,.053,.137],
                      [.058,s*.156,.044,.051,.131],[.078,s*.155,.000,.042,.080],
                      [.108,s*.153,-.017,.039,.059],[.161,s*.149,-.022,.041,.052],
                      [.186,s*.145,-.023,.044,.060]]
        loft('Hand lasted western boot',boot_shape,boot,f'shoe {i}',detail=(36,48))
        loft('Squarish tooled toe',[[.030,s*.156,.116,.046,.060],[.044,s*.156,.117,.051,.060],
                                   [.062,s*.156,.112,.045,.060],[.074,s*.156,.103,.033,.047]],
             toe,f'shoe {i}',detail=(19,40))
        loft('Stacked underslung heel',[[.003,s*.153,-.041,.035,.039],[.011,s*.153,-.042,.041,.044],
                                      [.039,s*.156,-.042,.042,.046]],sole,f'shoe {i}',detail=(12,35))
        a = np.linspace(0,2*pi,52)
        tube('Boot welt running stitch',loft_points(boot_shape,.032,a)+np.c_[.0011*np.sin(a),.0011*np.cos(a),0*a],
             .00124,stitching,f'shoe {i}',8)
        t = np.linspace(0,2*pi,55)
        for j in (0,1):
            p = np.c_[s*(.156+(.029-.006*j)*np.sin(t)),
                      .122+(.026-.006*j)*np.cos(t)+.007*np.cos(3*t),
                      .073+.0009*j-.006*np.cos(t)]
            tube('Tooled boot toe scroll',p,.00091,stitching,f'shoe {i}',7)

    for zh in (1.109,1.127,1.137):
        a = np.linspace(0,2*pi,77)
        tube('Waistband twin needle topstitch',waist(zh,a,.0020),.0011,stitching,'chest',7)
    a = np.linspace(0,2*pi,100,endpoint=False)[None,:]
    h = np.linspace(1.106,1.134,8)[:,None]
    p = waist(h,a,.0041)
    solidify(grid('Tooled bridle leather belt',p,belt,'chest',wrap=True),.003)
    for theta in (.28,1.02,2.12,2.86,3.43,4.27,5.34,6.02):
        h = np.linspace(1.091,1.142,12)
        a = np.broadcast_to(theta,h.shape)
        tube('Raised stitched belt loop',waist(h,a,.0063),.00325,denim_seam,'chest',8)
    u = np.linspace(0,1,28)
    tube('Front fly topstitch',waist(.956+.154*u,.035+.14*np.sin(pi*u*.80),.0018),.0012,stitching,'chest',7)

    for s in (-1,1):
        def pocket(a,h,offset=0):
            return waist(h,pi+s*a,offset)
        perimeter = [[0,.23,.992],[.2,.71,.955],[.4,1.05,.978],
                     [.63,1.01,1.063],[.83,.23,1.067],[1,.23,.992]]
        a,h = cubic(perimeter,np.linspace(0,1,54)).T
        tube('Rear jeans pocket perimeter',pocket(a,h,.0021),.00125,stitching,'chest',8)
        tube('Rear jeans pocket inner stitch',pocket(.62+.93*(a-.62),1.015+.93*(h-1.015),.00228),
             .00078,stitching,'chest',8)
        a = np.linspace(.28,.97,47)
        h = 1.037-.043*np.maximum(0,1-np.abs((a-.62)/.33))**1.31
        for dh in (0,.006):
            tube('Rear pocket western chevron',pocket(a,h+dh,.00265),.0011,stitching,'chest',7)
        q = waist(1.052+.056*(u**1.65),s*(.42+.52*u),.0021)
        tube('Front scoop pocket topstitch',q,.00121,stitching,'chest',8)

    d = waist(1.123,0,.007)[1]
    ellipsoid('Silver western belt buckle',(0,d,1.120),(.044,.0070,.0335),sterling,'chest',42,26)
    ellipsoid('Oval turquoise buckle centerpiece',(0,d+.0068,1.120),(.029,.0073,.023),turquoise,'chest',40,24)
    a = np.linspace(0,2*pi,73)
    for scale in (1,.73):
        tube('Buckle engraved oval rim',np.c_[scale*.041*np.sin(a),0*a+d+.0055,
                                              1.120+scale*.0303*np.cos(a)],.00106,bright,'chest',8)
    for a in np.linspace(0,2*pi,36,endpoint=False):
        ellipsoid('Buckle scalloped engraving',(.035*np.sin(a),d+.0069,1.120+.026*np.cos(a)),
                  (.00125,.0006,.00135),bright,'chest',10,8)
