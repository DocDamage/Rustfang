"""Short words for whole people: who they are, their hair, and ready garments. Used by the sheets in cast/.
    b, h, C = who('rf008a', 'M', 'tan', hat=0); hair(C, 'crop', '2A1D1A'); shirt(b, 'E4E0DE'); jeans(b); shoes(b, 'sneaker')
Everything can still be told more exactly with the keywords of the garment behind each word."""
import numpy as np
from cloth import VEES
from cloth import Pants, Top
from faces import MARKS, Head, chin, full, goatee, jaw, moustache, soul, walrus
from fit import Body, ln, shade
from frame import lay, lin
from kit import ramp, si, su
from prints import *
from tops import (Hair, Scalp, band, baseball, beanie, braid, brimmed, bun, front_badge, helmet, peaked, scarf_round_head, tail)
from wear import *

BUILD = {'M': 'Man 0', 'Ms': 'Man 1 slim', 'Mt': 'Man 2 strong', 'Mh': 'Man 3 heavy', 'Mo': 'Man 4 old', 'W': 'Woman 0', 'Ws': 'Woman 1 slim', 'Wt': 'Woman 2 strong', 'Wh': 'Woman 3 heavy', 'Wo': 'Woman 4 old'}
NECK = {'M': 63, 'Ms': 60, 'Mt': 66, 'Mh': 71, 'Mo': 60, 'W': 53, 'Ws': 50, 'Wt': 55, 'Wh': 59, 'Wo': 54}
WIDE = {'M': 1.02, 'Ms': 1.02, 'Mt': 1.05, 'Mh': 1.04, 'Mo': 1.0, 'W': 1.03, 'Ws': 1., 'Wt': 1.06, 'Wh': 1.05, 'Wo': 1.05}
EYES = {'brown': '3A2418', 'dark': '2A1810', 'blue': '55728A', 'green': '557052', 'grey': '5E6A72', 'hazel': '6A5230'}
LIPS = {'pale': 'C4705E', 'fair': 'BE6A5A', 'tan': 'A8584C', 'gold': 'B4645A', 'olive': 'A65C4C', 'brown': '85483C', 'dark': '78403A', 'deep': '683430'}
BEARD = {'full': (full, 7, 7), 'stubble': (full, 1.2, .6), 'short': (full, 4, 4), 'long': (full, 10, 22), 'tash': (moustache, 5, 0), 'walrus': (walrus, 8, 0), 'goatee': (goatee, 5, 6), 'chin': (chin, 4, 5), 'jaw': (jaw, 4, 4), 'soul': (soul, 3, 1)}


def who(i, build, skin, head=None, up=22, crown=None, eyes='brown', brow=None, smile=.45, age=0., beard=None, bcol=None, k=None, wide=1., neck=None, built=1.12, belly=None, open=.8, vary=1., features=(), lips=None, lipstick=None, brows=None, **face):
    """Body, head and scalp. up: millimetres of hair or hat above the skull; head: which one of the shelf (0 to 6)."""
    from json import loads
    from fit import SIZES; from frame import standing
    sex = build[0]; tall = loads(SIZES.read_text('utf8'))[standing(i)]['tall']; b = Body(i, BUILD[build], skin, wide=WIDE[build]*wide, crown=crown or tall-up, neck=neck or NECK[build], **({'built': built} if build[1:] in ('t', 'h') else {})); R = np.random.default_rng(b.seed+7); b.fatten(belly if belly is not None else build[1:] == 'h')
    n = head if head is not None else (6 if build == 'Mo' else 5 if build == 'Wo' else int(R.choice([0, 1, 2, 4] if sex == 'M' else [0, 1, 2, 4]))); v = R.normal(0, 1, 8)*vary; own = [((13, -150, 9, 10), (1.1*v[0], .5*v[1], 0)), ((50, -150, 20, 22), (1.6*v[2]+(4 if build[1:] == 'h' else 0), 1, 0)), ((46, -196, 22, 18), (1.8*v[3]+(3 if build[1:] == 'h' else 0), 0, 0)), ((0, -216, 16, 12), (0, 1.6*v[4], 1.6*v[5])), ((0, -140, 9, 14), (0, 1.3*v[6], 0)), *features]
    h = Head(b, ('Man ' if sex == 'M' else 'Woman ')+str(n), skin, k=k or (1.05 if sex == 'M' else 1.03), eyes=EYES.get(eyes, eyes), brow=brow or '1A1210', smile=smile, age=age, features=own, open=open, lips=lipstick or lips or (LIPS.get(skin) if sex == 'W' else None), brows=brows or ((.4, 1.05) if sex == 'M' else (1.3, .95)), **face); h.build()
    b.face = h
    if beard: fn, deep, ch = BEARD[beard]; c = lin(bcol or brow or '1A1210'); h.beard(fn, c*.75, c*1.7+.01, deep, ch, {'tash': 1600, 'soul': 600, 'chin': 1600}.get(beard, 5000))
    return b, h, Scalp(h)


