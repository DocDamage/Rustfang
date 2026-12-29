"""Warbringer (12-warbringer.webp): bespoke OpenVDB Clay + relief sculpt for the siege tank & armoured general."""
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from carve_machine import PartClay, bake_machine


def sculpt(machine, out_path, light=False):
    parts = []
    add = parts.append

    # ---- GLACIS: heavy welded armor plate seams, periscope hatch, weld beads & bolt rows
    glacis = PartClay(machine, 'glacis', 'body', h=0.0058, keep=1400)
    glacis.grid_seams('x', [-0.36, 0.0, 0.36], bounds={'y': (0.42, 1.04)}, normal_axis='z', normal_sign=1, depth=0.0055)
    glacis.grid_seams('y', [0.66, 0.88], normal_axis='z', normal_sign=1, depth=0.0052)
    glacis.hatch((0.0, 0.90, 1.38), (1, 0, 0), (0, 0, 1), 0.38, 0.24, rivets=True, depth=0.0056)
    glacis.rivet_line((-0.58, 0.86, 1.56), (0.58, 0.86, 1.56), 7, r=0.011, height=0.0048)
    glacis.weld([(-0.62, 0.82, 1.66), (0.62, 0.82, 1.66)], height=0.0040, width=0.0050)
    # Subtle darker tactical olive armor blocks matching 12-warbringer.webp
    glacis.graphic_poly([(-0.56, 0.62), (-0.18, 0.62), (-0.26, 0.80), (-0.60, 0.80)],
                        proj_axis='z', normal_sign=1, fill_hex='465532', alpha=0.80, emboss=0.0005)
    glacis.graphic_poly([(0.18, 0.62), (0.56, 0.62), (0.60, 0.80), (0.26, 0.80)],
                        proj_axis='z', normal_sign=1, fill_hex='465532', alpha=0.80, emboss=0.0005)
    add(glacis)

    # ---- ENGINE DECK: inspection hatches, armor panel seams & rivets
    deck = PartClay(machine, 'deck', 'body', h=0.0065, keep=1400)
    deck.grid_seams('z', [-1.20, -0.55, 0.15, 0.58], normal_axis='y', normal_sign=1, depth=0.0055)
    deck.grid_seams('x', [-0.42, 0.42], normal_axis='y', normal_sign=1, depth=0.0052)
    deck.hatch((-0.34, 1.05, -0.20), (1, 0, 0), (0, 0, 1), 0.36, 0.36, rivets=True, depth=0.0055, both=True)
    deck.rivet_line((-0.62, 1.05, -1.52), (-0.62, 1.05, 0.68), 8, r=0.010, both=True)
    add(deck)

    # ---- FENDER & SIDE SKIRTS: Chobham segmented armor panels & heavy bolts
    fender = PartClay(machine, 'fender', 'body', direct=True)
    fender.grid_seams('z', [-1.28, -0.60, 0.08, 0.78, 1.38], normal_axis='y', normal_sign=1, depth=0.0052)
    fender.rivet_line((1.12, 0.99, -1.50), (1.12, 0.99, 1.36), 8, r=0.010)
    add(fender)

    skirt = PartClay(machine, 'skirt', 'body', h=0.0065, keep=1500)
    skirt.grid_seams('z', [-1.32, -0.96, -0.36, 0.30, 0.96, 1.32], normal_axis='x', normal_sign=1, depth=0.0060)
    skirt.grid_seams('y', [0.68], bounds={'z': (-1.64, 1.60)}, normal_axis='x', normal_sign=1, depth=0.0046)
    skirt.weld([(1.26, 0.92, -1.62), (1.26, 0.92, 1.56)], height=0.0038, width=0.0048)
    skirt.rivet_line((1.26, 0.86, -1.48), (1.26, 0.86, 1.48), 9, r=0.011)
    skirt.rivet_line((1.26, 0.50, -1.40), (1.26, 0.50, 1.36), 8, r=0.011)
    add(skirt)

    # ---- TURRET CHEEK, BUSTLE, MANTLET & CANNON: welded plates, commander hatch ring & thermal bands
    cheek = PartClay(machine, 'cheek', 'body', h=0.0058, keep=1200)
    cheek.grid_seams('z', [-0.30, 0.16, 0.54], depth=0.0056)
    cheek.grid_seams('y', [1.34], depth=0.0050)
    cheek.rivet_line((0.84, 1.24, -0.52), (0.80, 1.24, 0.36), 5, r=0.011)
    cheek.hatch((0.40, 1.58, -0.18), (1, 0, 0), (0, 0, 1), 0.30, 0.30, rivets=True, depth=0.0054)
    add(cheek)

    bustle = PartClay(machine, 'bustle', 'body', h=0.0058, keep=1100)
    bustle.grid_seams('x', [-0.36, 0.0, 0.36], depth=0.0054)
    bustle.hatch((-0.34, 1.54, -0.78), (1, 0, 0), (0, 0, 1), 0.36, 0.36, rivets=True, depth=0.0052, both=True)
    # Tactical white V-chevron emblem on rear bustle
    bustle.graphic_poly([(-0.18, 1.42), (0.0, 1.24), (0.18, 1.42), (0.18, 1.34), (0.0, 1.16), (-0.18, 1.34)],
                        proj_axis='z', normal_sign=-1, fill_hex='dfd7c4', outline_hex='23291b',
                        outline_w=0.005, alpha=0.92, emboss=0.0006)
    add(bustle)

    mantlet = PartClay(machine, 'mantlet', 'body', h=0.0050, keep=700)
    mantlet.grid_seams('x', [-0.14, 0.14], depth=0.0046)
    mantlet.rivets([(-0.18, 1.46, 0.90), (0.18, 1.46, 0.90), (-0.18, 1.24, 0.90), (0.18, 1.24, 0.90)], r=0.010)
    add(mantlet)

    sleeve = PartClay(machine, 'cannonSleeve', 'body', h=0.0046, keep=800)
    sleeve.grid_seams('z', [1.14, 1.38, 1.62], depth=0.0046)
    add(sleeve)

    # ---- GENERAL ROBOT: samurai lamellar armor seams, bolts & white tactical chevrons
    kabuto = PartClay(machine, 'kabuto', 'body', h=0.0042, keep=1200)
    kabuto.grid_seams('y', [0.06, 0.14, 0.24], depth=0.0048)
    kabuto.grid_seams('x', [-0.16, 0.0, 0.16], bounds={'y': (0.18, 0.44)}, depth=0.0042)
    kabuto.rivet_line((-0.26, 0.18, 0.18), (0.26, 0.18, 0.18), 5, r=0.009)
    add(kabuto)

    cuirass = PartClay(machine, 'cuirass', 'body', h=0.0048, keep=1500)
    cuirass.grid_seams('x', [-0.30, 0.0, 0.30], bounds={'y': (-0.30, 0.38)}, normal_axis='z', normal_sign=1,
                       depth=0.0054)
    cuirass.grid_seams('y', [-0.14, 0.08, 0.26], normal_axis='z', normal_sign=1, depth=0.0052)
    cuirass.rivet_line((-0.44, 0.32, 0.26), (0.44, 0.32, 0.26), 6, r=0.010)
    cuirass.rivets([(-0.46, 0.04, 0.38), (0.46, 0.04, 0.38), (-0.28, -0.24, 0.34), (0.28, -0.24, 0.34)], r=0.010)
    # Darker olive armored chest plates matching 12-warbringer.webp
    cuirass.graphic_poly([(-0.44, 0.10), (-0.22, 0.10), (-0.22, 0.26), (-0.44, 0.26)],
                         proj_axis='z', normal_sign=1, fill_hex='465532', alpha=0.80, emboss=0.0005)
    cuirass.graphic_poly([(0.22, 0.10), (0.44, 0.10), (0.44, 0.26), (0.22, 0.26)],
                         proj_axis='z', normal_sign=1, fill_hex='465532', alpha=0.80, emboss=0.0005)
    add(cuirass)

    girdle = PartClay(machine, 'girdle', 'shade', h=0.0048, keep=750)
    girdle.grid_seams('y', [-0.44, -0.58], depth=0.0048)
    add(girdle)

    sode = PartClay(machine, 'sode', 'body', h=0.0050, keep=1200)
    sode.grid_seams('y', [0.22, 0.04, -0.14, -0.32], depth=0.0054)
    sode.rivet_line((0.30, 0.24, -0.26), (0.30, 0.24, 0.26), 5, r=0.010)
    sode.rivet_line((0.40, -0.10, -0.28), (0.40, -0.10, 0.28), 5, r=0.010)
    add(sode)

    vam = PartClay(machine, 'vambrace', 'body', h=0.0042, keep=1000)
    vam.grid_seams('y', [-0.10, -0.26, -0.40], depth=0.0048)
    vam.rivets([(0.21, -0.06, 0.09), (0.21, -0.34, 0.09)], r=0.009)
    add(vam)

    tabard = PartClay(machine, 'tabard', 'white', h=0.0045, keep=800)
    tabard.grid_seams('y', [-0.18, -0.42], depth=0.0042)
    tabard.graphic_poly([(-0.11, -0.14), (0.0, -0.30), (0.11, -0.14), (0.11, -0.22), (0.0, -0.38), (-0.11, -0.22)],
                        proj_axis='z', normal_sign=1, fill_hex='465532', alpha=0.92, emboss=0.0005)
    add(tabard)

    tasset = PartClay(machine, 'tasset', 'body', h=0.0050, keep=1200)
    tasset.grid_seams('y', [-0.12, -0.34, -0.54], depth=0.0050)
    tasset.rivet_line((0.68, -0.16, -0.32), (0.68, -0.16, 0.32), 5, r=0.010)
    add(tasset)

    knee = PartClay(machine, 'knee', 'body', h=0.0042, keep=700)
    knee.grid_seams('y', [-0.04], depth=0.0046)
    knee.rivets([(-0.14, 0.04, 0.24), (0.14, 0.04, 0.24)], r=0.0095)
    add(knee)

    greave = PartClay(machine, 'greave', 'body', h=0.0048, keep=1200)
    greave.grid_seams('y', [-0.30, -0.50, -0.72], depth=0.0052)
    greave.grid_seams('x', [-0.12, 0.12], bounds={'y': (-0.64, -0.16)}, normal_axis='z', normal_sign=1, depth=0.0046)
    greave.rivets([(-0.16, -0.22, 0.29), (0.16, -0.22, 0.29), (-0.18, -0.56, 0.30), (0.18, -0.56, 0.30)], r=0.010)
    add(greave)

    boot = PartClay(machine, 'boot', 'body', h=0.0046, keep=850)
    boot.grid_seams('z', [0.06, 0.32], normal_axis='y', normal_sign=1, depth=0.0048)
    boot.rivets([(-0.18, -0.26, 0.44), (0.18, -0.26, 0.44)], r=0.010)
    add(boot)

    return bake_machine(machine, parts, out_path, size=1536 if light else 2048)
