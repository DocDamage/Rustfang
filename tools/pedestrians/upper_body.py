"""Isolated radial bakes for the three moving parts above the waist.

The sources here are dense lofts from each character's own silhouettes. Each
ray crosses one surface, so its intersection can be evaluated directly on the
row instead of building a triangle search tree. Keep the high resolution
coordinates for painting, even where the crowd only has ten columns.
"""
import numpy as np
from measure import median, smooth


def ramp(x, start, end):
    t = np.clip((x - start) / (end - start), 0., 1.)
    return t*t*(3 - 2*t)


def arm_profile(body, side):
    """Separate the sleeve, forearm and palm from the adjacent trunk or bag."""
    arm = body.limbs[side]
    start, end = arm['first'], arm['end']
    rows = np.arange(start, end + 1)
    outer = smooth(arm['outer'][rows], 2)
    inner = smooth(arm['inner'][rows], 2)
    width = median(outer - inner, 3)
    length = end - start
    # Establish the actual build below the armpit. A sleeve can be wider than
    # the biceps, while a wrist, bracelet or separate thumb can be much thinner.
    middle = width[int(.36*length):int(.70*length)]
    diameter = np.clip(np.median(middle), body.tall*.032, body.tall*.102)
    along = (rows - start) / length
    low = np.interp(along, [0, .4, .68, .8, .89, 1], [.8, .74, .64, .49, .58, .36])
    width = smooth(np.clip(width, low*diameter, 1.46*diameter), 2)
    center = outer - width/2
    # A bag can take over the outline for part of the arm. Keep the elbow
    # and wrist on the line established by the unobstructed upper arm.
    shoulder = arm['joint'][0]
    wrist = np.median(center[int(.71*length):int(.91*length)])
    baseline = np.interp(along, [.06, .83], [shoulder, wrist])
    center = baseline + smooth(np.clip(center - baseline, -.36*diameter, .36*diameter), 4)
    center = np.maximum(center, width/2 + 2)
    center = shoulder + (center - shoulder)*ramp(along, 0, .15)
    radius = width/2
    cap = np.sqrt(1 - np.maximum(1 - along/.145, 0)**2)
    radius *= cap
    depth = smooth(radius, 3) * np.interp(along, [0, .18, .49, .78, .9, 1], [1., 1.18, 1.08, 1., 1.22, 1.06])
    depth[0] = 0
    return rows, center, radius, depth


def arm_surface(body, side, z0, seen=None):
    arm = body.limbs[side]
    rows, center, radius, depth = arm_profile(body, side)
    start, end = rows[0], rows[-1]
    length = end - start
    # Keep the elbow between two bending rings. Move the two sleeve rings
    # to either side of an actual cuff when there is a clear step in width.
    lo, hi = int(length*.19), int(length*.395)
    step = radius[lo-2:hi-2] - radius[lo+2:hi+2]
    cuff = (lo + np.argmax(step))/length
    above, below = (cuff-.018, cuff+.018) if np.max(step) > 1.5 else (.245, .35)
    at = np.array([0, .046, .13, above, below, .45, .525, .61, .765, .846, .903, .973, 1])
    y = start + at*length
    mid, half, deep = [np.interp(y, rows, q) for q in (center, radius, depth)]
    reach = np.clip(arm['palm'] - z0, -10, 30)
    z = z0 + reach*at**1.3
    # Carve a thumb and curl the tips toward the palm. Cross sections here
    # are fractions of this character's palm, ordered front to back and round.
    palm = np.clip(half[9], .86*half[8], 1.45*half[8])
    a = np.arange(11)*2*np.pi/10
    x = mid[:, None] + half[:, None]*np.sin(a)
    front = z[:, None] + deep[:, None]*np.cos(a)
    down = np.broadcast_to(y[:, None], x.shape).copy()
    for i, outline in enumerate((
        ((0,1.2),(.7,1),(1,.42),(1,-.4),(.7,-1),(0,-1.2),(-.6,-1),(-.8,-.18),(-1.15,.58),(-.92,1)),
        ((.08,1.12),(.74,.85),(.91,.33),(.9,-.47),(.58,-.99),(.05,-1.11),(-.27,-.9),(-.34,0),(-1.12,.7),(-.81,.98)),
        ((-.12,1),(.22,.86),(.37,.4),(.38,-.21),(.13,-.64),(-.2,-.81),(-.46,-.55),(-.53,-.11),(-.48,.5),(-.33,.87)),
    ), 9):
        dx, dz = np.array(outline).T
        x[i, :10] = mid[9] + palm*dx
        front[i, :10] = z[i] + palm*dz
        if seen:
            # As broad as it is drawn from the side, and where it is drawn.
            row = min(y[i], seen['tip']-2)
            lo, hi = [np.interp(row, seen['rows'], smooth(seen[key], 2)) for key in ('lo', 'hi')]
            breadth = np.clip((hi-lo)/2, .75*palm, 2.1*palm)
            front[i, :10] = (lo+hi)/2 + breadth*dz/np.abs(dz).max()
    down[10, 7:10] += np.array([-.42, .36, .27])*palm
    down[11, :10] += np.array([.17,.1,.02,-.07,-.16,-.24,-.21,-.09,.02,.12])*palm*.5
    # Blunt fingertips: the last full ring keeps most of the palm's breadth instead of closing to a point.
    x[11, :10] = x[11, :10].mean()+(x[11, :10]-x[11, :10].mean())*1.3
    front[11, :10] = front[11, :10].mean()+(front[11, :10]-front[11, :10].mean())*1.12
    x[12] = mid[9] - .25*palm
    front[12] += .15*palm
    points = np.stack((side*x, down, front), -1)
    points[:, -1] = points[:, 0]
    if side < 0:
        points = points[:, ::-1].copy()
    return points, (rows, center, radius), (side*mid[9], end, z[-1])


