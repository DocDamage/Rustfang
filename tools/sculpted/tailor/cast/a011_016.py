"""Sewer techs, gas fitters, bus drivers, subway conductors, track workers and station agents."""
from dress import *
GREY, YEL, NAVY = 'C2C1C6', 'E2E03A', '3E3F5A'


def rf011a():
    b, h, C = who('rf011a', 'Wo', 'brown', 6, up=32, brow='5A5456', age=.4, smile=.3); hair(C, 'curly', '86828A', 1.05, low=70); hardhat(C, 'E0A828'); headlamp(C); t, p = coverall(b, 'D8622A', collar='hood', under='34323A', glove=('34323A', 40), belt='2E2C32', hem='wellie', legs=mix(bands((330,), 17, GREY, None), knees('44444C')), armband=armbands(b, (.8,), 18, GREY, None)); shoes(b, 'wellie', '36343A'); harness(b, t, p, '34323A', loops=False); return b
def rf011b():
    b, h, C = who('rf011b', 'Ms', 'fair', 1, up=32, brow='8E4A22',
                  smile=.28, eyes='green', freckles=18)
    hair(C, 'curls', 'B85927', 1.05, side=23, top=12, nape=21)
    hardhat(C, '403B41', 'E5B832')
    headlamp(C, '28242B', lift=52, th=.76)
    tape = ('F2C21F', 'E3C263')
    def chest_band(c, points, body):
        if body.on is None:
            bands((1250,), 21, *tape, core=.65)(c, points, body)

    _, p = coverall(b, '413D44', collar='hood', under='D5CFCC', zip='242128',
                    sleeve=1.63, glove=('E9AA0C', 140), cuff='rib', cargo=False, hem=151,
                    pattern=chest_band,
                    legs=bands((300,), 26, *tape, core=.65),
                    armband=armbands(b, (.81,), 22, *tape, core=.65))
    p.cargo(610, (58, 112), '38343C')
    shoes(b, 'ankle', '39353B', '221F26', gloss=.38)
    return b
def rf011c():
    b, h, C = who('rf011c', 'W', 'pale', 0, up=32, brow='9E4A22', smile=.5, eyes='green', freckles=40); g = hair(C, 'pony', 'B44E22', 1.05, low=130); hardhat(C, '3C68A8'); headlamp(C); t, p = coverall(b, 'E0AE20', collar='hood', under='D9D6D8', glove=('34323A', 40), belt='2E2C32', hem='wellie', legs=mix(bands((330,), 17, GREY, None), knees('34405E')), armband=armbands(b, (.8,), 18, GREY, None)); harness(b, t, p, '34323A', loops=False); shoes(b, 'wellie', '36343A'); return b
def rf011d():
    b, h, C = who('rf011d', 'Mh', 'tan', 4, up=32, beard='walrus', bcol='1E1816', smile=.2); hair(C, 'crop', '2A2424', 1.1); hardhat(C, 'E9E6E0'); headlamp(C); coverall(b, 'E0702A', collar='hood', under='3A3A44', glove=('3A383E', 40), pattern=bands((1262,), 22, GREY, None), hem='wellie', legs=mix(bands((330,), 20, GREY, None), knees('4A4A50')), armband=armbands(b, (.8,), 20, GREY, None)); shoes(b, 'wellie', '36343A'); return b


