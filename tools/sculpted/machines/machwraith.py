"""Machwraith (11-machwraith.webp): bespoke OpenVDB Clay + relief sculpt for the jet cycle & lancer with '12' decals."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from carve_machine import PartClay, bake_machine


def sculpt(machine, out_path, light=False):
    parts = []
    add = parts.append

    # ---- BEAK & CANOPY: sleek aero seams, teal speed stripes & maintenance rivets
    beak_b = PartClay(machine, 'beak', 'body', h=0.0048, keep=1200)
    beak_b.grid_seams('z', [1.14, 1.50, 1.86], depth=0.0046)
    beak_b.grid_seams('x', [-0.14, 0.14], bounds={'z': (0.94, 1.80)}, normal_axis='y', normal_sign=1, depth=0.0040)
    beak_b.graphic_poly([(-0.07, 1.82), (0.07, 1.82), (0.02, 2.16), (-0.02, 2.16)],
                        proj_axis='y', normal_sign=1, fill_hex='1fa596', alpha=0.92, emboss=0.0005)
    beak_b.rivets([(-0.22, 1.08, 1.06), (0.22, 1.08, 1.06), (-0.18, 0.96, 1.50), (0.18, 0.96, 1.50)], r=0.0085)
    add(beak_b)

    beak_s = PartClay(machine, 'beak', 'shade', h=0.0046, keep=750)
    beak_s.grid_seams('z', [1.16, 1.54], depth=0.0042)
    add(beak_s)

    # ---- FLANK: cooling gills + signature crisp racing numeral '12' (flip_text=True reads forwards on BOTH sides!)
    flank = PartClay(machine, 'flank', 'body', h=0.0048, keep=1400, flip_text=True)
    flank.grid_seams('z', [0.16, 0.88], depth=0.0046)
    flank.vent((0.30, 0.64, 0.18), (0, 0, 1), (0, 1, 0), n=4, spacing=0.036, length=0.14, depth=0.0052)
    flank.rivet_line((0.28, 1.04, 0.08), (0.28, 0.98, 0.96), 6, r=0.008)
    flank.stencil_12((0.58, 0.78), height=0.26, proj_axis='x', normal_sign=1,
                     fill_hex='1b2126', outline_hex='1fa596', slant=0.22, min_dot=0.25)
    add(flank)

    flank_s = PartClay(machine, 'flank', 'shade', h=0.0048, keep=700)
    flank_s.grid_seams('z', [0.22, 0.70], depth=0.0040)
    add(flank_s)

    # ---- SEAT HUMP, TAIL FIN, HUGGER & TWIN TURBOFAN NACELLES
    hump = PartClay(machine, 'seatHump', 'body', h=0.0048, keep=900)
    hump.grid_seams('z', [-1.05, -0.72], depth=0.0044)
    hump.hatch((0.0, 1.48, -0.82), (1, 0, 0), (0, 0, 1), 0.16, 0.22, rivets=True, depth=0.0046)
    add(hump)

    tfin = PartClay(machine, 'tailFin', 'shade', h=0.0052, keep=750)
    tfin.seam([(0.15, 1.46, -0.92), (0.26, 1.72, -1.36), (0.33, 1.90, -1.78)], depth=0.0032, width=0.0042)
    tfin.graphic_poly([(-0.96, 1.56), (-1.42, 1.76), (-1.48, 1.72), (-1.04, 1.48)],
                      proj_axis='x', normal_sign=1, fill_hex='e9e3d6', alpha=0.92, emboss=0.0005)
    add(tfin)

    hugger = PartClay(machine, 'hugger', 'shade', h=0.0048, keep=650)
    hugger.grid_seams('z', [-1.32, -1.52], depth=0.0038)
    add(hugger)

    fan = PartClay(machine, 'fan', 'body', h=0.0052, keep=1800)
    fan.grid_seams('z', [-0.66, -0.46, -0.26], depth=0.0050)
    fan.hatch((1.02, 0.94, -0.46), (0, 0, 1), (0, 1, 0), 0.22, 0.16, rivets=True, depth=0.0052)
    fan.rivet_line((0.98, 1.14, -0.72), (0.98, 1.14, -0.18), 5, r=0.0085)
    fan.graphic_poly([(-0.62, 0.88), (-0.30, 0.88), (-0.30, 0.98), (-0.62, 0.98)],
                     proj_axis='x', normal_sign=1, fill_hex='1fa596', outline_hex='1a2024',
                     outline_w=0.004, alpha=0.92, emboss=0.0005)
    add(fan)

    # ---- LANCER ROBOT: asymmetric chest '12' racing stencil, feather-blade seams & aero armor panels
    skull_b = PartClay(machine, 'skull', 'body', h=0.0034, keep=850)
    skull_b.grid_seams('x', [-0.06, 0.06], bounds={'y': (0.04, 0.34)}, normal_axis='z', normal_sign=1, depth=0.0032)
    add(skull_b)

    cuirass_b = PartClay(machine, 'cuirass', 'body', h=0.0040, keep=1200)
    cuirass_b.grid_seams('x', [-0.20, 0.0, 0.20], bounds={'y': (-0.12, 0.42)}, normal_axis='z', normal_sign=1,
                         depth=0.0044)
    cuirass_b.grid_seams('y', [0.08, 0.28], normal_axis='z', normal_sign=1, depth=0.0044)
    add(cuirass_b)

    cuirass_s = PartClay(machine, 'cuirass', 'shade', h=0.0040, keep=1000)
    cuirass_s.grid_seams('x', [-0.18, 0.18], bounds={'y': (-0.16, 0.30)}, normal_axis='z', normal_sign=1, depth=0.0044)
    cuirass_s.vent((0.18, 0.02, 0.32), (0, 1, 0), (1, 0, 0), n=3, spacing=0.025, length=0.10, depth=0.0045, both=True)
    # Signature asymmetric '12' racing stencil on left pectoral (visible teal front plate on 11-machwraith.webp)
    cuirass_s.stencil_12((0.18, 0.18), height=0.16, proj_axis='z', normal_sign=1,
                         fill_hex='e9e3d6', outline_hex='162024', slant=0.20, min_dot=0.22)
    add(cuirass_s)

    spine = PartClay(machine, 'spinePlate', 'shade', h=0.0040, keep=750)
    spine.grid_seams('y', [-0.20, 0.05, 0.28], depth=0.0044)
    add(spine)

    pauld_s = PartClay(machine, 'pauldron', 'shade', h=0.0042, keep=850)
    pauld_s.grid_seams('y', [-0.20, -0.38], depth=0.0036)
    add(pauld_s)

    vam_b = PartClay(machine, 'vambrace', 'body', h=0.0038, keep=900)
    vam_b.grid_seams('y', [-0.12, -0.30, -0.44], depth=0.0042)
    vam_b.rivets([(0.18, -0.06, 0.06), (0.18, -0.42, 0.05)], r=0.0075)
    add(vam_b)

    loin = PartClay(machine, 'loin', 'body', h=0.0040, keep=800)
    loin.grid_seams('y', [0.06, -0.18, -0.36], depth=0.0042)
    loin.graphic_poly([(-0.06, 0.14), (0.06, 0.14), (0.0, -0.28)],
                      proj_axis='z', normal_sign=1, fill_hex='1fa596', alpha=0.92, emboss=0.0005)
    add(loin)

    tasset = PartClay(machine, 'tasset', 'shade', h=0.0045, keep=1000)
    tasset.grid_seams('y', [-0.14, -0.38, -0.60], depth=0.0034)
    add(tasset)

    cuisse = PartClay(machine, 'cuisse', 'body', h=0.0040, keep=950)
    cuisse.grid_seams('y', [-0.18, -0.40, -0.58], depth=0.0042)
    cuisse.graphic_poly([(-0.04, -0.16), (0.04, -0.16), (0.02, -0.54), (-0.02, -0.54)],
                        proj_axis='z', normal_sign=1, fill_hex='1fa596', alpha=0.90, emboss=0.0005)
    add(cuisse)

    knee = PartClay(machine, 'knee', 'body', h=0.0038, keep=700)
    knee.grid_seams('y', [0.04, -0.14], depth=0.0040)
    add(knee)

    greave = PartClay(machine, 'greave', 'body', h=0.0040, keep=1100)
    greave.grid_seams('y', [-0.46, -0.72, -0.94], depth=0.0044)
    greave.graphic_poly([(-0.05, -0.40), (0.05, -0.40), (0.03, -0.90), (-0.03, -0.90)],
                        proj_axis='z', normal_sign=1, fill_hex='1fa596', alpha=0.92, emboss=0.0005)
    add(greave)

    boot = PartClay(machine, 'boot', 'body', h=0.0042, keep=800)
    boot.grid_seams('z', [0.06, 0.34], normal_axis='y', normal_sign=1, depth=0.0042)
    add(boot)

    return bake_machine(machine, parts, out_path, size=1536 if light else 2048)
