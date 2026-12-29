"""The fitted bodice, rolled collar and circular skirt drawn for Vintage Collector A."""
import numpy as np
from cloth import Top, lay, lin, ramp, si, ss
from prints import spots


def neckline(x):
    return np.interp(abs(x), [0, 24, 62, 88, 101], [1352, 1382, 1407, 1448, 1545])


class SwingDress(Top):
    def wall(self, P):
        return 7+7*ramp(self.b.flat(P[2]),1120,920)

    def plain(self, P):
        x, f, z = P
        h = self.b.flat(z)
        # A waist seam above the hips, with a gradual flare from the seam.
        t = np.clip((1110-h)/720, 0, 1.1)
        width = 111 + 267*t**.73
        depth = 93 + 218*t**.82
        y = f-self.b.mid+13*t
        angle = np.arctan2(x/width, y/depth)
        wave = np.cos(15*angle+.35*np.sin(3*angle)+.6*t)
        pleats = (wave-.32*np.cos(30*angle+1.2*t))*(3+13*t)*ramp(h,1100,1025)
        skirt = (np.hypot(x/width,y/depth)-1)*depth-pleats
        bodice = super().plain(P)
        w = ramp(h,1090,1190)
        return skirt*(1-w)+bodice*w

    def cut(self, P, d):
        x, y, z = P
        h = self.b.flat(z)
        edge = np.maximum(neckline(x)-h, self.b.mid+8-y)
        hem = self.low+9*(1+np.cos(15*np.arctan2(x,y-self.b.mid)+.6))
        return si(ss(super().cut(P,d), edge, 3), hem-z, 4)

    def paint(self,P,n):
        c = super().paint(P,n)
        x,y,z = P
        h = self.b.flat(z)
        # The facing folds back from the opening, with ivory piping.
        gap = neckline(x)-h
        lapel = (y>self.b.mid+6)*(abs(x)<121)*(h>1340)
        lay(c,lin('971524'),lapel*ramp(gap,43,35))
        lay(c,lin('FFE7CB'),lapel*ramp(abs(gap-7),6,3))
        return c


def fit(b,red,pearl):
    original = b.body
    def fitted(P,raw=False):
        x,y,z = P
        h = b.flat(z)
        # Shape the upper chest under the neckline and draw in the waist.
        bust = np.exp(-((abs(x)-60)/70)**2-((h-1335)/107)**2)
        centre = np.exp(-(x/11)**2-((h-1380)/49)**2)
        return original(P,raw) - (27*bust-5*centre)*ramp(y-b.mid,25,90)
    b.body = fitted
    b.neck(low=b.real(1320))
    dots = spots(pearl,57,10)
    def print_dots(c,P,body):
        if body.on is not None:
            dots(c,P,body)
            return
        x,y,z = P
        h = body.flat(z)
        angle = np.arctan2(x,y-body.mid)
        row = np.floor((h-401)/56)
        radius = np.interp(429+56*row,[390,1110,1320,1550],[334,108,147,125])
        count = np.rint(2*np.pi*radius/56)
        dx = ((angle*count/(2*np.pi)+.5*(row%2))%1-.5)*56
        dz = (h-401)%56-28
        lay(c,lin(pearl),ramp(abs(dx)**1.65+abs(dz)**1.65,55,34))
    t = SwingDress(b,'Dress',red,hem=390,ease=.42,neck='crew',sleeve=1.34,
                   cuff='roll',flare=215,fold=.65,arm=.65,pattern=print_dots)
    t.make(tris=9600)
    b.bare_legs(b.real(520),70)
    b.gown=t
    for s in [-1,1]:
        x = s*np.linspace(0,86,85)
        z = neckline(x)-5
        pts = np.c_[x,t.onto(x,z)+2,b.real(z)]
        b.rope('Ivory piping '+str(s),[(pts,3.6)],pearl,.36,0.,'chest',390)
        xx = s*np.array([0,32,67,85,107,101,83,50,0])
        zz = np.array([1354,1383,1402,1438,1452,1420,1420,1378,1354])
        yy = t.onto(xx,zz)+5
        b.rope('Folded lapel '+str(s),[(np.c_[xx,yy,b.real(zz)],7)],'A31C26',.36,0.,'chest',340)
    return t



