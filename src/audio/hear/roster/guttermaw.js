// Guttermaw: a drain, a fan, and table manners.
export function hearGuttermaw(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'guttermaw';
  return {
    on: {
      swing({ by, move }) {
        if (!isHim(by)) return;
        cues.on(move.id === 'grind' ? 'brushes' : 'whoosh', by, 0.7, move.heavy ? 0.7 : 1);
        if (move.id === 'garbageDisposal') cues.on('gulp', by, 1.1, 0.9);
        if (move.id === 'haymaker') cues.on('suck', by, 0.8, 1.2);
      },
      hit: ({ attacker, heavy, shot }) => isHim(attacker) && !shot
        && cues.on('brushes', attacker, heavy ? 0.8 : 0.4, 1.3),
      swallowed: ({ by, count }) => cues.on('gulp', by, 0.8, 1.2 - Math.min(0.4, count * 0.08)),
      spat: ({ by }) => cues.on('cannon', by, 0.8),
      inhale: ({ by }) => cues.on('suck', by, 1, 1.2),
      jawsShut({ by, count }) {
        cues.on('clang', by, 1.3, 0.6);
        if (count) spill(by.body.x, by.body.y + 2, by.body.z, 1, true, 0.08);
      },
      swept({ target: t }) {
        cues.on('bend', t, 1.4, 0.8);
        spill(t.body.x, t.body.y + 2, t.body.z, 1.1, true, 0.08);
      },
      gulped: ({ by }) => cues.on('gulp', by, 1.6, 0.6),
      spatOut({ by }) {
        cues.on('burp', by, 1.2, 0.8);
        cues.on('cannon', by, 1.6, 0.6, 0.05);
      },
      burped: ({ by }) => cues.on('burp', by, 1.2),
      finishBlow({ by, target, step, last }) {
        if (!isHim(by)) return;
        if (step === 0) cues.on('suck', by, 1.2, 0.9);
        else if (last) cues.on('gulp', by, 1.7, 0.5);
        else {
          cues.on('bend', target, 1.1, 0.8 + step * 0.1);
          cues.on('dig', by, 1, 0.8, 0.05);
        }
      },
    },
    tick() {
      for (const f of world.fighters) {
        if (!f.alive || !isHim(f)) continue;
        const { on, step, wind, hits } = f.super;
        if (on === 'returns' && !hits) cues.on('suck', f, 0.9, 1.2);
        else if (on === 'vortex' && step === 0) cues.on('suck', f, 1.2, 0.95);
        else if (on === 'swallow' && wind <= 0 && step === 0) cues.on('suck', f, 1.6, 0.7);
        else if (on === 'cleaning') cues.on('brushes', f, 1.6, 0.8);
        else if (f.dash.time > 0 && f.form === 'robot') cues.on('suck', f, 0.5, 1.5);
      }
    },
  };
}
