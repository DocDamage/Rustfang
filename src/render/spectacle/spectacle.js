// Puts every fighter's own big things on screen: what they send flying, and what appears around them while an ultimate
// runs. The models and what to do with them are in the files next to this one.
import { Group } from 'three';
import { lerp } from '../../core/maths.js';
import { createDrawer } from './draw.js';
import { SPECTACLE_COLORS } from './palette.js';
import * as gallows from './gallows.js';
import * as greasetrap from './greasetrap.js';
import * as guttermaw from './guttermaw.js';
import * as pallbearer from './pallbearer.js';
import * as sawtooth from './sawtooth.js';
import * as warbringer from './warbringer.js';
import * as blacktop from './blacktop.js';
import * as skidrift from './skidrift.js';
import * as tombhaul from './tombhaul.js';
import * as machwraith from './machwraith.js';
import * as skyreaver from './skyreaver.js';

const CASTS = [sawtooth, pallbearer, gallows, guttermaw, greasetrap, tombhaul, skidrift,
  skyreaver,
  blacktop,
  machwraith,
  warbringer];
const join = (name) => Object.assign({}, ...CASTS.map((cast) => cast[name] ?? {}));

const MODELS = join('MODELS');
const FLYERS = join('FLYERS');
const ACTS = join('ACTS'); // by super or ultimate
const HABITS = CASTS.map((cast) => cast.habit).filter(Boolean); // drawn all the time
const EXTRAS = CASTS.map((cast) => cast.extra).filter(Boolean); // these keep track of something themselves

export function createSpectacle(root, world, material, skins) {
  const group = new Group();
  root.add(group);
  const draw = createDrawer(group, MODELS, SPECTACLE_COLORS, material, skins);
  const at = { x: 0, y: 0, z: 0, yaw: 0, now: 0, dt: 0, alpha: 0, eyeYaw: 0, view: null, world };
  const extras = EXTRAS.map((begin) => begin(world));
  let warmed = 0;

  return {
    /** Builds one more model. Returns false once there are none left. */
    warm() {
      if (warmed >= draw.names.length) return false;
      draw.warm(draw.names[warmed++]);
      return true;
    },
    update(alpha, now, views, eye) {
      draw.begin();
      for (const s of world.flyers) if (s.life > 0) FLYERS[s.kind]?.(s, draw, alpha, now);
      Object.assign(at, { dt: Math.min(0.1, Math.max(0, now - at.now)), now, alpha });
      for (const view of views) {
        const { fighter: f, motion } = view;
        Object.assign(at, { x: motion.x, y: motion.y, z: motion.z, yaw: motion.yaw, view,
          eyeYaw: Math.atan2(eye.x - motion.x, eye.z - motion.z) });
        if (f.alive) ACTS[f.super.on]?.(f, draw, at);
        for (const habit of HABITS) habit(f, draw, at);
      }
      for (const extra of extras) extra(draw, at);
      draw.end();
    },
  };
}

/** Where something the simulation moves is drawn between two ticks. */
export const between = (s, axis, alpha) => lerp(s[`p${axis}`], s[axis], alpha);