def hair(C, style, col, hat=0., part=1, low=None, n=None, **k):
    """A head of hair by name. low: how far it hangs under the eyes, in millimetres."""
    man = not C.head.female; line = k.pop('line', 'man' if man else 'woman'); style = {'short': 'crop', 'spiky': 'messy', 'locks': 'dreads', 'straight': 'long'}.get(style, style); style = 'curls' if style == 'curly' and low is not None and low < 36 else style; H = lambda **q: Hair(C, col, **{**dict(line=line, hat=hat, part=part), **q, **k}); S = style
    if S == 'buzz': g = H(top=5, side=4, nape=3.5, comb='down', locks=None); g.make(); return g
    if S == 'crop': g = H(top=11, side=7, nape=5, comb='front', locks=(130, 30, 8, 1.2), flare=3); g.make(); return g
    if S == 'side': g = H(top=20, side=8, nape=6, comb='side', locks=(170, 60, 10, 1.5), flare=5); g.make(); return g
    if S == 'back': g = H(top=17, side=9, nape=9, comb='back', locks=(160, 70, 9, 1.2)); g.make(); return g
    if S == 'quiff': g = H(top=20, side=5, nape=4, comb='up', locks=(180, 50, 10, 1.5), rough=.8, flare=16); g.make(); return g
    if S == 'front': g = H(top=22, side=6, nape=4, comb='front', locks=(170, 56, 11, 2.4), flare=14, over=.4, rough=.8); g.make(); return g
    if S == 'messy': g = H(top=22, side=13, nape=11, comb='down', locks=(210, 54, 10, 2.5), flare=16, over=.6); g.make(); return g
    if S == 'fade': g = H(top=17, side=3, nape=2.5, comb='curl', locks=None, rough=.6); g.make(g.curls(n or 520, 4.4, 4.6, 22, 1.5, 1.12)); return g
    if S == 'under': g = H(top=20, side=3, nape=2.5, comb='side', locks=(170, 80, 12, 1.4), flare=16, over=.5, rough=.7); g.make(); return g
    if S == 'ring': g = H(top=2, side=9, nape=8, comb='down', locks=(90, 30, 7, 1), **({} if 'line' in k else {'line': 'ring'})); g.make(); return g
    if S == 'short curls': g = H(top=20, side=13, nape=10, comb='curl', locks=None); g.make(g.curls(n or 460, 5.4, 6.5, 32, 1.5)); return g
    if S == 'curls': g = H(top=32, side=26, nape=18, comb='curl', locks=None); g.make(g.curls(n or 520, 7, 9.5, 48, 1.5, 2.45)); return g
    if S == 'afro': g = H(**{**dict(top=66, side=60, nape=40), **{q: k.pop(q) for q in ('top', 'side', 'nape') if q in k}}, comb='curl', locks=None, rough=3., soft=.30); g.make(g.curls(n or 1200, 5.6, 6, 28, 1.3, 2.3)); return g
    if S == 'pixie': g = H(top=20, side=11, nape=8, comb='side', locks=(180, 52, 10, 1.6), flare=9, over=.5); g.make(); return g
    if S == 'mohawk': g = H(top=9, side=2.5, nape=2.5, comb='back', locks=None); g.make(g.spikes([(t, p) for t in np.linspace(.1, 1., 9) for p in (-.07, .07)]+[(t, np.pi+p) for t in np.linspace(.1, 1.7, 14) for p in (-.07, .07)], 92, 15, (0, 0, .25), .1)); return g
    if S in ('bob', 'long', 'wavy', 'shag', 'lob', 'curly', 'dreads'):
        lo, thick, gap, flick, num, wave, wide, fl = {'bob': (92, 15, .82, .06, 70, 1, .95, .11), 'lob': (128, 16, .82, -.08, 70, 2.5, .95, .10), 'shag': (100, 15, .80, -.20, 60, 4, .95, .10), 'long': (165, 17, .80, -.04, 80, 2, .95, .09), 'wavy': (165, 20, .80, -.16, 76, 7, 1.1, .16), 'curly': (120, 24, .84, -.20, 60, 9, 1.0, .22), 'dreads': (130, 17, .90, -.10, 60, 2, .78, .12)}[S]
        lo = low or lo; g = H(top=20 if S != 'curly' else 30, side=15, nape=12, comb='side' if S != 'curly' else 'curl', hang=(min(lo, 168), thick, k.pop('gap', gap), flick)); L = g.falls(n or num, wave, wide, fl); L += g.curls(300, 7.5, 10, 52, 1.6, 2.4) if S == 'curly' else []
        if S == 'dreads':          # rolled locks lying side by side, each its own length, over the smooth hair
            R = np.random.default_rng(C.b.seed+5); t = np.linspace(0, 1, 40); ropes = []
            for q, *_ in L[::2]:
                n_ = int(R.integers(34, 41)); q = q[:n_]; out = q-np.array([C.c[0], C.c[1], 0])*1.; out[:, 2] = 0; out /= np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1); w = t[:n_]
                ropes.append((q+out*(2.5+R.uniform(0, 4))*ramp(w, .1, .4)[:, None], C.k*R.uniform(5.6, 7.2)*(.45+.55*ramp(w, 0, .3))*(1+.13*np.sin(w*R.uniform(70, 95)+R.uniform(0, 6)))*(1-.45*ramp(w, w[-1]-.06, w[-1]))))
            C.b.rope('Dreads', ropes, col, .2, 0., 'hair', 5200, 1., sides=7)
        g.make(L, lay_locks=False); return g
    if S in ('pony', 'bun', 'topknot', 'braid', 'twin', 'pigtails', 'updo'):
        tb = {'pony': (1.25, 3.1), 'bun': (1.5, 3.1), 'updo': (.98, 3.1), 'topknot': (.30, 3.1), 'braid': (1.85, 3.1)}.get(S); g = H(top=13, side=11, nape=8, comb='back', locks=None if tb else (130, 80, 9, 1.6)); g.make(g.drawn(*tb, loose=not man) if tb else []); lo = low or 210; tie = '2A282D'; p = np.array
        if S == 'pony': tail(g, C.at(p(1.25), p(3.1), 12), [(0, 0, 0), (0, -36, 4), (3, -58, -40), (0, -58, -lo*.55), (6, -46, -lo)], 34, strands=24, wave=6, tie=tie, curl=12)
        if S == 'bun': bun(g, C.at(p(1.5), p(3.1), 10), 34)
        if S == 'updo': bun(g, C.at(p(.88), p(3.1), 16), 50)
        if S == 'topknot': bun(g, C.at(p(.25), p(3.1), 10), 32)
        if S == 'braid': braid(g, C.at(p(1.85), p(3.1), 12), [(0, 0, 0), (0, -26, -40), (4, -42, -lo*.45), (6, -44, -lo*.75), (8, -40, -lo-60)], 26, 9, tie=tie)
        if S in ('twin', 'pigtails'):
            for s in (1, -1):
                a = C.at(p(1.75), p(1.95*s), 8); nm = 'L' if s > 0 else 'R'
                if S == 'twin': braid(g, a, [(0, 0, 0), (12*s, 22, -44), (14*s, 50, -104), (10*s, 74, -170), (8*s, 84, -lo)], 22, 8, name='Braid '+nm, tie=tie)
                else: tail(g, C.at(p(1.2), p(2.0*s), 10), [(0, 0, 0), (26*s, -6, 0), (44*s, -4, -50), (40*s, 6, -lo*.6), (30*s, 14, -lo)], 24, name='Tail '+nm, strands=16, wave=6, tie=tie, curl=12)
        return g
    if S == 'puff': g = H(top=12, side=11, nape=9, comb='back', locks=None); g.make(g.drawn(low or .95, 3.1, loose=False)); puff(g, C.at(np.array(low or .95), np.array(3.1), 30), n or 58); return g
    if S == 'puffs': g = H(top=12, side=11, nape=9, comb='back', locks=(130, 80, 9, 1.4)); g.make(); [puff(g, C.at(np.array(.85), np.array(1.5*s), 26), n or 42, 'Puff '+str(s)) for s in (1, -1)]; return g
    raise SystemExit('no hair called '+S)


