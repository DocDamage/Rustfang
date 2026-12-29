"""Ida's olive field coat and crimson siege uniform share the same body and wrist sockets."""
from actor import chain
from person import Person
from portrait.barra_coat import upper
from portrait.barra_hair import hair, pixels
from portrait.barra_helmet import hat
from portrait.barra_mouth import teeth
from portrait.barra_skirt import skirt, boots
from portrait.cut import fabric

SHEET,GROUND='12-warbringer.webp',965
PAGE=dict(views=(248,640,1011))


def build(sheet,alt=False):
    f=Person(sheet,'warbringer',.002)
    def Y(mm):
        return f.ground-.5*mm
    def Z(mm):
        return f.side-.5*mm

    form=[(1421,76,68,-87),(1402,98,86,-94),(1383,139,112,-102),(1353,164,122,-112),
          (1320,180,139,-121),(1276,181,153,-117),(1228,177,156,-115),(1174,168,142,-109),
          (1121,161,128,-109),(1070,154,120,-111),(1024,154,114,-114),(976,158,116,-120),
          (932,167,119,-122),(885,175,114,-127),(833,179,103,-119),(790,134,84,-107)]
    torso=[(Y(h),f.front-.5*w,f.front+.5*w,Z(a),Z(b)) for h,w,a,b in form]
    arm=[('top',1408,29),('shoulder',1349,56),(1302,56),(1233,53),('elbow',1148,46),
         (1091,46),(1030,43),(977,36),('wrist',927,29)]
    leg=[('hip',905,81),(841,78),(752,72),(670,69),(604,64),('knee',532,61),
         (467,56),(387,53),(305,50),(246,48),('ankle',164,39),(86,55),(7,62)]
    line_z=[(905,110,-118),(841,107,-116),(752,100,-105),(670,94,-98),(604,87,-91),(532,85,-87),
            (467,79,-91),(387,71,-96),(305,62,-88),(246,58,-73),(164,53,-68),(86,123,-69),(7,173,-68)]

    def rows(marks,pos):
        return [(*r[:-2],f.front-.5*pos,Y(r[-2]),.5*r[-1]) for r in marks]
    f.pose(torso,arm=rows(arm,208),leg=rows(leg,105),neck=Y(1404),chin=Y(1425),crown=Y(1660),
           arm_x=104,leg_x=52.5,face_col=Z(3),head_col=Z(-7),shoulder_col=Z(14),
           chest=Y(1315),waist=Y(1038),hip=Y(924),toe=Z(145),loose=('arm','leg'),
           arm_side=[(Y(h),Z(14),w*.5) for *_,h,w in arm],leg_side=[(Y(y),Z(a),Z(b)) for y,a,b in line_z])
    portrait=fabric('warbringer-reference.png')
    sample=fabric('warbringer-alt-wardrobe.png' if alt else 'warbringer-wardrobe.png')
    teeth(f,alt)
    hair(f,portrait,alt)
    hat(f,sample,alt)
    tails={}
    for q in (-1,1):
        knots=[(98*q,925,-83),(133*q,747,-95),(156*q,563,-115),
               (164*q,350 if alt else 376,-113)]
        names=[f'coat hang {q}',f'coat fold {q}',f'coat hem {q}']
        tails[q]=chain(f,names,'hips',pixels(f,knots),'cloth',q,.92 if alt else .83)
    upper(f,portrait,sample,alt)
    boots(f,portrait,sample,alt)
    skirt(f,sample,alt,tails)
    return f
