"""Raised fittings in the modelling space of each moving panel."""
import numpy as np


# Hood/nose, side panel, breastplate, limb, metal, relief pattern.
FITTINGS = {
    'backdraft': 'cabFront locker cuirass pauldron gold ladder',
    'baker-street': 'bonnet door waistcoat cuff bronze diamond',
    'blacktop': 'hood quarter breast mantle chrome slash',
    'blue-note': 'bonnet door jacket pauldron chrome reed',
    'dock-brawler': 'bonnet bed barrel gauntlet brass ladder',
    'dock-brawler-alt': 'cradle fenderR engine belly bronze ladder',
    'earthmover': 'bucket cab front pauldron steel slash',
    'frostbite': 'nose shroud cuirass greave chrome diamond',
    'gallows': 'bonnet door flank pauldronL steel reed',
    'graveworm': 'tower hullSide cuirass greave trim fang',
    'greasetrap': 'cabSide locker oven apron brass reed',
    'guttermaw': 'cabFace hopperRear shoulders pan steel fang',
    'hellblock': 'hood quarter collar gauntlet chrome fang',
    'highwire': 'noseMask fairing ribs bracer trim diamond',
    'honey-run': 'bonnet door thorax barrel trim diamond',
    'iron-tithe': 'hood vault cuirass vambrace steel ladder',
    'lowblow': 'hood quarter bodice pauldron brass slash',
    'machwraith': 'beak pylon cuirass vambrace chrome fang',
    'mayfly': 'bonnet door bodice greave brass reed',
    'mayfly-ii': 'bonnet door cuirass greave brass diamond',
    'pallbearer': 'grilleShell door coat shin chrome reed',
    'prismwrit': 'beak cheek bodice greave brass diamond',
    'prometheus': 'bonnet door boiler shin copper ladder',
    'punchline': 'bonnet door buckle bicep trim diamond',
    'punchline-alt': 'bonnet door barrel cuisse trim diamond',
    'railreaper': 'pilotGrate cab cuirass shinGuard trim fang',
    'sawtooth': 'cowl tub breast bracer steel fang',
    'scent-trail': 'bonnet door block bracer chrome slash',
    'skidrift': 'nose pod waist vambrace chrome slash',
    'skyhook': 'cab bed cuirass greave trim ladder',
    'skyreaver': 'cheek wing breast gauntlet chrome slash',
    'tall-order': 'bonnet door cabin shin bronze reed',
    'till': 'sign awningSide waistcoat greave trim ladder',
    'tombhaul': 'bonnet bedside breast vambrace chrome fang',
    'undertow': 'deckFront sternPod cuirass greave trim ladder',
    'vesper': 'grille side cuirass vambrace brass reed',
    'vesper-alt': 'bonnet door cuirass vambrace brass reed',
    'warbringer': 'glacis skirt cuirass sode gold diamond',
    'whistlestop': 'prow flank breast bracer brass ladder',
    'whistlestop-ii': 'prow flank boiler bracer copper reed',
}


def _panel(part, axis, lens=False):
    """Find a flat mounting surface and inscribe a rectangle in its edge planes."""
    surfaces = []
    for colour, solid, _, glow, soft in part['pieces']:
        if lens:
            if not glow or colour not in ('eye', 'amber', 'lamp'):
                continue
        elif glow or soft or colour in ('rubber', 'glass', 'pane', 'seam'):
            continue
        solid.bm.normal_update()
        for f in solid.bm.faces:
            d = f.normal[axis]
            if d < .55:
                continue
            area = f.calc_area()
            if area > (.00009 if lens else .009):
                surfaces.append((area*d*d, f))
    for _, f in sorted(surfaces, key=lambda t: -t[0])[:12]:
        n = np.array(f.normal)
        u = np.cross((0, 0, -1) if axis == 1 else (0, 1, 0), n)
        u /= np.linalg.norm(u)
        v = np.cross(n, u)
        points = np.array([tuple(a.co) for a in f.verts])
        c = points.mean(axis=0)
        if abs((points-c) @ n).max() > .001:
            continue
        xy = (points-c) @ np.stack((u, v), axis=1)
        edges = np.roll(xy, -1, axis=0)-xy
        inward = edges[:, ::-1]*(-1, 1)
        half = abs(xy).max(axis=0)
        limit = -(xy*inward).sum(axis=1) / np.maximum(abs(inward) @ half, 1.e-10)
        w, h = half*limit.min()
        if min(w,h) > (.004 if lens else .028):
            return c, u, v, n, w, h


