"""Skyreaver (09-skyreaver.webp): bespoke OpenVDB Clay + relief sculpt for the swept strike craft and winged fencer."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from carve_machine import PartClay, bake_machine


def sculpt(machine, out_path, light=False):
    parts = []
    add = parts.append

    # ---- NOSE: radome seam ring, avionics access hatches, aero speed stripes & anti-glare strip
    nose_w = PartClay(machine, 'nose', 'white', h=0.0052, keep=1300)
    nose_w.grid_seams('z', [1.56, 2.02, 2.48], depth=0.0048, width=0.0042)
    nose_w.grid_seams('x', [-0.14, 0.14], bounds={'z': (1.35, 2.25)}, normal_axis='y', normal_sign=1, depth=0.0042)
    nose_w.hatch((0.0, 0.80, 1.92), (1, 0, 0), (0, 0, 1), 0.20, 0.24, rivets=True, depth=0.0046)
    # Dark slate anti-glare nose cone ring + aero accents
    nose_w.graphic_poly([(-0.08, 2.42), (0.08, 2.42), (0.02, 2.78), (-0.02, 2.78)],
                        proj_axis='y', normal_sign=1, fill_hex='2c3542', alpha=0.90, emboss=0.0005)
    nose_w.rivet_line((-0.24, 0.72, 1.50), (-0.12, 0.62, 2.32), 5, r=0.0085, both=True)
    add(nose_w)

    nose_b = PartClay(machine, 'nose', 'body', h=0.0050, keep=900)
    nose_b.grid_seams('z', [1.62, 1.98], depth=0.0046)
    nose_b.rivets([(0.18, 0.86, 1.58), (0.14, 0.74, 1.92)], r=0.008, both=True)
    add(nose_b)

    # ---- CHEEK & INTAKE: aerospace intake panel seams, side louvre vents & rivets
    cheek_b = PartClay(machine, 'cheek', 'body', h=0.0048, keep=900)
    cheek_b.grid_seams('z', [0.68, 1.00], depth=0.0046)
    cheek_b.vent((0.44, 1.02, 0.82), (0, 0, 1), (0, 1, 0), n=4, spacing=0.040, length=0.14, depth=0.0050)
    cheek_b.rivet_line((0.42, 0.90, 0.50), (0.39, 0.90, 1.18), 5, r=0.008)
    add(cheek_b)

    cheek_w = PartClay(machine, 'cheek', 'white', h=0.0048, keep=700)
    cheek_w.grid_seams('z', [0.74, 1.08], depth=0.0044)
    cheek_w.graphic_poly([(0.92, 0.60), (0.98, 0.72), (1.06, 0.60)],
                         proj_axis='x', normal_sign=1, fill_hex='2c3542', alpha=0.88, emboss=0.0004)
    add(cheek_w)

    intake = PartClay(machine, 'intake', 'white', h=0.0052, keep=1200)
    intake.grid_seams('z', [-0.20, 0.18, 0.56], depth=0.0048)
    intake.hatch((0.86, 0.82, -0.05), (0, 0, 1), (0, 1, 0), 0.22, 0.18, rivets=True, depth=0.0048)
    intake.rivet_line((0.85, 0.54, -0.40), (0.83, 0.54, 0.64), 6, r=0.0085)
    add(intake)

    # ---- DORSAL SPINE: airbrake hatch, panel seams & twin cooling louvres
    dorsal = PartClay(machine, 'dorsal', 'body', h=0.0052, keep=1200)
    dorsal.grid_seams('z', [-1.25, -0.68, -0.10, 0.24], depth=0.0048)
    dorsal.hatch((0.0, 1.32, -0.45), (1, 0, 0), (0, 0, 1), 0.20, 0.36, rivets=True, depth=0.0050)
    dorsal.vent((0.0, 1.24, -1.16), (0, 0, 1), (1, 0, 0), n=4, spacing=0.040, length=0.18, depth=0.0052)
    dorsal.rivet_line((-0.14, 1.30, -1.40), (-0.14, 1.30, 0.28), 6, r=0.008, both=True)
    add(dorsal)

    # ---- SWEPT WINGS, FEATHER WINGS & TWIN TAIL FINS: main-spar seams, control surfaces & flush rivets
    wing_b = PartClay(machine, 'wing', 'body', h=0.0068, keep=1600)
    wing_b.seam([(0.54, 1.15, 0.30), (1.02, 1.15, -0.26), (1.50, 0.78, -0.92), (1.84, 0.34, -1.56)],
                depth=0.0038, width=0.0048, alpha=0.86, lip=0.18)
    wing_b.seam([(0.54, 1.12, -0.12), (1.06, 1.10, -0.58), (1.52, 0.72, -1.10)],
                depth=0.0038, width=0.0048, alpha=0.86, lip=0.18)
    wing_b.grid_seams('x', [0.80, 1.18, 1.52], bounds={'z': (-1.60, 0.65)}, normal_axis='y', normal_sign=1, depth=0.0034)
    wing_b.rivet_line((0.58, 1.17, 0.44), (1.42, 0.84, -0.66), 7, r=0.009)
    # Crisp dark-navy aero speed stripe + white accent bar along leading edge
    wing_b.graphic_poly([(0.64, 0.56), (1.36, -0.34), (1.44, -0.44), (0.68, 0.44)],
                        proj_axis='y', normal_sign=1, fill_hex='234c70', alpha=0.90, emboss=0.0005)
    add(wing_b)

    feather = PartClay(machine, 'feather', 'body', h=0.0060, keep=900)
    feather.grid_seams('x', [0.76, 1.10], normal_axis='y', normal_sign=1, depth=0.0032)
    feather.rivet_line((0.56, 1.12, -0.28), (1.32, 0.88, -1.12), 5, r=0.0085)
    add(feather)

    fin_b = PartClay(machine, 'fin', 'body', h=0.0055, keep=900)
    fin_b.seam([(0.38, 1.24, -0.96), (0.43, 1.62, -1.36), (0.45, 1.90, -1.78)],
               depth=0.0034, width=0.0046, alpha=0.88, lip=0.18)
    fin_b.grid_seams('y', [1.42, 1.72], normal_axis='x', normal_sign=1, depth=0.0030)
    fin_b.graphic_poly([(-0.98, 1.38), (-1.42, 1.78), (-1.54, 1.78), (-1.12, 1.38)],
                       proj_axis='x', normal_sign=1, fill_hex='234c70', alpha=0.92, emboss=0.0005)
    add(fin_b)

    # ---- ENGINE NACELLE & LIFT-FAN PODS
    eng = PartClay(machine, 'engine', 'white', direct=True)
    eng.grid_seams('z', [-1.00, -1.22, -1.42], depth=0.0046)
    eng.rivet_line((0.72, 0.82, -0.92), (0.72, 0.82, -1.46), 5, r=0.008)
    eng.graphic_poly([(-0.94, 0.90), (-1.38, 0.90), (-1.38, 0.98), (-0.94, 0.98)],
                     proj_axis='x', normal_sign=1, fill_hex='4699cc', alpha=0.92, emboss=0.0005)
    add(eng)

    for pname in ('podFront', 'podRear'):
        pod = PartClay(machine, pname, 'white', h=0.0050, keep=800)
        z_mid = 1.02 if pname == 'podFront' else -1.20
        pod.grid_seams('z', [z_mid - 0.14, z_mid + 0.14], depth=0.0036)
        pod.grid_seams('x', [0.86 if pname == 'podFront' else 0.98], depth=0.0036)
        add(pod)

    # ---- FENCER ROBOT: sharp mecha panel lines, chest vents, knee actuators & sword fuller groove
    skull_w = PartClay(machine, 'skull', 'white', h=0.0034, keep=900)
    skull_w.grid_seams('x', [-0.06, 0.06], bounds={'y': (-0.06, 0.36)}, normal_axis='z', normal_sign=1, depth=0.0030)
    add(skull_w)

    breast_b = PartClay(machine, 'breast', 'body', h=0.0042, keep=1400)
    breast_b.grid_seams('x', [-0.22, 0.0, 0.22], bounds={'y': (-0.10, 0.34)}, normal_axis='z', normal_sign=1,
                        depth=0.0046)
    breast_b.grid_seams('y', [0.06, 0.24], normal_axis='z', normal_sign=1, depth=0.0046)
    breast_b.vent((0.18, 0.26, 0.36), (0, 1, 0), (1, 0, 0), n=3, spacing=0.026, length=0.10, depth=0.0048, both=True)
    breast_b.rivets([(0.30, 0.30, 0.20), (0.28, 0.02, 0.28)], r=0.0085, both=True)
    add(breast_b)

    breast_w = PartClay(machine, 'breast', 'white', h=0.0040, keep=900)
    breast_w.grid_seams('y', [0.08, 0.26], normal_axis='z', normal_sign=1, depth=0.0040)
    breast_w.graphic_poly([(-0.08, 0.26), (0.08, 0.26), (0.0, 0.04)],
                          proj_axis='z', normal_sign=1, fill_hex='4ea4d8', outline_hex='1d2633',
                          outline_w=0.005, alpha=0.92, emboss=0.0006)
    add(breast_w)

    ab = PartClay(machine, 'abdomen', 'white', h=0.0036, keep=650)
    ab.grid_seams('y', [-0.21, -0.34], depth=0.0044)
    add(ab)

    pauld_w = PartClay(machine, 'pauldron', 'white', h=0.0038, keep=900)
    pauld_w.grid_seams('x', [0.0, 0.14], normal_axis='y', normal_sign=1, depth=0.0042)
    pauld_w.rivets([(0.16, 0.14, 0.18), (-0.08, 0.16, 0.18)], r=0.008)
    add(pauld_w)

    pauld_b = PartClay(machine, 'pauldron', 'body', h=0.0038, keep=750)
    pauld_b.grid_seams('y', [-0.04], depth=0.0040)
    add(pauld_b)

    vam = PartClay(machine, 'vambrace', 'white', h=0.0038, keep=1100)
    vam.grid_seams('y', [-0.14, -0.34, -0.50], depth=0.0042)
    vam.vent((0.15, -0.26, 0.02), (0, 1, 0), (0, 0, 1), n=3, spacing=0.028, length=0.08, depth=0.0044)
    vam.graphic_poly([(-0.08, -0.10), (0.08, -0.10), (0.06, -0.46), (-0.06, -0.46)],
                     proj_axis='z', normal_sign=1, fill_hex='4699cc', outline_hex='1e2836',
                     outline_w=0.004, alpha=0.88, emboss=0.0005)
    add(vam)

    skirt = PartClay(machine, 'skirt', 'white', h=0.0042, keep=1000)
    skirt.grid_seams('y', [0.08, -0.14, -0.28], depth=0.0036)
    skirt.rivets([(-0.30, 0.14, 0.18), (0.30, 0.14, 0.18), (-0.32, -0.24, 0.22), (0.32, -0.24, 0.22)], r=0.008)
    add(skirt)

    loin = PartClay(machine, 'loin', 'white', h=0.0040, keep=850)
    loin.grid_seams('y', [0.12, -0.06, -0.18], depth=0.0040)
    loin.graphic_poly([(-0.06, 0.20), (0.06, 0.20), (0.0, -0.16)],
                      proj_axis='z', normal_sign=1, fill_hex='4699cc', alpha=0.90, emboss=0.0005)
    add(loin)

    cuisse = PartClay(machine, 'cuisse', 'white', h=0.0040, keep=1100)
    cuisse.grid_seams('y', [-0.18, -0.40, -0.56], depth=0.0044)
    cuisse.rivets([(-0.08, -0.12, 0.14), (0.08, -0.12, 0.14)], r=0.0075)
    add(cuisse)

    knee = PartClay(machine, 'knee', 'body', h=0.0040, keep=900)
    knee.grid_seams('y', [-0.04, -0.28], depth=0.0042)
    add(knee)

    greave = PartClay(machine, 'greave', 'white', h=0.0040, keep=1100)
    greave.grid_seams('y', [-0.56, -0.82, -1.00], depth=0.0044)
    greave.graphic_poly([(-0.06, -0.50), (0.06, -0.50), (0.04, -0.96), (-0.04, -0.96)],
                        proj_axis='z', normal_sign=1, fill_hex='4699cc', outline_hex='1e2836',
                        outline_w=0.004, alpha=0.88, emboss=0.0005)
    add(greave)

    boot = PartClay(machine, 'boot', 'body', h=0.0042, keep=850)
    boot.grid_seams('z', [0.06, 0.34], normal_axis='y', normal_sign=1, depth=0.0042)
    add(boot)

    sword = PartClay(machine, 'sword', 'blade', direct=True)
    sword.grid_seams('y', [0.44], bounds={'z': (0.45, 1.82)}, depth=0.0020, width=0.0032, ink='2a3e50', alpha=0.65)
    add(sword)

    return bake_machine(machine, parts, out_path, size=1536 if light else 2048)
