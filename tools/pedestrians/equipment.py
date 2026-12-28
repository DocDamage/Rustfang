"""Separate carried bags and mobility aids from the six skin surfaces.
Coordinates in the tables are landmarks on the original turnarounds.
Only working masks and paint samples are changed, never the source files.
"""
import base64
import numpy as np
from measure import Body
from paint import lookup, strip
from shape import ring

# Holding side, front/back centres, profile mirror axis, grip, bag panel and trim.
BAGS = {
    'RF175A': (1, 151, 722, 437, 268, (318, 309, 363, 363), 0x57392a),
    'RF320A': (-1, 155, 722, 442, 265, (321, 302, 379, 358), 0x60233b),
    'RF335A': (-1, 151, 725, 438, 273, (46, 298, 93, 342), 0xb49565),
    'RF360C': (-1, 151, 711, 430, 279, (302, 322, 355, 380), 0x622327),
}

# Ground, neck, fingertips, bottom of shirt, profile centres at the seat,
# front armpit and cuff half widths, distance to the shoes from page top.
SEATED = {
    'RF214A': (402, 154, 289, 263, 290, 560, 37, 56, 380),
    'RF214B': (426, 130, 260, 264, 279, 582, 40, 42, 405),
    'RF214C': (431, 168, 298, 280, 295, 560, 36, 57, 409),
    'RF214D': (400, 160, 262, 263, 280, 575, 37, 39, 381),
    'RF215A': (438, 145, 244, 245, 245, 600, 39, 23, 386),
    'RF215B': (431, 147, 250, 269, 268, 593, 38, 22, 377),
    'RF215C': (430, 143, 234, 249, 275, 587, 37, 24, 378),
    'RF215D': (424, 135, 244, 252, 267, 595, 36, 20, 372),
}

# Grip row, crotch, clear width of a leg pair, centre of both side drawings.
STANDING = {
    'RF216A': (249, 237, 55, 334, 528), 'RF216B': (266, 270, 54, 329, 527),
    'RF216C': (258, 243, 60, 337, 530), 'RF216D': (249, 231, 55, 329, 531),
    'RF217A': (236, 225, 47, 271, 595), 'RF217B': (258, 251, 51, 303, 559),
    'RF217C': (238, 231, 42, 297, 567), 'RF217D': (250, 232, 55, 309, 549),
    'RF218A': (259, 324, 56, 322, 536), 'RF218B': (269, 245, 54, 289, 571),
    'RF218C': (260, 246, 53, 301, 553), 'RF218D': (273, 244, 56, 324, 523),
}


def bag_body(page, who, fix):
    side, cx, cb, mirror, grip, box, trim = BAGS[who]
    x, y, right, bottom = box
    panel = page.rgb[np.linspace(bottom, y, 40).astype(int)[:, None], np.linspace(x, right, 36).astype(int)]
    # The opposite leg and profile show the trouser folds hidden behind the bag.
    for j, centre, direction in [(0, cx, side), (3, cb, -side)]:
        dst = centre + direction*np.arange(10, 120)
        src = 2*centre-dst
        for field in [page.rgb, page.solid, page.masks[j]]:
            field[grip+2:, dst] = field[grip+2:, src]
    j = 2 if side == 1 else 1
    dst = np.arange(*page.cuts[j:j+2])
    src = 2*mirror-dst
    for field in [page.rgb, page.solid]:
        field[grip+2:, dst] = field[grip+2:, src]
    page.masks[j][grip+2:, dst] = page.masks[3-j][grip+2:, src]
    body = Body(page, dict(fix, cx=cx, hands=grip))
    # At the fingertips the mirrored free hand still extends below the grip.
    for sign in (-1,1):
        mask = (body.ys >= grip-2) & (body.ys < grip+25)
        body.edges[sign][mask] = np.interp(body.ys[mask], [grip-3, grip+25],
            [body.edges[sign][grip-3-body.top],body.edges[sign][grip+25-body.top]])
    body.zf[body.ys > grip] = np.minimum(body.zf[body.ys > grip], 44)
    body.zb[body.ys > grip] = np.maximum(body.zb[body.ys > grip], -40)
    body.equipment = dict(kind='bag', side=side, trim=trim, height=(bottom-y)*.0046,
                          handle=(y-grip)*.0042, panel=base64.b64encode((panel*255).astype('u1')).decode())
    return body


