// L, a pause, L: both shoulder wheels up in front of him, spinning. A blow that arrives in the first moments goes off
// them and leaves its owner open. If nothing comes, he is.
import { PARRY } from '../../../config/evade.js';

const WINDOW = 0.24;
const OPEN = 0.42; // seconds he cannot answer for

export default { id: 'wheel_guard', input: 'L.L', label: 'Wheel Guard', kind: '', startup: 0.06, active: WINDOW,
  recovery: OPEN, chain: 0.3 + OPEN, damage: 0, reach: 0, radius: 0, knock: [0, 0], stop: 0, still: true,
  ownHits: true,
  onStart(f) { f.evade.met = false; },
  onStrike(f, world) {
    const e = f.evade;
    // Never as good as a perfect parry: whoever hit him stays where they are.
    Object.assign(e, { parryAt: world.time - PARRY.perfect - 0.02, parryUntil: world.time + WINDOW, met: false });
    world.events.emit('skidGuard', f);
  },
  onActive(f, world) {
    const { attack: a, evade: e } = f;
    if (e.met) { // straight back to business
      e.met = false;
      a.time = this.startup + this.active + this.recovery;
      world.events.emit('skidTurned', f);
    } else if (a.time >= this.startup + this.active) {
      e.parryUntil = -100;
      f.openUntil = world.time + OPEN;
    }
  } };
