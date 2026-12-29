"""Lux's fitted tank, sewn foil bolero, silver cargos, and stage accessories."""
from math import pi

import numpy as np

from geometry import (bevel_box, cubic, ellipsoid, grid, loft, loft_points,
                      material, mesh, solidify, surface_edges, tube)


def heart(name, center, width, mat, inset, rig, reverse=False):
    x, d, z = center
    t = np.linspace(0,2*pi,17,endpoint=False)
    u = 16*np.sin(t)**3
    v = 13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t)+2.5
    outline = np.c_[u*width/32,0*t,v*width/32]
    ahead = -1 if reverse else 1
    tube(name+' silver frame',outline+center,width*.045,mat,rig,8)
    p = outline*np.array([.94,1,.94])+center
    mid = len(p)
    faceted = mesh(name+' pressed stone',np.r_[p,[[x+width*.14,d+ahead*width*.12,z+width*.10],
                                  [x-width*.13,d+ahead*width*.10,z-width*.076]]],
                   [(i,(i+1)%mid,mid+(i < 8)) for i in range(mid)]
                   +[(16,0,mid,mid+1),(7,8,mid+1,mid)],inset,rig,smooth=False)
    return faceted


def sew(cuts, skin):
    nylon = material('Silver ripstop', 'd9d8dd',.44,.26,kind=32,grain=.039,coat=.18)
    nylon_edge = material('Silver seam binding','b1adb6',.52,.17,grain=.024)
    nylon_light = material('Silver welt stitch','f0edf0',.55,.10)
    jacket = material('Raspberry laminated foil','d02178',.33,.40,kind=16,grain=.031,coat=.36)
    foil_dark = material('Raspberry seam bias','92274f',.39,.18,kind=16,grain=.022,coat=.26)
    foil_edge = material('Pink topstitch','ef609c',.33,.22,kind=16,coat=.36)
    pink = material('Pink molded sneaker','ce2469',.44,.07,grain=.029,coat=.17)
    pink_shadow = material('Pink sneaker overlays','922b58',.41,.08,grain=.019)
    blue = material('Cobalt taffeta tape','254493',.43,.29,kind=32,grain=.04,coat=.2)
    blue_edge = material('Cobalt overlock','536abb',.59,.10,grain=.031)
    ivory = material('Warm white athletic cotton','eee7e0',.63,grain=.045)
    rubber = material('Cloud EVA','e7ded6',.55,grain=.042)
    tread = material('Raspberry outsole','983855',.58,grain=.047)
    woven = material('Black webbing','252531',.78,grain=.05)
    chrome = material('Brushed chrome','c1c0c9',.24,.82,kind=48,grain=.019,coat=.25)
    gunmetal = material('Cuff anodized alloy','5b5573',.29,.75,kind=48,coat=.3)
    heart_pink = material('Faceted hot pink acrylic','f02c94',.24,.35,kind=16,coat=.6)
    magenta = material('Magenta micro LEDs','ff80d7',.24,.06,kind=56,coat=.3)
    azure = material('Violet blue micro LEDs','939cfe',.22,.06,kind=56,coat=.3)
    for pixel in (magenta,azure):
        shader = pixel.node_tree.nodes['Principled BSDF']
        shader.inputs['Emission Color'].default_value = pixel.diffuse_color
        shader.inputs['Emission Strength'].default_value = .5

    body = [[1.207,0,.005,.121,.097],[1.281,0,.008,.122,.101],
            [1.320,0,-.001,.120,.092],[1.354,0,-.004,.115,.069],
            [1.391,0,-.009,.087,.060],[1.423,0,-.014,.051,.059],
            [1.469,0,-.006,.049,.054],[1.492,0,-.008,.050,.047]]
    loft('Neck and collarbones',body,skin,'chest',detail=(34,60))
    loft('Exposed waist',[[1.057,0,-.010,.126,.079],[1.090,0,-.010,.115,.084],
                         [1.140,0,-.008,.114,.091]],skin,'chest')
    z = np.linspace(1.101,1.379,53)[:,None]
    a = np.linspace(0,2*pi,89,endpoint=False)[None,:]
    lowered = np.exp(-((np.sin(a)/.67)**4))*.091*(np.maximum(0,np.cos(a))**2)
    tank_cut = np.array(cuts['tank'])
    tank_cut[-2:,3] += [.001,.013]
    p = loft_points(tank_cut,z,a,lambda h,t,w,d:
                    (w+.0007*np.sin(29*t+59*h),d+.0007*np.cos(25*t+174*h),h))
    upto = ((z-z.min())/(z.max()-z.min()))
    p[:,:,2] = z-lowered*upto**3
    p[:,:,1] += .027*np.maximum(0,np.cos(a))*upto**2
    _, d, w, r = np.moveaxis(cubic(body,p[:,:,2]),-1,0)
    front = d+r*np.sqrt(np.maximum(0,1-(p[:,:,0]/w)**2))
    p[:,:,1] = np.where((np.cos(a)>0)&(p[:,:,2]>1.21)&(abs(p[:,:,0])<w),
                       np.maximum(p[:,:,1],front+.0036),p[:,:,1])
    obj = grid('Scoop neck stretch tank',p,ivory,'chest',wrap=True)
    solidify(obj,.0018)
    for label, row in [('Tank hem',p[0]),('Scoop neckline binding',p[-1])]:
        tube(label,np.r_[row,row[:1]],.0027,ivory,'chest',9)

    def shell_folds(h,a,w,d):
        q = (.0022*np.sin(9*a+23*h)+.0011*np.cos(17*a+53*h)
             +.0041*np.cos(23*h+3*np.sin(a)))
        return w+q,d+1.18*q,h+.0014*np.sin(7*a+24*h)

    def shell_open(h):
        a = .62+.48*np.clip((h-1.296)/.134,0,1)
        return a, 2*pi-a

    obj, shell = loft('Open back-and-front bolero',cuts['jacket'],jacket,'chest',
                      shell_folds,shell_open,detail=(54,100))
    solidify(obj,.0045)
    surface_edges('Bolero topstitch',shell,foil_edge,'chest',.0023)
    a = np.linspace(.62,2*pi-.62,103)[None,:]
    z = np.linspace(1.111,1.137,10)[:,None]
    band = loft_points(cuts['jacket'],z,a,shell_folds)
    band[:,:,0] += .0038*np.sin(a)
    band[:,:,1] += .0055*np.cos(a)
    obj = grid('Cropped hem facing',band,foil_dark,'chest')
    solidify(obj,.0024)
    tube('Cropped hem outer stitch',band[0],.0021,foil_edge,'chest',7)
    for a in [1.55,2.45,3.80,4.73]:
        z = np.linspace(1.119,1.415,65)
        p = loft_points(cuts['jacket'],z,a+.07*np.sin(25*z),shell_folds)
        p[:,0] += .001*np.sin(a)
        p[:,1] += .0021*np.cos(a)
        tube('Princess seam in foil',p,.0014,foil_edge,'chest',7)

    a = np.linspace(.67,2*pi-.67,106)[None,:]
    u = np.linspace(0,1,14)[:,None]
    s = np.sin(a)
    front = np.cos(a)
    radius = .070+u*(.065+.023*abs(s))
    collar = np.stack([s*radius,-.012+(.069+.052*u)*front,
                       1.386+u*(.040+.019*abs(s))+.008*(-front)+0*s],-1)
    obj = grid('Wide pink roll collar',collar,jacket,'chest',reverse=False)
    solidify(obj,.0048)
    surface_edges('Collar folded welt',collar,foil_edge,'chest',.00165)
    heart('Back emblem',(0,-.122,1.267),.161,chrome,heart_pink,'chest',reverse=True)
    t = np.linspace(0,2*pi,81)
    tube('Black stage choker',np.c_[.052*np.sin(t),-.010+.056*np.cos(t),1.435-.003*np.cos(t)],
         .0031,woven,'chest',8)
    t = np.linspace(-1.10,1.10,59)
    tube('Fine sterling necklace',np.c_[.075*np.sin(t),.033+.055*np.cos(t),
                                       1.362+.046*np.abs(t)**1.37],.0012,chrome,'chest',7)
    heart('Pendant',(0,.089,1.360),.034,chrome,heart_pink,'chest')

    for side, s in enumerate((1,-1)):
        arm = f'arm {side}'
        rows = np.asarray(cuts['sleeve']).copy()
        rows[:,1] *= s
        def sleeve_folds(h,a,w,d):
            u = (h-1.061)/.328
            gather = (1-np.exp(-37*u))*np.exp(-5.2*u)
            sheer = .0043*np.cos(6*a+29*h*s)+.0031*np.cos(9*a-15*h)
            cross = .011*np.cos(48*h+3*a+.75*np.sin(3*a))*(.64+.36*np.cos(a))
            relief = (sheer+cross)*np.sin(pi*np.clip(u,0,1))**.48
            relief += .007*gather*np.cos(15*a-13*u)
            return w+relief,d+.94*relief,h+.0044*np.cos(6*a+20*h)*np.sin(pi*u)
        _, sleeve = loft('Balloon sleeve',rows,jacket,arm,sleeve_folds,detail=(68,77))
        for a in [1.28*s,3.03*s]:
            h = np.linspace(1.068,1.34,65)
            p = loft_points(rows,h,a,sleeve_folds)
            p[:,0] += .0015*np.sin(a)
            p[:,1] += .0015*np.cos(a)
            tube('Sleeve felled seam',p,.00165,foil_edge,arm,7)
        loft('Gathered foil cuff',[[1.039,s*.232,-.002,.039,.041],
                                 [1.053,s*.231,-.002,.050,.050],
                                 [1.072,s*.229,-.002,.057,.056]],foil_dark,arm,
             lambda h,a,w,d:(w+.0009*np.cos(19*a),d+.0009*np.cos(19*a),h),detail=(14,60))
        loft('Forearm',[[.889,s*.262,.007,.023,.025],[.936,s*.258,.004,.026,.029],
                        [.991,s*.249,-.001,.032,.034],[1.036,s*.237,-.003,.037,.041],
                        [1.098,s*.217,-.009,.038,.039],[1.168,s*.203,-.015,.031,.034]],
             skin,arm,detail=(30,35))
        loft('Pixel cuff base',[[.893,s*.267,.006,.041,.041],[.901,s*.266,.005,.045,.044],
                                [.942,s*.257,.005,.045,.045],[.952,s*.254,.005,.041,.042]],
             gunmetal,arm,detail=(12,45))
        for height in (.897,.945):
            a = np.linspace(0,2*pi,49)
            x = s*(.267-(height-.897)*.23)
            p = np.c_[x+.043*np.sin(a),.005+.045*np.cos(a),height+0*a]
            tube('Reflective cuff rim',p,.0032,chrome,arm,8)
        for row, height in enumerate((.911,.930)):
            for col,a in enumerate(np.linspace(-1.46,1.46,7)):
                x = s*(.266-(height-.897)*.25)
                bevel_box('Pixel light diffuser',(x+.044*np.sin(a),.005+.046*np.cos(a),height),
                          (.013,.005,.013),.0023,azure if (row+col)%3==0 else magenta,arm,a)
                bevel_box('Pixel light diffuser',(x+.044*np.sin(a),.005-.046*np.cos(a),height),
                          (.013,.005,.013),.0023,magenta if (row+col)%3==0 else azure,arm,-a)

        trousers = np.asarray(cuts['trousers'])
        rise = np.asarray(cuts['rise'])
        leg = f'leg {side}'

        def parachute(h,a,offset=0):
            h,a = np.broadcast_arrays(h,a)
            x,d,w,r = np.moveaxis(cubic(trousers,h),-1,0)
            u = np.clip((h-.119)/.751,0,1)
            gathered = .0065*np.exp(-14*u)*np.sin(12*a-.94+27*u)
            fold_heights = .78+.27*np.cos(2.3*a+.8*side)
            folds = ((.0065+.0068*(1-u))*np.sin(4*a+9*u+side*.9)
                     +.0048*np.cos(7*a-21*u+.61*side)
                     +.0039*np.cos(11*a+24*u+side)
                     +.0043*np.sin(33*u*fold_heights+2*a))*np.sin(pi*u)**.61
            for center,phase,strength in [(.12,.9,.010),(.27,2.1,.009),(.42,-.4,.011),(.61,.7,.006)]:
                ridge = u-center-.06*np.cos(a-phase)
                folds += strength*np.exp(-(ridge/.028)**2)*np.sin(a+phase)**2
            ripple = folds+gathered
            f = np.clip((h-.740)/.151,0,1)
            f = f*f*(3-2*f)
            _, cy, wr, dr = np.moveaxis(cubic(rise,h),-1,0)
            b = pi*(a+.5*pi)/(2*pi)
            qx = (x+(w+ripple+offset)*np.sin(a))*(1-f)+(wr+ripple*.29+offset)*np.sin(b)*f
            qd = (d+(r+ripple+offset)*np.cos(a))*(1-f)+(cy+(dr+ripple*.29+offset)*np.cos(b))*f
            return np.stack([s*qx,qd,h+.004*np.sin(a*5+22*u)*(1-f)*np.sin(pi*u)],-1)

        h = np.linspace(.119,1.067,135)[:,None]
        a = np.linspace(-.5*pi,1.5*pi,94)[None,:]
        # At the rise, the inboard edges meet the opposite side along the central seam.
        # The duplicate end columns close the ankle and open smoothly into that seam.
        cargo = parachute(h,a)
        grid('Gathered silver cargo leg',cargo,nylon,leg,wrap=True,caps=True,reverse=s<0)
        h = np.linspace(.144,1.067,112)[:,None]
        # The blue panel wraps around from back waist to outside shin and the front of each thigh.
        lines = [
            [[.129,1.45],[.295,1.28],[.434,1.15],[.616,1.25],[.815,1.15],[1.067,.42]],
            [[.476,-.44],[.518,-.19],[.600,.26],[.681,.71],[.757,1.22]],
            [[.492,3.43],[.551,3.07],[.630,2.68],[.734,1.86]],
        ]
        for i,line in enumerate(lines):
            h = np.linspace(line[0][0],line[-1][0],62)[:,None]
            angles = cubic(line,h)[...,0]+np.linspace(-.14,.14,12)[None,:]*(1.30 if i else .93)
            panel = parachute(h,angles,.0034)
            grid('Sweep of blue taffeta',panel,blue,leg,reverse=s<0)
            for j in (0,-1):
                seam = parachute(h[:,0],angles[:,j],.00435)
                tube('Tape edge stitching',seam,.00135,blue_edge,leg,7)
        loft('Ankle elastic facing',[[.109,s*.170,-.018,.048,.062],
                                      [.123,s*.171,-.018,.061,.073],
                                      [.141,s*.170,-.018,.079,.081]],nylon_edge,leg,
             lambda h,a,w,d:(w+.003*np.cos(17*a),d+.003*np.cos(17*a),h),detail=(12,70))

        # Box pocket is draped across the same outer form as the cargo stripe.
        t = np.linspace(-1,1,22)[None,:]
        u = np.linspace(0,1,31)[:,None]
        a = 1.15+.61*t+.04*np.sin(u*pi)
        h = .497+.218*u+.022*t+.014*t*t
        pocket = parachute(h,a,.009+.019*np.sin(pi*u)**.58*np.cos(t*pi*.46))
        obj = grid('Box-bellows pocket',pocket,nylon,leg,reverse=s<0)
        solidify(obj,.0036)
        surface_edges('Cargo pocket edge',pocket,nylon_edge,leg,.00185)
        for inset in (0.06,.94):
            z = np.linspace(.510,.690,40)
            a = 1.15+.61*(inset*2-1)+.035*np.sin(pi*(z-.497)/.218)
            p = parachute(z,a,.0137)
            tube('Bellows vertical topstitch',p,.0011,nylon_light,leg,7)
        h = .674+.066*u+.030*t+.011*t*t
        flap = parachute(h,1.15+.58*t,.016+.0036*np.sin(pi*u))
        obj = grid('Cargo flap',flap,nylon,leg,reverse=s<0)
        solidify(obj,.004)
        surface_edges('Stitched cargo flap',flap,nylon_edge,leg,.00155)

        shoe(s,side,pink,pink_shadow,ivory,rubber,tread)

    loft('High waist casing',[[1.023,0,-.010,.143,.085],[1.067,0,-.010,.133,.080],
                             [1.090,0,-.010,.126,.077]],nylon,'chest',detail=(15,75))
    loft('Black web belt',[[1.043,0,-.009,.142,.088],[1.050,0,-.009,.141,.087],
                           [1.083,0,-.009,.131,.083],[1.087,0,-.009,.131,.083]],woven,'chest',detail=(13,76))
    for a in [-.98,.98,2.52,3.77]:
        bevel_box('Blue belt loop',(.139*np.sin(a),-.009+.088*np.cos(a),1.066),
                  (.026,.008,.045),.0028,blue,'chest',a)
    corners = [[-.029,.084,1.043],[.029,.084,1.043],[.029,.084,1.083],
               [-.029,.084,1.083],[-.029,.084,1.043]]
    tube('Polished belt buckle',cubic([(i,*p) for i,p in enumerate(corners)],np.linspace(0,4,61)),
         .0038,chrome,'chest',9)
    tube('Buckle pin',[[0,.087,1.050],[.001,.089,1.063],[.003,.089,1.074]],.0027,chrome,'chest')


