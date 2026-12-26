// What each fighter's own moves sound like, beyond what everybody's do.
import { hearGallows } from './roster/gallows.js';
import { hearGreasetrap } from './roster/greasetrap.js';
import { hearGuttermaw } from './roster/guttermaw.js';
import { hearPallbearer } from './roster/pallbearer.js';
import { hearSawtooth } from './roster/sawtooth.js';
import { hearWarbringer } from './roster/warbringer.js';
import { hearBlacktop } from './roster/blacktop.js';
import { hearSkidrift } from './roster/skidrift.js';
import { hearTombhaul } from './roster/tombhaul.js';
import { hearMachwraith } from './roster/machwraith.js';
import { hearSkyreaver } from './roster/skyreaver.js';

const ALL = [hearSawtooth, hearPallbearer, hearGallows, hearGuttermaw, hearGreasetrap, hearTombhaul,
  hearSkidrift, hearSkyreaver,
  hearBlacktop,
  hearMachwraith,
  hearWarbringer];

/** Returns what to call every frame, for sounds that go on for as long as something does. */
export function hearRoster(world, cues, spill) {
  const running = ALL.map((hear) => {
    const { on, tick } = hear(world, cues, spill);
    for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
    return tick;
  }).filter(Boolean);
  return () => { for (const tick of running) tick(); };
}
