// Servos, footsteps, climbing and signature gear.
import { TRAVERSAL } from '../../config/traversal.js';
import { VOICES } from '../../config/sound.js';
import { BOT, CAR } from '../../core/fighter.js';

const HEARD = 60; // metres from the listener within which footsteps are worth playing

export function hearRobots(world, cues) {
  const pitchOf = (f) => VOICES[f.def.id]?.weight ?? 1;
  const jet = (f) => TRAVERSAL[f.def.id].gear === 'rockets';

  const on = {
    swing({ by, move }) {
      cues.on(move.heavy ? 'whooshBig' : 'whoosh', by, 1, pitchOf(by), (move.startup ?? 0) * 0.6);
      cues.on('servo', by, move.heavy ? 1.2 : 0.9, pitchOf(by));
      if (move.heavy && jet(by)) cues.on('jets', by, 0.8);
    },
    dash: (f) => cues.on('jets', f, 1, pitchOf(f)),
    dodge: (f) => cues.on('whoosh', f),
    roll: (f) => cues.on('whooshBig', f, 0.8),
    slide: (f) => cues.on('slide', f),
    stick(f) {
      cues.on('slab', f, Math.min(1, 0.45 + f.climb.stickSpeed / 40), pitchOf(f));
      cues.on('rubble', f, 0.5, 1.1, 0.05);
    },
    vault(f) {
      cues.on('dig', f, 0.8);
      cues.on('servo', f, 1.2, pitchOf(f), 0.05);
    },
    wallHop: (f) => cues.on('hop', f, 1, pitchOf(f)),
    leapOff: (f) => cues.on('hop', f, 1.1, pitchOf(f)),
    wallRun: (f) => cues.on('jets', f, 0.6),
    barSwing: (f) => cues.on('creak', f),
    rope: (f) => cues.on('creak', f, 1, 0.8),
    letGo: (f) => cues.on('whoosh', f),
    gear: (f) => cues.on(TRAVERSAL[f.def.id].gear === 'hook' ? 'chain' : 'ratchet', f, 1.1, pitchOf(f)),
    gearOff: (f) => cues.on('servo', f, 1, pitchOf(f)),
    hook: (f) => cues.at('clang', f.gear.x, f.gear.y, f.gear.z, 0.7),
    bounce: (f) => cues.on('slab', f, 0.8, 0.9),
    horn(f) {
      if (f.badges?.horn) {
        cues.on(VOICES[f.def.id].horn, f, 1, 1.55);
        cues.on(VOICES[f.def.id].horn, f, 0.9, 0.75, 0.16);
      } else if (f.form === CAR) cues.on(VOICES[f.def.id].horn, f);
      else {
        cues.on('roar', f, 1, pitchOf(f));
        cues.on(VOICES[f.def.id].horn, f, 0.4, 0.55, 0.12); // the horn is still in there somewhere
      }
    },
    taunt(f) {
      if (f.form === CAR) {
        for (let i = 0; i < 3; i++) cues.on('carLand', f, 0.5, 1.15, 0.12 + i * 0.21);
        return;
      }
      cues.on('chuckle', f, 1, pitchOf(f), 0.15);
      for (let i = 0; i < 3; i++) cues.on('knuckles', f, 1, pitchOf(f), 1.24 + i * 0.185);
    },
    shake: (f) => cues.on('rattle', f, 1, pitchOf(f)),
    hold: ({ f, x, y, z }) => cues.at('dig', x, y, z, f === world.hero ? 0.8 : 1, pitchOf(f)),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
}

/** Every foot that touches down is heard. */
export function watchSteps(cast, cues, ear) {
  const up = new WeakMap();
  return () => {
    for (const view of cast.views) {
      const f = view.fighter;
      const { x, z } = view.motion;
      const walking = f.alive && f.form === BOT && f.body.grounded && !f.climb.active && f.state === 'ok'
        && !f.body.afloat && Math.hypot(x - ear.x, z - ear.z) < HEARD;
      for (const foot of [view.feet.left, view.feet.right]) {
        const was = up.get(foot);
        up.set(foot, walking && foot.swinging);
        if (!walking || !was || foot.swinging) continue;
        const pace = Math.min(1, Math.hypot(f.body.vx, f.body.vz) / 16);
        cues.at('step', foot.x, foot.y, foot.z, 0.4 + pace * 0.6, VOICES[f.def.id].weight);
      }
    }
  };
}
