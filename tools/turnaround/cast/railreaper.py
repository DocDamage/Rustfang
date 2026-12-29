"""Della Delay's two uniforms use the same conductor's anatomy and sockets."""
from person import Person
from portrait.cut import fabric
from portrait.delay_coat import garment
from portrait.delay_hair import hair
from portrait.delay_hat import cap,hardware
from portrait.delay_limbs import footwear,sleeves
from portrait.delay_mouth import teeth
from portrait.delay_uniform import upper

SHEET,GROUND='14-railreaper.webp',969
PAGE=dict(views=(237,590,965))


def build(sheet,alt=False):
    f=Person(sheet,'railreaper',.00204)

    def Y(mm):
        return f.ground-mm/(1000*f.k)

    def Z(mm):
        return f.side-mm/(1000*f.k)

    def rows(data,x):
        return [(*line[:-2],f.front-x/(1000*f.k),Y(line[-2]),line[-1]/(1000*f.k)) for line in data]

    form=[(1643,51,64,-79),(1612,80,63,-84),(1575,111,87,-94),(1541,146,109,-101),(1500,150,132,-110),
          (1450,139,137,-111),(1390,130,127,-105),(1340,115,122,-103),(1291,103,113,-98),
          (1236,104,111,-101),(1190,111,116,-106),(1148,117,115,-109),(1107,131,120,-113),
          (1052,145,120,-123),(980,134,113,-123),(935,117,96,-121)]
    torso=[(Y(h),f.front-w/(1000*f.k),f.front+w/(1000*f.k),Z(a),Z(b)) for h,w,a,b in form]
    arm=[('top',1611,33),('shoulder',1548,51),(1504,47),(1434,43),('elbow',1328,39),
         (1262,38),(1193,40),(1126,36),('wrist',1040,26)]
    leg=[('hip',1049,61),(978,57),(902,51),(813,48),(718,43),('knee',570,42),
         (465,39),(371,37),(278,36),('ankle',177,37),(94,47),(6,52)]
    side=[(1049,110,-104),(978,98,-97),(902,92,-91),(813,84,-86),(718,70,-83),(570,65,-68),
          (465,62,-66),(371,51,-61),(278,53,-57),(177,56,-57),(94,122,-69),(6,156,-72)]
    f.pose(torso,arm=rows(arm,173),leg=rows(leg,76),neck=Y(1645),chin=Y(1690),crown=Y(1947),
           arm_x=173/(1000*f.k),leg_x=76/(1000*f.k),face_col=Z(3),head_col=Z(-12),shoulder_col=Z(11),
           chest=Y(1510),waist=Y(1203),hip=Y(1063),toe=Z(133),loose=('arm','leg'),
           arm_side=[(Y(h),Z(11),width/(1000*f.k)) for *_,h,width in arm],
           leg_side=[(Y(h),Z(a),Z(b)) for h,a,b in side])
    ref=fabric('railreaper-reference.png')
    cloth=fabric('railreaper-alt-wardrobe.png' if alt else 'railreaper-wardrobe.png')
    teeth(f)
    hair(f,ref,alt)
    cap(f,cloth,alt)
    hardware(f,alt)
    upper(f,cloth,alt)
    sleeves(f,cloth,alt)
    footwear(f,cloth,alt)
    garment(f,cloth,alt)
    return f
