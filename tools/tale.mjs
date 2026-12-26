// What there is to tell about a match afterwards: who did what to whom, and when the city came down.
export function keepTale(world) {
  const tale = { dealt: {}, taken: {}, kills: {}, splashed: {}, lasted: {},
    out: 0, heroOut: 0, // when the first fighter ran out of lives, and when the player did
    tower: null, first: 0, end: 0, towers: 0, blocks: 0, splashes: 0, finished: 0, caught: 0, shotOff: 0,
    meatHits: 0 };
  const bump = (list, f, n = 1) => {
    const id = f?.def?.id;
    if (id) list[id] = (list[id] ?? 0) + n;
  };
  let started = world.time;
  const on = {
    fight() { started = world.time; },
    armorLost({ target, by, damage }) {
      bump(tale.taken, target, damage);
      if (by !== target) bump(tale.dealt, by, damage);
    },
    killed({ target, by, finished }) {
      bump(tale.kills, by);
      tale.end = world.time - started;
      tale.first ||= world.bout.clock;
      if (finished) tale.finished += 1;
    },
    splash({ target }) {
      tale.splashes += 1;
      bump(tale.splashed, target);
    },
    out(f) {
      if (f === world.hero) tale.heroOut = world.bout.clock;
      tale.lasted[f.def.id] = world.bout.clock;
      tale.out ||= world.bout.clock;
    },
    towerFell() {
      tale.towers += 1;
      tale.tower ??= world.bout.clock;
    },
    blockFalls: () => { tale.blocks += 1; },
    scooped: () => { tale.caught += 1; },
    meatShot: () => { tale.shotOff += 1; },
    splat: ({ target }) => { tale.meatHits += target ? 1 : 0; },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
  return tale;
}