def head_surface(shape, ring, pick_rows):
    """Trace the jaw independently of the collar. A long chin belongs at
    the front of a ring, not at the same height all the way round the neck.
    """
    b, neck = shape.b, shape.neck
    rows = np.arange(neck+7)
    left, right = (smooth(edge[rows], 2) for edge in b.outer)
    back = smooth(shape.back[rows], 2)
    front = smooth(shape.zf[rows], 1)
    radius = (right-left)/2
    center = (right+left)/2
    # Don't carry a high collar or the shoulder span up into the skull.
    chin = neck-2
    cheek = np.median(radius[chin-17:chin-7])
    thin = ramp(rows, chin-11, chin+1)
    radius = np.minimum(radius, cheek*(1.36-.47*thin) + 30*ramp(rows,chin-13,chin-22))
    # Finish inside the collar. Avoid a broad flat disc when the front
    # drawing has hair, a scarf or a raised shoulder below the chin.
    join = ramp(rows, chin-3, chin+8)
    radius = np.minimum(radius, radius[chin]+1.)*join + radius*(1-join)
    radius *= 1-.32*join
    if shape.fix.get('wild') or shape.fix.get('mane'):
        # Long hair can be twice as wide as the jaw. Round its lower edge
        # towards the strands carried on the trunk, out of the shoulders.
        radius = smooth(radius, 3)*(1-.17*ramp(rows, chin-11, chin+5))
        center = smooth(center, 3)
    center[chin:] = center[chin]*(1-join[chin:])
    front[chin:] = np.minimum(front[chin:], front[chin])-3*join[chin:]
    back[chin:] = np.maximum(back[chin:], back[chin])+3*join[chin:]
    # Preserve hair and hats while trimming the shoulder flare under the ears.
    jaw = ramp(rows, chin-14, chin-1)
    radius *= 1 - .105*jaw*ramp(rows, chin+6, chin)
    back = smooth(np.maximum(back, np.minimum(back[chin-12],back[chin-7])-3-40*(1-jaw)), 2)
    # If hair continues onto the back, ease the transition from the
    # skull to its narrower lock instead of cutting a step at the nape.
    if shape.tail[neck,0] > 0:
        back = smooth(back, 5)
    # Local protrusion in the profile, restricted to the bridge and nose.
    base = median(front, 2)
    valley = np.array([base[max(0,i-6):i+7].min() for i in rows])
    flat = np.array([valley[max(0,i-6):i+7].max() for i in rows])
    nose = np.clip(front-flat, 0, 8)*ramp(rows, neck*.34, neck*.51)*ramp(rows, chin-6, chin-15)
    nose = smooth(nose, 1)
    # The head island is continuous from one temple to the other. Increase
    # sampling near the centre of the face so the nose has two sloping sides.
    surface = []
    for i in rows:
        mid = (front[i]-nose[i]+back[i])/2
        depth = max((front[i]-nose[i]-back[i])/2, 1.)
        w, far, power, shift = shape.tail[i]
        extension = (w, far+mid, power, shift-center[i]) if w else None
        x, z = ring(max(radius[i], 1.), depth, 2.12, 96, extension, nose[i])
        surface.append(np.column_stack((center[i]+x, np.full_like(x,i), mid+z)))
    surface = np.array(surface)
    keep = pick_rows([radius,center,back,front,nose*2,shape.tail[rows,1]], 22, ends=0)
    points = np.empty((24,25,3))
    points[1:-1] = surface[keep,::4]
    # The last side rings meet the throat higher than the tip of the chin.
    y = points[1:-1,:,1]
    side = np.sin(np.linspace(0, np.pi*2, 25))**2
    y -= 3.5*side*ramp(y, chin-14, chin-2)*ramp(y, chin+7, chin)
    points[0] = points[1,:-1].mean(0) - [0,.6,0]
    points[-1] = points[-2,:-1].mean(0) + [0,.6,0]
    return points, surface

