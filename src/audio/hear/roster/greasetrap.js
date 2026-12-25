// Grease Trap: hot fat, dropped pans, and the little bell.
export function hearGreasetrap(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'greasetrap';
  return {
    on: {
      swing: ({ by, move }) => isHim(by) && cues.on('whoosh', by, move.heavy ? 1.1 : 0.7, move.heavy ? 0.6 : 0.8),
      hit({ attacker, heavy, shot, x, y, z }) {
        if (isHim(attacker) && !shot) cues.at('pan', x, y, z, heavy ? 1.1 : 0.5, heavy ? 0.8 : 1.1);
      },
      land: (f) => isHim(f) && f.form === 'robot' && f.body.landSpeed > 13 && cues.on('dig', f, 1.2, 0.6),
      wallTorn: ({ x, y, z }) => cues.at('dig', x, y, z, 0.9, 0.9),
      cookerBounce: ({ x, y, z }) => cues.at('pan', x, y, z, 1, 0.7),
      orderUp: (f) => cues.on('orderUp', f, 0.8),
      fried: ({ target }) => cues.on('sizzle', target, 1.2, 1.1),
      dishUp: ({ by }) => cues.on('cannon', by, 0.6, 1.4),
      ultimate: ({ by, kind }) => kind === 'dinner' && cues.on('orderUp', by, 1.4),
      served({ by, x, y, z }) {
        cues.at('thump', x, y, z, 1.7, 0.5);
        cues.at('pan', x, y, z, 1.5, 0.5, 0.05);
        cues.on('orderUp', by, 1.2, 1, 0.5);
      },
      blast({ id, x, y, z }) {
        if (id === 'cooker') cues.at('pan', x, y, z, 1.5, 0.6);
        else if (id === 'dinner') cues.at('sizzle', x, y, z, 0.8, 1.2);
      },
      finishBlow({ by, target: t, step, last }) {
        if (!isHim(by)) return;
        if (step === 0) cues.on('pan', by, 1.1, 0.8);
        else cues.on('sizzle', by, 1.3, 1 + step * 0.05);
        if (step === 2) spill(t.body.x, t.body.y + 2, t.body.z, 0.8, true, 0.05);
        if (!last) return;
        cues.on('pan', t, 1.4, 0.7);
        cues.on('orderUp', by, 1.3, 1, 0.25);
      },
    },
    tick() {
      for (const f of world.fighters) {
        if (!f.alive || !isHim(f)) continue;
        if (f.super.on === 'greasefire') cues.on('sizzle', f, 1.6, 0.8);
        else if (f.grillUntil > world.time) cues.on('sizzle', f, 0.7);
      }
      for (const s of world.flyers) if (s.life > 0 && s.kind === 'cooker') cues.at('sizzle', s.x, s.y, s.z, 0.9, 1.6);
    },
  };
}
