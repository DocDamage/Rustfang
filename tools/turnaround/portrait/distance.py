"""Build coarse index buffers from Blender's UV grids. Reuse the same animated vertices."""
import numpy as np


def crypt_stride(name):
    if name == 'head':
        return 4, 4
    if name.startswith(('Bubba torn', 'Bubba arm', 'Bubba leg','Bubba torso','Bubba tire','Bubba pelt',
                        'Bubba boot','mane hair','hair scalp')):
        return 3, 3
    if name.startswith(('wrist wrap','ring harness','harness stitch','shoulder padding','boot strap binding')):
        return 2, 3
    if name.startswith(('boot ', 'raised tire lug','temple horn','fractured horn','antler',
                        'knee ', 'ear', 'eye', 'tooth','tusk','tongue','shoulder rib','rib hook')):
        return 2, 2
    return strides(name)


def muck_stride(name):
    if name == 'head':
        return 4, 4
    if name.startswith(('Muck apron', 'Muck olive cape', 'Muck work jacket', 'Muck waders bib',
                        'Muck work trousers', 'Muck forearm', 'Muck folded hood', 'Muck storm collar')):
        return 3, 3
    if name.startswith(('Muck ', 'hair wet lock', 'eye', 'tongue', 'tooth',
                        'boot ', 'goggle ', 'bib ', 'crown ', 'cape ', 'tool pouch')):
        return 2, 2
    return strides(name)


def wake_stride(name):
    if name.startswith(('wake fitted coat', 'wake coat tail', 'wake underskirt', 'requiem tier',
                        'wake trousers', 'veil crown', 'wake sleeve', 'requiem mantle')):
        return 4, 3
    if name.startswith(('veil lace', 'veil binding', 'wake standing collar', 'wake neck', 'wake cuff',
                        'wake capelet', 'wake brocade', 'requiem sleeve', 'requiem stole',
                        'wake lapel', 'wake hair', 'wake boot', 'requiem mitre', 'coffin quilt',
                        'coffin wood', 'tooth', 'bird skull', 'boot ', 'gothic arch', 'coffin rim',
                        'shoulder rail', 'rail finial', 'rosary bead', 'lace knot', 'grip wrist')):
        return 3, 2
    return strides(name)


def vivi_stride(name, alt):
    if alt and name.startswith(('reef coat', 'reef tail ', 'reef trouser')):
        return 3, 2
    if alt and name.startswith(('reef collar', 'pauldron', 'fin horn', 'knee horn', 'waist belt', 'lapel ')):
        return 2, 2
    if name.startswith(('rider leather', 'racing ', 'waist skin')):
        return 3, 2
    if name.startswith(('wrap top', 'throat', 'knee shell', 'boot strap', 'belt leather', 'collar ',
                        'zipper', 'sole yellow', 'hair membrane', 'tooth', 'tongue')):
        return 2, 2
    return strides(name)


def hank_stride(name):
    if name.startswith(('Hank seat', 'Hank work trousers', 'Hank duster', 'Hank bib')):
        return 3, 2
    if name.startswith(('Hank ', 'hair lock', 'nape hair', 'tooth', 'tongue', 'hat brim',
                        'tow cap', 'marshal helmet', 'bib pocket', 'gauntlet ', 'shoulder hook',
                        'hook rivet', 'winch', 'ankle tension')):
        return 2, 2
    return strides(name)


def gino_stride(name):
    if name.startswith(('Gino apron', 'Gino twill', 'Gino chef jacket', 'chef toque')):
        return 3, 3
    if name.startswith(('Gino ', 'ear ', 'snout', 'boar mane', 'tooth', 'tongue', 'lower tusk', 'furnace',
                        'helmet ', 'boot ', 'spatula', 'ladle', 'oven ', 'forearm guard', 'firebox')):
        return 3, 2
    return strides(name)


def strides(name):
    if name == 'head':
        return 4, 4
    if name.startswith(('ear ', 'lock ')):
        return 3, 3
    if name.startswith('robe'):
        return 3, 2
    if name.startswith(('hood', 'boot lace', 'sole lug', 'grille bar', 'crest edge', 'lapel welt')):
        return 2, 2
    if name.startswith(('fender', 'leather pad', 'storm collar', 'vest', 'fatigues', 'toe cap', 'zipper', 'rivet')):
        return 2, 2
    if name.startswith(('trunks', 'boot leather', 'tights', 'forearm', 'sleeve', 'cotton tape', 'singlet')):
        return 2, 2
    return 1, 1


def coarse(obj, uv, full):
    driver = next((scene.get('driver', '') for scene in obj.users_scene), '')
    if driver in ('earthmover', 'earthmover-alt'):
        sy, sx = (4, 4) if obj.name == 'head' else (3, 2)
    elif driver in ('skyreaver', 'skyreaver-alt', 'machwraith', 'machwraith-alt'):
        sy, sx = (4, 4) if obj.name == 'head' else (3, 2)
    elif driver in ('tombhaul', 'tombhaul-alt'):
        sy, sx = crypt_stride(obj.name)
    elif driver in ('warbringer', 'warbringer-alt', 'railreaper', 'railreaper-alt'):
        sy, sx = (4, 4) if obj.name == 'head' else (3, 2)
    elif driver in ('blacktop', 'blacktop-alt'):
        sy, sx = (4, 4) if obj.name == 'head' else (3, 2)
    elif driver in ('skidrift','skidrift-alt'):
        sy,sx=(4,4) if obj.name=='head' else (3,2)
    elif driver in ('guttermaw', 'guttermaw-alt'):
        sy, sx = muck_stride(obj.name)
    elif driver in ('greasetrap', 'greasetrap-alt'):
        sy, sx = gino_stride(obj.name)
    elif driver in ('gallows', 'gallows-alt'):
        sy, sx = hank_stride(obj.name)
    elif driver.startswith('pallbearer'):
        sy, sx = wake_stride(obj.name)
    elif driver.startswith('sawtooth'):
        sy, sx = vivi_stride(obj.name, driver.endswith('-alt'))
    else:
        sy, sx = strides(obj.name)
    if (sy, sx) == (1, 1) or 'rf_grid' not in obj:
        return full
    rows, columns, flipped = obj['rf_grid']
    if rows*columns > 150000 or rows < 2 or columns < 2:
        return full
    # Edited meshes can lose the rectangular mapping. Keep full resolution in that case.
    size = np.ptp(uv, axis=0)
    if min(size) <= 0:
        return full
    scaled = (uv-uv.min(0))/size*[columns-1, rows-1]
    x, y = np.rint(scaled).astype(int).T
    if abs(scaled-np.rint(scaled)).max() > .002:
        return full
    indices = np.full((rows, columns), -1)
    indices[rows-1-y, x] = np.arange(len(uv))
    for row in (indices[0], indices[-1]):
        if row[0] == -1:
            row[0] = row[1]
        if row[-1] == -1:
            row[-1] = row[-2]
    if indices.min() < 0:
        return full

    def steps(count, stride):
        count -= 1
        return np.rint(np.linspace(0, count, int(np.ceil(count/stride))+1)).astype(int)
    table = indices[np.ix_(steps(rows, sy), steps(columns, sx))]
    a, b, c, d = table[:-1, :-1], table[1:, :-1], table[1:, 1:], table[:-1, 1:]
    result = np.stack([a, b, c, a, c, d], -1).reshape(-1, 3)
    return result[:, ::-1] if flipped else result