def puff(g, at, size=58, name='Puff'):
    """A ball of loose curls gathered in a band."""
    C = g.s; R = np.random.default_rng(int(size)+len(name)); col = g.col; L = []; t = np.linspace(0, 1, 16)
    for i in range(int(size*5)): q = R.normal(0, 1, 3); q /= np.linalg.norm(q); q[1] = -abs(q[1])*.5+q[1]*.5; u = np.cross(q, R.normal(0, 1, 3)); u /= np.linalg.norm(u); v = np.cross(q, u); a = R.uniform(0, 6)+t*R.uniform(9, 14); r = 5.5+2*np.sin(t*np.pi); L.append((at+q*(size*(.62+.42*t[:, None]))+u*(np.cos(a)*r)[:, None]+v*(np.sin(a)*r)[:, None], 3.6*(1.05-t**4)))
    C.b.rope(name, L, col, .35, 0., 'hair', 4200, 1.1, sides=5); C.b.add(name+' heart', lambda P: np.hypot(np.hypot(P[0]-at[0], P[1]-at[1]), P[2]-at[2])-size*.72, at-size, at+size, 3., g.dark, .2, 0., 'hair', 300, 1.)


# ---- upper bodies. The outermost one draws the arms; what is worn beneath is told with under=
def beneath(b, under, open_):
    """What shows under an open garment: a (colour, kind) pair, a colour (tee), or None for skin."""
    if not under: return b.neck()
    col, kind = under if isinstance(under, tuple) else (under, 'crew')
    if not open_ and kind == 'crew': return b.neck(under=(col, 1500))
    if not open_ and kind == 'turtle': return b.neck(under=(col, 1566))
    t = Top(b, 'Under', col, hem=1000, ease=.6, neck={'turtle': 'crew'}.get(kind, kind), sleeve=None, fold=.7); b.neck(); t.make(arms=False)
    if kind in ('shirt', 'turtle'): t.collar(kind)
    if kind == 'shirt': t.buttons([1440, 1390, 1330, 1270, 1210, 1150], lin(col)*.55, r=5)
    return t


def tee(b, col, neck='crew', sleeve='short', fit=.8, tuck=False, glove=None, ink=None, **k): t = Top(b, 'Tee', col, hem=k.pop('hem', 1026 if tuck else 965), ease=fit, neck=neck, sleeve=sleeve, tuck=tuck, **k); b.neck(k.get('low')); t.make(glove=glove, ink=ink); return t
def shirt(b, col, sleeve='long', fit=1., tuck=True, buttons='D8D4D0', glove=None, under=None, open=0, ink=None, collar='shirt', ccol=None, **k):
    beneath(b, under, open); cuff = {'long': 'band', 'rolled': 'roll'}.get(sleeve, 'hem'); t = Top(b, 'Shirt', col, hem=k.pop('hem', 1026 if tuck else 940), ease=fit, neck='crew' if collar == 'stand' and not open else 'shirt' if not open else 'deep', sleeve=sleeve, cuff=k.pop('cuff', cuff), tuck=tuck, open=open, **k); t.make(glove=glove, ink=ink); collar and t.collar(collar, ccol)
    if buttons and not open: t.buttons([1446, 1380, 1310, 1240, 1170, 1100], buttons, r=5)
    return t
def polo(b, col, sleeve='short', fit=.85, tuck=False, glove=None, buttons=None, trim=None, ink=None, ccol=None, **k): t = Top(b, 'Polo', col, hem=k.pop('hem', 1026 if tuck else 965), ease=fit, neck='shirt', sleeve=sleeve, tuck=tuck, trim=trim, **k); b.neck(); t.make(glove=glove, ink=ink); t.collar('shirt', ccol or trim); t.buttons([1452, 1422], buttons or lin(col)*.4, r=4.5); return t
def tank(b, col, neck='tank', fit=.4, tuck=False, ink=None, glove=None, **k): fit = max(fit, .5); t = Top(b, 'Vest', col, hem=k.pop('hem', 1026 if tuck else 975), ease=fit, neck=neck, sleeve=None, fold=.7, tuck=tuck, **k); b.shoulders(); t.make(ink=ink, glove=glove); return t
def knit(b, col, neck='crew', sleeve='long', fit=1.15, collar=None, tuck=False, glove=None, under=None, **k): beneath(b, under, 0); t = Top(b, 'Jumper', col, hem=k.pop('hem', 965), ease=fit, neck=neck, sleeve=sleeve, cuff='rib', tuck=tuck, **k); t.make(glove=glove); collar and t.collar(collar); return t
def hoodie(b, col, open=0, under=None, fit=1.2, lining=None, glove=None, sleeve='long', pocket=True, zip=False, ink=None, **k):
    beneath(b, under, open) if sleeve else b.shoulders(); t = Top(b, 'Hoodie', col, hem=k.pop('hem', 960), ease=fit, neck='crew' if not open and not zip else 'deep' if open else 'shirt', sleeve=sleeve, cuff='rib', tuck=False, open=open, inner=5*bool(open), fold=1.15, **k); t.make(glove=glove, ink=ink); t.collar('hood', lining)
    if pocket: t.pocket(62 if open or zip else 40, 1085, (50, 48), False)
    if zip and not open: t.zip(1462)
    for s in ((1, -1) if not open else ()): z = np.linspace(1492, 1388, 24); f = t.onto(z*0+34*s, z, t.plain); b.rope('Cord '+('L' if s > 0 else 'R'), [(np.c_[34*s+2*np.sin(z*.05), f+4, b.real(z)], 2.6)], 'D8D4D0', .3, 0., 'torso', 90, .8, sides=6)
    return t
