// Walls, street furniture, and the tower.
const POSTS = new Set(['lamp', 'sign', 'meter', 'aerial', 'dish']);
const TINS = new Set(['bin', 'mailbox', 'papers', 'vent', 'hydrant', 'cooler', 'dumpster']);

export function hearCity(world, cues, mixer) {
  const soundOf = (kind) => (POSTS.has(kind) ? 'lamppost' : TINS.has(kind) ? 'bins' : kind === 'bus' ? 'ram' : 'fence');

  const on = {
    arenaWarning: () => cues.on('hornTombhaul', world.hero, 0.75, 0.8),
    arenaBreak: ({ x, y, z }) => cues.at('collapse', x, y, z, 1, 0.9),
    arenaStart: () => cues.on('groan', world.hero, 0.6, 1.2),
    arenaHit: ({ target }) => cues.on('crunch', target),
    breach({ x, y, z }) {
      cues.at('wall', x, y, z);
      cues.at('glass', x, y, z, 1, 1, 0.05);
      cues.at('rubble', x, y, z, 1, 0.9, 0.4);
    },
    punch({ x, y, z }) {
      cues.at('wall', x, y, z, 1, 0.9);
      cues.at('rubble', x, y, z, 1, 0.85, 0.45);
    },
    wallBreak: ({ x, y, z }) => cues.at('wall', x, y, z, 1, 1.05),
    floorBreak: ({ x, y, z }) => cues.at('wall', x, y, z, 1, 0.85),
    scar({ x, y, z, power }) {
      if (power < 3) return;
      const big = Math.min(1, power / 30);
      cues.at('dig', x, y, z, 0.5 + big * 0.6, 1 - big * 0.25);
      if (big > 0.2) cues.at('glass', x, y, z, 0.4 + big * 0.6);
      if (big > 0.5) cues.at('rubble', x, y, z, big, 1, 0.1);
    },
    smashed: ({ box: b }) => cues.at('collapse', (b.x0 + b.x1) / 2, 5, (b.z0 + b.z1) / 2),
    fell: ({ shape: s }) => cues.at('collapse', s.cx, s.maxY / 2, s.cz, 0.8, 1.15),
    towerHurt: ({ middle, stage }) => cues.at('groan', middle.x, 25, middle.z, 0.4 + stage * 0.2, 1.2),
    towerGroans({ middle }) {
      cues.at('groan', middle.x, 25, middle.z);
      cues.at('groan', middle.x, 40, middle.z, 0.9, 0.78, 1.5);
      mixer.duck();
    },
    towerFalls: ({ middle }) => cues.at('towerFall', middle.x, 30, middle.z),
    towerBreaks({ middle }) {
      cues.at('boom', middle.x, 10, middle.z);
      cues.at('collapse', middle.x, 10, middle.z, 1, 0.8);
    },
    pieceLands({ piece, tower }) {
      const { frame } = tower.plan;
      const [x, z] = [frame.x + frame.dx * piece.s, frame.z + frame.dz * piece.s];
      cues.at('boom', x, piece.y, z, 0.8, 1.1);
      cues.at('collapse', x, piece.y, z, 0.8, 1.05);
    },
    crushed: (f) => cues.on('crunch', f),
    propKnock: ({ item, speed }) => cues.at(soundOf(item.kind), item.x, item.y, item.z, Math.min(1, 0.35 + speed / 40)),
    propBreak({ item, x, y, z, large }) {
      cues.at(large ? 'ramHard' : soundOf(item.kind), x, y, z);
      cues.at('scrap', x, y, z, large ? 1 : 0.6, 1, 0.08);
    },
    grab: ({ by, item }) => cues.on(item.spec.size >= 3 ? 'bend' : 'servo', by, 1, 0.8),
    propSwing({ by, large }) {
      cues.on(large ? 'ramHard' : 'whooshBig', by, 0.9);
    },
    propThrow: ({ by }) => cues.on('whooshBig', by, 1.2, 0.8),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
