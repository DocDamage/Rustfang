// Guns, missiles and whatever they set off.
const GUNS = { twin: 'shot', nailgun: 'nail', shotgun: 'scatter', flamer: 'spew' };

export function hearArms(world, cues) {
  const own = (f) => f === world.hero;
  const LOBBED = new Set(['ricochet', 'mine', 'napalm']);

  const on = {
    bullet(s) {
      if (s.first) cues.at(GUNS[s.gun], s.x0, s.y0, s.z0, own(s.by) ? 0.8 : 1);
      if (s.wall && !s.target && s.gun !== 'flamer') cues.at('dig', s.x, s.y, s.z, 0.25, 1.5);
    },
    overheat: (f) => cues.on('overheat', f),
    empty: (f) => own(f) && cues.plain('empty'),
    choose: (f) => own(f) && cues.plain('choose'),
    pickup: ({ by }) => own(by) && cues.plain('pickup'),
    launch(s) {
      const big = s.id === 'power';
      cues.at(LOBBED.has(s.id) ? 'lob' : 'launch', s.x, s.y, s.z, big ? 1.2 : 1, big ? 0.75 : 1);
      if (s.id === 'mine') cues.at('armed', s.x, s.y, s.z, 1, 1, 0.45);
    },
    ricochet: (s) => cues.at('ricochet', s.x, s.y, s.z),
    zap(e) {
      cues.at('bolt', e.x, e.y, e.z);
      cues.on('zap', e.target, 1, 1, 0.04);
    },
    blast(e) {
      const big = Math.min(1.1, e.size / 6);
      cues.at(e.id === 'napalm' ? 'whoomph' : 'blast', e.x, e.y, e.z, 0.35 + big * 0.65, 1.25 - big * 0.3);
      if (big > 0.6) cues.at('boom', e.x, e.y, e.z, big);
    },
    ablaze: (f) => cues.on('ignite', f, 0.8, 1.2),
    intercept: ({ x, y, z }) => cues.at('zap', x, y, z),
    slipShot: (f) => own(f) && cues.plain('nearMiss'),
    throw: (d) => cues.on('whooshBig', d),
    tyreHit: (t) => cues.at('tyre', t.x, t.y, t.z),
    warn: (d) => cues.on('armed', d, 0.8),
    lunge: (d) => cues.on('whoosh', d),
    notReady: ({ f }) => own(f) && cues.plain('denied'),
    super(f) {
      cues.on('hop', f, 1.2, 0.8);
      cues.on('nitro', f, 1);
    },
    piston({ by, last, landed }) {
      cues.on('jets', by, 0.7, 1.2);
      if (landed) cues.on('punch', by, 1, last ? 0.8 : 1);
      if (last) cues.on('thump', by);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}
