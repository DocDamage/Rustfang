// Skidrift: a small engine turned all the way up, and something electric that wants to be let out.
const START = { death_spiral: ['squeal', 1.2], road_razor: ['nitro', 1.4], pinball: ['nitro', 1.6] };
const BLADES = new Set(['jab', 'cross', 'hook', 'rushEnder', 'straight', 'crosscut', 'afterimage', 'haymaker', 'lunge',
  'blade_waltz', 'blade_waltz_2', 'blade_waltz_3', 'blade_waltz_4']);

export function hearSkidrift(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'skidrift';
  return {
    on: {
      swing({ by, move }) {
        if (isHim(by) && BLADES.has(move.id)) cues.on('zapCut', by, move.heavy ? 0.9 : 0.55, move.heavy ? 0.8 : 1.15);
      },
      hit({ attacker, heavy, shot, x, y, z }) {
        if (!isHim(attacker) || shot) return;
        cues.at('zapCut', x, y, z, heavy ? 1.1 : 0.6, heavy ? 0.75 : 1);
        if (heavy) spill(x, y, z, 0.3, false, 0.04);
      },
      carMove({ by, id }) {
        if (isHim(by) && START[id]) cues.on(START[id][0], by, 0.9, START[id][1]);
      },
      skidSpin: ({ by }) => cues.on('zapCut', by, 0.8, 0.9),
      skidBackfire: ({ x, y, z }) => cues.at('tailGun', x, y, z, 1),
      skidSmoke: ({ x, y, z }) => cues.at('smokePop', x, y, z, 1.1),
      skidBounce: ({ x, y, z }) => cues.at('bumper', x, y, z, 1),
      skidBumper: ({ x, y, z, count }) => cues.at('bumper', x, y, z, 1.3, 1 + count * 0.12),
      skidPlunger: (f) => cues.on('nitro', f, 1.2, 1.3),
      skidCut: ({ target: t, step, last }) => {
        cues.at('zapCut', t.body.x, t.body.y + 1.6, t.body.z, last ? 1.4 : 0.7, last ? 0.6 : 0.95 + step * 0.045);
      },
      skidGuard: (f) => cues.on('arcHum', f, 0.9, 1.4),
      skidOffWall: ({ x, y, z }) => cues.at('thump', x, y, z, 0.8, 1.2),
      skidImage: ({ x, y, z }) => cues.at('arcHum', x, y, z, 1, 1.8),
      skidDiscTurn: (s) => cues.at('discHum', s.x, s.y, s.z, 1.2, 1.3),
      skidCatch: ({ x, y, z, again }) => cues.at('magnetOn', x, y, z, 1, again ? 1.2 : 0.8),
      skidTurn: (f) => cues.on('squeal', f, 1.3, 1.3),
      skidLine: (f) => cues.on('nitro', f, 1, 1.5),
      skidDash: (f) => cues.on('zapCut', f, 1, 0.8),
      skidThrough: ({ x, y, z }) => cues.at('zapCut', x, y, z, 1.3, 0.7),
      ultimate({ by, kind }) {
        if (kind === 'skidlanes' || kind === 'skidchain') cues.on('hornSkidrift', by, 1.4, 1);
      },
      finishBlow({ by, target: t, step, last }) {
        if (!isHim(by)) return;
        if (step < 3) cues.on('zapCut', t, 1.2, 1 + step * 0.12);
        if (step === 3) cues.on('gyroDown', t, 1.2);
        if (step === 3 || last) spill(t.body.x, t.body.y + 1.6, t.body.z, 0.8, true, 0.05);
        if (last) cues.on('bumper', t, 1.4, 0.7);
      },
    },
    tick() {
      for (const f of world.fighters) {
        if (!f.alive || !isHim(f)) continue;
        if (f.super.on || f.tactic.on === 'death_spiral') cues.on('arcHum', f, 0.9);
      }
      for (const s of world.flyers) if (s.life > 0 && s.kind === 'roundtrip') cues.at('discHum', s.x, s.y, s.z, 1);
    },
  };
}
