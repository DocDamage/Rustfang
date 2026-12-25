// Limbs coming off, parts going on, and the odd trap.
export function hearParts(world, cues) {
  const own = (f) => f === world.hero;
  const on = {
    torn({ target }) {
      cues.on('bend', target, 1.2, 0.8);
      cues.on('crunch', target, 1);
      cues.on('scrap', target, 1, 1, 0.2);
      cues.on('bounceAway', target, 1, 1, 0.5);
      if (own(target)) cues.plain('thump', 0.8, 0.8);
    },
    loosened({ target }) {
      cues.on('clang', target, 0.9, 0.8);
      cues.on('bounceAway', target, 0.8, 1.2, 0.35);
    },
    fitted({ by }) {
      cues.on('wrench', by, 1.8);
      cues.on('lock', by, 1, 0.9, 0.22);
      if (own(by)) cues.plain('pickup', 0.8);
    },
    soaked: ({ target }) => cues.on('ramHard', target, 0.9, 1.2),
    trapped({ target }) {
      cues.on('trap', target);
      cues.on('crunch', target, 0.6, 1.1, 0.03);
    },
    pricked: ({ target }) => cues.on('clang', target, 0.35, 1.5),
    bleeding: (f) => cues.on('splat', f, 0.6),
  };
  // Somebody muttering kindly, a different way every time.
  world.events.on('mutter', ({ time }) => {
    for (let at = 0; at < time; at += 0.95) cues.plain('mutter', 1, 0.92 + ((at * 7.3) % 1) * 0.2, at);
  });
  world.events.on('unlocked', () => cues.plain('perfect', 0.9));
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
