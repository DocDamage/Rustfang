// Each model is posed in local space around the feet. The wheels and four-beat gait follow actual travel.
const STEEL = 0x92898a;
const IRON = 0x302634;
const GOLD = 0xffbe37;
const PAINT = 0x9c2934;
const COATS = { lion: 0xd99a45, leopard: 0xe6b333, tiger: 0xce6528, wolf: 0x776979, bear: 0x83402a,
  elephant: 0x746977, boar: 0x473338, ostrich: 0x262031, horse: 0xb16639 };

export function extras(draw, a, t) {
  const { yaw, kind, body: b, spec, phase } = a;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const stride = Math.min(1, Math.hypot(b.vx, b.vz) / 7);
  const step = Math.sin(t * 12 + a.id) * stride;
  const attack = phase === 'attack' || phase === 'charge';
  const warning = phase === 'threat';
  const armor = kind === 'champion' ? GOLD : kind === 'guard' ? STEEL : PAINT;
  const k = kind === 'elephant' ? 2.1 : kind === 'wolf' ? 0.7 : kind === 'bear' ? 1.25 : 1;
  const part = (x, y, z, w, h, l, color, tilt = 0, roll = 0, round = false) =>
    draw(b.x + (c * x + s * z) * k, b.y + y * k, b.z + (c * z - s * x) * k,
      w * k, h * k, l * k, phase === 'hit' ? 0xffdba4 : color, yaw, tilt, roll, round);
  if (spec.guard || kind === 'lancer') {
    const lift = kind === 'lancer' ? 1.3 : 0;
    const crouch = lift + Math.abs(step) * 0.08 - (phase === 'block' ? 0.2 : 0);
    for (const i of [-1, 1]) {
      part(0.23 * i, 0.52 + lift, step * i * 0.21, 0.32, 1, 0.36, IRON, -step * i * 0.6);
      part(0.57 * i, 1.65 + crouch, 0.15, 0.34, 0.8, 0.34, GOLD, attack ? -1.2 : -0.38);
    }
    part(0, 1.42 + crouch, 0, 0.96, 1.12, 0.62, armor);
    part(0, 1 + crouch, 0, 1.05, 0.15, 0.78, GOLD);
    part(0, 2.32 + crouch, 0, 0.72, 0.71, 0.74, GOLD, 0, 0, true);
    part(0, 2.35 + crouch, 0.34, 0.55, 0.13, 0.17, IRON);
    part(0, 2.8 + crouch, -0.1, 0.18, 0.45, 0.9, warning ? GOLD : PAINT, -0.2);
    if (a.armed) {
      const spear = ['spear', 'net'].includes(spec.weapon) || kind === 'lancer';
      const l = spear ? 4.5 : 1.7;
      const d = attack ? 0.5 * l : 0.6;
      part(-0.6, 1.82 + crouch, d, 0.16, 0.16, l, STEEL, attack ? 0 : warning ? -1.5 : -0.6);
      if (spec.weapon === 'net') {
        for (let j = -2; j <= 2; j++) part(0.68 + j * 0.2, 1.6, 0.85, 0.05, 1.3, 0.05, GOLD, 0, 0.4);
      } else part(0.55, 1.44 + crouch, 0.65, 0.82, 1.35, 0.2, phase === 'block' ? GOLD : armor);
    }
    if (!lift) return;
  }
  if (kind === 'derby' || kind === 'chariot') {
    const turn = a.wheel ? 0 : -1.2;
    part(0, 0.92, -1, 2.9, 1.05, 2.6, PAINT, 0, turn);
    part(0, 1.8, -1, 1.7, 0.95, 1.45, GOLD, 0, turn);
    for (const i of [-1, 1]) {
      if (!a.wheel && i === 1) continue;
      part(1.52 * i, 0.8, -1, 1.6, 0.36, 1.6, IRON, t * 4, Math.PI / 2, true);
      part(1.68 * i, 0.8, -1, 1.1, 0.23, 0.25, STEEL);
    }
    if (kind === 'derby') return;
  }
  const coat = COATS[kind] ?? COATS.horse;
  const shift = kind === 'chariot' ? 1.35 : 0;
  const bird = kind === 'ostrich';
  part(0, 1.18, shift, 1.16, 1.1, 2.3, coat);
  if (kind === 'lion') part(0, 1.68, shift + 1, 1.45, 1.44, 1.04, 0x843a20);
  if (bird) part(0, 2.3, shift + 0.87, 0.26, 1.9, 0.24, SAND);
  const head = bird ? 3.12 : 1.66;
  part(0, head, shift + 1.21, 0.87, 0.84, 1, coat, attack ? 0.4 : 0);
  part(0, head - 0.15, shift + 1.74, 0.57, 0.32, 0.5, bird ? GOLD : IRON);
  if (kind === 'elephant') part(0, 1, 1.96, 0.4, 1.5, 0.39, coat, -0.4);
  for (const i of [-1, 1]) {
    part(0.31 * i, head + 0.07, shift + 1.72, 0.14, 0.1, 0.1, GOLD);
    part(0.42 * i, head + 0.42, shift + 1.09, kind === 'elephant' ? 0.9 : 0.25, 0.5, 0.25, coat);
    if (['boar', 'elephant'].includes(kind)) part(0.39 * i, 1.22, 2, 0.15, 0.15, 1.06, SAND, -0.3);
    for (const j of [-1, 1]) {
      if (bird && j < 0) continue;
      part(i * 0.4, 0.53, shift + j * (bird ? 0 : 0.78), 0.32, 1.1, 0.37, coat, i * j * step * 0.6);
    }
    if (kind === 'tiger' || kind === 'leopard') {
      for (let j = -2; j <= 2; j++) part(i * 0.58, 1.3, j * 0.39, 0.08, kind === 'tiger' ? 0.84 : 0.24, 0.15, IRON);
    }
  }
}
const SAND = 0xffdda4;