def jacket(b, col, open=46, under='E4E0DE', collar='shirt', cuff='band', hem=955, fit=1.35, inner=8, zip='B9B6BC', pockets='hip', lapel=None, trim=None, glove=None, lining=None, ccol=None, size=1.05, sleeve='long', button=None, **k):
    """Any short jacket: collar 'shirt', 'stand', 'flat', 'fur', 'hood' or 'lapel'; cuff 'rib' for a bomber."""
    beneath(b, under, open); neck = {'lapel': 'lapel', 'stand': 'deep' if open else 'crew'}.get(collar, 'deep' if open else 'shirt'); t = Top(b, 'Jacket', col, hem=hem, ease=fit, inner=inner, neck=neck, sleeve=sleeve, cuff=cuff, open=open, tuck=False, trim=trim, fold=k.pop('fold', 1.1), arm=k.pop('arm', 1.2), **k); t.make(glove=glove)
    if collar: t.collar(collar, ccol, size)
    if zip and not open: t.zip(1462, col=zip)
    if button and not open: t.buttons([1440, 1360, 1280, 1200, 1120, 1040], button, r=6.5)
    if 'hip' in pockets: t.pocket(118, 1085, (50, 54))
    if 'chest' in pockets: t.pocket(104, 1350, (44, 46), button=button)
    if 'slit' in pockets: t.pocket(120, 1080, (12, 50), False)
    return t
def blazer(b, col, shirt_='E8E4E2', tie=None, open=0, hem=838, fit=.8, collar='shirt', button='2A282D', glove=None, square=None, waist=True, lapel=None, vest=None, **k):
    """A tailored jacket over a shirt, with a tie ('bow:colour' for a bow)."""
    b.nobelt = not open
    if shirt_: s = Top(b, 'Shirt', shirt_, hem=1010, ease=.55, neck='shirt' if tie is None else 'crew', sleeve=None, fold=.5); b.neck(); s.make(arms=False); collar and s.collar(collar, size=.86, worn_under=True)
    elif not getattr(b, 'necked', False): b.neck()
    if tie: necktie(b, s, tie, hole=VEES['lapel'] if not open and not vest else VEES['vee'] if vest else None)
    if vest: w = Top(b, 'Waistcoat', vest, hem=985, ease=.7, inner=4, neck='vee', sleeve=None, tuck=False, fold=.6); w.make(arms=False); w.buttons([1240, 1180, 1120, 1060], 'E0A93A', r=6)
    t = Top(b, 'Blazer', col, hem=hem, ease=fit, inner=6, neck='lapel', sleeve='long', cuff='coat', open=open, tuck=False, flare=14, fold=k.pop('fold', .45), press=.6, trim=k.pop('trim', col), arm=k.pop('arm', .42), **k); t.make(glove=glove); t.collar('lapel', lapel)
    if not open and button: t.buttons([1215, 1130], button, r=8)
    t.pocket(118, 1060, (54, 40)); square and t.patch('Pocket square', lambda u, v: np.maximum(np.abs(u)-17, np.abs(v+.25*np.abs(u))-11), 88, 1372, 3, square, (20, 18), .3); return t
def coat(b, col, hem=620, open=46, under='E4E0DE', collar='lapel', fit=1.35, belt=None, flare=30, glove=None, ccol=None, button=None, cuff='coat', size=1.1, inner=10, **k):
    """A long coat or gown, open or closed."""
    beneath(b, under, open); t = Top(b, 'Coat', col, hem=hem, ease=fit, inner=inner, neck={'lapel': 'lapel', 'stand': 'deep' if open else 'crew'}.get(collar, 'deep' if open else 'shirt'), sleeve=k.pop('sleeve', 'long'), cuff=cuff, open=open, tuck=False, flare=flare, fold=.9, **k); t.make(glove=glove); collar and t.collar(collar, ccol, size); t.pocket(128, 980, (54, 60), hang='coat')
    if button and not open: t.buttons([1230, 1130, 1030, 930], button, r=9)
    return t
def dress(b, col, hem=640, neck='scoop', sleeve=None, fit=.55, flare=60, legs=True, shoe=70, ink=None, glove=None, collar=None, paint=None, straps=True, **k):
    t = Top(b, 'Dress', col, hem=hem, ease=fit, neck=neck, sleeve=sleeve, flare=flare, fold=k.pop('fold', .8), **k); b.shoulders() if not sleeve else b.neck(); t.make(ink=ink, glove=glove); collar and t.collar(collar); legs and b.bare_legs(b.real(hem)+130, shoe, paint); b.gown = t; return t
def skirt(b, col, hem=640, flare=40, pattern=None, legs=True, shoe=70, fold=1., paint=None, name='Skirt', gloss=.2):
    """From the waist down."""
    t = Top(b, name, col, hem=hem, ease=.9, neck='crew', sleeve=None, flare=flare, pattern=pattern, fold=fold, gloss=gloss, tuck=False, seams=False); top = b.belt+10; w = max(r[1] for r in t.rows)+30
    over = list(getattr(b, 'covers', [])); keep = lambda P, d: [d := np.maximum(d, np.where(P[2] > q.low-60, np.minimum(q.front(P)+11-1.3*np.maximum(q.low+6-P[2], 0), 30), -99)) for q in over][-1] if over else d
    b.add(name, lambda P: (lambda d, f: (keep(P, si(d, P[2]-top, 4)), keep(P, f)))(*t.sheet(P)), (-w, b.centre(b.belt)-260-w*.3, t.low-6), (w, b.centre(b.belt)+280+w*.3, top+6), 2.5, t.lined, gloss, 0., 'coat', 7600, 1.05, wall=5.); legs and b.bare_legs(b.real(hem)+130, shoe, paint); return t
