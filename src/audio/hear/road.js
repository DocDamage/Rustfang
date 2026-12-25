// Cars and changing shape.
import { VOICES } from '../../config/sound.js';
import { CAR } from '../../core/fighter.js';

export function hearRoad(world, cues) {
  const { events } = world;
  const own = (f) => f === world.hero;
  const pitchOf = (f) => VOICES[f.def.id]?.weight ?? 1;

  events.on('flip', (f) => {
    const pitch = pitchOf(f);
    cues.on('unfold', f, 1, pitch);
    cues.on('ratchet', f, 1, pitch, 0.03);
    cues.on('wrench', f, 1, pitch * 1.1, 0.05);
    cues.on('servo', f, 1, pitch, 0.06);
    cues.on('lock', f, 1, pitch, f.def.flipTime * 0.8);
    if (f.form === CAR) cues.on('backfire', f, 1, 1, f.def.flipTime * 0.85);
  });
  events.on('perfect', (f) => own(f) && cues.plain('perfect'));
  events.on('recover', (f) => cues.on('hop', f));
  events.on('crash', (f) => {
    const hard = Math.min(1, f.impact.speed / 34);
    if (f.form === CAR) {
      cues.on('carWall', f, 0.35 + hard * 0.65, 1.1 - hard * 0.15);
      if (hard < 0.5) cues.on('scrape', f, 0.8);
    } else cues.on('slab', f, 0.4 + hard * 0.6);
  });
  events.on('land', (f) => {
    const speed = f.marks.landSpeed;
    if (speed < 4) return;
    const loud = Math.min(1, 0.25 + speed / 32);
    if (f.form === CAR) cues.on(speed > 24 ? 'carBottom' : 'carLand', f, loud, 1.1 - speed * 0.006);
    else {
      cues.on('land', f, loud, pitchOf(f));
      if (speed > 9) cues.on('servo', f, 1, pitchOf(f) * 0.8, 0.04);
      if (speed > 24) cues.on('rubble', f, 0.8, 1, 0.08);
    }
  });
  events.on('jump', (f) => cues.on('hop', f, 0.6 + f.marks.leap * 0.5, f.form === CAR ? 1.1 : pitchOf(f)));
  events.on('airFlip', (f) => cues.on('whooshBig', f));
  events.on('pad', (f) => cues.on('spring', f));
  events.on('strip', (f) => cues.on('zip', f));
  events.on('hoop', ({ by }) => own(by) && cues.plain('stunt'));
  events.on('stunt', ({ by }) => own(by) && cues.plain('stunt'));
  events.on('nearMiss', (f) => own(f) && cues.plain('nearMiss'));
}

/** Tyres and turbo have no events of their own, so they are watched. */
export function watchTyres(world, cues) {
  const before = new Map();
  return () => {
    for (const f of world.fighters) {
      let was = before.get(f);
      if (!was) before.set(f, was = { drifting: false, boosting: false, speed: 0, full: true });
      const { body: b, car } = f;
      const speed = Math.hypot(b.vx, b.vz);
      const driving = f.alive && f.form === CAR;
      if (driving && b.grounded) {
        if (car.drifting && !was.drifting) cues.on(speed > 24 ? 'handbrake' : 'skid', f);
        if (!car.drifting && was.speed - speed > 0.75 && speed > 9 && f.hurt.time <= 0) {
          cues.on('brake', f, Math.min(1, speed / 26));
          cues.on('squeal', f, 0.8);
        }
      }
      if (driving && car.boosting && !was.boosting) cues.on('nitro', f);
      if (f === world.hero) {
        const share = f.turbo.value;
        if (was.boosting && !car.boosting && share < 1) cues.plain('turboEmpty');
        if (share > 99 && !was.full) cues.plain('turboFull');
        was.full = share > 99 || (was.full && share > 70);
      }
      Object.assign(was, { drifting: car.drifting, boosting: car.boosting, speed });
    }
  };
}
