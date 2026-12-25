// The start and end of a match, ultimates, and signals meant for the player alone.
import { BOUT } from '../../config/bout.js';

export function hearBout(world, cues, mixer) {
  const own = (f) => f === world.hero;
  let count = 0;

  const on = {
    fight() {
      cues.plain('go');
      count = 0;
    },
    rageFull: (f) => own(f) && cues.plain('rage'),
    rankUp: ({ by, rank }) => own(by) && cues.plain('rank', 1, 0.85 + rank * 0.07),
    ultimate({ by }) {
      cues.on('sting', by, 1.1, 0.85);
      cues.on('roar', by, 0.8);
      mixer.duck();
    },
    ultGo: ({ by }) => cues.on('nitro', by, 1.2, 0.8),
    bell: ({ x, y, z }) => cues.at('bell', x, y, z),
    ultPunch({ target }) {
      cues.on('punch', target, 1.1, 0.8);
      cues.on('crunch', target, 0.7);
      cues.on('thump', target);
    },
    ultEnd({ by }) {
      cues.on('boom', by);
      cues.on('bell', by, 0.8);
    },
    lastBlow: () => {
      cues.plain('freeze');
      mixer.duck();
    },
    boutOver: ({ winner }) => cues.plain(own(winner) ? 'win' : 'lose'),
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Three beeps before the start. */
  return () => {
    const { bout } = world;
    if (bout?.phase !== 'countdown') return;
    const left = Math.max(1, Math.ceil(((BOUT.countdown - bout.clock) / BOUT.countdown) * 3));
    if (left === count) return;
    count = left;
    cues.plain('beep');
  };
}
