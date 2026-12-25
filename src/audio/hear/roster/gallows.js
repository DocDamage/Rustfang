// Gallows: chain paying out, chain coming in, and a reversing alarm nobody asked for.
export function hearGallows(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'gallows';
  return {
    on: {
      swing({ by, move }) {
        if (!isHim(by)) return;
        const linked = move.id.startsWith('chain') || move.id === 'repossession';
        cues.on(linked ? 'chainOut' : 'whirl', by, move.heavy ? 0.9 : 0.5, move.heavy ? 0.9 : 1.3,
          (move.startup ?? 0) * 0.5);
      },
      hit: ({ attacker, heavy, shot, x, y, z }) => isHim(attacker) && heavy && !shot
        && cues.at('clang', x, y, z, 0.7, 0.7),
      hookOut: (f) => cues.on('chainOut', f),
      reelIn({ by, far }) {
        cues.on('chainOut', by, 0.7, 1.2);
        if (far > 6) cues.on('winch', by, 0.8, 1.3, 0.1);
      },
      hooked({ target }) {
        cues.on('clang', target, 1.2, 0.8);
        cues.on('winch', target, 1.1, 1, 0.06);
      },
      tornOff({ target: { body: b } }) {
        cues.at('bend', b.x, b.y + 2, b.z, 1.3, 0.8);
        spill(b.x, b.y + 2, b.z, 0.9, true, 0.05);
      },
      whirlClip: ({ target }) => cues.on('punch', target, 1.2, 0.8),
      whirled: ({ by }) => cues.on('whirl', by, 1.5, 0.7),
      chained({ by, targets }) {
        cues.on('chainOut', by, 1.4, 0.7);
        targets.forEach((t, i) => cues.on('clang', t, 1.1, 0.9 + i * 0.06, 0.05 + i * 0.05));
      },
      whipped({ by, targets }) {
        cues.on('whirl', by, 1.7, 0.6);
        for (const t of targets) {
          cues.on('thump', t, 1.4, 0.8, 0.06);
          spill(t.body.x, t.body.y + 2, t.body.z, 1.1, true, 0.1);
        }
      },
      ultGo: ({ by, kind }) => kind === 'wrecking' && cues.on('dig', by, 1.6, 0.6),
      finishBlow({ by, target, step, last }) {
        if (!isHim(by)) return;
        cues.on('bend', target, 1.2 + step * 0.1, 1 - step * 0.09);
        if (last) [0, 0.05, 0.12].forEach((delay, i) => cues.on('bend', target, 1.4, 1.2 - i * 0.2, delay));
      },
    },
    tick() {
      for (const f of world.fighters) {
        if (!f.alive || !isHim(f)) continue;
        const { on, step, wind } = f.super;
        if (on === 'whirl' && step === 1) cues.on('whirl', f, 1, 1 - f.super.time * 0.4);
        else if (on === 'wrecking' && wind <= 0) cues.on('whirl', f, 1.4, 0.6);
        else if (on === 'impound') cues.on('winch', f, 1.2, 0.8);
        else if (f.climb.active && f.climb.up > 2) cues.on('winch', f, 0.5, 1.2);
      }
    },
  };
}
