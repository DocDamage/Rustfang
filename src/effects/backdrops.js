import { BACKDROP } from '../config/effects.js';

// Short lived emitters. Sample the joint position again for every puff, then let it drift.
export function createBackdrops(kit) {
  const live = [];
  function track(span, emit, still = null) {
    if (live.length === BACKDROP.pool) live.shift();
    live.push({ span, emit, still, wait: 0 });
  }
  return {
    vent(locate, span) {
      track(span, () => {
        const p = locate();
        if (!p) return;
        const dx = Math.cos(p.yaw), dz = -Math.sin(p.yaw);
        for (const side of [-1, 1]) {
          const x = dx * side, z = dz * side;
          kit.jet(p.x + x * .82, p.y + 1.26, p.z + z * .82, x * 4, .62, z * 4, .44, 0xcbd1d3, .35);
        }
      });
    },
    burst(x, y, z, count) {
      kit.sparks(Math.round(count), x, y, z, 0, .12, 0, 7.2, 0xffac5a, .081);
      kit.dust(3, x, y, z, 2, .49, 0xb3aca1);
    },
    clash(a, b, still) {
      track(Infinity, () => {
        const p = a.body, q = b.body;
        kit.sparks(4, (p.x + q.x) * .5, (p.y + q.y) * .5 + 2, (p.z + q.z) * .5, 0, .2, 0, 6, 0xff943a, .09);
      }, still);
    },
    update(dt) {
      if (dt <= 0) return;
      for (let i = live.length - 1; i >= 0; i--) {
        const f = live[i];
        f.span -= dt;
        if (f.span <= 0 || (f.still && !f.still())) {
          live.splice(i, 1);
          continue;
        }
        f.wait -= dt;
        if (f.wait > 0) continue;
        f.emit();
        f.wait = BACKDROP.hold;
      }
    },
  };
}
