"""Exact CT export rectangles, including the 400 m last column and 600 m last row of the original grid."""
from dataclasses import dataclass
import sys

@dataclass(frozen=True)
class Area:
    name: str
    prefix: str
    column: int
    row: int
    widths: tuple
    heights: tuple

    @property
    def bounds(self):
        x=291000-3400+self.column*800-(400 if self.column>=9 else 0)
        y=205200+2700-self.row*800+(200 if self.row>=7 else 0)
        return (x,y-sum(self.heights),x+sum(self.widths),y)

    def photos(self):
        x,_,_,top=self.bounds
        for i,w in enumerate(self.widths):
            y=top
            for j,h in enumerate(self.heights):
                yield self.prefix+f'{i}-{j}.webp',(x,y-h,x+w,y),(w,h),self.column+i,self.row+j
                y-=h
            x+=w

def chosen():
    parts={
        '--whwest':Area('whwest','ww',-5,5,(800,)*2,(800,600,800)),
        '--whmid':Area('whmid','wm',-6,8,(800,)*5,(800,)*2),
        '--whpost':Area('whpost','wp',-8,10,(800,)*3,(800,)*3),
        '--whbeach':Area('whbeach','wb',-5,10,(800,)*4,(800,)*4),
        '--whseam':Area('whseam','ws',-1,12,(800,),(800,800)),
        '--wheast':Area('wheast','we',-1,10,(800,)*4,(800,)*2),
        '--north':Area('north','n',1,-1,(800,)*4,(800,)),
        '--point':Area('point','p',4,12,(800,)*3,(800,)),
        '--unh':Area('unh','u',-3,4,(800,800),(800,800,600,800)),
        '--shore':Area('shore','e',3,7,(800,)*5+(400,),(800,)*5),
        '--heights':Area('heights','h',9,0,(800,800),(800,)*6+(600,)),
    }
    return next((a for k,a in parts.items() if k in sys.argv),Area('south','s',-1,7,(800,)*4,(800,)*3))
