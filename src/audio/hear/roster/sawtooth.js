// Sawtooth: something is always spinning.
export function hearSawtooth(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'sawtooth';
  return {
    on: {
      swing: ({ by, move }) => isHim(by) && cues.on('slice', by, move.heavy ? 1 : 0.7, move.heavy ? 0.85 : 1.1,
        (move.startup ?? 0) * 0.7),
      hit({ attacker, heavy, shot, x, y, z }) {
        if (isHim(attacker) && attacker.form === 'robot' && !shot) cues.at('sawGrind', x, y, z, heavy ? 1.1 : 0.6);
      },
      super: (f) => isHim(f) && cues.on('sawRev', f),
      sawBounce: (s) => cues.at('sawZing', s.x, s.y, s.z),
      sawBite({ x, y, z }) {
        cues.at('sawGrind', x, y, z, 1.3, 0.8);
        cues.at('slice', x, y, z);
        spill(x, y, z, 1, true, 0.04);
      },
      cycloneBite: (f) => cues.on('sawZing', f, 0.8),
      dashCut: ({ target }) => cues.on('slice', target),
      sawWall: (f) => cues.on('dig', f, 1.2, 0.8),
      flicker({ x, y, z }) {
        cues.at('whoosh', x, y, z, 1, 1.4);
        cues.at('slice', x, y, z, 1, 1.25, 0.03);
      },
      sheathe: (f) => cues.on('clang', f, 0.5, 1.8, 0.12),
      cutsLand({ targets }) {
        for (const t of targets) {
          for (let i = 0; i < 4; i++) cues.on('slice', t, 1.3, 0.8 + i * 0.13, i * 0.045);
          cues.on('thump', t, 1.2);
          spill(t.body.x, t.body.y + 2, t.body.z, 1.1, true, 0.1);
        }
      },
      finishBlow: ({ by, last }) => isHim(by) && cues.on(last ? 'sawRev' : 'sawGrind', by, 1.4, last ? 1.3 : 0.9),
    },
    tick() {
      for (const f of world.fighters) {
        const { on } = f.super;
        const big = on === 'buzzsaw';
        if (f.alive && (on === 'cyclone' || big)) cues.on('sawGrind', f, big ? 1.6 : 1.1, 0.9);
      }
      for (const s of world.flyers) {
        if (s.life > 0 && s.kind === 'saw') cues.at('sawGrind', s.x, s.y, s.z, 0.9, 1.3);
      }
    },
  };
}
