"""Gino Gristle, Grease Trap. Both costumes fit this heavy boar frame."""
from person import Person

from portrait.boarapron import apron
from portrait.boarboots import lower
from portrait.boarcoat import upper
from portrait.boarfittings import face_fittings
from portrait.boarhat import helmet, toque
from portrait.cut import fabric

SHEET, GROUND = '06-grease-trap.webp', 970
PAGE = dict(views=(251,667,1060))


def build(sheet,alt=False):
    f=Person(sheet,'greasetrap',.002)
    body=[(136,170,332,609,749),(175,127,375,590,760),(227,99,403,562,777),(276,88,414,544,791),
          (330,88,414,519,793),(388,77,425,505,796),(454,86,416,517,791),(507,99,403,548,779),
          (552,112,390,556,771),(589,143,359,571,741)]
    arm=[('top',85,149,21),('shoulder',85,201,48),(85,260,51),('elbow',85,342,50),
         (85,381,48),(85,438,40),('wrist',85,487,33)]
    leg=[('hip',177,511,75),(170,584,72),(164,674,68),('knee',163,735,63),
         (157,804,61),(156,849,49),('ankle',155,899,43),(155,934,53),(155,970,62)]
    # Both costumes share the same physical rig and anatomy. The left profile drawings
    # have different column origins, so translate the canonical side measurements only.
    offset=f.side-667
    leg_side=[(511,542,782),(580,549,775),(640,557,765),(735,574,758),
              (806,591,754),(849,602,740),(899,612,721),(933,568,735),(970,539,736)]
    f.pose([(y,x0,x1,z0+offset,z1+offset) for y,x0,x1,z0,z1 in body],
           arm=arm,leg=leg,neck=139,chin=137,crown=-24,face_col=664+offset,head_col=657+offset,
           shoulder_col=663+offset,chest=239,waist=386,hip=493,arm_x=166,leg_x=82,
           arm_side=[(y,667+offset,53) for y in (149,201,260,342,381,438,487)],
           leg_side=[(y,z0+offset,z1+offset) for y,z0,z1 in leg_side],
           loose=('arm','leg'))
    tag='greasetrap-alt' if alt else 'greasetrap'
    wardrobe=fabric(tag+'-wardrobe.png')
    ref=fabric('greasetrap-reference.png')
    face_fittings(f,ref,alt)
    if alt:
        helmet(f,wardrobe)
    else:
        toque(f,wardrobe)
    upper(f,wardrobe,ref,alt)
    lower(f,wardrobe,alt)
    apron(f,wardrobe,alt)
    return f