def shoe(s,side,pink,overlay,ivory,rubber,tread):
    tag = f'shoe {side}'
    x = s*.175
    lower = [[.003,x,.031,.065,.130],[.011,x,.036,.073,.138],[.027,x,.036,.075,.143],
             [.045,x,.033,.068,.137],[.053,x,.029,.063,.132]]
    def insole(h,a,w,d):
        return w*(1+.07*np.cos(a-.25*s)),d,h-.003*np.cos(6*a)
    loft('Cloud platform cupsole',lower,rubber,tag,insole,detail=(22,69))
    loft('Pink outer tread',[[.002,x,.033,.065,.130],[.012,x,.034,.073,.137],
                             [.020,x,.036,.074,.140]],tread,tag,insole,detail=(11,66))
    upper = [[.038,x,.030,.065,.133],[.060,x,.028,.064,.133],
             [.081,x,.016,.061,.109],[.099,x,-.008,.053,.078],
             [.123,x,-.028,.048,.056],[.143,x,-.032,.041,.045]]
    _, body = loft('Pink high top upper',upper,pink,tag,detail=(29,63))
    t = np.linspace(-1.28,1.28,45)[None,:]
    h = np.linspace(.048,.074,12)[:,None]-.013*(t/1.28)**2
    p = loft_points(upper,h,t)+np.stack([.003*np.sin(t)+0*h,.003*np.cos(t)+0*h,0*h+0*t],-1)
    grid('Contrast toe overlay',p,overlay,tag)
    for row in (p[0],p[-1]):
        tube('Toe cap running stitch',row,.0013,ivory,tag,7)
    for flip in (-1,1):
        a = flip*np.linspace(.55,2.6,51)[None,:]
        h = np.linspace(.058,.080,9)[:,None]+.028*np.sin(a*.77)*abs(np.cos(a*.8))
        p = loft_points(upper,h,a)+np.stack([.004*np.sin(a)+0*h,.004*np.cos(a)+0*h,0*a+0*h],-1)
        grid('Ivory running shoe wave',p,ivory,tag,reverse=flip<0)
    for i in range(5):
        t = np.linspace(-1,1,21)
        tube('Flat threaded lace',np.c_[x+(.031-.0025*i)*t,.044+.018*i+.005*(1-t*t),
                                       .139-.012*i+.005*t+.010*(1-t*t)],.00255,ivory,tag,8)
        for side in (-1,1):
            ellipsoid('Lace eyelet',(x+side*(.032-.0025*i),.044+.018*i,.139-.012*i+.005*side),
                      (.0043,.0037,.0024),overlay,tag,14,9)