def silhouette():
    """Fit the final dress and shoe lasts, keeping the arm and ankle joints fixed."""
    import bpy
    for obj in list(bpy.context.scene.objects):
        if obj.type != 'MESH':
            continue
        key = obj.name
        vertices = obj.data.vertices
        xyz = np.empty(3*len(vertices), 'f4')
        vertices.foreach_get('co', xyz)
        q = xyz.reshape(-1,3)*1000
        x,y,z = q.T
        side = np.sign(x)
        if key in ('Legs','Feet','Ankle straps','Heels'):
            # The shin narrows just above the ankle bones. Keep a rounded
            # calf belly, and let the instep widen again towards the toe box.
            h = [0,40,70,95,110,135,150,185,220,265,320,370,465]
            cx = np.interp(z,h,[172,172,171,169,167,167,166,162,158,152,146,142,132])
            cy = np.interp(z,h,[20,20,22,24,23,22,22,19,16,12,8,4,0])
            sx = np.interp(z,h,[1.18,1.13,1,.84,.81,.68,.67,.71,.76,.84,.88,.91,1])
            sy = np.interp(z,h,[1.15,1.14,1.02,.81,.76,.64,.64,.71,.8,.87,.94,.97,1])
            if key == 'Ankle straps':
                sx *= .94
                sy *= .96
            x[:] = side*(cx+(abs(x)-cx)*sx + 14*ramp(z,470,125))
            y[:] = cy+(y-cy)*sy
            z[:] += np.interp(z,[0,50,90,150,250],[0,10,16,13,0])
        elif key in ('Dress','Chest','Dress buttons','Coat belt','Coat buckle','Buckle inset') or key.startswith(('Ivory piping','Folded lapel')):
            x[:] *= np.interp(z,[370,600,820,930,1040,1130,1240,1310,1420,1490],
                               [1.11,1.10,1.14,1.09,.97,1.14,1.33,1.28,1.,1.])
        elif key in ('Dress sleeves','Arms','Watch','Watch.001'):
            x[:] += side*np.interp(z,[720,920,1130,1250,1420],[33,31,19,11,0])
        else:
            continue
        vertices.foreach_set('co',(q*.001).ravel())
        obj.data.update()


def finish_portrait():
    """Relax the inner brow, shape the rolls, and rest the bag against the flank."""
    import bpy
    for obj in list(bpy.context.scene.objects):
        if obj.type != 'MESH':
            continue
        key = obj.name
        vertices = obj.data.vertices
        xyz = np.empty(3*len(vertices),'f4')
        vertices.foreach_get('co', xyz)
        q = xyz.reshape(-1,3)*1000
        x,y,z = q.T
        a = abs(x)
        if key.startswith('Brows'):
            z[:] += np.interp(a,[14,24,36,44,58],[-3,-2,1,2,1])
            y[:] -= .6
        elif key == 'Head':
            # Round the cheeks and define the cupid's bow.
            on = ramp(-y,32,70)
            cheek = np.exp(-((a-54)/24)**2-((z-1596)/21)**2)*on
            mouth = np.exp(-(x/29)**4-((z-1568)/13)**2)*on
            y[:] -= 3.5*cheek+2*mouth
            z[:] += (z-1568)*.16*mouth
        elif key == 'Victory rolls and set curls':
            u = ramp(z,1640,1570)
            x[:] *= 1+.09*u
            z[:] += u*(6*np.sin(x*.073)-5)
        elif key == 'Silk rose':
            x[:] += 4
            y[:] -= 4
        elif key in ('Oxblood gussets','Ivory inset','Scalloped lid','Bound leather edges',
                     'Lock plate','Keyway','Turn key','Strap rings','Leather shoulder strap'):
            t = ramp(z,1180,974)
            x[:] += 37*t
            y[:] += 51*t
            z[:] += (18-.14*(x-205))*t
        elif key in ('Feet','Heels','Legs','Ankle straps'):
            # A raised heel counter and longer last, tapering into the instep.
            y[:] *= 1+.14*ramp(z,133,38)
            z[:] += 13*ramp(z,0,65)*ramp(z,174,92)*ramp(y,-83,0)
        elif key == 'Dress':
            # Narrow the bodice slightly below the bust.
            x[:] *= 1-.046*np.exp(-((z-1150)/60)**2)
        else:
            continue
        vertices.foreach_set('co',(q*.001).ravel())
        obj.data.update()

