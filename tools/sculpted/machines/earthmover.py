"""Earthmover (13-earthmover.webp): bespoke OpenVDB Clay + relief sculpt for the front loader & foreman robot."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from carve_machine import PartClay, bake_machine


def sculpt(machine, out_path, light=False):
    parts = []
    add = parts.append

    # ---- BUCKET: heavy welded wear-ribs, cutting-lip carriage bolts, weld beads & scraped bare-steel front edge
    bucket_r = PartClay(machine, 'bucket', 'rust', h=0.0068, keep=1600)
    bucket_r.grid_seams('x', [0.22, 0.56, 0.90, 1.18], bounds={'z': (2.02, 2.86)}, depth=0.0058, width=0.0052)
    bucket_r.weld([(0.04, 0.30, 2.12), (1.26, 0.30, 2.12)], height=0.0044, width=0.0052, tint='b49c8a')
    bucket_r.weld([(0.04, 0.72, 2.12), (1.26, 0.72, 2.12)], height=0.0044, width=0.0052, tint='b49c8a')
    bucket_r.rivet_line((0.12, 0.14, 2.66), (1.20, 0.14, 2.66), 7, r=0.012, height=0.0050, hex_col='b8bec6')
    # Worn bare-steel front cutting edge along bucket floor
    bucket_r.graphic_poly([(0.01, 2.70), (1.30, 2.70), (1.30, 2.86), (0.01, 2.86)],
                          proj_axis='y', normal_sign=1, fill_hex='9ca0a8', alpha=0.88, emboss=0.0006)
    add(bucket_r)

    bucket_b = PartClay(machine, 'bucket', 'body', h=0.0060, keep=800)
    bucket_b.grid_seams('z', [2.26, 2.54], depth=0.0052)
    bucket_b.rivet_line((1.33, 0.24, 2.14), (1.33, 0.88, 2.14), 4, r=0.011, hex_col='c8cdd6')
    add(bucket_b)

    # ---- LIFT ARM & NOSE: heavy plate welds, pin grease bosses & service access seams
    arm = PartClay(machine, 'liftArm', 'body', h=0.0062, keep=1100)
    arm.grid_seams('z', [0.88, 1.32, 1.72], depth=0.0052)
    arm.rivets([(0.41, 1.66, 0.62), (0.41, 1.52, 1.22), (0.41, 0.64, 1.88)], r=0.014, height=0.0055, hex_col='b8bcc6')
    add(arm)

    nose = PartClay(machine, 'nose', 'body', h=0.0055, keep=900)
    nose.grid_seams('x', [-0.22, 0.22], depth=0.0052)
    nose.hatch((0.0, 1.04, 1.24), (1, 0, 0), (0, 1, 0), 0.34, 0.24, rivets=True, depth=0.0052)
    add(nose)

    # ---- CAB GLASS: recessed clean slate-blue window panes, black rubber gasket grooves & reflections!
    cab_g = PartClay(machine, 'cab', 'glass', h=0.0058, keep=1300, edge_tint=0.06)
    # Front windshield
    cab_g.recess_window((-0.34, 0.34), (1.52, 2.30), proj_axis='z', normal_sign=1, depth=0.0085, gasket_w=0.022)
    # Rear window
    cab_g.recess_window((-0.34, 0.34), (1.54, 2.30), proj_axis='z', normal_sign=-1, depth=0.0085, gasket_w=0.022)
    # Left & right side cab windows (split into front pane + rear door pane)
    for sign in (1, -1):
        cab_g.recess_window((-0.06, 0.34), (1.54, 2.28), proj_axis='x', normal_sign=sign, depth=0.0080, gasket_w=0.020)
        cab_g.recess_window((-0.52, -0.14), (1.54, 2.28), proj_axis='x', normal_sign=sign, depth=0.0080, gasket_w=0.020)
    add(cab_g)

    cab_roof = PartClay(machine, 'cab', 'body', h=0.0052, keep=750)
    cab_roof.grid_seams('x', [-0.26, 0.26], normal_axis='y', normal_sign=1, depth=0.0046)
    cab_roof.rivets([(-0.36, 2.54, 0.26), (0.36, 2.54, 0.26), (-0.36, 2.54, -0.46), (0.36, 2.54, -0.46)], r=0.011)
    add(cab_roof)

    # ---- ENGINE HOOD: side service doors, recessed T-handles, radiator seam & rivets
    hood = PartClay(machine, 'hood', 'body', h=0.0062, keep=1400)
    hood.grid_seams('z', [-1.80, -1.24, -0.82], depth=0.0055)
    hood.grid_seams('y', [1.28, 1.66], bounds={'z': (-2.04, -0.70)}, depth=0.0050)
    hood.hatch((0.50, 1.46, -1.04), (0, 0, 1), (0, 1, 0), 0.32, 0.34, rivets=True, depth=0.0055, both=True)
    hood.rivet_line((0.49, 1.76, -1.92), (0.49, 1.76, -0.76), 7, r=0.010, both=True)
    add(hood)

    # ---- COUNTERWEIGHT & FENDER: heavy cast seams, lifting-lug bolts & hazard accent strip
    cw = PartClay(machine, 'counterweight', 'rust', h=0.0058, keep=950)
    cw.grid_seams('x', [-0.36, 0.0, 0.36], normal_axis='z', normal_sign=-1, depth=0.0056)
    cw.rivets([(-0.48, 0.96, -2.26), (0.48, 0.96, -2.26), (-0.48, 0.78, -2.26), (0.48, 0.78, -2.26)], r=0.012)
    cw.weld([(-0.56, 0.88, -2.26), (0.56, 0.88, -2.26)], height=0.0040, width=0.0052, tint='b49c8a')
    add(cw)

    fender = PartClay(machine, 'fender', 'body', h=0.0062, keep=950)
    fender.grid_seams('z', [-1.52, -1.18, -0.84], depth=0.0046)
    fender.rivet_line((1.16, 1.42, -1.56), (1.16, 1.42, -0.82), 5, r=0.010)
    add(fender)

    # ---- FOREMAN ROBOT: hardhat ribs, chest cab-front grille bolts, heavy industrial armor welds & rivets
    hat = PartClay(machine, 'hardhat', 'body', h=0.0038, keep=850)
    hat.grid_seams('x', [-0.08, 0.08], bounds={'y': (0.24, 0.46)}, depth=0.0040)
    add(hat)

    chest = PartClay(machine, 'cab front', 'body', h=0.0048, keep=1400)
    chest.grid_seams('x', [-0.34, 0.34], bounds={'y': (-0.38, 0.40)}, normal_axis='z', normal_sign=1, depth=0.0054)
    chest.grid_seams('y', [-0.14, 0.24], normal_axis='z', normal_sign=1, depth=0.0050)
    chest.rivets([(-0.46, 0.34, 0.32), (0.46, 0.34, 0.32), (-0.42, -0.04, 0.44), (0.42, -0.04, 0.44),
                  (-0.24, -0.28, 0.38), (0.24, -0.28, 0.38)], r=0.011)
    chest.hatch((0.0, -0.28, 0.36), (1, 0, 0), (0, 1, 0), 0.36, 0.16, rivets=True, depth=0.0048)
    add(chest)

    pauld = PartClay(machine, 'pauldron', 'body', h=0.0046, keep=950)
    pauld.grid_seams('y', [0.16, -0.02], depth=0.0050)
    pauld.rivet_line((-0.14, 0.28, 0.24), (0.28, 0.14, 0.24), 4, r=0.010)
    add(pauld)

    vam = PartClay(machine, 'vambrace', 'body', h=0.0042, keep=900)
    vam.grid_seams('y', [-0.14, -0.34], depth=0.0048)
    vam.rivets([(-0.14, -0.24, 0.19), (0.14, -0.24, 0.19)], r=0.009)
    add(vam)

    belt = PartClay(machine, 'belt', 'body', h=0.0046, keep=850)
    belt.grid_seams('x', [-0.20, 0.20], normal_axis='z', normal_sign=1, depth=0.0048)
    belt.rivets([(-0.30, 0.16, 0.24), (0.30, 0.16, 0.24)], r=0.010)
    add(belt)

    tasset = PartClay(machine, 'tasset', 'body', h=0.0045, keep=950)
    tasset.grid_seams('y', [0.02, -0.18], depth=0.0050)
    tasset.rivets([(0.24, 0.10, 0.30), (0.42, 0.08, 0.28), (0.36, -0.24, 0.30)], r=0.0095)
    add(tasset)

    knee = PartClay(machine, 'knee', 'body', h=0.0044, keep=750)
    knee.grid_seams('y', [-0.02], depth=0.0048)
    knee.rivets([(-0.14, 0.06, 0.26), (0.14, 0.06, 0.26)], r=0.010)
    add(knee)

    greave = PartClay(machine, 'greave', 'body', h=0.0048, keep=1100)
    greave.grid_seams('y', [-0.46, -0.70, -0.90], depth=0.0052)
    greave.rivets([(-0.18, -0.36, 0.26), (0.18, -0.36, 0.26), (-0.20, -0.80, 0.26), (0.20, -0.80, 0.26)], r=0.010)
    add(greave)

    boot_r = PartClay(machine, 'boot', 'rust', h=0.0044, keep=700)
    boot_r.grid_seams('x', [-0.14, 0.0, 0.14], normal_axis='y', normal_sign=1, depth=0.0046)
    boot_r.rivet_line((-0.20, -0.30, 0.56), (0.20, -0.30, 0.56), 4, r=0.010, hex_col='b8bcc6')
    add(boot_r)

    return bake_machine(machine, parts, out_path, size=1536 if light else 2048)