def rf012a():
    b, h, C = who('rf012a', 'Ms', 'brown', 1, up=30, beard='goatee', smile=.1); hair(C, 'crop', '16100E', 1.1); hardhat(C, 'DC6A2A'); glasses(C, 'C9C7CC', 'square', gloss=.8); t = shirt(b, 'BDA070', 'rolled'); t.pocket(98, 1330, (44, 50)); p = cargos(b, NAVY); toolbelt(b, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf012b():
    b, h, C = who('rf012b', 'Wh', 'gold', 3, up=30, smile=.5); hair(C, 'bob', '1C171C', 1.05, low=70); hardhat(C, 'B2363C'); glasses(C, '6A5A50', 'round'); t = shirt(b, '9C98A6', 'rolled'); t.pocket(100, 1330, (44, 50)); p = cargos(b, NAVY); toolbelt(b, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf012c():
    b, h, C = who('rf012c', 'Mh', 'tan', 6, up=30, beard='walrus', bcol='8A8684', brow='5A5452', smile=.1, age=.4); hair(C, 'crop', '8A8684', 1.1); hardhat(C, 'E9E6E0', 'C0393E'); t = jacket(b, NAVY, open=0, under='E0DCDA', hem=985, pockets='chest', cuff='rib', pattern=bands((1262,), 19, 'C23A3E', None), armband=armbands(b, (.8,), 19, 'C23A3E', None)); p = cargos(b, NAVY); toolbelt(b, p); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf012d():
    b, h, C = who('rf012d', 'Ws', 'pale', 0, up=30, eyes='green', brow='8E3F1E', smile=.4); hair(C, 'pony', '9E3E1E', 1.05, low=210); hardhat(C, 'E0A828'); t = shirt(b, '5A74A8', 'rolled'); t.pocket(92, 1330, (40, 46)); p = cargos(b, 'BC9458'); toolbelt(b, p, '3A3236', True, '5E4030'); shoes(b, 'boot', '6E4A30', '3A302C', 'C99A3A'); return b


def lanyarded(b, t): plate(b, t, -92, 1395, 'E0B040'); card(b, t, 92, 1330)
def rf013a():
    b, h, C = who('rf013a', 'Wh', 'dark', 6, up=34, smile=1., wide=1.05); hair(C, 'curls', '4E2620'); glasses(C, '3A6A74', 'round'); earrings(C); v = slipover(b, '3A3B52', '9AAAE0'); lanyarded(b, v); slacks(b, '3E3E54'); watch(b, 'C9C7CC'); shoes(b, 'low', '2A282D'); return b
def rf013b():
    b, h, C = who('rf013b', 'Mo', 'fair', 5, up=20, brow='A8A4A2', age=.7, smile=1.); hair(C, 'back', 'C9C6C4', recede=.12); t = shirt(b, '90A0DC', 'short', buttons=None); necktie(b, t, '33344A'); lanyarded(b, t); slacks(b, '3E3A44'); watch(b, 'C9C7CC'); shoes(b, 'low', '2A282D'); return b
def rf013c():
    b, h, C = who('rf013c', 'W', 'fair', 1, up=26, brow='A8803E', smile=1., eyes='blue'); hair(C, 'pixie', 'D8B060'); earrings(C, kind='stud'); t = polo(b, '363C62', tuck=True, trim='363C62'); card(b, t, ribbon='2A2A3A'); plate(b, t, 84, 1390); slacks(b, '3A3C58'); watch(b); shoes(b, 'sneaker', '3A3A44', 'D8D4D2', stripe=None); return b
def rf013d():
    b, h, C = who('rf013d', 'Mh', 'olive', 0, up=48, beard='full', smile=1., wide=1.05); turban(C, '353A6A'); v = slipover(b, '3A3B52', '9AAAE0', tie='2E2F42'); lanyarded(b, v); slacks(b, '3E3E54'); watch(b, 'C9C7CC'); shoes(b, 'low', '2A282D'); return b


def tunic(b, tie, pants, skin=None): t = blazer(b, '35365A', tie=tie, button=None, armband=cufftape(b)); buttons2(t, [1290, 1210, 1130], 46, 'E0B040'); plate(b, t, 92, 1390); slacks(b, pants); shoes(b, 'low', '242228'); return t
def rf014a():
    b, h, C = who('rf014a', 'Mo', 'fair', 5, up=30, beard='tash', bcol='A8A4A2', brow='8A8684', age=.6, smile=.7); hair(C, 'crop', 'A8A4A2', 1.15); peaked(C, '35365A'); tunic(b, '8E3440', '6E6872'); return b
def rf014b():
    b, h, C = who('rf014b', 'Wt', 'dark', 4, up=30, smile=1.); hair(C, 'bun', '1A1314', 1.15); peaked(C, '35365A'); earrings(C, r=13); tunic(b, '8E3440', '3A3B54'); return b
def pilotshirt(b, tuck=True): t = shirt(b, 'E6E2E4', 'short', buttons=None); necktie(b, t, '2C2C3E'); epaulettes(b, t); t.pocket(100, 1335, (44, 50)); plate(b, t, 100, 1404); return t
def rf014c():
    b, h, C = who('rf014c', 'Mt', 'dark', 2, up=30, beard='full', smile=1.); hair(C, 'buzz', '15100E', 1.15); peaked(C, '35365A'); pilotshirt(b); slacks(b, '3E4060'); watch(b, 'C9C7CC'); shoes(b, 'low', '242228'); return b
def rf014d():
    b, h, C = who('rf014d', 'W', 'fair', 0, up=30, brow='B08A48', smile=.9, eyes='blue'); hair(C, 'bob', 'DDB45E', 1.15, low=84); peaked(C, '35365A'); pilotshirt(b); slacks(b, '3E4060'); watch(b, 'C9C7CC'); shoes(b, 'loafer', '242228'); return b


GRIME = dirt('8A6238', .35)
def rf015a():
    b, h, C = who('rf015a', 'Mt', 'fair', 1, up=30, beard='stubble', smile=.1); hair(C, 'messy', '16110F', 1.1, side=12); hardhat(C, 'E0A828'); ear_defenders(C); headlamp(C, strap=False); shirt(b, '4A4C58', 'rolled', glove=('B98A3A', 16)); hivis(b, 'DC7A2E', YEL, GREY, open=44); cargos(b, '565864', pattern=GRIME, belt='2A282D'); shoes(b, 'boot', '7A4F30', '3A302C', 'D0A02E'); return b
def rf015b():
    b, h, C = who('rf015b', 'Ws', 'fair', 3, up=30, brow='A04E22', smile=.9, freckles=50, eyes='green'); hair(C, 'pony', 'B8522A', 1.05, low=100); hardhat(C, 'E0A828'); goggles(C, True, lift=42); hoodie(b, '50525C', sleeve='three', glove=('B98A3A', 16), pocket=False); hivis(b, 'DC7A2E', YEL, GREY, open=44); cargos(b, '565864', pattern=GRIME); shoes(b, 'boot', '7A4F30', '3A302C', 'D0A02E'); return b
def rf015c():
    b, h, C = who('rf015c', 'Mo', 'gold', 3, up=30, brow='6A6462', age=.5, smile=.7); hair(C, 'crop', '7A7674', 1.1); hardhat(C, 'E9E6E0'); glasses(C, '4A4448', 'square'); jacket(b, 'BEDC2E', open=40, under=('5A6272', 'shirt'), ccol='4A4A50', cuff='rib', glove=('3A383E', 14), fit=1.45, pattern=mix(bands((1190, 1060), 18, GREY, None), braces(GREY, 16, 96)), armband=armbands(b, (.85, 1.25), 18, GREY, None)); cargos(b, '6E4E38'); shoes(b, 'boot', '6E4A30', '3A302C', 'C99A3A'); return b
def rf015d():
    b, h, C = who('rf015d', 'Wt', 'dark', 4, up=30, smile=.7); hair(C, 'dreads', '3A241E', 1.05, low=80); hardhat(C, 'E9E6E0', 'D8D030'); earrings(C); t = tee(b, '8A8890', sleeve='rolled', cuff='roll', tuck=True, fit=1., glove=('B98A3A', 20)); p = cargos(b, '46608E', pattern=GRIME); bib(b, t, '46608E'); hivis(b, open=70); shoes(b, 'boot', '7A4F30', '3A302C', 'D0A02E'); return b


def rf016a():
    b, h, C = who('rf016a', 'Ws', 'brown', 2, up=26, smile=.7); hair(C, 'pony', '2A1A18', low=300); earrings(C, kind='stud'); t = blazer(b, '7A2E3E', 'E8E0D2', button='D9B25A'); kerchief(b, t, '2F7A74'); plate(b, t, 92, 1380); slacks(b, '45434F'); shoes(b, 'loafer', '242228'); return b
def rf016b():
    b, h, C = who('rf016b', 'Mh', 'olive', 4, up=34, beard='full', smile=.4); hair(C, 'short curls', '1A1312', top=26, side=16); glasses(C, '1A181B', 'square'); t = blazer(b, '7A2E3E', 'E6DCC8', open=52, button=None); card(b, t, ribbon='3A4A8A'); plate(b, t, 100, 1390); slacks(b, '45434F', buckle='B08A4A'); shoes(b, 'low', '6A4430'); return b
def rf016c():
    b, h, C = who('rf016c', 'Wo', 'fair', 5, up=34, brow='8A8482', age=.6, smile=1.); hair(C, 'curls', '9A969A', side=24, top=26); v = slipover(b, '7A2E3E', 'E8DEC8', 'rolled', buttons='D9B25A', hem=985, pattern=stripes('5A1E2C', 20, .25)); kerchief(b, v, 'D98A4A', flowers(('3E7A74', 'E8DEC8'), 26)); plate(b, v, 88, 1390); skirt(b, '3A3B52', 560, 26); shoes(b, 'loafer', '242228'); return b
def rf016d():
    b, h, C = who('rf016d', 'Mo', 'fair', 5, up=22, beard='full', bcol='BDB9B6', brow='9A9694', age=.6, smile=.3); hair(C, 'back', 'C2BEBC'); glasses(C, 'B08A4A', 'round'); t = shirt(b, 'E8E4E0', 'long', buttons=None); necktie(b, t, '8E4436', True); k = Top(b, 'Cardigan', '7A2E3E', hem=965, ease=1.25, inner=8, neck='deep', sleeve='long', cuff='rib', tuck=False); k.make(); k.buttons([1290, 1220, 1150, 1080, 1010], 'D9B25A', r=7); k.pocket(104, 1060, (44, 46), False); plate(b, k, 92, 1390); slacks(b, '7A7680'); shoes(b, 'low', '2A282D'); return b
