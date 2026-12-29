// Brings every effect together. Each file next to this one listens for its own simulation events.
import { Vector3 } from 'three';
import { EFFECTS, SHAKE } from '../config/effects.js';
import { GESTURES } from '../config/gestures.js';
import { BOT } from '../core/fighter.js';
import { createArenaEffects } from './arena-effects.js';
import { createArmsEffects } from './arms-effects.js';
import { createBackdrops } from './backdrops.js';
import { createBlowEffects } from './blow-effects.js';
import { createBoutEffects } from './bout-effects.js';
import { createClashEffects } from './clash-effects.js';
import { createClutterEffects } from './clutter-effects.js';
import { createCrowdEffects } from './crowd-effects.js';
import { createDriverMuzzleBursts } from './driver-muzzle-bursts.js';
import { createFeel } from './feel.js';
import { createFinishEffects } from './finish-effects.js';
import { createFlames } from './flames.js';
import { createGore } from './gore.js';
import { createGrabEffects } from './grab-effects.js';
import { createImpactEffects } from './impact-effects.js';
import { tuneImpacts } from './intensity.js';
import { createKit } from './kit.js';
import { createMoveEffects } from './move-effects.js';
import { createPartsEffects } from './parts-effects.js';
import { createRings } from './rings.js';
import { createRosterEffects } from './roster/roster.js';
import { createRuinEffects } from './ruin-effects.js';
import { createShapeEffects } from './shape-effects.js';
import { createSinkingEffects } from './sinking-effects.js';
import { createSkids } from './skids.js';
import { createTeethEffects } from './teeth-effects.js';
import { createTrails } from './trails.js';
import { createTravelEffects } from './travel-effects.js';
import { createUltimateEffects } from './ultimate-effects.js';
import { createWearEffects } from './wear-effects.js';
import { createWords } from './words.js';

const spot = new Vector3();

/** `cast` holds everyone's pictures, and `scenery` knows which walls can be seen through. */
export function createEffects({ scene, page }, world, { cast, rig, rumble, options, scenery, getLocal }) {
  const kit = createKit(scene);
  const rings = createRings(scene);
  const words = createWords(scene);
  tuneImpacts(options, kit, rings, words);
  const flames = createFlames(scene);
  const muzzleBursts = createDriverMuzzleBursts(scene,world.events);
  const backdrops = createBackdrops(kit);
  const gore = createGore(scene, world, kit, { viewOf: cast.viewOf, options, isThin: scenery.isThin });
  const out = { options, rings, words, backdrops, gore, muzzleBursts, feel: createFeel(world, rig, rumble, getLocal) };
  createBlowEffects(world, kit, out, cast.viewOf);
  createArenaEffects(world, kit, out, cast.viewOf);
  createBoutEffects(world, kit, out, cast.viewOf);
  const moveTrail = createMoveEffects(world, kit, out, cast.viewOf);
  const armsTrail = createArmsEffects(world, kit, out, cast.viewOf);
  const ruinTrail = createRuinEffects(world, kit, out);
  const thrownTrail = createTravelEffects(world, kit, out);
  const clutter = createClutterEffects(world, kit, out);
  const burning = createFinishEffects(world, kit, out, cast.viewOf);
  const ultimates = createUltimateEffects(world, kit, out, cast.viewOf);
  const roster = createRosterEffects(world, kit, out, cast.viewOf);
  const clashSparks = createClashEffects(world, kit, out);
  const heldTrail = createGrabEffects(world, kit, out, cast.viewOf);
  const skids = createSkids(scene);
  const trail = createTrails(kit, gore, skids, moveTrail);
  const crowd = createCrowdEffects(world, kit, out);
  const sinking = createSinkingEffects(world, kit, out, skids);
  const parts = createPartsEffects(world, kit, out, cast.viewOf);
  createWearEffects(world, kit, cast.viewOf);
  const shapes = createShapeEffects(world, out, cast.viewOf);
  const teeth = createTeethEffects(scene, world, kit, out, cast.viewOf);
  const impact = createImpactEffects(world, page, out.feel, options);

  function onHold(f, hand) {
    cast.viewOf(f).handAt(hand, spot);
    kit.chunks(2, spot.x, spot.y, spot.z, EFFECTS.scrap, 4, 0);
    kit.dust(1, spot.x, spot.y, spot.z, 2, 0.8);
    out.feel.own(f, 0, 'hold');
    world.events.emit('hold', { f, x: spot.x, y: spot.y, z: spot.z });
  }

  /** Rubble flies off a machine that is shaking itself. */
  function onShake(view) {
    for (let i = 0; i < 9; i++) {
      view.spot(kit.rng.range(-1.2, 1.2), kit.rng.range(1.6, 4.4), kit.rng.range(-0.8, 0.8), spot);
      kit.chunks(1, spot.x, spot.y, spot.z, EFFECTS.rubble, 7, view.motion.y);
      kit.dust(1, spot.x, spot.y, spot.z, 4, 1);
    }
    out.feel.own(view.fighter, 0, 'hold');
    world.events.emit('shake', view.fighter);
  }

  /** A roar is felt: rings of air, and dust off the street. */
  world.events.on('horn', (f) => {
    const { x, y, z } = f.body;
    if (f.form === BOT) {
      for (let i = 0; i < 3; i++) rings.ring(x, y + 4.2, z, 0, 1, 0, 5 + i * 3, 0.3 + i * 0.12, EFFECTS.cool);
      kit.dust(8, x, y, z, 7, 1);
      out.feel.own(f, SHAKE.stick, 'hold');
    } else out.feel.own(f, 0, 'hold');
  });

  for (const name of ['breach', 'punch']) {
    world.events.on(name, ({ x, y, z }) => {
      for (const view of cast.views) {
        const { x: fx, y: fy, z: fz } = view.motion;
        if (Math.hypot(fx - x, fy + 1.5 - y, fz - z) < GESTURES.dustReach) view.dust();
      }
    });
  }
  world.events.on('crushed', (f) => cast.viewOf(f)?.dust());

  return {
    rings, impact, showcase: shapes.showcase,
    watchFurniture: clutter.watch,
    /** Follows whoever is on stage now. */
    follow() {
      for (const view of cast.views) Object.assign(view, { onHold, onShake });
      flames.follow(cast.views);
    },
    update(dt, now, camera) {
      for (const view of cast.views) trail(view, dt);
      armsTrail(dt);
      muzzleBursts.update(dt,options.flashes!==false);
      ruinTrail(dt);
      thrownTrail();
      if (dt > 0) {
        clashSparks();
        burning(dt);
        ultimates(dt);
        roster(dt);
        sinking(dt);
        crowd(dt);
        parts(dt);
      }
      shapes.update();
      clutter.spray();
      heldTrail(dt);
      flames.update(dt, now);
      kit.update(dt, camera);
      gore.update(dt, camera);
      teeth(dt, camera);
      backdrops.update(dt);
      rings.update(dt, camera);
      words.update(dt, camera);
    },
  };
}
