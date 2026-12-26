// Punches, rams, shields, finishers and blood.
import { hearCrowd } from './crowd.js';
import { hearRoster } from './roster.js';

export function hearBlows(world, cues, mixer, options) {
  const own = (...fs) => fs.includes(world.hero);
  let shotAt = -Infinity;
  world.events.on('fight', () => { shotAt = -Infinity; });

  /** Thick and wet, or paper. */
  function spill(x, y, z, level, big, delay = 0) {
    if (options.gore === 'confetti') cues.at('confetti', x, y, z, level, 1, delay);
    else cues.at(big ? 'splatBig' : 'splat', x, y, z, options.gore === 'reduced' ? level * 0.6 : level, 1, delay);
  }
  const inside = (f, level, big, delay) => spill(f.body.x, f.body.y + 2, f.body.z, level, big, delay);

  const on = {
    hit(h) {
      const { attacker: a, x, y, z } = h;
      const mass = Math.sqrt(a?.def?.mass ?? 1);
      if (h.kind === 'body' || h.kind === 'hurl') {
        cues.at('slab', x, y, z, 0.88, 0.82 / mass);
        cues.at('bend', x, y, z, 0.58, 0.78, 0.064);
        return;
      }
      if (h.shot) {
        if (h.damage >= 2) cues.at('punch', x, y, z, 0.6);
        else if (own(a, h.target) && (world.time < shotAt || world.time - shotAt >= 0.085)) {
          shotAt = world.time;
          cues.at('clang', x, y, z, 0.2, 1.8);
        }
        return;
      }
      if (a?.form === 'car') {
        const hard = h.damage > 14 || a.car.boosting;
        cues.at(hard ? 'ramHard' : 'ram', x, y, z);
        if (hard) cues.at('thump', x, y, z, 0.92, 0.91 / mass, 0.018);
      } else {
        // Let quick strings rise, then drop into a low impact followed by the metal folding.
        const chain = Math.min(5, Math.max(0, (a?.combo?.hits ?? 1) - 1));
        const pitch = (h.heavy ? (h.damage >= 20 ? 0.8 : 0.92) : 1 + chain * 0.026) / mass;
        cues.at('punch', x, y, z, h.heavy ? 1 : 0.8, pitch);
        if (h.heavy) {
          cues.at('thump', x, y, z, 0.95, pitch, 0.012);
          cues.at('bend', x, y, z, 0.62, 0.91 / mass, 0.053);
        }
      }
      if (h.perfect && own(a)) cues.plain('perfect', 0.8, 1.2);
      if (h.open) {
        cues.at('crunch', x, y, z, 0.85, 0.92);
        if (own(a)) cues.plain('clang', 0.34, 1.48, 0.065);
      }
      if (h.heavy && !h.target.isDummy) spill(x, y, z, 0.8, false, 0.03);
    },
    buckled({ target, frame }) {
      cues.on('crunch', target, 0.52, 1.1 - frame * 0.12, 0.038);
      cues.on('servo', target, 0.37, 0.74, 0.105);
    },
    wallSlam: ({ x, y, z }) => cues.at('slab', x, y, z, 1, 0.85),
    groundSlam: ({ x, y, z }) => cues.at('slab', x, y, z, 0.8, 0.9),
    slam({ x, y, z, power }) {
      cues.at('boom', x, y, z, 0.5 * power);
      cues.at('slab', x, y, z, 1, 0.75);
      cues.at('rubble', x, y, z, 0.8, 1, 0.1);
    },
    hurt: (f) => own(f) && cues.plain('thump', 0.35, 1.2),
    break(f) {
      cues.on('zap', f, 1, 0.8);
      cues.on('hop', f);
    },
    guard: (f) => cues.on('guard', f),
    shield: (f) => cues.on('zap', f, 0.38, 1.35),
    blocked: ({ by }) => cues.on('block', by),
    shattered: ({ by }) => {
      cues.on('shatter', by, 1, 0.92);
      cues.on('zap', by, 0.8, 0.7, 0.06);
    },
    parry({ by, perfect }) {
      cues.on('clang', by, perfect ? 1.2 : 1, perfect ? 1.15 : 1);
      if (own(by)) {
        if (perfect) cues.plain('perfect');
        else cues.plain('block', 0.45, 1.36, 0.04);
      }
    },
    reflect: ({ x, y, z }) => cues.at('clang', x, y, z, 1, 1.2),
    returned: ({ x, y, z }) => cues.at('clang', x, y, z),
    chase: ({ by }) => cues.on('jets', by),
    caught: ({ by }) => cues.on('clang', by),
    grabbed: ({ by }) => cues.on('ram', by, 0.8, 1.1),
    scoop: (f) => cues.on('servo', f, 1.3, 0.8),
    struggle: ({ target }) => cues.on('strain', target, 0.7),
    burstFree: ({ by }) => cues.on('ramHard', by, 0.8),
    breakOut: (f) => cues.on('hop', f),
    plunge: ({ by }) => cues.on('whooshBig', by, 1.2, 0.8),
    clash({ x, y, z, wheels }) {
      cues.at('gong', x, y, z);
      if (wheels) cues.at('ramHard', x, y, z);
      mixer.duck();
    },
    clashCue: ({ by, target }) => own(by, target) && cues.plain('go'),
    clashEnd({ x, y, z, by }) {
      cues.at('boom', x, y, z, by ? 1 : 0.5);
      cues.at(by ? 'ramHard' : 'spring', x, y, z);
    },
    finish({ by }) {
      cues.on('sting', by);
      mixer.duck();
    },
    finishBlow({ by, target, last }) {
      cues.on('crunch', target);
      cues.on(by.form === 'car' ? 'ramHard' : 'punch', target, 1, last ? 0.68 : 0.85);
      inside(target, 1, last, 0.04);
    },
    gasp(f) {
      cues.on('ignite', f);
      cues.on('roar', f, 0.8, 1.15);
    },
    saved: (f) => cues.on('perfect', f, 1.6, 0.75),
    gaspBlast({ x, y, z }) {
      cues.at('boom', x, y, z);
      cues.at('blast', x, y, z);
    },
    tooth({ x, y, z }) {
      cues.at('tooth', x, y, z);
      cues.at('bounceAway', x, y, z, 0.7, 1.7, 0.35);
    },
    wrecked(d) {
      cues.on('wreck', d);
      cues.on('scrap', d, 1, 1, 0.35);
      cues.on('bounceAway', d, 1, 1, 0.6);
      if (!d.isDummy) inside(d, 1.1, true, 0.05);
    },
    impactFrame: () => cues.plain('freeze'),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  const roster = hearRoster(world, cues, spill);
  const crowd = hearCrowd(world, cues, spill);

  /** Locked fists grind for as long as they are locked. */
  return () => {
    roster();
    crowd();
    for (const f of world.fighters) {
      if (f.tie.kind !== 'clash' || !f.tie.lead) continue;
      const strain = Math.min(1, (world.time - f.tie.at) / 1.5);
      cues.on('strain', f, 0.6 + strain * 0.5, 0.85 + strain * 0.4);
    }
  };
}