def necktie(b, s, col, pattern=None, hole=None):
    if col.startswith('bow:'):
        c = col[4:]; f = float(s.onto([0.], [1512.], s.plain)[0]); z = b.real(1512); from kit import ell; b.add('Bow tie', lambda P: np.minimum(ell((np.abs(P[0])-26, P[1]-f-7, (P[2]-z)*(1+0*P[0])), (0, 0, 0), (25, 8, 7+11*ramp(np.abs(P[0]), 8, 40))), ell((P[0], P[1]-f-9, P[2]-z), (0, 0, 0), (9, 8, 10))), (-56, f-6, z-24), (56, f+20, z+24), 1.5, c, .45, 0., 'chest', 300, 1.2); return
    e = lambda u, zf: np.minimum(np.maximum(np.abs(zf-1500)-17, np.abs(u)-15-.25*(zf-1500)), np.maximum(np.abs(u)-np.interp(zf, (1060, 1090, 1490), (2, 32, 13)), np.maximum(zf-1486, 1058-zf))); L = lin(col); d, l = shade(col)
    def fn(P): zf = b.flat(P[2]); return si(np.abs(s.plain((P[0]*0, P[1], P[2]))-6-3*(zf > 1482))-4, e(P[0], zf) if hole is None else np.maximum(e(P[0], zf), poly(b.flatx(np.abs(P[0])), zf, hole)-8), 2)
    def paint(P, n): zf = b.flat(P[2]); c = np.tile(L, (len(zf), 1)); lay(c, l, .3*ramp(np.abs(P[0]), 3, 14)); lay(c, d, .8*ln(zf-1483, 2.5)); lay(c, l*1.3, .8*(np.abs(((P[0]+P[2])/26 % 1)-.5) < .12)) if pattern else None; return c
    b.add('Tie', fn, (-40, b.mid-20, b.real(1050)), (40, b.mid+240, b.real(1522)), 1.6, paint, .4, 0., 'torso', 500, 1.1)


# ---- lower bodies
def pants(b, col, ease=(18, 18, 20, 22, 18), belt=None, buckle='CFCDD2', **k):
    ankles = k.pop('ankles', True); p = Pants(b, col, ease=ease, **k).make()
    if isinstance(k.get('hem'), (int, float)) and k['hem'] >= 84 and ankles and not k.get('boots') and not k.get('blouse'): b.bare_legs(k['hem']+45, 70)
    if belt and not getattr(b, 'nobelt', False): p.belt_on(belt, buckle, 20, 1.)
    return p
def jeans(b, col='44557E', fit='straight', belt=None, buckle='CFCDD2', roll=None, **k):
    if isinstance(roll, str): k.setdefault('trim', roll); k.setdefault('hem', 120); roll = 46   # a colour asks for an ordinary turn-up of that colour
    return pants(b, col, {'slim': (8, 9, 11, 13, 10), 'straight': (18, 17, 18, 18, 15), 'loose': (28, 28, 28, 26, 20), 'flare': (74, 50, 16, 10, 10)}[fit], belt, buckle, roll=roll, **k)
def slacks(b, col='3A3B4A', belt='2A282D', buckle='CFCDD2', fit=1., **k): return pants(b, col, tuple(v*fit for v in ((20, 19, 19, 19, 16) if k.get('ankles', True) else (50, 46, 30, 21, 16))), belt, buckle, fold=k.pop('fold', .65), press=.8, **k)
def cargos(b, col, belt=None, buckle='CFCDD2', ease=(20, 22, 24, 26, 20), cuffed=True, **k): p = pants(b, col, ease, belt, buckle, **{**({'blouse': True, 'hem': 130, 'boots': 1.1} if cuffed else {}), **k}); p.cargo(); return p
def joggers(b, col, stripe=None, **k): pat = k.pop('pattern', None); return pants(b, col, k.pop('ease', (14, 18, 22, 22, 18)), blouse=True, hem=k.pop('hem', 100), boots=k.pop('boots', .75), pattern=mix(pat, sidestripe(stripe)) if stripe else pat, **k)
def leggings(b, col, hem=100, **k): return pants(b, col, (2, 2, 2.5, 3, 4), **{**dict(hem=hem, fold=.12, press=.4, boots=0., seat=6, gloss=.3), **k})
def shorts(b, col, hem=560, shoe=70, legs=True, belt=None, ease=(20, 20, 24, 28, 24), paint=None, **k): ease = tuple(max(e, q) for e, q in zip(ease, (9, 9, 10, 12, 12))); p = pants(b, col, ease, belt, hem=b.real(hem), boots=0., ankles=False, **k); legs and b.bare_legs(b.real(hem)+90, shoe, paint); return p
def sidestripe(col, half=14):
    """A stripe down the outside of the legs."""
    return lambda c, P, b: lay(c, lin(col), ramp(np.abs(np.degrees(np.arctan2(P[1]-b.leg_line(P[2])[1], np.abs(P[0])-b.leg_line(P[2])[0])))*1.7, half, half-2)*(b.flat(P[2]) < 1000))
def tights(col): return lambda c, P: lay(c, lin(col), np.ones(len(c)))
from tops import sun_visor


def coverall(b, col, under=None, sleeve='long', pattern=None, legs=None, armband=None, glove=None, belt=None, buckle='CFCDD2', collar='shirt', cargo=True, zip='B9B6BC', fit=1.15, boots=1.1, hem=130, ease=(22, 22, 24, 28, 22), cuff=None, ink=None, **k):
    """Overalls in one piece."""
    b.neck(under=(under, 1500) if under else None); t = Top(b, 'Overall', col, hem=1000, ease=fit, neck='shirt', sleeve=sleeve, cuff=cuff or {'rolled': 'roll', 'long': 'band'}.get(sleeve, 'hem'), pattern=pattern, armband=armband, **k); t.make(glove=glove, ink=ink); collar and t.collar(collar); zip and t.zip(1462, col=zip); t.pocket(98, 1330, (44, 48)); p = Pants(b, col, ease=ease, blouse=hem != 'straight', hem=None if hem == 'straight' else hem, boots=boots, pattern=legs or pattern).make(); cargo and p.cargo(); p.belt_on(belt or col, buckle if belt else None, 20, 1., not belt); return t, p
def waders(b, t, col, boot='2A2A2E', pocket=False, strap=None, high=1370, wide=(96, 126), gloss=.75):
    """Rubber trousers up to the chest with boots on the end."""
    p = Pants(b, col, ease=(34, 34, 34, 32, 26), blouse=True, hem='wellie', gloss=gloss, fold=1.2, seat=20).make(); bib(b, t, col, high=high, wide=wide, pocket=pocket, gloss=gloss); shoes(b, 'wellie', boot); return p
def hivis(b, col='BEDC2E', tape='C2C1C6', mid=None, lines=(1130, 1015), up=92, open=0):
    from cast.traffic_agents import waistcoat
    return waistcoat(b, col, tape, mid or tape, lines, up, open)
def hardhat(C, col, stripe=None): return helmet(C, col, 'site', stripe)
from extras import *


