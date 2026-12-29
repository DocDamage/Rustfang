"""Leon Lacquer and Midnight Ronin are fitted to one body and wrist rig."""
from person import Person
from actor import chain

from portrait.cut import fabric
from portrait.lacquer_coat import upper
from portrait.lacquer_hair import hair, sheet_points
from portrait.lacquer_mouth import fittings
from portrait.lacquer_trousers import lower
from portrait.lacquer_trim import trim

SHEET,GROUND='10-blacktop.webp',963
PAGE=dict(views=(244,575,930))


def build(sheet,alt=False):
    f=Person(sheet,'blacktop',.002)
    def y(mm):
        return f.ground-.5*mm
    def z(mm):
        return f.side-.5*mm

    profile=[(1533,73,63,-79),(1506,108,86,-91),(1465,153,115,-99),(1413,158,119,-97),
             (1359,149,129,-93),(1311,140,121,-89),(1262,131,115,-86),(1202,121,108,-87),
             (1140,122,97,-90),(1080,132,101,-104),(1010,142,107,-114),(937,144,101,-103),
             (881,118,69,-79)]
    trunk=[(y(h),f.front-.5*w,f.front+.5*w,z(fr),z(bk)) for h,w,fr,bk in profile]
    arms=[('top',1507,28),('shoulder',1468,46),(1392,44),(1324,38),('elbow',1258,35),
          (1164,40),(1087,31),(1020,26),('wrist',977,23)]
    legs=[('hip',1005,70),(936,68),(845,67),(749,60),(658,55),('knee',568,52),(475,44),
          (387,50),(282,45),('ankle',131,29),(66,40),(7,45)]

    def limb(marks,x):
        return [(*r[:-2],f.front-.5*x,y(r[-2]),.5*r[-1]) for r in marks]
    leg_z=[(1005,102,-111),(936,103,-108),(845,95,-102),(749,88,-86),(658,82,-77),(568,79,-69),
           (475,69,-71),(387,64,-78),(282,52,-72),(131,45,-54),(66,103,-60),(7,162,-58)]
    f.pose(trunk,arm=limb(arms,181),leg=limb(legs,91),neck=y(1535),chin=y(1561),crown=y(1794),
           arm_x=90.5,leg_x=45.5,face_col=z(1),head_col=z(-12),shoulder_col=z(11),loose=('arm','leg'),
           chest=y(1444),waist=y(1189),hip=y(1034),toe=z(126),
           arm_side=[(y(h),z(11),w*.5) for *_,h,w in arms],leg_side=[(y(h),z(fr),z(bk)) for h,fr,bk in leg_z])
    ref=fabric('blacktop-reference.png')
    sample=fabric('blacktop-alt-wardrobe.png' if alt else 'blacktop-wardrobe.png')
    fittings(f,alt)
    hair(f,ref,alt)
    if alt:
        knots=sheet_points(f,[(-103,1121,76),(-129,1017,98),(-156,905,111),(-164,765,100)])
        tails=chain(f,['sash knot','sash fold','sash end'],'hips',knots,'cloth',-1,.89)
    else:
        knots=sheet_points(f,[(6,1113,-85),(15,1057,-103),(36,1003,-112),(43,940,-111)])
        tails=chain(f,['coat waist','coat vent','coat hem'],'hips',knots,'cloth',1,.74)
    neck=upper(f,sample,ref,alt,tails)
    lower(f,sample,ref,alt)
    trim(f,sample,alt,tails,neck)
    return f