def body_for(page, who, fix):
    if who == 'RF171D':
        return sling_body(page, fix)
    if who == 'RF281D':
        body = Body(page, fix)
        rows = (body.ys >= 261) & (body.ys <= 344)
        for side in (-1,1):
            body.edges[side][rows] = np.interp(body.ys[rows],[261,285,322,344],[59,55,54,51])
        body.zf[rows] = np.minimum(body.zf[rows],np.interp(body.ys[rows],[261,312,344],[54,36,32]))
        body.equipment = dict(kind='torch', side=-1)
        return body
    if who in BAGS:
        return bag_body(page, who, fix)
    if who not in STANDING and who not in SEATED:
        return Body(page, fix)
    series, variant = who[:5], who[-1]
    if who in SEATED:
        ground, neck, grip, fork, c2, c3, under, cuff, shoe = SEATED[who]
        page.ground = ground
        kind = 'chair' if series == 'RF214' else 'scooter'
        fix = dict(neck=neck, fork=fork, hands=grip, coat=False, hair=False,
                   arms=((neck+34, under, under+3), (grip-28, under+6, under), (grip, cuff, under)))
        if who == 'RF214B':
            fix['trace'] = dict(front=((115,-21,21),(127,-15,15),(136,-17,17),(151,-40,40)),
                                side=((114,-20,29),(128,-17,15),(140,-16,15),(156,-25,19)))
    else:
        grip, fork, width, c2, c3 = STANDING[who]
        kind = {'RF216': 'crutch', 'RF217': 'walker', 'RF218': 'cane'}[series]
        fix = dict(hands=grip, fork=fork, coat=who == 'RF218A', hem=fork)
        if who == 'RF218A':
            fix['arms'] = ((145,34,33),(180,40,40),(212,44,42),(259,49,46))
        for m in (page.masks[0], page.masks[3]):
            centre = int(np.median(np.nonzero(m[100:160])[1]))
            m[grip+1:, :centre-width] = m[grip+1:, centre+width:] = False
        if kind != 'cane':
            fix['arms'] = ((150, width-8, width-6), (grip-38, width+3, width-3), (grip, width-1, width-3))
    b = Body(page, fix)
    # The wheels, cane and handles extend far beyond the hips in profile.
    # Re-centre on the rider instead of measuring depth from the frame.
    b.zf += ((b.c2-c2)/b.k2+(c3-b.c3)/b.k3)*.5
    b.zb += ((b.c2-c2)/b.k2+(c3-b.c3)/b.k3)*.5
    b.c2, b.c3 = c2, c3
    first = b.neck+8
    if who in SEATED:
        b.zb = np.maximum(b.zb, np.interp(b.ys, [b.neck-12, b.neck+4, first+25, fork], [-36,-21,-32,-37]))
        b.zf = np.minimum(b.zf, np.interp(b.ys, [first, first+32, fork], [32, 39, 36]))
        b.equipment = dict(kind=kind, variant=variant)
        for side in (1, -1):
            edge = b.edges[side]
            mask = b.ys >= grip-9
            edge[mask] = np.interp(b.ys[mask], [grip-9, fork+10, b.g], [under, under+3, 32])
            # Separate the fists from the steering column.
            if kind == 'scooter':
                limb = b.limbs[side]
                end = grip-b.top
                mid = end-27
                limb['outer'] = limb['outer'].copy()
                for key, last in [('inner', cuff), ('outer', cuff+26)]:
                    a = limb[key]
                    a[mid:end+1] = np.interp(b.ys[mid:end+1], [grip-27, grip-14, grip], [a[mid], last, last-1])
    else:
        b.equipment = dict(kind=kind, variant=variant)
        rows = b.ys >= first
        b.zf[rows] = np.clip(b.zf[rows], 12, np.interp(b.ys[rows], [first, grip, fork+35, b.g-40, b.g], [48,39,32,21,46]))
        b.zb[rows] = np.clip(b.zb[rows], -38, -12)
        if kind == 'walker':
            # Use the unoccluded rear trouser panels where the rollator crosses the knees.
            a = np.arange(-width, width+1)
            for y in range(grip+5, b.g-40):
                page.rgb[y, int(b.cx)+a] = page.rgb[y, int(b.cb)-a]
            gap = np.interp(b.ys, [fork, fork+65, b.g], [0, 7, 11])
            b.inner = -gap, gap
            for side in (1,-1):
                b.edges[side][b.ys > grip] = np.interp(b.ys[b.ys > grip], [grip, b.g-50, b.g], [width-4,width-10,width])
    if who in STANDING:
        low = b.ys > grip-2
        if kind == 'cane':
            gap = np.interp(b.ys, [fork, fork+75, b.g], [0, 9, 15])
            b.inner = -gap, gap
        # Find the real trouser edge inside the frame. A flood fill may
        # include the entire gap between the trousers and a support.
        for side in (-1,1):
            delta = np.arange(1,width+1)
            xs = int(b.cx)+side*delta
            ink = np.abs(page.rgb[b.ys[:,None],xs]-page.paper[b.ys[:,None],xs]).max(2)>.19
            reach = (ink*delta).max(1)
            visible = (reach > 22) & low
            if kind == 'walker':
                visible &= (b.ys > b.g-40)
            b.edges[side][visible] = reach[visible]
            section = (b.ys >= min(fork,grip)-16) & (b.ys <= grip+16)
            edge = b.edges[side]
            edge[section] = np.interp(b.ys[section], [min(fork,grip)-17,grip+17],
                                      [min(edge[section][0],width-6),min(edge[section][-1],width-2)])
        depth = np.interp(b.ys, [fork, fork+32, b.g-45, b.g-28, b.g-9], [37,27,18,20,34])
        b.zf[low] = depth[low]+np.interp(b.ys[low],[b.g-28,b.g-8],[0,10])
        b.zb[low] = -depth[low]+np.interp(b.ys[low],[b.g-28,b.g-8],[0,10])
    return b

