"""Fitted washed jeans with cutouts, snakeskin insets and hip hardware."""

import numpy as np

from leather import chain, grain, studs
from mesh import TAU, guide, material, micro_relief, net, paint, section, surface, tube


def grade(pattern,name):
    item=pattern['fit'][name]
    vertices=np.asarray(pattern['pattern']['panels'][item['names'][0]]['vertices'])
    widths=(vertices[1:-1,0]-vertices[0,0])/(2*pattern['cm'])
    return [(y,x,d,width/arc,width/arc*ratio)
            for (y,x,d,ratio,arc),width in zip(item['records'],widths,strict=True)]


def build(pattern,skin,m):
    waist=grade(pattern,'Denim waist')
    leg=grade(pattern,'Tapered denim leg')
    denim=material('Ruby | stonewashed black twill','302b2a',.80)
    micro_relief(denim,715,.00018,.33)
    binding=material('Ruby | faded charcoal seams','4c4240',.72)
    thread=material('Ruby | deep gray garment thread','615452',.78)
    purple=material('Ruby | dusk violet fishnet backing','432238',.62)
    belt=m['backing']
    gold=m['gold']

    def waist_pt(y,a,lift=0):
        pad=lift+.65*np.sin(a*18+y*.023)
        return section(waist,y,a,.87,1.47)+np.stack(np.broadcast_arrays(
            pad*np.sin(a),pad*np.cos(a),0*a+0*y),-1)

    t=np.linspace(0,1,58)[:,None]
    a=np.arange(218)[None,:]*TAU/218
    y=334+t*(409-334)+0*a
    grid=waist_pt(y,a)
    # Roll the yoke into the tops of both leg tubes where they branch.
    item=net('Distressed denim yoke',grid,denim,'seat',caps=False)
    item['surfaceProfile']='knit'
    paint(item,grain(denim.diffuse_color[:3],grid,.24),502,524)
    waist_top=np.linspace(0,TAU,146)
    belt_y=np.linspace(330,348,23)[:,None]
    belt_a=np.arange(97)[None,:]*TAU/97
    belt_grid=waist_pt(belt_y,belt_a,2.14)
    net('Black leather belt',belt_grid,belt,'seat',caps=False)
    for k in (0,-1):
        line=belt_grid[k]
        tube('Belt stitched bound edge',np.r_[line,line[:1]],.65,m['piping'],'seat',8)
    a=np.linspace(.27,TAU-.27,43)
    studs('Twin stud rows on belt',waist_pt(335,a,3.19),gold,'seat',1.42)
    studs('Twin stud rows on belt',waist_pt(342,a[::2],3.19),gold,'seat',1.37)
    a=waist_pt(339,0,4.)
    ridge=guide([(-10,-10),(-13,-8),(-13,7),(-11,10),(10,10),(13,8),
                 (13,-8),(11,-10),(-10,-10)],64)
    outline=np.c_[ridge[:,0],np.full(len(ridge),a[1]),a[2]+ridge[:,1]]
    tube('Cast rectangular brass buckle',outline,2.02,gold,'seat',11)
    tube('Buckle prong',guide([(10,a[1]+.45,341),(4,a[1]+.9,339),(-8,a[1]+1.1,339)],21),
         .98,gold,'seat',9)
    for ang in (-1.31,-.55,.55,1.31,2.32,3.14,-2.32):
        heights=np.linspace(327,353,22)
        surround=waist_pt(heights,ang,3.42+.24*np.cos(heights))
        tube('Flat stitched belt loop',surround,2.02,binding,'seat',10)
    for side in (-1,1):
        # The front and rear chain ends meet at the side belt keeper.
        for k in range(2):
            i=np.linspace(0,1,108)
            a=side*(.34+2.55*i)
            y=352+(43+18*k)*np.sin(np.pi*i)**1.14
            path=waist_pt(y,a,2.9+1.48*k)
            chain('Draped linked waist chain',path,3.55+.26*k,gold,'seat',5.31+.35*k)
        for k in (0,1):
            p=guide([(.38+k*.04,357),( .39+k*.04,373),(.49+k*.04,383),(.80+k*.04,389),
                     (1.14+k*.03,389)],50)
            tube('Curved front denim pocket stitching',waist_pt(p[:,1],side*p[:,0],.84),.42,
                 binding if not k else thread,'seat',6)
        shape=guide([(1.99,364),(2.60,370),(2.81,392),(2.72,420),(2.39,430),
                     (2.03,415),(1.99,364)],73)
        pocket=waist_pt(shape[:,1],side*shape[:,0],1.0)
        surface('Panelled back pocket',pocket,[tuple(range(len(pocket)))],binding,'seat')
        tube('Back pocket topstitch',pocket,.51,thread,'seat',7)
        p=guide([(2.00,376),(2.27,384),(2.48,395),(2.77,396)],54)
        tube('Back pocket decorative seam',waist_pt(p[:,1],side*p[:,0],1.23),.51,thread,'seat',7)
    fly_y=np.linspace(349,438,45)
    tube('Stitched fly seam',waist_pt(fly_y,.055+0.08*np.sin(np.pi*(fly_y-349)/89),.63),
         .52,binding,'seat',6)

    def leg_pt(y,a,side,lift=0):
        drape=1.44*np.sin(a*4.0+.111*y)+.82*np.cos(a*9-.16*y)
        drape += 1.12*np.exp(-((y-585)/35)**2)*np.cos(a*3+.265*y)
        drape += 1.79*np.exp(-((y-685)/55)**2)*np.cos(a*3+.16*y)
        pad=lift+drape
        grid=section(leg,y,a,.91,1.22)+np.stack(np.broadcast_arrays(
            pad*np.sin(a),pad*np.cos(a),.52*drape),-1)
        a=np.mod(a,TAU)
        outer=a<=np.pi
        wa=np.where(outer,a,TAU-a)
        fit=np.clip((y-(409+27*np.maximum(0,-np.sin(a))**1.65))/50,0,1)
        fit=fit*fit*(3-2*fit)
        bridge=waist_pt(np.minimum(y,459),wa,lift)
        bridge[...,0]=np.where(outer,bridge[...,0],0)
        grid=bridge+(grid-bridge)*fit[...,None]
        return grid*[side,1,1]

    rips={
        -1: [(451,-.13,7.8,.66,False),(474,-.12,18.7,.62,True),
              (549,.14,9.9,.66,False),(568,.11,14.0,.72,True),(493,3.23,13.0,.53,True)],
         1: [(442,.20,5.1,.64,False),(461,.15,7.0,.72,True),(482,.12,8.2,.66,True),
              (543,-.06,9.3,.75,False),(568,.05,14.50,.69,True),(492,3.08,12.6,.58,True)],
    }

    for side in (-1,1):
        levels,sides=306,218
        t=np.linspace(0,1,levels)[:,None]
        a=np.arange(sides)[None,:]*TAU/sides
        start=409+27*np.maximum(0,-np.sin(a))**1.65
        y=start+t*(770-start)
        grid=leg_pt(y,a,side)
        mask=np.zeros((levels,sides),dtype=bool)
        for j,(h,b,ry,ra,lining) in enumerate(rips[side]):
            theta=np.angle(np.exp(1j*(a-b)))
            edge=(np.abs((y-h)/ry)**2.41+np.abs(theta/ra)**2.03-.18*np.cos(a*27+y*.26+j)-
                  .15*np.sin(a*38-y*.33))
            mask|=edge<1.02
            u=np.linspace(-1,1,60)
            v=np.linspace(-1,1,48)[:,None]
            cut=b+u[None,:]*(ra*1.07)
            cut_y=h+(ry*1.14)*v
            pts=leg_pt(cut_y,cut,side,-.97 if lining else -1.33)
            if lining:
                fabric=net('Recessed purple fishnet repair',pts,purple,'legs',wrap=False)
                fabric['surfaceProfile']='leather'
                row,column=np.mgrid[:48,:60]
                warp=(.5+.5*np.cos(column*.79+row*.91))**8
                weft=(.5+.5*np.cos(column*.79-row*.91))**8
                base=np.asarray(purple.diffuse_color[:3])
                col=base*(1.02-np.maximum(warp,weft)[...,None]*.77)
                col+=np.sin(row*.68+column*.21)[...,None]*[.018,.004,.009]
                paint(fabric,col,(497 if side<0 else 575),612+j*62,False)
            else:
                net('Skin visible inside denim rip',pts,skin,'legs',wrap=False)
            theta=np.linspace(0,TAU,80)
            de=1.+.064*np.sin(theta*13.+j)+.047*np.cos(theta*23.+j*.7)
            yedge=h+ry*np.sign(np.sin(theta))*np.abs(np.sin(theta))**.82*de
            aedge=b+ra*np.sign(np.cos(theta))*np.abs(np.cos(theta))**.98*de
            hem=leg_pt(yedge,aedge,side,.53)
            tube('Ragged indigo tear edge',hem,.59,binding,'legs',7)
            for k,index in enumerate(range(0,78,2)):
                sign=np.sign(yedge[index]-h)
                t0=np.linspace(0,1,8)
                drift=.73+.7*np.sin(k*9.53+j)
                ay=aedge[index]+(.02+.029*np.sin(k*2.123))*t0
                yy=yedge[index]+(1.5+drift)*sign*t0
                fiber=leg_pt(yy,ay,side,.48+.52*np.sin(t0*np.pi))
                tube('Frayed denim strand',fiber,.13+.10*np.cos(k)**2,thread,'legs',5)

        corner_mask=mask[:-1] & np.roll(mask[:-1],-1,axis=1) & mask[1:] & np.roll(mask[1:],-1,axis=1)
        faces=[(i*sides+j,i*sides+(j+1)%sides,(i+1)*sides+(j+1)%sides,(i+1)*sides+j)
               for i in range(levels-1) for j in range(sides) if not corner_mask[i,j]]
        jeans=surface('Cut and washed denim trouser',grid,faces,denim,'legs')
        jeans['surfaceProfile']='knit'
        col=grain(denim.diffuse_color[:3],grid,.23)
        fades=.39*np.exp(-((y-553)/95)**2)*np.maximum(0,np.cos(a))
        wash=.13*np.cos(y*.27+a*13)+.055*np.sin(a*46+y*.55)
        paint(jeans,col*(1+fades[...,None]+wash[...,None]),16 if side<0 else 250,629)
        height=np.linspace(417,687,117)
        lon=1.44+.046*np.sin(.049*height)
        tube('Black outseam binding',leg_pt(height,lon,side,.71),.94,belt,'legs',8)
        tube('Denim topstitch along side',leg_pt(height,lon-.061,side,.66),.34,thread,'legs',7)
        heights=np.arange(416,686,11.)
        studs('Gold outseam studs',leg_pt(heights,1.37+.046*np.sin(.049*heights),side,1.55),
              gold,'legs',1.52)
