// Each round has a pointed nose, a thick center and swept fins. The model faces local +Z.
import { Color, Euler, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { reducedMotion } from '../../core/input/accessibility.js';
import { lerp } from '../../core/maths.js';
import { lathe, loft, orbit, plate, tube } from '../../parts/pieces.js';
import { buildPieces } from '../shapes.js';

const COLORS = {
  core: { hex: 0xffffff, shine: 0.38 }, fin: { hex: 0xa98d95, shine: 0.19 },
  fold: { hex: 0x916b78, shine: 0.24 }, fat: { hex: 0xffdab4, shine: 0.24 },
  smoke: { hex: 0xd78b71 }, glint: { hex: 0xffe3a4 },
};
const PROFILES = [
  [-1.06, 0.09], [-0.86, 0.26], [-0.45, 0.43], [-0.01, 0.5],
  [0.35, 0.41], [0.65, 0.3], [0.9, 0.15], [1.12, 0.016],
];
const sides = 9;
const rows = PROFILES.map(([z, radius], row) => [z, Array.from({ length: sides }, (_, side) => {
  const angle = 2 * Math.PI * side / sides + row * 0.048;
  const r = radius * (1 + 0.11 * Math.sin(side * 2.4 + row * 0.84));
  return [Math.cos(angle) * r, Math.sin(angle) * r * 0.91];
})]);

const tip = rows[0][1].map(() => [0, 0]);
const CORE = loft('core', [[-1.07, tip], ...rows, [1.17, tip]]);
const TAIL = lathe('fold', [[0.09, -1.19], [0.185, -1.14], [0.213, -1.05], [0.192, -0.96], [0.08, -0.97],
  [0.09, -1.19]], 'z', [0, 0, 0], { sides: 9 });
const fin = (count, shape, thick, start) => orbit(count, 'z', plate('fin', shape, [thick, 0.03, 'x']), start);
const model = (proportions, ...fins) => ({ fins: fins.flat(), proportions });
const DARTS = {
  dart: model([1.03, 1.03, 1.27],
    fin(3, [[-0.33, 0.31], [-0.69, 0.58], [-1.17, 0.6], [-0.99, 0.24], [-0.78, 0.17]], 0.16, 0.17)),
  cutter: model([0.94, 0.84, 1.32],
    fin(2, [[0.24, 0.35], [-0.41, 0.79], [-0.94, 0.71], [-0.59, 0.51], [-1.16, 0.46], [-0.88, 0.2]], 0.14, 1.12)),
  slug: model([1.27, 1.24, 0.89],
    fin(4, [[-0.29, 0.34], [-0.58, 0.57], [-0.95, 0.58], [-1.03, 0.36], [-0.87, 0.21]], 0.19, 0.47)),
  lance: model([0.83, 0.85, 1.63],
    fin(4, [[-0.51, 0.32], [-0.79, 0.49], [-1.32, 0.61], [-1.08, 0.2], [-0.77, 0.17]], 0.12, 0.77)),
  hook: model([1.08, 0.83, 1.35],
    fin(2, [[0.18, 0.36], [-0.16, 0.58], [-0.68, 0.89], [-1.05, 0.81], [-0.62, 0.46], [-0.91, 0.21]], 0.18, 1.57)),
  fritter: model([1.37, 1.42, 0.78],
    fin(5, [[-0.30, 0.34], [-0.52, 0.57], [-0.82, 0.56], [-1.02, 0.37], [-0.85, 0.21]], 0.24, 0.12),
    orbit(4, 'z', lathe('fold', [[0, -0.15], [0.135, -0.05], [0.145, 0.08], [0, 0.24]], 'z', [0, 0.39, -0.19],
      { sides: 7 }), 0.38)),
  coil: model([0.81, 1.09, 0.61],
    orbit(6, 'z', tube('fin', [[0.02, 0.24, -0.77], [0.13, 0.47, -0.29], [0.08, 0.42, 0.22], [0, 0.21, 0.67]],
      0.06, { sides: 5 }))),
  ribbon: model([1.53, 0.48, 1.04],
    fin(2, [[0.56, 0.19], [0.16, 0.49], [-0.29, 0.68], [-0.83, 0.74], [-0.92, 0.29]], 0.17, 1.57)),
  wing: model([0.92, 0.94, 1.39],
    fin(2, [[0.48, 0.28], [0.11, 0.46], [-0.58, 0.96], [-0.83, 0.87], [-0.65, 0.42], [-1.06, 0.17]], 0.15, 1.57),
    fin(1, [[-0.4, 0.44], [-0.83, 0.65], [-1.13, 0.29]], 0.18, 0.1)),
  ember: model([1, 0.94, 1.31],
    fin(3, [[-0.01, 0.38], [-0.51, 0.73], [-0.76, 0.66], [-1.37, 0.8], [-1.03, 0.16]], 0.13, 0.09)),
  needle: model([0.63, 0.65, 1.76],
    fin(3, [[-0.2, 0.31], [-0.71, 0.54], [-1.43, 0.58], [-1.01, 0.22]], 0.095, 0.83)),
  shell: model([1.19, 1.19, 1.08],
    fin(4, [[-0.18, 0.37], [-0.37, 0.56], [-0.84, 0.56], [-1.02, 0.34], [-0.83, 0.23]], 0.21, 0.09),
    lathe('fold', [[0.38, -0.54], [0.47, -0.51], [0.49, -0.41], [0.44, -0.36], [0.38, -0.54]],
      'z', [0, 0, 0], { sides: 10 })),
};
const FORM = {
  sling: 'hook', snack: 'fritter', tyre: 'coil', roundtrip: 'ribbon', tomb: 'slug',
  skydiver: 'wing', spitfire: 'ember', nonstop: 'needle', conscript: 'shell',
};
const BODY_FORM = { hellblock: 'lance', guttermaw: 'slug', gallows: 'cutter' };
const FORMS = Object.keys(DARTS);
const MARBLING = [
  ...orbit(3, 'z', tube('fat', [[0.07, 0.266, -0.79], [0.10, 0.375, -0.61], [-0.025, 0.445, -0.30],
    [-0.08, 0.493, -0.04], [-0.074, 0.426, 0.24], [0.007, 0.329, 0.5], [-0.026, 0.18, 0.82]], 0.042), 0.21),
  ...orbit(3, 'z', tube('fat', [[0.055, 0.451, -0.37], [0.18, 0.448, -0.24], [0.279, 0.355, -0.01],
    [0.332, 0.235, 0.077]], 0.029), 0.21),
  ...orbit(3, 'z', tube('fat', [[-0.03, 0.322, 0.49], [0.111, 0.301, 0.56], [0.12, 0.205, 0.74]], 0.027), 0.21),
  ...orbit(3, 'z', tube('fold', [[-0.06, 0.484, -0.12], [-0.16, 0.389, 0.036], [-0.21, 0.343, 0.163]],
    0.023), 0.23),
];
const WAKE = [
  ...orbit(3, 'z', plate('smoke', [[-0.76, 0.12], [-1.26, 0.30], [-2.2, 0.19], [-3.15, 0.035],
    [-1.62, 0.081]], [0.019, 0, 'x']), 0.41),
  ...orbit(3, 'z', plate('glint', [[-0.82, 0.079], [-1.24, 0.158], [-2.05, 0.072], [-2.67, 0.017],
    [-1.26, 0.045]], [0.026, 0, 'x']), 0.41),
];

const hues = (...colors) => colors.map((color) => new Color(color));
const HUES = {
  full: hues(0xe75d68, 0xcf4467, 0xf28375, 0xb54a58, 0xe68b88, 0xd24f52, 0xc65c83, 0xf09981,
    0xbb6265, 0xde486b, 0xe07168, 0xc64d60),
  reduced: hues(0xbda0ac, 0xababbe, 0xd1a99e, 0x9f9aa9, 0xc7b4ad, 0x9fadb9, 0xb4a3bd, 0xc2aca9,
    0xc8abb9, 0xb4aabf, 0xb7b0a5, 0xafacb6),
  confetti: hues(0x88d6d7, 0xfaa9dd, 0xc5d785, 0xa19ae9, 0xffae7a, 0x7dd2a9, 0x78b3e3, 0xffdf83,
    0xd2a5f3, 0xef879b, 0x96d4e6, 0xe3a7c2),
};
const FRIED = hues(0xf9aa46, 0xe88636, 0xffbf62, 0xf7a13c, 0xed912e, 0xf0b451, 0xffcf79, 0xd17a39,
  0xffc967, 0xe9a052, 0xf5ad51, 0xf0953a);
const WHITE = new Color(0xffffff);
const COUNT = 72; // matches the simulation's flyer pool

export function createMissiles(root, material, skins, options) {
  const geometry = (pieces) => buildPieces(pieces, COLORS, skins.layerOf);
  function mesh(name, model, surface) {
    const instance = new InstancedMesh(model, surface, COUNT);
    instance.setColorAt(0, WHITE);
    Object.assign(instance, { name, count: 0, frustumCulled: false });
    root.add(instance);
    return instance;
  }

  const core = geometry([CORE, TAIL]);
  const hulls = Object.fromEntries(FORMS.map((form) => [form, mesh('Meat missile ' + form, core, material)]));
  const fins = Object.fromEntries(FORMS.map((form) =>
    [form, mesh('Meat fins ' + form, geometry(DARTS[form].fins), material)]));
  const detail = mesh('Meat missile marbling', geometry(MARBLING), material);
  const light = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const wake = mesh('Meat missile wake', geometry(WAKE), light);
  const meshes = [...Object.values(hulls), ...Object.values(fins), detail, wake];
  const transform = new Matrix4();
  const spot = new Vector3();
  const size = new Vector3();
  const quat = new Quaternion();
  const angles = new Euler(0, 0, 0, 'YXZ');

  function put(instance, color) {
    instance.setMatrixAt(instance.count, transform);
    instance.setColorAt(instance.count, color);
    instance.count += 1;
  }

  return {
    begin() {
      for (const instance of meshes) instance.count = 0;
    },
    paint(shot) {
      const palette = shot.kind === 'snack' ? FRIED : HUES[options.gore] ?? HUES.full;
      return palette[(shot.look * 7 + Math.floor(shot.look / 11)) % palette.length];
    },
    draw(shot, alpha, launch, color) {
      const { kind, age, vx, vy, vz, look } = shot;
      const source = shot.by?.def.id;
      const form = FORM[kind] ?? BODY_FORM[source] ?? FORMS[look % FORMS.length];
      const hull = hulls[form];
      if (hull.count >= COUNT) return;
      const speed = Math.hypot(vx, vz);
      const calm = reducedMotion(options);
      const roll = calm ? 0 : launch.spin + age * (kind === 'sling' ? 12 : kind === 'nonstop' ? 10 : 6);
      spot.set(lerp(shot.px, shot.x, alpha), lerp(shot.py, shot.y, alpha), lerp(shot.pz, shot.z, alpha));
      quat.setFromEuler(angles.set(kind === 'tyre' ? age * 15 : launch.pitch, launch.yaw, kind === 'tyre' ? 0 : roll));
      size.fromArray(DARTS[form].proportions);
      size.set(size.x * launch.coreWidth, size.y * launch.coreWidth, size.z * launch.coreLength);
      transform.compose(spot, quat, size);
      put(hull, color);
      if ((options.gore ?? 'full') === 'full' && kind !== 'snack') put(detail, WHITE);
      if (launch.fins > 0.04) {
        const spread = 0.53 + 0.47 * launch.fins;
        size.set(size.x * spread, size.y * spread, size.z * (0.7 + 0.3 * launch.fins));
        transform.compose(spot, quat, size);
        put(fins[form], color);
      }
      const motion = Math.hypot(speed, vy);
      if (!calm && motion > 12 && launch.cross > 0.45 && kind !== 'tyre' && kind !== 'roundtrip' && kind !== 'tomb') {
        quat.setFromEuler(angles.set(launch.pitch, launch.yaw, age * 2));
        size.set(0.85, 0.85, Math.min(2.15, 0.79 + motion / 96) * launch.cross);
        transform.compose(spot, quat, size);
        put(wake, WHITE);
      }
    },
    end() {
      for (const instance of meshes) {
        if (!instance.count) continue;
        instance.instanceMatrix.needsUpdate = true;
        instance.instanceColor.needsUpdate = true;
      }
    },
  };
}
