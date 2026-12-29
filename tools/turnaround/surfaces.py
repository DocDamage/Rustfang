"""Export material ranges in the same object order as the RF25 exporter. No Blender source is modified."""
from pathlib import Path
import gzip
import json
import struct
import re
import bpy

root = Path(__file__).resolve().parents[2]


def geometry(path):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    objects = sorted((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: o.name)
    with gzip.open(root/'assets/drivers'/(path.stem+'.rfm'), 'rb') as stream:
        if stream.read(4) != b'RF25':
            raise ValueError(path.stem)
        meta = json.loads(stream.read(struct.unpack('<I', stream.read(4))[0]))
    result = {}
    for part in meta['parts']:
        rows = [[o.name, len(o.data.loop_triangles)] for o in objects if o.get('section') == part['name']]
        if sum(count for _, count in rows)*3 != part['indices']:
            raise ValueError((path.stem, part['name'], part['indices']))
        result[part['name']] = rows
    return result



# Category letters start runs of consecutive triangles. Use the source object names, not sampled colour.
def kind(section, name):
    name = name.lower()
    if re.search(r'\b(fang|fangs|tusk|teeth|tooth|horn|claw|nail)\b', name):
        return 'i'
    if re.search(r'\b(glass|lens|goggle|visor|monocle|goggles|headlight)\b', name):
        return 'g'
    if re.search(r'\b(hoop|buckle|grille|chain|wire|bead|stud|rim|spike|wheel|button|gear|screw|bolt|brass)\b', name):
        return 'm'
    if re.search(r'\b(hair|mane|pompadour|lock|plait|curl|braid|beard|strand|bunch|whisker|bun|fur|brow)\b', name):
        return 'h'
    if re.search(r'\b(belt|boot|glove|harness|strap|cuff|shoe|leather|holster|sole)\b', name):
        return 'l'
    if name == 'head':
        return 's'
    if re.search(r'\b(mouth|tongue|lip|lips|eye|iris|pupil|tears|eyeball)\b', name):
        return 'w'
    if re.search(r'\b(ear|nose|throat|neck|cheek|cheeks|finger|thumb|palm|jaw|muzzle|wart)\b', name):
        return 'd'
    return 'f'


def ranges(section, items, driver):
    runs = []
    for name, count in items:
        tag = kind(section, name)
        if driver in ('earthmover', 'earthmover-alt'):
            if name.startswith(('Grade bare', 'Grade palm stone', 'Grade folded finger',
                                'Grade opposed thumb', 'Grade eyelid')):
                tag = 'd'
            elif name.startswith(('Grade hardhat brim', 'Grade ochre safety shell')):
                tag = 'l'
            elif name.startswith(('Grade loader helmet', 'Grade recessed helmet', 'Grade steel shoulder',
                                  'Grade excavator shoulder', 'Grade steel bridge', 'Grade plated warning',
                                  'Grade knee wear', 'Grade toe cage', 'Grade bolted ochre')):
                tag = 'm'
        if driver in ('machwraith', 'machwraith-alt'):
            if name.startswith(('Jet eyelid', 'Jet forearm skin')):
                tag = 'd'
            elif name.startswith(('Jet ghost crest', 'Jet ghost ankle', 'Jet ghost gauze',
                                  'Jet ghost shoulder', 'Jet aqua contrail', 'Jet ghost harness')):
                tag = 'r'
            elif name.startswith(('Jet instep armor', 'Jet zip metal', 'Jet triangle lock')):
                tag = 'm'
        if driver in ('skyreaver', 'skyreaver-alt'):
            if name == 'head' or 'feather' in name:
                tag = 'h'
            elif name.startswith(('Kite upper beak', 'Kite lower beak')):
                tag = 'i'
            elif name.startswith('Kite eyelid'):
                tag = 'd'
            elif name.startswith(('goggle strap', 'Kite aluminum shoulder', 'Kite toe guard')):
                tag = 'l'
            elif name.startswith(('goggle hinge', 'goggle bounding rim')) or 'rivet' in name or 'metal' in name:
                tag = 'm'
            elif name.startswith('Kite zipper steel'):
                tag = 'm'
        if driver in ('hellblock', 'hellblock-alt'):
            if name == 'singlet':
                tag = 't'
            elif name == 'throat' or name.startswith('ear '):
                tag = 'c'
            elif name.startswith(('robe', 'hood', 'sleeve', 'lapel welt', 'collar roll')):
                tag = 'a'
            elif name.startswith(('trunks', 'tights')):
                tag = 'r'
            elif name.startswith(('forearm', 'left finger', 'right finger')):
                tag = 'd'
            elif name.startswith(('headlight rim', 'belt stud', 'crest edge', 'boot buckle', 'grille bar')):
                tag = 'm'
            elif name.startswith(('boot lace', 'cotton tape')) or name.endswith((' palm', ' thumb')):
                tag = 'f'
            elif name.startswith(('fender', 'rivet', 'toe cap', 'zipper')):
                tag = 'm'
            elif name == 'vest':
                tag = 't'
            elif name.startswith(('vest', 'storm collar', 'fatigues')):
                tag = 'r'
            elif name == 'buckle core':
                tag = 'l'
        if driver in ('sawtooth', 'sawtooth-alt'):
            if name.startswith(('forearm skin', 'waist skin', 'throat')):
                tag = 'd'
            elif name.startswith(('racing', 'knee strap', 'collar welt')):
                tag = 'l'
            elif name.startswith(('knee shell', 'knee rivet', 'belt saw steel', 'zipper brass', 'zipper pull')):
                tag = 'm'
        if driver == 'sawtooth-alt':
            if name.startswith(('reef sleeve', 'reef trouser', 'reef coat', 'reef tail', 'reef collar',
                                'waist belt', 'knee strap', 'sleeve cuff')):
                tag = 'l'
            elif name.startswith('pauldron rivet'):
                tag = 'm'
            elif name.startswith(('pauldron shell', 'pauldron spiral', 'pauldron spine', 'scallop', 'fin binding')):
                tag = 'i'
        if driver in ('pallbearer', 'pallbearer-alt'):
            if name.startswith('wake neck'):
                tag = 'd'
            elif name.startswith(('boot band', 'boot welt', 'boot heel', 'boot seam', 'wake boot', 'boot sole')):
                tag = 'l'
            elif name.startswith(('wake cravat', 'requiem mitre', 'requiem stole', 'coffin quilt')):
                tag = 'r'
            elif name.startswith(('gothic arch brass', 'shoulder rail brass', 'rail finial brass', 'mitre gold',
                                  'coffin cross', 'coffin stud', 'stole piping', 'rosary cross')):
                tag = 'm'
            elif name.startswith(('rosary bead', 'bird skull')):
                tag = 'i'
        if driver in ('gallows', 'gallows-alt'):
            if name.startswith(('Hank throat', 'Hank forearm')):
                tag = 'd'
            elif name.startswith(('Hank toe cap', 'Hank knee steel', 'winch', 'shoulder hook',
                                  'gauntlet steel', 'Hank dorsal chain ring', 'Hank hanging chain ring', 'lamp body')):
                tag = 'm'
            elif name.startswith(('marshal helmet', 'hat brim')):
                tag = 'l' if driver == 'gallows-alt' else 'f'
        if driver in ('tombhaul', 'tombhaul-alt'):
            if name.startswith(('Bubba arm skin', 'Bubba leg skin', 'eyelid')):
                tag = 'd'
            elif name.startswith(('antler','rib hook','skin bone','shin bone','spine bone',
                                  'belt skull','chest skull','shoulder rib','boot bone')):
                tag = 'i'
            elif name.startswith(('boot welt','buckle cap','tire mount','belt binding','ear hoop',
                                  'back tie','belt tie','right knuckle','left knuckle')):
                tag = 'm'
            elif name.startswith(('bubba tire','raised tire','tire sidewall','knee knee-pad')):
                tag = 'l'
        if driver in ('guttermaw', 'guttermaw-alt'):
            if name.startswith(('eyelid', 'Muck forearm skin')):
                tag = 'd'
            elif name.startswith(('goggle rim', 'goggle hinge', 'brush hub', 'crown drain', 'crown brass',
                                  'Muck metal cuff', 'cuff rivet', 'cuff brass seam', 'boot iron welt',
                                  'cape brooch', 'bib buckle', 'tool pouch brass')):
                tag = 'm'
            elif name.startswith(('goggle backing', 'goggle bridge', 'goggle strap', 'strap stitched')):
                tag = 'l'
            elif name.startswith(('cuff brush', 'shoulder brush', 'hand brush bristle')):
                tag = 'f'
        if driver in ('greasetrap', 'greasetrap-alt'):
            if name.startswith(('Gino throat', 'Gino forearm skin')):
                tag = 'd'
            elif name.startswith('snout'):
                tag = 'w'
            elif name.startswith(('furnace helmet', 'helmet brass', 'helmet valve', 'spatula', 'ladle',
                                  'forearm guard brass', 'oven brass', 'oven grille', 'Gino boot brace',
                                  'Gino boot vent', 'boot brass', 'back harness brass')):
                tag = 'm'
            elif name.startswith('firebox'):
                tag = 'g'
        if driver in ('skidrift', 'skidrift-alt'):
            if name.startswith(('Nell scalp', 'Nell pony core', 'Nell flyaway')):
                tag = 'h'
            elif name.startswith(('Nell bared arm', 'Nell neck')):
                tag = 'd'
            elif name.startswith(('Nell goggle band', 'Nell goggle rubber', 'Nell leather palm')):
                tag = 'l'
            elif name.startswith('Nell cornea'):
                tag = 'f'
            elif name.startswith('Nell cheek tape') or name.startswith('Nell ') and (
                   'finger' in name or 'thumb' in name):
                tag = 'f'
            elif 'Nell' in name and ('steel' in name or 'aluminum' in name):
                tag = 'm'
        if driver in ('warbringer', 'warbringer-alt'):
            if name.startswith('Ida bare '):
                tag = 'd'
            elif name.startswith(('Ida medallion', 'Ida articulated track shoe',
                                  'Ida flexible steel hem', 'Ida track hinge', 'Ida track roller')):
                tag = 'm'
            elif name.startswith(('Ida leather hat visor', 'Ida leather visor')):
                tag = 'l'
            elif name.startswith('Ida thick turned sleeve cuff'):
                tag = 'f'
        if driver in ('railreaper', 'railreaper-alt'):
            if name.startswith(('Della cap leather', 'Della leather cap bill', 'Della bill leather')):
                tag = 'l'
            elif name.startswith(('Della perforated brass', 'Della watch index', 'Della optical chain',
                                  'Della wrist dark chassis', 'Della blackened neck')):
                tag = 'm'
            elif name.startswith('Della folded wool cuff'):
                tag = 'f'
        if driver in ('blacktop', 'blacktop-alt'):
            if name.startswith(('Leon bare ', 'Leon neck')):
                tag = 'd'
            elif name.startswith('Leon whisker'):
                tag = 'h'
            elif name.startswith('Leon rolled shirt cuff'):
                tag = 'f'
        if runs and runs[-1][0] == tag:
            runs[-1][1] += count
        else:
            runs.append([tag, count])
    return ''.join(tag+str(count) for tag, count in runs)


lines = ['// Generated from the RF25 Blender objects by tools/turnaround/surfaces.py.',
         '// Each letter selects a material for the next run of triangles in face, then body.',
         'export const ranges={']
for path in sorted((root/'art/drivers').glob('*.blend')):
    parts = geometry(path)
    value = '/'.join(ranges(name, parts[name], path.stem) for name in ['face', 'body'])
    prefix = "  '"+path.stem+"':"
    while len(value)+len(prefix)>115:
        lines.append(prefix+"'"+value[:88]+"' +")
        value, prefix = value[88:], '    '
    lines.append(prefix+"'"+value+"',")
lines.append('};')
(root/'src/drivers/material-ranges.js').write_text('\n'.join(lines)+'\n', encoding='utf-8')