def sling_body(page, fix):
    # The forearm crosses the shirt, so only the free arm can be measured
    # from a gap. Restore the cloth behind the sling before skinning.
    b = Body(page, dict(fix, coat=True, hem=325, hands=288, cx=152))
    b.equipment = dict(kind='sling')
    b.edges[1] = np.interp(b.ys,[108,125,162,205,228,321],[32,46,44,45,48,56])
    arm = b.limbs[1]
    arm.update(tip=113-b.top, first=110-b.top, joint=(50,125), pit=140-b.top,
               outer=np.full(b.tall,71.),inner=np.full(b.tall,43.))
    return b


def fit_sling(s, atlas, strips):
    b = s.b
    # Turn from the upper arm towards the viewer, then across the chest.
    # Tangent and two normal axes form a right-handed moving frame.
    path = np.array([(46,111,0),(49,116,0),(53,128,0),(57,151,0),
                     (59,164,2),(60,178,8),(59,189,21),(53,193,34),
                     (38,196,45),(20,200,51),(13,202,52),(-8,204,53),(-14,204,53)],float)
    path[:,1] -= b.top
    P = s.parts['armL']
    across = np.array([1.,0.,0.])
    for j, (point, direction, radius) in enumerate(zip(path,np.gradient(path,axis=0),
            [0,11,15,16,17,17,17,18,17,15,11,10,0])):
        axis = direction/np.linalg.norm(direction)
        across -= axis*np.dot(axis,across)
        across /= np.linalg.norm(across)
        dx, dz = ring(radius, radius, 2.4, 10)
        P[j] = point+np.outer(dx,across)+np.outer(dz,np.cross(across,axis))
    s.joints['armL'], s.joints['foreL'] = path[2], path[6]
    s.armL['hand'] = path[-1]
    v = strips['armL'] = strip(P)
    u = np.arange(128)/127
    x = np.interp(u,v,path[:,0])+b.cx
    y = np.interp(u,v,path[:,1])+b.top
    # Sample across the sleeve, then vertically across the sling and knuckles.
    offset = np.sin(np.arange(96)*2*np.pi/96)[None,:]
    bend = np.clip((u-v[4])/(v[7]-v[4]),0,1)[:,None]
    radius = np.interp(u, v, [0,6,10,12,12,13,13,14,14,12,9,8,0])[:,None]
    # The top ring extends past the sloping shoulder. Follow the inked
    # edge of the sleeve so that its cap cannot sample the paper above it.
    limit = b.cx+np.interp(y,b.ys,b.outer[1])-4
    sx = np.minimum(x[:,None]+(1-bend)*radius*offset,limit[:,None])
    atlas[:128,416:] = lookup(b.page.bleed(),sx,y[:,None]+bend*radius*offset)