def detail(machine, kit):
    base = machine.id.removesuffix('-alt')
    nose, side, bib, arm, alloy, motif = FITTINGS.get(machine.id, FITTINGS[base]).split()
    used = {p[0] for part in machine.parts.values() for p in part['pieces']}
    metal = alloy if alloy in used else 'steel'
    dark = 'seam' if 'seam' in used else 'iron'
    alt = base != machine.id
    count = 0
    done = set()

    def mount(names, axes, kind):
        nonlocal count
        for name in names.split():
            if name in done or name not in machine.parts:
                continue
            part = machine.parts[name]
            for axis in axes:
                panel = _panel(part, axis, kind == 'lens')
                if panel:
                    break
            if panel:
                break
        else:
            return
        done.add(name)
        c, u, v, n, w, h = panel
        # A centred panel gets one set. A bilateral pair on one bone gets two.
        pair = not part['mirror'] and abs(c[0]) > .015 and any(
            np.linalg.norm(np.array(f.calc_center_median())-c*(-1,1,1)) < .001
            for _, s, *_ in part['pieces'] for f in s.bm.faces)
        groups = {}
        def stamp(colour, outline, depth):
            verts, faces = groups.setdefault(colour, ([], []))
            start = len(verts)
            shape = np.array(outline)
            centre = shape.mean(axis=0)
            m = len(shape)
            for z, k in ((-.002, 1.), (depth*.68, 1.), (depth, .86)):
                xy = centre+(shape-centre)*k
                verts.extend(c + xy[:, :1]*u + xy[:, 1:]*v + z*n)
            faces.extend([range(start+m-1, start-1, -1), range(start+2*m, start+3*m)])
            for i in range(2*m):
                a = start+i
                b = a+1 if (i+1)%m else a+1-m
                faces.append((a,b,b+m,a+m))

        def rail(a,b,r,colour=metal,depth=.012):
            a,b = np.array(a)*(w,h), np.array(b)*(w,h)
            off = (b-a)[::-1]*(-1,1)*r/np.linalg.norm(b-a)
            stamp(colour, [a-off,b-off,b+off,a+off], depth)

        r = min(.018,.064*min(w,h))
        if kind == 'lens':
            rail((-.85,.74),(.85,.74),min(.005,h*.18),metal,.005)
        else:
            for x in (-.80,.80):
                for y in (-.78,.78):
                    a = np.arange(6)*np.pi/3
                    ring = np.stack((np.cos(a), np.sin(a)), axis=1)
                    stamp(dark, ring*1.53*r+(x*w,y*h), .006)
                    stamp(metal, ring*r+(x*w,y*h), .014)
            if kind == 'edge':
                for y in (-.78,.78):
                    rail((-.60,y),(.60,y),r*.52)
            elif kind == 'vent':
                for j in range(3+alt):
                    y = -.42+j*.27
                    rail((-.54,y),(.54,y),r,dark,.007)
                    rail((-.54,y+r/h),(.54,y+r/h),r*.56,metal,.015)
            elif motif == 'diamond':
                for x in (-.40,.40):
                    for y in (-.56,.56):
                        rail((0,y),(x,0),r)
            elif motif == 'fang':
                for x in (-.48,-.16,.16,.48):
                    stamp(metal,[((x-.11)*w,.38*h),(x*w,(-.64+abs(x)*.68)*h),((x+.11)*w,.38*h)],.014)
            elif motif == 'ladder':
                for x in (-.36,.36):
                    rail((x,-.61),(x,.61),r)
                for y in (-.36,0,.36):
                    rail((-.36,y),(.36,y),r*.65,'steel',.009)
            elif motif == 'slash':
                for x in (-1,1):
                    for y in (-.33,.06):
                        rail((0,y),(.56*x,y+.36),r)
            else:
                for x in np.linspace(-.52,.52,7 if alt else 5):
                    y = .6-abs(x)*.72
                    rail((x,-y),(x,y),r)

        for color,(verts,faces) in groups.items():
            solid = kit.Solid.of(verts,faces)
            for s in [solid,solid.flipped()] if pair else [solid]:
                part['pieces'].append((color,s,'',False,False))
                count += (1+part['mirror'])*sum(len(f.verts)-2 for f in s.bm.faces)

    mount(' '.join(p['name'] for p in machine.parts.values() if p['info']['bone']=='head'), (2,), 'lens')
    mount(nose+' bonnet hood cab nose', (1,2), 'edge')
    mount(side+' door fenderR cabSide', (0,), 'edge')
    mount(bib+' cuirass breast bodice', (2,), 'badge')
    mount(arm+' greave shin bracer vambrace pauldron', (2,0), 'vent')
    return count
