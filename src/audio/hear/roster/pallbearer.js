// Pallbearer: a bell, a hinge, and voices.
export function hearPallbearer(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'pallbearer';
  return {
    on: {
      swing({ by, move }) {
        if (isHim(by)) cues.on('sweep', by, move.heavy ? 0.8 : 0.4, move.heavy ? 0.95 : 1.4, (move.startup ?? 0) * 0.6);
      },
      hit: ({ attacker, heavy, shot, x, y, z }) => isHim(attacker) && heavy && !shot
        && cues.at('ghost', x, y, z, 0.5, 0.8),
      dash: (f) => isHim(f) && f.form === 'robot' && cues.on('ghost', f, 0.6, 1.5),
      vanish: (f) => cues.on('ghost', f, 0.8, 1.6),
      super(f) {
        if (!isHim(f)) return;
        if (f.super.on === 'casket') cues.on('lid', f, 1, 1.2);
        else cues.on('toll', f, 0.7, 1.4);
      },
      casketOpen({ x, y, z }) {
        cues.at('lid', x, y, z, 1.2, 0.8);
        cues.at('ghost', x, y, z, 1, 1.2, 0.1);
      },
      ghostWakes: (s) => cues.at('ghost', s.x, s.y, s.z, 0.8, 0.9 + s.look * 0.2),
      ghostBite: ({ x, y, z }) => cues.at('ghost', x, y, z, 1, 1.5),
      reap: ({ by, count }) => {
        cues.on('sweep', by, 1.4, 0.7);
        if (count) cues.on('slice', by, 1.2, 0.6);
      },
      ultimate: ({ by }) => isHim(by) && [0, 0.7].forEach((delay) => cues.on('toll', by, 1.3, 0.8, delay)),
      cortege({ by, step }) {
        cues.on('ghost', by, 1.4, 0.7 + step * 0.1);
        cues.on('toll', by, 0.8, 1 + step * 0.12);
      },
      graveOpen: ({ x, y, z }) => [0, 0.12, 0.26].forEach((delay, i) =>
        cues.at('ghost', x, y, z, 1.2, 0.6 + i * 0.2, delay)),
      graveCut({ x, y, z }) {
        cues.at('sweep', x, y, z, 1.8, 0.5);
        cues.at('thump', x, y, z, 1.6, 0.7);
        spill(x, y + 1, z, 1.3, true, 0.08);
      },
      finishBlow({ by, step, last }) {
        if (!isHim(by)) return;
        if (step === 0) cues.on('sweep', by, 1);
        else if (step === 1) cues.on('thump', by, 1.2);
        else if (step === 2) cues.on('lid', by, 1.5, 0.9);
        else cues.on('nail', by, 1.4, last ? 0.85 : 1);
        if (last) cues.on('toll', by, 1.2, 0.7, 0.2);
      },
    },
    tick() {
      for (const s of world.flyers) if (s.life > 0 && s.kind === 'cortege') cues.at('ghost', s.x, s.y, s.z, 0.7, 0.6);
    },
  };
}