def slipover(b, col, shirt_='90A0D4', sleeve='short', tie=None, neck='vee', open=0, buttons=None, hem=970, pattern=None, glove=None, card_=False, armband=None, **k):
    """A sleeveless jumper or waistcoat over a shirt."""
    t = shirt(b, shirt_, sleeve, glove=glove, buttons=None, fit=.5, fold=.5, arm=1.5, armband=armband); tie and necktie(b, t, tie); b.nobelt = not open; v = Top(b, 'Slipover', col, hem=hem, ease=1.05, inner=8, neck=neck, sleeve=None, tuck=False, open=open, pattern=pattern, fold=.8, **k); v.make(arms=False); buttons and v.buttons([1240, 1180, 1120, 1060], buttons, r=6); return v
def toolbelt(b, p, col='7A5236', both=True, belt='6A452C', low=30):
    """A belt with deep pouches and a few handles sticking out."""
    p.belt_on(belt, 'D9B25A', 24, 2.)
    for s in ((1, -1) if both else (-1,)):
        c, out = hip_bag(b, p, s*158, col, lin(col)*.5, lin(col)*.7, (50, 32, 62), low); side = np.array([out[1], -out[0]])
        for i, (h, w, r) in enumerate((('B8322E', -24, 6.5), ('D9A93A', -4, 5.5), ('8A8890', 20, 5.))): q = c[:2]+side*w; z = np.linspace(c[2]+30, c[2]+92+9*(i % 2), 8); b.rope('Tool %d' % i+('L' if s > 0 else 'R'), [(np.c_[q[0]+0*z, q[1]+.05*(z-c[2]), z], r)], h, .5, 0., 'hips', 90, 1., sides=6)
def cufftape(b, col='E0B040', at=1.86, half=5): return armbands(b, (at,), half, col, None)


def wide_legs(b, col, low=112, **k):
    low = min(low, 122)
    return pants(b, col, (low, low*.98, low*.86, low*.62, 30), **{**dict(hem=62, wide=True, boots=0., fold=.5, seat=12), **k})
def puffer(b, col, under=None, hem=985, open=0, **k): return jacket(b, col, open=open, under=under, collar=k.pop('collar', 'stand'), hem=hem, fit=1.9, cuff='rib', zip=k.pop('zip', 'B9B6BC'), fold=.35, puff=k.pop('puff', 64), **k)
def sweatpants(b, col, stripe=None, **k): return joggers(b, col, stripe, **k)
def utility(b, col='565C3E', open=44, tape=None, lines=(1150,), pockets=True):
    """A waistcoat full of pockets."""
    v = Top(b, 'Work vest', col, hem=965, ease=1.25, inner=10, neck='deep', sleeve=None, open=open, tuck=False, fold=.7, pattern=bands(lines, 17, tape, None) if tape else None); v.make(arms=False); v.pocket(112, 1075, (48, 56), col=lin(col)*1.1); v.pocket(104, 1330, (40, 44), col=lin(col)*1.1); return v


def duty(b, p, belt='242226', gun=True, buckle='C9C7CC'):
    """An officer's belt with what hangs on it."""
    p.belt_on(belt, buckle, 25, 2.); [hip_bag(b, p, x, '2A282D', '2A282D', '3A383E', size, low) for x, size, low in ((168, (26, 24, 50), 40), (-172, (30, 24, 46), 34), (104, (24, 18, 28), 12), (-108, (24, 18, 28), 12))]
def cardigan(b, col, open=44, hem=930, fit=1.2, buttons=None, sleeve='long', pattern=None, inner=9, glove=None): k = Top(b, 'Cardigan', col, hem=hem, ease=fit, inner=inner, neck='deep', sleeve=sleeve, cuff='rib' if sleeve != 'rolled' else 'roll', open=open, tuck=False, pattern=pattern); k.make(glove=glove); hem < 1000 and k.pocket(118, 1050, (46, 48), False); buttons and not open and k.buttons([1290, 1220, 1150, 1080, 1010], buttons, r=7); return k
def inner(b, col, neck='crew', collar=None, pattern=None, hem=1010, ease=.5): t = Top(b, 'Inner', col, hem=hem, ease=ease, neck=neck, sleeve=None, fold=.5, pattern=pattern); b.neck(under=(col, 1562) if collar == 'turtle' else None); t.make(arms=False); collar and t.collar(collar, worn_under=collar == 'shirt', size=.86 if collar == 'shirt' else 1.); return t
CABLE = lambda col: stripes(col, 22, .22)


HV, OR, SILVER, LEMON = 'C6DC2E', 'E0702A', 'C2C1C6', 'E2E03A'
def sleeve_line(col, half=6, at=0.): w = lin(col); return lambda c, h, a: lay(c, w, 1.*(np.abs(np.abs(a-at)-half*1.6) < half)*(np.cos(np.radians(a)) > 0))
def tracksuit(b, col, line='E6DEC8', legs=None, open=0, under=None, hem=1000, **k): t = jacket(b, col, open=open, under=under, collar='stand', cuff='rib', hem=hem, armband=sleeve_line(line), pockets='slit', **k); joggers(b, legs or col, line, boots=.7); return t
def workcoat(b, col=HV, open=40, under='3A3A44', collar='hood', tape=SILVER, edge=None, hem=905, glove=None, lines=(1210, 1040), yoke=None, ccol=None, sleeve='long', up=True, **k):
    """A padded high-visibility coat."""
    q = (lambda zs, h=19: bands(zs, h, edge, tape) if edge else bands(zs, h, tape, None)); return jacket(b, col, open=open, under=under, collar=collar, cuff='rib', hem=hem, fit=1.5, sleeve=sleeve, ccol=ccol, glove=glove, pattern=mix(panel(yoke, None, 1600, 1400) if yoke else None, q(lines), braces(edge or tape, 18, 94) if up else None, braces(tape, 8, 94) if edge and up else None), armband=armbands(b, (.75,), 18, edge or tape, tape if edge else None), **k)
