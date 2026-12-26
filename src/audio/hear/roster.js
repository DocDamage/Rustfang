// What each fighter's own moves sound like, beyond what everybody's do.
import { SIGN_PARTS } from '../../config/signature.js';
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
import { TOUR } from '../../config/tour.js';

export function hearRoster(world, cues, spill) {
  for (const event of ['carMoveGo', 'super', 'ultGo', 'finishBlow', 'billStrike']) {
    world.events.on(event, (data) => {
      const f = data.by ?? data;
      const sound = TOUR[f.def?.id];
      if (sound) cues.on(sound.voice, f, 0.95, sound.pitch * (event === 'super' ? 0.75 : 1));
    });
  }
  const tune = new Map(Object.keys(SIGN_PARTS).map((id, i) => [id, 0.68 + 0.024 * i]));
  world.events.on('signWind', ({ by, id }) => cues.on('hydraulic', by, 0.6, tune.get(id)));
  world.events.on('signGo', ({ by, id }) => {
    const socket = SIGN_PARTS[id].socket;
    const hit = { crest: 'thump', relic: 'whooshBig', discipline: 'nitro' }[socket];
    cues.on(id === 'bell' ? 'toll' : hit, by, 0.86, tune.get(id));
  });
  const running = ALL.map((hear) => {
    const { on, tick } = hear(world, cues, spill);
    for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);
    return tick;
  }).filter(Boolean);
  return () => { for (const tick of running) tick(); };
}
