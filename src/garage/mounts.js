// Where each fighter wears its parts.
import { GALLOWS } from './mounts/gallows.js';
import { GREASETRAP } from './mounts/greasetrap.js';
import { GUTTERMAW } from './mounts/guttermaw.js';
import { HELLBLOCK } from './mounts/hellblock.js';
import { PALLBEARER } from './mounts/pallbearer.js';
import { SAWTOOTH } from './mounts/sawtooth.js';
import { WARBRINGER } from './mounts/warbringer.js';
import { MACHWRAITH } from './mounts/machwraith.js';
import { BLACKTOP } from './mounts/blacktop.js';
import { SKYREAVER } from './mounts/skyreaver.js';
import { SKIDRIFT } from './mounts/skidrift.js';
import { TOMBHAUL } from './mounts/tombhaul.js';

import { MOUNTS as M0 } from './mounts/earthmover.js';
import { MOUNTS as M1 } from './mounts/railreaper.js';
import { MOUNTS as M2 } from './mounts/frostbite.js';
import { MOUNTS as M3 } from './mounts/backdraft.js';
import { MOUNTS as M4 } from './mounts/skyhook.js';
import { MOUNTS as M5 } from './mounts/undertow.js';
import { MOUNTS as M6 } from './mounts/lowblow.js';
import { MOUNTS as M7 } from './mounts/graveworm.js';
import { MOUNTS as M8 } from './mounts/iron-tithe.js';
import { MOUNTS as M9 } from './mounts/prismwrit.js';

import { MOUNTS as TILL } from './mounts/till.js';
import { MOUNTS as PUNCHLINE } from './mounts/punchline.js';
import { MOUNTS as HIGHWIRE } from './mounts/highwire.js';
import { NIGHTMARE_MOUNTS } from './mounts/nightmares.js';

export const MOUNTS = {
  ...NIGHTMARE_MOUNTS,
  punchline: PUNCHLINE,
  highwire: HIGHWIRE,
  till: TILL,
  'earthmover': M0,
  'railreaper': M1,
  'frostbite': M2,
  'backdraft': M3,
  'skyhook': M4,
  'undertow': M5,
  'lowblow': M6,
  'graveworm': M7,
  'iron-tithe': M8,
  'prismwrit': M9,
  hellblock: HELLBLOCK, sawtooth: SAWTOOTH, pallbearer: PALLBEARER, gallows: GALLOWS, guttermaw: GUTTERMAW,
  greasetrap: GREASETRAP, tombhaul: TOMBHAUL, skidrift: SKIDRIFT,
  skyreaver: SKYREAVER,
  blacktop: BLACKTOP,
  machwraith: MACHWRAITH,
  warbringer: WARBRINGER,
};