def meter(b, p, x=-150, col='E0B428'): hip_bag(b, p, x, col, '2A282D', '3A4A3E', (32, 20, 54), 30)
def coil(b, p, x=165, col='D0602A', y=70):
    """A loop of cable hanging from the belt, turned towards the front."""
    z = p.belt-20; f = b.centre(z)+y; s = np.sign(x); w = 420.
    for _ in range(90): w -= float(np.clip(min(p.waist([np.array([s*w]), np.array([f]), np.array([q])])[0] for q in (z, z-84, z-150)), -4, 30))*.6
    t = np.linspace(0, 2*np.pi*3, 130); g = (44+3*np.sin(t*.37))*np.sin(t); L = np.c_[s*(w+12)-s*.45*g+4*np.sin(t*1.7), f+.88*g, z-84+(80+4*np.sin(t*.3))*np.cos(t)]
    for i in range(len(L)):
        for _ in range(12): L[i, 0] += s*max(8-float(p.waist([L[i, :1], L[i, 1:2], np.array([max(L[i, 2], b.crotch+20)])])[0]), 0)*.8
    b.rope('Cable '+('L' if s > 0 else 'R'), [(L, 6.5)], col, .35, 0., 'hips', 700, .9, sides=6)
def flipflops(b, col='D8B030'): sandals(b, col, None)
def fanny(b, p, col='2A282D', x=-150): p.belt_on(col, 'C9C7CC', 14, 2., False); hip_bag(b, p, x, col, 'C9C7CC', '5A5860', (52, 32, 40), 16)


# ---- more ready garments
def dungarees(b, t, col, high=1370, fit='loose', cargo=False, rags=None, **k):
    """A bib and its trousers in one cloth."""
    p = jeans(b, col, fit, pattern=rags, **k); cargo and p.cargo(); bib(b, t, col, high=high, tape=rags); return p
def lifevest(b, col='E0702A', trim='2A282D', tape=SILVER, hem=1000):
    """A padded buoyancy waistcoat with straps, buckles and two big pockets."""
    v = Top(b, 'Buoyancy vest', col, hem=hem, ease=1.2, inner=24, neck='deep', sleeve=None, tuck=False, fold=.35, trim=trim, pattern=mix(bands((1185, 1040), 9, trim, None), bands((1345,), 14, tape, None) if tape else None)); v.make(arms=False); v.pocket(98, 1112, (54, 46), col=lin(col)*1.12); v.pocket(98, 1290, (42, 34), col=lin(col)*1.12); v.zip(1440, col=trim)
    for zf in (1185, 1040): f = float(v.onto([0.], [zf], v.plain)[0]); z = b.real(zf); b.add('Vest buckle %d' % zf, lambda P, f=f, z=z: box((P[0], P[1]-f-5, P[2]-z), (0, 0, 0), (21, 6, 12), 4), (-24, f-3, z-15), (24, f+14, z+15), 1.4, trim, .5, 0., 'torso', 90, 1.2)
    return v
def half_apron(b, col, low=700, pattern=None, top=None):
    """An apron tied round the waist: the front half of a narrow skirt."""
    t = Top(b, 'Waist apron', col, hem=low, ease=1.1, inner=8, neck='crew', sleeve=None, flare=16, pattern=pattern, fold=.6, tuck=False, seams=False); zt = top or b.belt+4; w = max(r[1] for r in t.rows)+30; c0 = lin(col); p = getattr(b, 'trousers', None)
    def hang(P):
        """Cloth falls straight from whatever stands out furthest above it."""
        d = t.plain(P)
        for up in (0, 45, 95, 150, 220, 300) if p else (): d = su(d, p.plain((P[0], P[1], np.minimum(P[2]+up, zt)))-7, 46)
        return d
    b.add('Waist apron', lambda P: si(np.abs(hang(P))-2.5, np.maximum(np.maximum(P[2]-zt, t.low+6-P[2]), np.where(P[2] > zt-34, -99., b.centre(P[2])+6-P[1])), 2), (-w, b.centre(b.belt)-260-w*.3, t.low-6), (w, b.centre(b.belt)+280+w*.3, zt+6), 2.5, lambda P, n: (lambda c: (lay(c, c0*.4, .8*ln(P[2]-zt+34, 1.6)), lay(c, c0*.4, .8*ln(np.maximum(np.abs(np.abs(P[0])-78)-50, np.abs(P[2]-zt+130)-52), 1.6)*(P[1] > 0)), c)[2])(t.paint(P, n)), .25, 0., 'coat', 2600, 1.05); return t
def bangles(b, col=GOLD if 'GOLD' in globals() else 'E0A93A', both=True): watch(b, col, col); both and watch(b, col, col, left=False)


def robe(b, col='2C2A30', hem=230, under='ECE8E4', tie=None, flare=60, fit=1.5, cuff_=None):
    """A judge's gown: a yoke, deep pleats and wide sleeves."""
    s = inner(b, under, 'shirt' if tie is None else 'crew', 'shirt'); tie and necktie(b, s, tie)
    t = Top(b, 'Gown', col, hem=hem, ease=fit, inner=12, neck='vee', sleeve='long', cuff='hem', arm=2.6, tuck=False, flare=flare, fold=1.2, pattern=pleats(), armband=armbands(b, (1.9,), 9, cuff_ or under, None)); t.make(); t.zip(1440, col=lin(col)*.5) if False else None; return t
def suit(b, col, shirt_='ECE8E4', tie=None, trousers=None, pattern=None, shoe='1E1C20', **k):
    """A jacket and trousers of the same cloth."""
    t = blazer(b, col, shirt_, tie, pattern=pattern, **k); slacks(b, trousers or col, belt=None, pattern=pattern if not trousers else None); shoes(b, 'low', shoe, gloss=.85); return t
def womans(b, col, top, open=40, neck='shirt', **k):
    """An open tailored jacket over a blouse."""
    inner(b, top, neck, 'shirt' if neck == 'shirt' else None); return blazer(b, col, None, None, open=open, button=None, **k)


# ---- hospital, school and pool
def bow_back(b, t, col, z=1050, size=1.):
    """A tied bow at the small of the back."""
    def shape(u, v): u, v = u/size, v/size; loop = lambda s: np.hypot((u-s*30)/30, (v-3-abs(1)*.15*np.abs(u))/15)*15-15; tail_ = lambda s: np.maximum(np.abs(u-s*(8-.28*v))-8, np.maximum(v, -96-v)); return np.minimum.reduce([loop(1), loop(-1), tail_(1), tail_(-1), np.hypot(u, v)-10])
    c0 = lin(col); t.patch('Bow behind', shape, 0, z, 9, lambda u, v: (lambda c: (lay(c, c0*.5, .7*ramp(np.abs(np.abs(u/size)-13+.0*v), 5, 0)*(np.abs(v) < 18*size)), lay(c, c0*.5, .6*(np.abs(u) < 1.6)*(v < -10)), c)[2])(np.tile(c0, (len(u), 1))), (64*size, 98*size), .2, back=True)
