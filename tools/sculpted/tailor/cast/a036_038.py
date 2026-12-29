"""Builders, street vendors and baristas."""
from dress import *
YEL, GREY = 'E2E03A', 'C2C1C6'
MESS = mix(dirt('6A4E34', .45, .02, 5), splashes())


def rf036a():
    b, h, C = who('rf036a', 'Mh', 'pale', 6, up=30, beard='long', bcol='D2CECB', brow='A8A4A2', age=.5, smile=.1); hair(C, 'crop', 'C6C2C0', 1.1); hardhat(C, 'E0A828'); t = shirt(b, 'A83238', 'rolled', pattern=buffalo()); d = 'B4803E'; p = cargos(b, d, cuffed=False, pattern=MESS); bib(b, t, d); toolbelt(b, p, 'A8722E', belt='2A282D'); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf036b():
    b, h, C = who('rf036b', 'Wt', 'dark', 2, up=30, smile=.2); hair(C, 'pony', '1E1412', 1.05, low=110); hardhat(C, 'E0A828'); earrings(C); tee(b, '465A44', tuck=True); hivis(b, 'DC7A2E', YEL, GREY); p = jeans(b, '46587E', 'loose', pattern=MESS); toolbelt(b, p, 'B8803A', belt='8A5E30'); shoes(b, 'boot', 'B07A40', '4A3A30'); return b
def rf036c():
    b, h, C = who('rf036c', 'M', 'tan', 1, up=30, beard='goatee', smile=.4); hair(C, 'curls', '1C1412', 1.05, side=18, top=12, nape=14); hardhat(C, 'DC6A2A'); tank(b, '2A2A30', tuck=True, ink=tattoo()); hivis(b, open=52); p = cargos(b, '7A6650', cuffed=False, pattern=MESS); toolbelt(b, p, 'A8722E', belt='4A3228'); watch(b, '4A3228'); shoes(b, 'boot', '6E4A30', '3A302C'); return b
def rf036d():
    b, h, C = who('rf036d', 'Wt', 'fair', 0, up=30, smile=.4); hair(C, 'shag', '5A3424', 1.05, low=60); hardhat(C, 'B83A3E'); earrings(C); t = shirt(b, 'A83238', 'rolled', pattern=buffalo()); p = jeans(b, '4A6298', 'loose', pattern=MESS); bib(b, t, '4A6298'); toolbelt(b, p, 'C08E30', belt='8A5E30'); watch(b); shoes(b, 'boot', '6E4A30', '3A302C'); return b


def rf037a():
    b, h, C = who('rf037a', 'Mh', 'tan', 4, up=30, beard='walrus', smile=.6); hair(C, 'crop', '1C1614', .8); paper_hat(C); t = shirt(b, 'E8E2DE', 'short', pattern=stripes('A83A3E', 26, .22)); p = slacks(b, '7A7078', fit=1.2); apron(b, t, 'A8302E', 500, p=p); shoes(b, 'low', '2A282D'); return b
def rf037b():
    b, h, C = who('rf037b', 'Wo', 'fair', 6, up=60, brow='8A8482', age=.5, smile=1., wide=1.12); head_wrap(C, '4468A0'); earrings(C, r=14); t = tee(b, 'E0B848', 'crew', 'short', 1.3, pattern=lambda c, P, b: flowers(('B83A4A', '4A6AA0', '3E7A4A'), 30)(c, P, b) if 0 else [lay(c, k, 1.*(np.abs(k-c).sum(1) > .02)*(b.flat(P[2]) > 1400)) for k in [(lambda q: (flowers(('B83A4A', '4A6AA0', '3E7A4A'), 30)(q, P, b), q)[1])(c.copy())]] and None); p = slacks(b, '34323E', belt=None, fit=1.3, boots=0., hem=140); apron(b, t, 'A8302E', 520, p=p); watch(b, 'D9B25A'); shoes(b, 'loafer', '4A3A34'); return b
def rf037c():
    b, h, C = who('rf037c', 'Mo', 'fair', 5, up=26, beard='tash', bcol='C6C2C0', brow='A8A4A2', age=.7, smile=.5); hair(C, 'back', 'D0CCCA'); t = shirt(b, '56689A', 'rolled'); p = slacks(b, 'A8885A', belt=None); apron(b, t, '34503A', 480, p=p); watch(b, 'C9C7CC'); shoes(b, 'loafer', '242228', 'D8D4D0'); return b
def rf037d():
    b, h, C = who('rf037d', 'W', 'dark', 2, up=60, smile=.6); hair(C, 'puff', '1C1210'); bow_band(C, 'C87A3A'); earrings(C); t = shirt(b, 'E6D8C0', 'short', tuck=True, pattern=flowers(('C0503A', 'D89A4A'), 60, leaf='4A6A4A')); p = jeans(b, '6A8AB0', 'loose', roll=44, hem=120, boots=0.); apron(b, t, '3E5E30', 620, p=p); shoes(b, 'loafer', '6A4430'); return b


def rf038a():
    b, h, C = who('rf038a', 'Ws', 'pale', 3, up=36, brow='9E5028', smile=.9, eyes='green'); g = hair(C, 'back', 'B8622E', line='woman'); [bun(g, C.at(np.array(.75), np.array(1.45*s), 12), 34, name=f'Bun {s}') for s in (1, -1)]; glasses(C, '2A2426', 'round'); t = tee(b, 'E8E0D4', tuck=True); p = jeans(b, '6A8AB0', 'loose', roll=40, hem=110, boots=0.); apron(b, t, '264E4A', 640, p=p); watch(b); shoes(b, 'sneaker', 'D8A030', 'EEEAE2', stripe='E8E4DC'); return b
def rf038b():
    b, h, C = who('rf038b', 'Ms', 'gold', 3, up=32, smile=.8); hair(C, 'messy', '1E1A1E'); glasses(C, '2A2426', 'square'); t = shirt(b, '6E4030', 'rolled', tuck=False); p = jeans(b, '3A3A42', 'slim'); apron(b, t, '24403A', 660, p=p); watch(b); shoes(b, 'sneaker', 'D8CEC0', 'EEE6DA', stripe=None); return b
def rf038c():
    b, h, C = who('rf038c', 'Wh', 'dark', 4, up=56, smile=.8); hair(C, 'puff', '2A1A18'); band(C, .95, 'D8A028', 20, 18, name='Hair band'); earrings(C); t = tee(b, 'B8545E', fit=.9); p = jeans(b, '46444C', 'straight', roll=36, hem=110, boots=0.); apron(b, t, '6E3426', 600, p=p); chain(b); watch(b, 'D9B25A'); shoes(b, 'loafer', '4A3028'); return b
def rf038d():
    b, h, C = who('rf038d', 'Mt', 'tan', 0, up=8, beard='walrus', bcol='1E1614', smile=.2); t = shirt(b, 'A04438', 'rolled', pattern=buffalo('2A2830', 50)); p = slacks(b, '46362E', belt=None); apron(b, t, '34405E', 620, p=p); watch(b); shoes(b, 'sneaker', '2A2A30', 'E2DEDA', stripe=None); return b
