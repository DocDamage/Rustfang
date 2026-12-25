// Tombhaul: nothing about him is quiet, and most of it is under a hundred hertz.
const LOUD = new Set(['coffin_crusher', 'earthquake_stomp', 'big_finish', 'roadkill']);

export function hearTombhaul(world, cues, spill) {
  const isHim = (f) => f?.def?.id === 'tombhaul';
  const START = { skullshot: ['hydraulic', 1.4], grave_rush: ['nitro', 0.7], tirequake: ['hydraulic', 0.8],
    rolling_death: ['whooshBig', 0.7], monster_hop: ['hydraulic', 1.1] };
  return {
    on: {
      swing({ by, move }) {
        if (!isHim(by)) return;
        cues.on('whooshBig', by, move.heavy ? 1 : 0.6, move.heavy ? 0.55 : 0.75);
        if (LOUD.has(move.id)) cues.on('hydraulic', by, 0.8, 0.9);
      },
      hit({ attacker, heavy, shot, x, y, z }) {
        if (!isHim(attacker) || shot) return;
        cues.at('stone', x, y, z, heavy ? 1.1 : 0.5, heavy ? 0.8 : 1.15);
        if (heavy && attacker.form === 'robot') spill(x, y, z, 0.5, false, 0.06);
      },
      land: (f) => isHim(f) && f.body.landSpeed > 13 && cues.on('stamp', f, f.form === 'robot' ? 1 : 0.7, 1.1),
      carMove({ by, id }) {
        if (isHim(by) && START[id]) cues.on(START[id][0], by, 1, START[id][1]);
      },
      skullOut: ({ by }) => cues.on('cannon', by, 1.2, 0.7),
      quake: ({ x, y, z, reach }) => cues.at('stamp', x, y, z, Math.min(1.5, 0.6 + reach * 0.1), 1.15 - reach * 0.04),
      carCrash: ({ x, y, z }) => cues.at('stone', x, y, z, 1.4, 0.6),
      shrugged: ({ f }) => cues.on('stone', f, 0.8, 1.4),
      highway: (f) => cues.on('nitro', f, 1.3, 0.6),
      hoisted: ({ by }) => cues.on('hydraulic', by, 1.3, 0.7),
      buried({ x, y, z }) {
        cues.at('stamp', x, y, z, 1.6, 0.7);
        cues.at('stone', x, y, z, 1.2, 0.6, 0.05);
      },
      fellOver: (f) => isHim(f) && cues.on('stamp', f, 0.8, 1.2),
      tyreHop: ({ x, y, z }) => cues.at('thump', x, y, z, 0.9, 0.9),
      ultimate({ by, kind }) {
        if (kind === 'crusher') cues.on('hornTombhaul', by, 1.3);
        else if (kind === 'crawl') cues.on('chuckle', by, 1.2);
      },
      blast({ id, x, y, z }) {
        if (id === 'skull' || id === 'highway' || id === 'crusher') cues.at('stamp', x, y, z, 1.3, 0.85);
      },
      finishBlow({ by, target: t, step, last }) {
        if (!isHim(by)) return;
        cues.on(step === 2 ? 'chuckle' : 'stamp', step === 2 ? by : t, step === 0 ? 0.8 : 1.2, 1 - step * 0.05);
        if (step === 3 || last) spill(t.body.x, t.body.y + 1, t.body.z, 1, true, 0.05);
        if (last) cues.on('toll', t, 0.8, 1, 0.5);
      },
    },
    tick() {
      for (const f of world.fighters) {
        if (!f.alive || !isHim(f) || f.super.wind > 0) continue;
        if (f.super.on === 'highway' || f.super.on === 'crusher') cues.on('bigTyre', f, 1.5);
        else if (f.attack.move?.id === 'tire_grinder') cues.on('tyreRoll', f, 1.2, 1.5);
        else if (f.tactic.on === 'grave_rush') cues.on('tyreRoll', f, 1.2, 1.2);
      }
      for (const s of world.flyers) if (s.life > 0 && s.kind === 'tyre') cues.at('tyreRoll', s.x, s.y, s.z, 1);
    },
  };
}