def leg_paint(s, atlas, strips):
    """Carry the unobstructed trouser panels round the leg where a rod
    or a bag occludes both profile drawings. Keep actual shoes and cuffs."""
    b = s.b
    for side, name, start in ((1,'legL',208),(-1,'legR',312)):
        P = s.parts[name]
        y = np.interp(np.arange(172)/171,strips[name],P[:,:,1].mean(1))
        i = y.round().astype(int).clip(0,b.tall-1)
        angle = np.arange(104)*2*np.pi/104
        local = np.sin(angle)*side*.41+.5
        lo = np.maximum(1,side*b.inner[int(side>0)][i])
        hi = np.maximum(lo+5,b.edges[side][i])
        x = side*(lo[:,None]+(hi-lo)[:,None]*local)
        rows = b.top+y[:,None]
        # Paper and frame rails can cross the entire side view. Extend
        # material from inside each trouser panel at that exact height.
        art = b.page.rgb
        def panel(cx, sign, k):
            source = cx+sign*x*k
            yy = b.at(rows,k)
            cloth = lookup(art,source,yy)
            paper = lookup(b.page.paper,source,yy)
            for fraction in (.57,.36,.72):
                bad = np.abs(cloth-paper).max(2)<.245
                if not bad.any():
                    break
                sample = cx+sign*side*k*(lo+fraction*(hi-lo))
                fill = lookup(art,sample[:,None],yy)
                cloth = np.where(bad[...,None],fill,cloth)
            return cloth
        front = panel(b.cx,1,1.)
        back = panel(b.cb,-1,b.kb)
        # Below a walker seat the drawing from behind is unobstructed.
        if b.equipment['kind']=='walker':
            front = np.where((rows<b.g-44)[...,None],back,front)
        back = np.where((np.abs(back-b.page.paper[90,18]).max(2)<.24)[...,None],front,back)
        weight = np.clip(.5+1.65*np.cos(angle),0,1)[None,:,None]
        atlas[84:,start:start+104] = front*weight + back*(1-weight)

def seated_leg(s, name, side, atlas, strips, shoe):
    b = s.b
    # Rings turn through a right angle at the knee. Down the shin they
    # return to horizontal, and spread at the toe and sole.
    seat = s.end
    sole = shoe-b.top
    knee = seat-6
    layout = [
        (seat-12, -23, 0, 0, 90), (seat-12, -14, 16, 18, 90),
        (seat-12, 6, 21, 22, 90), (seat-11, 43, 21, 21, 90),
        (knee-3, 67, 20, 20, 78), (knee, 77, 20, 20, 50),
        (knee+7, 82, 19, 19, 23), (knee+20, 83, 18, 19, 0),
        ((sole+knee)/2, 82, 17, 18, 0), (sole-32, 81, 15, 16, 0),
        (sole-24, 81, 16, 16, 0), (sole-21, 82, 13, 14, 0),
        (sole-13, 91, 15, 24, 0), (sole-7, 97, 16, 30, 0),
        (sole, 97, 16, 30, 0), (sole+.2, 97, 0, 0, 0)]
    P = s.parts['leg'+name]
    for j, (y, z, w, d, angle) in enumerate(layout):
        a = np.radians(angle)
        dx, dz = ring(w, d, 2.6, 12)
        P[j] = np.c_[side*21+dx, y-dz*np.sin(a), z+dz*np.cos(a)]
    s.joints['thigh'+name] = (side*21, seat-12, 0)
    s.joints['shin'+name] = (side*21, knee, 82)
    getattr(s, 'leg'+name)['ankle'] = (side*21, sole-18, 82)
    v = strips['leg'+name] = strip(P)
    y = np.interp(np.arange(172)/171, v[[0, 4, 7, 10, 14]], [b.fork+3,b.fork+9,b.fork+23,shoe-24,shoe])
    dx = np.sin(np.arange(104)*2*np.pi/104)
    x = b.cx + side*25 + 9*dx
    if s.equipment['kind']=='chair' and s.equipment['variant']=='A':
        # The shoes sit together inside the two small front wheels.
        x = b.cx+side*16+10*dx
    if s.equipment['kind']=='scooter':
        x = np.where((y[:,None]<shoe-27), b.cx+side*(35 if s.equipment['variant']=='A' else 28)+5*dx,x)
    start = 208 if side == 1 else 312
    atlas[84:,start:start+104] = lookup(b.page.rgb, x, y[:,None])


