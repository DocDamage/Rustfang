"""Fit Ruby's GarmentCode panels and apply hardware in Blender."""

import json

import denim
import leather
from mesh import material, micro_relief


def build(path,skin):
    pattern=json.loads(path.read_text())
    assert len(pattern['pattern']['panels']) == 18
    m={
        'plum': material('Ruby | deep plum glazed leather','452837',.54,coat=.09),
        'lapel': material('Ruby | worn plum lapel leather','513241',.52,coat=.11),
        'backing': material('Ruby | dense black leather','272021',.55,coat=.13),
        'piping': material('Ruby | dark burnished welt','62414a',.52,coat=.09),
        'braid': material('Ruby | matte black lacing','2d2224',.72),
        'gold': material('Ruby | antique brass hardware','c29852',.33,.75,.16),
        'agedgold': material('Ruby | dark aged gold cord','996c35',.42,.68),
        'goldlight': material('Ruby | pale gold embroidered fang','dbb977',.42,.68),
        'mouth': material('Ruby | ruby-red embroidery','87272c',.59),
        'boot': material('Ruby | black western boot leather','2c2423',.46,coat=.15),
        'sole': material('Ruby | charcoal sole and stacked heel','281f1b',.66),
    }
    for key in ('plum','lapel','backing','boot'):
        micro_relief(m[key],747,.00016,.36)
    leather.vest(pattern['fit']['Vest'],m)
    leather.jewelry(m)
    denim.build(pattern,skin,m)
    leather.boots(m)
