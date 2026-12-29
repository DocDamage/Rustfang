"""Stocky work trousers, properly weighted boots and Inferno's vent guards."""
import numpy as np

from .boarhat import brass
from .cut import dye, path, ring
from .hitchwork import bolt, carving
from .sal import fade, g

RUBBER=dye(0x38312b)


def seat(f,sample,alt):
    def cloth(t):
        a,row=t.get('a'),t.get('v')
        c,s=np.cos(a),np.sin(a)
        if alt:
            front=sample(166+24*s,782+17*np.interp(row,[535,784],[0,1])+5*np.sin(7*s))
            back=sample(1229-23*s,679+47*np.interp(row,[535,784],[0,1])+4*np.cos(6*s))
        else:
            front=sample(218+34*s,791+17*np.sin(3*s))
            back=sample(1251-92*s,row)
        return back+(front-back)*fade(c,-.51,.67)[...,None]
    ring(f,'Gino trouser seat',[(977,0,254,229,-214,535),(927,0,263,233,-219,575),
         (866,0,264,235,-224,618),(795,0,252,223,-214,654),(718,0,224,209,-194,697),
         (654,0,182,172,-153,735),(613,0,96,127,-87,766),(594,0,0,59,59,784)],
         f.trunk_weights(),cloth,49,15,density=1.24)


def trousers(f,sample,j,q,alt):
    bones=f.leg_weights(j)

    def twill(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        if alt:
            source=np.interp(row,[638,740,801,897],[737,769,789,812])
            front=sample(270+q*98+37*s,source)
            back=sample(1254-q*85-32*s,np.interp(row,[638,740,801,897],[700,743,772,814]))
            side=sample(782-29*c,np.interp(row,[638,740,801,897],[697,743,779,817]))
        else:
            front=sample(282+q*81+54*s,np.clip(row,777,881))
            back=sample(1263-q*83-61*s,row)
            side=sample(780-31*c,np.clip(row,650,881))
        color=back+(front-back)*fade(c,-.61,.64)[...,None]
        amount=fade(abs(c),.79,.12)*.68
        color+=(side-color)*amount[...,None]
        if not alt:
            stripe=fade(q*s,.88,.965)*fade(row,718,768)
            pink=sample(786+6*np.sin(2*a),np.clip(row,783,862))
            color+=(pink-color)*(stripe*.79)[...,None]
        return color

    def loose(x,y,z,a,row):
        drape=6*np.sin(6*a+y*.045)+5*np.cos(12*a-y*.021)
        drape*=.49+g(y-416,107)+.75*g(y-217,77)
        x+=drape*np.sin(a)
        z+=drape*np.cos(a)
        y+=17*np.cos(a*2+.028*y)*g(y-330,152)

    ring(f,'Gino twill trouser',[(894,139*q,123,218,-203,638),(816,151*q,131,220,-204,668),
         (733,159*q,129,227,-188,710),(665,161*q,116,223,-177,748),
         (598,166*q,112,209,-164,776),(507,167*q,108,208,-155,801),(450,163*q,115,198,-153,816),
         (393,163*q,119,189,-147,839),(327,164*q,108,176,-137,855),
         (273,164*q,103,157,-126,873),(232,164*q,89,140,-112,887),
         (208,164*q,77,125,-105,897)],bones,twill,47,14,shape=loose,density=1.35)


def boot(f,sample,j,q,alt):
    x=q*162
    bones=f.leg_weights(j)
    foot=f'foot{j}'

    def leather(t):
        a,row=t.get('a'),t.get('v')
        s,c=np.sin(a),np.cos(a)
        cx=275+q*101 if alt else 283+q*106
        back=1257-q*114 if alt else 1261-q*134
        fr=sample(cx+42*s,row)
        bk=sample(back-36*s,row)
        if alt:
            flank=sample(756-42*c,np.clip(row,927,992))
            clear=sample(cx+34*s,np.interp(row,[834,948,1006],[948,960,1001]))
            fr+=(clear-fr)*fade(row,963,917)[...,None]*.94
        else:
            flank=sample(760-44*c,row)
        core=bk+(fr-bk)*fade(c,-.22,.72)[...,None]
        return core+(flank-core)*fade(abs(c),.73,.15)[...,None]*.67

    ring(f,'Gino boot leather',[(248,x,76,137,-106,845),(231,x,89,147,-108,860),
         (209,x,93,146,-106,875),(166,x,86,139,-98,903),(127,x,81,157,-102,929),
         (95,x,91,204,-101,947),(70,x,101,242,-107,966),(54,x,105,252,-107,985),
         (34,x,103,247,-103,994)],bones,leather,46,10,power=2.65,density=1.43)
    ring(f,'Gino boot sole',[(46,x,102,250,-107,991),(38,x,108,257,-111,996),
         (23,x,109,258,-112,999),(14,x,105,254,-109,1004),(7,x,101,247,-104,1008),
         (7,x,0,69,69,1009)],foot,RUBBER,43,7,power=3.27,density=1.14)
    for i in range(10):
        z=-91+34*i
        span=83 if i in (0,9) else 101
        path(f,'sole lug',[(x-span,13,z),(x+span,13,z)],11.9,RUBBER,foot,n=4,seg=6,up=(0,1,0),flat=.88)

    if alt:
        boot_guard(f,x,bones,foot)
    else:
        lace(f,x,bones)


def lace(f,x,bones):
    cord=dye(0x85705a)
    for j in range(7):
        y=226-17*j
        z=np.interp(y,[124,165,209,232],[154,137,143,147])
        for q in (-1,1):
            path(f,'boot lace',[(x+q*44,y+5,z-12),(x,y,z+5),(x-q*42,y-7,z-9)],3.1,
                 cord,bones,n=8,seg=6,up=(0,1,0))
            bolt(f,'boot eyelet',x+q*44,y+4,z-11,bones,2.7)


def boot_guard(f,x,bones,foot):
    def z(u,v):
        return np.interp(v,[83,130,202,244],[196,160,150,151])-.0027*(u-x)**2
    for q in (-1,1):
        lip=x+q*65
        p=[(lip-11,221),(lip+11,226),(lip+16,163),(lip+12,93),(lip-10,78),(lip-17,106)]
        carving(f,'Gino boot brace brass',p,z,12,bones,brass,rise=5,segments=22)
        for y in (108,152,207):
            bolt(f,'boot brass',lip,y,z(lip,y)+15,bones,5)
    for i,y in enumerate((92,130,168,216)):
        p=[(x-67,y,z(x-67,y)+8),(x,y+7,z(x,y)+9),(x+67,y,z(x+67,y)+8)]
        path(f,'Gino boot vent bar brass',p,7 if i in (0,3) else 5,brass,
             bones,n=22,seg=8,flat=.59,up=(0,0,1))
    for y in (146,214):
        ring(f,'Gino boot strap',[(y+12,x,86,161,-103,0),(y+9,x,91,169,-110,0),
             (y-9,x,91,171,-110,0),(y-12,x,86,163,-103,0)],bones,
             dye(0x534132),31,9,power=2.52)


def lower(f,sample,alt):
    seat(f,sample,alt)
    for j,q in enumerate((-1,1)):
        trousers(f,sample,j,q,alt)
        boot(f,sample,j,q,alt)
