"""Blacktop (10-blacktop.webp): bespoke OpenVDB Clay + relief sculpt for the copper/charcoal street coupe and ronin."""
import math
from pathlib import Path
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from carve_machine import PartClay, bake_machine


def sculpt(machine, out_path, light=False):
    parts = []
    add = parts.append

    # ---- HOOD: panel shut-lines, bold cream/copper V-brushstroke graphic, hood-pin rivets & scoop louvres
    hood = PartClay(machine, 'hood', 'body', h=0.0055, keep=1600)
    hood.grid_seams('z', [1.10, 1.56, 2.04], bounds={'x': (-0.70, 0.70)}, normal_axis='y', normal_sign=1, depth=0.0050)
    hood.grid_seams('x', [-0.52, 0.52], bounds={'z': (0.78, 2.28)}, normal_axis='y', normal_sign=1, depth=0.0050)
    # Hood pins near front corners
    hood.rivets([(-0.56, 1.00, 2.12), (0.56, 1.00, 2.12), (-0.60, 1.02, 0.90), (0.60, 1.02, 0.90)],
                r=0.011, height=0.0045, hex_col='e0d8c8')
    # Signature cream & bright-copper swept V-slash graphic from 10-blacktop.webp
    for s in (1, -1):
        hood.graphic_poly([(s * 0.04, 2.18), (s * 0.48, 1.62), (s * 0.58, 1.24),
                           (s * 0.46, 1.28), (s * 0.36, 1.58), (s * 0.02, 2.02)],
                          proj_axis='y', normal_sign=1, fill_hex='ead8bc', outline_hex='2a2326',
                          outline_w=0.006, alpha=0.94, emboss=0.0008)
        hood.graphic_poly([(s * 0.14, 2.24), (s * 0.62, 1.72), (s * 0.66, 1.52),
                           (s * 0.52, 1.64), (s * 0.10, 2.14)],
                          proj_axis='y', normal_sign=1, fill_hex='2f2d32', outline_hex=None,
                          alpha=0.88, emboss=0.0005)
    hood.vent((-0.46, 1.00, 1.18), (0, 0, 1), (1, 0, 0), n=4, spacing=0.042, length=0.14, depth=0.0060, width=0.0046,
              both=True)
    add(hood)

    scoop = PartClay(machine, 'hood', 'coal', h=0.0050, keep=900)
    scoop.grid_seams('z', [1.14, 1.52], normal_axis='y', normal_sign=1, depth=0.0048)
    scoop.vent((0, 1.08, 1.68), (0, 0, 1), (1, 0, 0), n=3, spacing=0.040, length=0.34, depth=0.0062, width=0.0048)
    scoop.rivet_line((-0.24, 1.06, 0.96), (-0.24, 1.06, 1.74), 5, r=0.0085, both=True)
    add(scoop)

    # ---- FRONT CORNERS & SPLITTER: bolted widebody bumper seams, rivets & splitter strakes
    corner_b = PartClay(machine, 'corner', 'body', h=0.0045, keep=900)
    corner_b.grid_seams('z', [2.22], normal_axis='y', normal_sign=1, depth=0.0046)
    corner_b.rivet_line((0.40, 0.80, 2.40), (0.90, 0.78, 2.30), 4, r=0.0085)
    add(corner_b)

    corner_c = PartClay(machine, 'corner', 'coal', h=0.0045, keep=900)
    corner_c.grid_seams('y', [0.42], normal_axis='z', normal_sign=1, depth=0.0048)
    corner_c.vent((0.88, 0.28, 2.42), (0, 1, 0), (1, 0, 0), n=3, spacing=0.032, length=0.14, depth=0.0056)
    add(corner_c)

    splitter = PartClay(machine, 'splitter', 'body', h=0.0050, keep=900)
    splitter.grid_seams('x', [0.32, 0.66], bounds={'y': (0.04, 0.22)}, normal_axis='y', normal_sign=1, depth=0.0048)
    splitter.rivet_line((0.08, 0.14, 2.62), (0.96, 0.10, 2.50), 6, r=0.009)
    add(splitter)

    # ---- WIDEBODY FRONT FENDER: exposed flare seam + bolt arc around front wheel arch (center z=1.60, y=0.42)
    fender = PartClay(machine, 'fenderFront', 'body', h=0.0052, keep=1200)
    flare_arc = [(1.06, 0.42 + 0.56 * math.sin(a), 1.60 - 0.56 * math.cos(a))
                 for a in np.radians(np.linspace(14, 166, 13))]
    fender.seam(flare_arc, depth=0.0062, width=0.0048, alpha=0.88, lip=0.20)
    flare_rivets = [(1.05, 0.42 + 0.595 * math.sin(a), 1.60 - 0.595 * math.cos(a))
                    for a in np.radians(np.linspace(22, 158, 7))]
    fender.rivets(flare_rivets, r=0.010, height=0.0042, hex_col='d4d8e0')
    fender.grid_seams('z', [1.02, 2.02], bounds={'y': (0.55, 1.00)}, normal_axis='x', normal_sign=1, depth=0.0046)
    add(fender)

    # ---- DOOR: shut-lines, recessed handle pocket & signature diagonal copper/cream slash brushstrokes!
    door = PartClay(machine, 'door', 'coal', h=0.0055, keep=1200)
    door.grid_seams('y', [0.42, 0.78], bounds={'z': (-0.70, 0.76)}, normal_axis='x', normal_sign=1, depth=0.0052)
    door.grid_seams('z', [-0.62, 0.70], bounds={'y': (0.28, 0.94)}, normal_axis='x', normal_sign=1, depth=0.0054)
    door.hatch((1.01, 0.85, -0.52), (0, 0, 1), (0, 1, 0), 0.24, 0.12, rivets=False, depth=0.0055, handle=False)
    # Swept diagonal brushstroke slashes across the charcoal door (matching 10-blacktop.webp side view)
    door.graphic_poly([(0.76, 0.34), (0.62, 0.26), (-0.42, 0.82), (-0.28, 0.88)],
                      proj_axis='x', normal_sign=1, fill_hex='c87138', outline_hex='1e1a1d',
                      outline_w=0.006, alpha=0.96, emboss=0.0009)
    door.graphic_poly([(0.66, 0.44), (0.58, 0.39), (-0.54, 0.92), (-0.44, 0.95)],
                      proj_axis='x', normal_sign=1, fill_hex='e6d3b3', outline_hex=None,
                      alpha=0.94, emboss=0.0008)
    door.graphic_poly([(0.34, 0.28), (0.26, 0.26), (-0.64, 0.68), (-0.56, 0.72)],
                      proj_axis='x', normal_sign=1, fill_hex='e6d3b3', outline_hex=None,
                      alpha=0.88, emboss=0.0006)
    door.rivet_line((1.00, 0.30, -0.68), (1.00, 0.30, 0.70), 6, r=0.0085)
    add(door)

    # ---- REAR QUARTER: bolted widebody arch + diagonal copper continuation slash + fuel cap hatch
    quarter = PartClay(machine, 'quarter', 'coal', h=0.0055, keep=1200)
    q_arc = [(1.08, 0.45 + 0.59 * math.sin(a), -1.35 - 0.59 * math.cos(a))
             for a in np.radians(np.linspace(14, 166, 13))]
    quarter.seam(q_arc, depth=0.0062, width=0.0048, alpha=0.88, lip=0.20)
    q_rivets = [(1.07, 0.45 + 0.625 * math.sin(a), -1.35 - 0.625 * math.cos(a))
                for a in np.radians(np.linspace(24, 156, 7))]
    quarter.rivets(q_rivets, r=0.010, height=0.0042, hex_col='d4d8e0')
    quarter.hatch((1.00, 0.84, -1.96), (0, 0, 1), (0, 1, 0), 0.16, 0.16, rivets=True, depth=0.0052)
    quarter.graphic_poly([(-0.78, 0.84), (-0.84, 0.78), (-1.45, 0.99), (-1.34, 1.02)],
                         proj_axis='x', normal_sign=1, fill_hex='c87138', alpha=0.95, emboss=0.0008)
    quarter.graphic_poly([(-0.82, 0.90), (-0.90, 0.86), (-1.62, 1.01), (-1.50, 1.03)],
                         proj_axis='x', normal_sign=1, fill_hex='e6d3b3', alpha=0.92, emboss=0.0007)
    add(quarter)

    # ---- ROOF, LOUVRE, TAIL & SILL
    roof = PartClay(machine, 'roof', 'body', h=0.0055, keep=1200)
    roof.grid_seams('x', [-0.36, 0.36], bounds={'z': (-0.95, 0.15)}, normal_axis='y', normal_sign=1, depth=0.0046)
    roof.grid_seams('z', [-0.52, -0.10], bounds={'x': (-0.50, 0.50)}, normal_axis='y', normal_sign=1, depth=0.0046)
    roof.rivet_line((-0.44, 1.41, -0.92), (-0.44, 1.41, 0.12), 5, r=0.0085, both=True)
    add(roof)

    louvre = PartClay(machine, 'louvre', 'body', h=0.0050, keep=900)
    louvre.grid_seams('z', [-1.25, -1.55, -1.85], normal_axis='y', normal_sign=1, depth=0.0046)
    add(louvre)

    tail = PartClay(machine, 'tail', 'coal', h=0.0055, keep=1300)
    tail.grid_seams('x', [-0.42, 0.0, 0.42], bounds={'y': (0.56, 0.98)}, normal_axis='z', normal_sign=-1, depth=0.0050)
    tail.graphic_poly([(-0.08, 0.92), (0.0, 0.62), (0.08, 0.92), (0.04, 0.92), (0.0, 0.72), (-0.04, 0.92)],
                      proj_axis='z', normal_sign=-1, fill_hex='e6d3b3', outline_hex='c87138',
                      outline_w=0.005, alpha=0.92, emboss=0.0007)
    tail.rivet_line((-0.82, 0.92, -2.35), (0.82, 0.92, -2.35), 7, r=0.0085)
    add(tail)

    sill = PartClay(machine, 'sill', 'body', h=0.0050, keep=800)
    sill.grid_seams('z', [-0.40, 0.10, 0.60], normal_axis='x', normal_sign=1, depth=0.0048)
    sill.rivet_line((1.05, 0.14, -0.78), (1.05, 0.14, 1.00), 7, r=0.009)
    add(sill)

    # ---- RONIN ROBOT: deep cloth folds on scarf & sashes, V-slash crest on breast, samurai plate seams & rivets!
    scarf = PartClay(machine, 'scarf', 'scarf', h=0.0044, keep=1500, edge_tint=0.08)
    for y_f in (0.48, 0.56, 0.64, 0.71):
        scarf.fold([(-0.34, y_f, 0.10), (-0.18, y_f - 0.03, 0.34), (0.02, y_f - 0.04, 0.38),
                    (0.22, y_f - 0.02, 0.32), (0.34, y_f + 0.02, 0.08)],
                   depth=0.0048, width=0.012, ridge_offset=(0, 0.018, 0), ink='3a1714')
    scarf.grid_seams('x', [-0.18, 0.0, 0.18], bounds={'y': (0.42, 0.76)}, depth=0.0022, width=0.0055,
                     ink='2e1210', alpha=0.45, lip=0.0)
    add(scarf)

    # Keep sash as clean original draped geometry with subtle shallow folds (prevents piercing thin cloth!)
    sash = PartClay(machine, 'sash', 'scarf', edge_tint=0.05, direct=True)
    for x_f in (-0.01, 0.08, 0.17):
        sash.fold([(x_f, 0.30, 0.34), (x_f - 0.01, -0.18, 0.40), (x_f - 0.02, -0.78, 0.45),
                   (x_f - 0.02, -1.24, 0.45)],
                  depth=0.0024, width=0.009, ridge_offset=(0.014, 0, 0), ink='381512')
    sash.graphic_poly([(0.02, 0.22), (0.055, 0.22), (0.095, -0.45), (0.025, -1.06), (0.00, -1.06),
                       (0.055, -0.45)], proj_axis='z', normal_sign=1, fill_hex='ead8bc', alpha=0.92, emboss=0.0004)
    sash.graphic_poly([(0.16, 0.10), (0.20, 0.08), (0.145, -0.72), (0.11, -0.70)],
                      proj_axis='z', normal_sign=1, fill_hex='ead8bc', alpha=0.86, emboss=0.0004)
    add(sash)

    sash_b = PartClay(machine, 'sashBack', 'scarf', edge_tint=0.05, direct=True)
    for x_f in (0.05, 0.15):
        sash_b.fold([(x_f, 0.30, -0.32), (x_f - 0.01, -0.22, -0.38), (x_f - 0.02, -0.82, -0.43)],
                    depth=0.0024, width=0.009, ridge_offset=(0.014, 0, 0), ink='381512')
    add(sash_b)

    # Chest breastplate: bold samurai crease seams + charcoal/cream V-slash crest + rivets
    breast = PartClay(machine, 'breast', 'body', h=0.0042, keep=2000)
    breast.grid_seams('x', [-0.24, 0.0, 0.24], bounds={'y': (0.02, 0.56)}, normal_axis='z', normal_sign=1, depth=0.0048)
    breast.grid_seams('y', [0.22, 0.42], normal_axis='z', normal_sign=1, depth=0.0048)
    # Dark charcoal chevron + crisp cream V-accent matching 10-blacktop.webp robot chest
    for s in (1, -1):
        breast.graphic_poly([(0.0, 0.08), (s * 0.34, 0.38), (s * 0.30, 0.44), (0.0, 0.18)],
                            proj_axis='z', normal_sign=1, fill_hex='2e2c32', alpha=0.92, emboss=0.0007)
        breast.graphic_poly([(0.0, 0.02), (s * 0.26, 0.26), (s * 0.22, 0.30), (0.0, 0.09)],
                            proj_axis='z', normal_sign=1, fill_hex='ead8bc', alpha=0.95, emboss=0.0009)
    breast.rivets([(-0.32, 0.46, 0.20), (0.32, 0.46, 0.20), (-0.18, 0.08, 0.42), (0.18, 0.08, 0.42)],
                  r=0.009, height=0.004)
    add(breast)

    ribs = PartClay(machine, 'ribs', 'coal', h=0.0045, keep=1100)
    ribs.grid_seams('y', [0.02, 0.12], depth=0.0046)
    ribs.rivets([(0.38, 0.16, 0.18), (0.38, 0.0, 0.16)], r=0.0085, both=True)
    add(ribs)

    # Helmet (kabuto/ronin cowl)
    helm = PartClay(machine, 'skull', 'body', h=0.0034, keep=1300)
    helm.grid_seams('x', [-0.08, 0.08], bounds={'y': (0.18, 0.50)}, normal_axis='z', normal_sign=1, depth=0.0040)
    helm.rivets([(-0.14, 0.28, 0.16), (0.14, 0.28, 0.16)], r=0.008)
    add(helm)

    # Shoulders, forearms, waist plates, legs & boots
    mantle = PartClay(machine, 'mantle', 'coal', h=0.0040, keep=900)
    mantle.grid_seams('y', [0.16, 0.26], depth=0.0048)
    mantle.rivet_line((0.02, 0.29, 0.26), (0.24, 0.14, 0.24), 4, r=0.008)
    add(mantle)

    bicep = PartClay(machine, 'bicep', 'bare', h=0.0036, keep=800)
    bicep.grid_seams('y', [-0.36, -0.48], depth=0.0042)
    bicep.rivets([(0.0, -0.32, 0.11), (0.0, -0.52, 0.10)], r=0.007)
    add(bicep)

    vam = PartClay(machine, 'vambrace', 'body', h=0.0036, keep=1400)
    vam.grid_seams('y', [-0.14, -0.32, -0.46], depth=0.0046)
    vam.rivet_line((0.16, -0.06, 0.08), (0.14, -0.48, 0.06), 4, r=0.0075)
    add(vam)

    tasset = PartClay(machine, 'tasset', 'body', h=0.0040, keep=900)
    tasset.grid_seams('y', [0.16, 0.0, -0.10], depth=0.0048)
    tasset.graphic_poly([(0.14, -0.06), (0.30, -0.08), (0.32, -0.12), (0.15, -0.10)],
                        proj_axis='z', normal_sign=1, fill_hex='ead8bc', alpha=0.90, emboss=0.0006)
    add(tasset)

    skirt = PartClay(machine, 'skirt', 'coal', h=0.0045, keep=1200)
    skirt.grid_seams('y', [0.12, -0.10, -0.32, -0.52], depth=0.0052)
    skirt.rivets([(0.44, 0.18, 0.12), (0.50, -0.22, 0.10), (0.48, -0.48, 0.08)], r=0.009)
    add(skirt)

    cuisse = PartClay(machine, 'cuisse', 'bare', h=0.0040, keep=1400)
    cuisse.grid_seams('y', [-0.22, -0.44, -0.62], depth=0.0046)
    cuisse.rivets([(-0.08, -0.16, 0.16), (0.08, -0.16, 0.16), (-0.08, -0.56, 0.15), (0.08, -0.56, 0.15)], r=0.0075)
    add(cuisse)

    greave = PartClay(machine, 'greave', 'body', h=0.0040, keep=1600)
    greave.grid_seams('y', [-0.26, -0.48, -0.74], depth=0.0048)
    greave.grid_seams('x', [-0.08, 0.08], bounds={'y': (-0.98, -0.10)}, normal_axis='z', normal_sign=1, depth=0.0044)
    greave.rivets([(-0.10, -0.20, 0.21), (0.10, -0.20, 0.21)], r=0.008)
    greave.graphic_poly([(-0.06, -0.58), (0.06, -0.52), (0.06, -0.58), (-0.06, -0.64)],
                        proj_axis='z', normal_sign=1, fill_hex='ead8bc', alpha=0.88, emboss=0.0005)
    add(greave)

    ankle = PartClay(machine, 'ankleGuard', 'bare', h=0.0038, keep=800)
    ankle.grid_seams('y', [-1.06], depth=0.0044)
    ankle.rivets([(-0.10, -1.04, 0.18), (0.10, -1.04, 0.18)], r=0.0075)
    add(ankle)

    boot = PartClay(machine, 'boot', 'body', h=0.0042, keep=1100)
    boot.grid_seams('z', [0.06, 0.30], normal_axis='y', normal_sign=1, depth=0.0046)
    boot.rivets([(-0.16, -0.24, 0.44), (0.16, -0.24, 0.44)], r=0.008)
    add(boot)

    saya = PartClay(machine, 'saya', 'coal', h=0.0042, keep=700)
    saya.grid_seams('z', [-1.00, -0.45, 0.10, 0.50], depth=0.0044)
    add(saya)

    return bake_machine(machine, parts, out_path, size=1536 if light else 2048)