def fit_equipment(s, who, atlas, strips):
    b = s.b
    if not hasattr(b, 'equipment'):
        return
    s.equipment = b.equipment
    kind = s.equipment['kind']
    if kind == 'sling':
        return fit_sling(s, atlas, strips)
    if who == 'RF320A':
        for sleeve in (atlas[:128,416:], atlas[128:,416:]):
            flecks = np.abs(sleeve-b.page.paper[80,18]).max(2)<.22
            for _ in range(16):
                if not flecks.any():
                    break
                take = flecks & ~np.roll(flecks,1,axis=1)
                sleeve[take] = np.roll(sleeve,1,axis=1)[take]
                flecks[take] = False
    if who in STANDING or who in BAGS or kind == 'torch':
        leg_paint(s, atlas, strips)
    if who in STANDING:
        # The drawing can enclose a strip of page inside the frame and
        # sleeve. Borrow from the same strip, never across atlas seams.
        for field in (atlas[:,:208], atlas[:128,416:], atlas[128:,416:]):
            paper = np.median(b.page.paper[60:350,18],axis=0)
            bare = np.abs(field-paper).max(2)<.20
            for _ in range(24):
                if not bare.any():
                    break
                for step in (-1,1):
                    take = bare & ~np.roll(bare,step,axis=1)
                    field[take] = np.roll(field,step,axis=1)[take]
                    bare[take] = False
    for name, side in [('L', 1), ('R', -1)]:
        if who in SEATED:
            seated_leg(s, name, side, atlas, strips, SEATED[who][-1])
        if kind not in ('scooter', 'walker', 'chair'):
            continue
        arm = getattr(s, 'arm'+name)
        P = s.parts['arm'+name]
        root = np.array(arm['joint'])
        grip = np.array(arm['hand'])
        if kind == 'chair':
            grip[0], grip[2] = (side*55,58) if who in ('RF214B','RF214D') else (side*68,12)
        elif kind == 'walker':
            grip[0], grip[2] = side*57, 55
        else:
            grip[0], grip[2] = side*36, 85
        # Bend about the elbow and orient the cross sections perpendicular
        # to the forearm. Retain the thumb and cuff contours from the sheet.
        elbow = root + (grip-root)*[.32,.63,.11]
        if kind == 'scooter':
            elbow[0] = side*55
            elbow[1] = grip[1]-16
        centres = P[:,:-1].mean(1)
        t = (centres[:,1]-centres[0,1])/(centres[-1,1]-centres[0,1])
        for j, u in enumerate(t):
            point = np.array([np.interp(u,[0,.52,1],values) for values in
                              zip(centres[0], elbow, grip)])
            tilt = np.arctan2(grip[2]-elbow[2], grip[1]-elbow[1])*np.clip((u-.4)*4, 0, 1)
            dx, dy, dz = (P[j]-centres[j]).T
            P[j] = point+np.c_[dx, dy*np.cos(tilt)-dz*np.sin(tilt), dz*np.cos(tilt)+dy*np.sin(tilt)]
        s.joints['fore'+name] = elbow
        arm['hand'] = grip