def tint(col, k=1.06): return ''.join('%02X' % min(255, int(int(col[i:i+2], 16)*k)) for i in (0, 2, 4))
def raglan(col): return lambda c, h, a: lay(c, lin(col), np.ones(len(h)))
def scrubset(b, col, trim=None, legs=None, sleeve='short', pattern=None, shoe=('loafer', '2E2C32'), under=None, hem=920, cargo=True, **k):
    """A hospital tunic and trousers."""
    if under: inner(b, under)
    t = tee(b, col, 'vee', sleeve, 1.15, hem=hem, pattern=pattern, trim=trim, armband=armbands(b, (.60,), 7, trim, None) if trim and sleeve == 'short' else None, **k); t.pocket(110, 1030, (48, 48), False, col=tint(col)); t.pocket(92, 1330, (30, 34), False, col=tint(col), both=False)
    (cargos if cargo else slacks)(b, legs or col, **({'cuffed': False, 'hem': 66} if cargo else {'belt': None})); shoe and shoes(b, *shoe); return t
def surgeon_cap(C, col, trim=None, pattern=None): crown_ = __import__('tops').crown; crown_(C, 14, lambda ph: np.interp(np.abs(ph), (0, .8, 1.5, 2.2, 3.15), (1.10, 1.16, 1.50, 1.86, 1.96)), 8, 'Theatre cap', col, .12, pattern, seams=False); trim and band(C, 1.12, trim, 8, 13)
def plaster(b, col='A8424A'):
    """A cast on the left forearm."""
    # Cast length follows the forearm itself. The elbow-to-wrist run is
    # particularly short on patients whose hand was drawn across the chest.
    elbow, wrist = b.arm[3], b.arm[5]
    length = np.linalg.norm(wrist-elbow)
    axis = (wrist-elbow)/length
    def local(P):
        q = [P[i]-elbow[i] for i in range(3)]
        h = sum(q[i]*axis[i] for i in range(3))
        return h, np.sqrt(sum((q[i]-h*axis[i])**2 for i in range(3)))
    # Trace the actual skin envelope, including the outside of the elbow.
    b.arm_r(0)
    h, radius = local(b._arm[0].T)
    stations = np.linspace(0., length, max(8, int(length/10)+1))
    width = np.array([radius[np.abs(h-s)<9].max(initial=b.arm_r(s+b.run[3]))+7 for s in stations])
    def shell(P):
        z, r = local(P)
        end = np.maximum(4-z, z-length)
        return si(r-np.interp(z, stations, width), end, 4)
    def paint(P, n):
        z, _ = local(P)
        c = np.tile(lin(col), (len(z), 1))
        lay(c, c*.6, .5*ramp(np.sin(z*.35+P[0]*.02), .5, 1))
        return c
    margin = width.max()+10
    b.add('Plaster cast', shell, np.minimum(elbow,wrist)-margin,
          np.maximum(elbow,wrist)+margin, 2.6, paint, .1, 0., 'fore', 500, 1.)
def gown(b, col, trim, legs, hem=640, sleeve='short', sock='B8C8C0'):
    """A hospital gown wrapped across the front, over soft trousers."""
    b.neck(); t = Top(b, 'Hospital gown', col, hem=hem, ease=1.2, neck='vee', sleeve=sleeve, tuck=False, flare=14, fold=.8, pattern=lambda c, P, b: (lambda x, z, on: lay(c, lin(trim), ramp(np.abs(x-np.interp(z, (1030, 1250, 1500), (-92, -10, 62)))-9, 1, -1)*on*(z > 1030)))(P[0], b.flat(P[2]), P[1] > b.centre(P[2])), armband=armbands(b, (.60,), 6, trim, None) if sleeve == 'short' else None); t.make(); b.gown = t; joggers(b, legs); stocking(b, sock); return t
def stocking(b, col): from extras import barefeet as _bf; _bf(b, col, None, 'slide', sock=col)
def rash(b, col, side=None, sleeve='short', arm=None, legs=None, hem=1000, neck='crew', low=600, line=None, zip=None):
    """A swimmer's fitted top and knee-length swim shorts."""
    t = tee(b, col, neck, sleeve, .5, hem=hem, gloss=.45, pattern=side_panels(side) if side else None, armband=raglan(arm) if arm else None); zip and t.zip(1500, 1380, col=zip); shorts(b, legs or col, hem=low, shoe=20, ease=(14, 14, 18, 20, 16), pattern=mix(bands((low+12,), 5, line, None), sidestripe(line, 6)) if line else None); return t


# ---- casino, station and restaurant
def vested(b, col, shirt_='EEE8DC', tie=None, sleeve='long', buttons='E0A93A', legs=None, shoe=('low', '1E1C20'), belt=None, hem=965, fit=1., **k):
    """A waistcoat over a shirt, with trousers and polished shoes."""
    v = slipover(b, col, shirt_, sleeve, tie=tie, buttons=buttons, hem=hem, **k); slacks(b, legs or '3A3640', belt=belt, fit=fit); shoe and shoes(b, *shoe, gloss=.7); return v
def tag(b, t, x=-128, z=880, col='D89A4A'): return plate(b, t, x, z, col, (15, 25), metal=0., name='Luggage tag')
def waist(b, t, col, low=700, pattern=None): half_apron(b, col, low, pattern); bow_back(b, t, col, 1040)
def cadet(b, col, trim, legs, hem=850, buttons='E0A93A', belt=None, cuffs=None, pattern=None, collar='stand', fit=1.05, **k):
    """A buttoned uniform coat, edged all round."""
    t = coat(b, col, hem, 0, None, collar, fit=fit, flare=14, ccol=trim if collar == 'lapel' else None, button=None, pattern=mix(pattern, bands((hem+9,), 6, trim, None)), armband=armbands(b, (1.78,), 9, cuffs or trim, None), **k); t.buttons([1420, 1330, 1240, 1150], buttons, r=9); slacks(b, legs, belt=None); return t
