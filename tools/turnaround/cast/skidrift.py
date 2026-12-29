"""Nell Switch. Both outfits are tailored to the same measured rider."""
from person import Person

from portrait.cut import fabric
from portrait.switchboots import lower
from portrait.switchface import HEAD_DROP
from portrait.switchhair import hair
from portrait.switchmouth import jewelry, teeth
from portrait.switchtrim import accessories
from portrait.switchwear import upper

SHEET,GROUND='08-skidrift.webp',962
PAGE=dict(views=(257,592,998))


def build(sheet,alt=False):
    f=Person(sheet,'skidrift',.002)
    def y(mm):
        return f.ground-mm*.5
    def z(mm):
        return f.side-mm*.5

    measurements=[
        (1440,62,39,-52),(1404,91,71,-66),(1374,134,86,-77),(1347,146,109,-88),
        (1306,141,136,-91),(1262,136,123,-91),(1215,122,95,-84),(1156,111,81,-78),
        (1096,109,73,-81),(1049,119,70,-88),(989,139,81,-104),(936,155,89,-118),
        (893,163,85,-122),(856,159,65,-114),(813,128,42,-87)]
    trunk=[(y(h),f.front-w*.5,f.front+w*.5,z(fr),z(bk)) for h,w,fr,bk in measurements]
    arm_marks=[('top',1428,20),('shoulder',1383,37),(1331,36),(1250,33),('elbow',1167,30),
               (1081,33),(1006,26),('wrist',936,24)]
    legs=[('hip',907,68),(832,66),(748,61),(656,59),('knee',555,51),(469,45),(377,46),
          (270,34),('ankle',156,31),(76,39),(8,50)]
    def limb_rows(marks,x):
        return [(*row[:-2],f.front-x*.5,y(row[-2]),row[-1]*.5) for row in marks]
    leg_profile=[(907,85,-122),(832,90,-108),(748,90,-92),(656,87,-83),(555,80,-65),
                 (469,64,-76),(377,59,-78),(270,49,-58),(156,40,-55),(76,92,-59),(8,158,-51)]
    f.pose(trunk,arm=limb_rows(arm_marks,167),leg=limb_rows(legs,90),neck=y(1417),chin=y(1442-1000*HEAD_DROP),
           crown=y(1694-1000*HEAD_DROP),arm_x=83.5,leg_x=46,face_col=z(5),head_col=z(13),shoulder_col=z(13),
           chest=y(1328),waist=y(1084),hip=y(943),toe=z(119),
           loose=('arm','leg'),arm_side=[(y(h),z(13),w*.5) for *_,h,w in arm_marks],
           leg_side=[(y(h),z(fr),z(bk)) for h,fr,bk in leg_profile])
    face=fabric('skidrift-reference.png')
    wardrobe=fabric('skidrift-alt-wardrobe.png' if alt else 'skidrift-wardrobe.png')
    teeth(f)
    jewelry(f,alt)
    first_chain=len(f.bones)
    hair(f,face,alt)
    slide=(0,HEAD_DROP,0)
    for grid in f.grids:
        grid.P[...,1]-=HEAD_DROP
    for i,(name,parent,a,b) in enumerate(f.bones[first_chain:],first_chain):
        head,tip=a-slide,b-slide
        f.bones[i]=(name,parent,head,tip)
        f.joints[name]=(head,tip)
    for link in f.meta['chains']:
        link['tip'][1]=round(link['tip'][1]-HEAD_DROP,5)
    upper(f,wardrobe,face,alt)
    lower(f,wardrobe,alt)
    accessories(f,wardrobe,alt)
    return f
