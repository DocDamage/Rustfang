// Every super: which form it belongs to, how it starts, and what it does each tick.
import { BOT, CAR } from '../core/fighter.js';
import { startCasket, tickCasket } from './casket.js';
import { startNitro, tickNitro } from './nitro.js';
import { startRush, tickRush } from './rush.js';
import { startReaping, tickReaping } from './reaping.js';
import { startCyclone, tickCyclone } from './cyclone.js';
import { startRepo, tickRepo } from './repo.js';
import { startCooker, tickCooker } from './cooker.js';
import { startGreasefire, tickGreasefire } from './greasefire.js';
import { startReturns, tickReturns } from './returns.js';
import { startRipper, tickRipper } from './ripper.js';
import { startVortex, tickVortex } from './vortex.js';
import { barrage, suppression } from './warbringer.js';
import conscript from '../crowd/meat/conscript.js';
import landmine from './flyers/landmine.js';
import siegeShell from './flyers/siegeShell.js';
import { heavyRound, podRocket } from './flyers/ordnance.js';
import { startMadness, tickMadness } from './madness.js';
import { startTurbine, tickTurbine } from './turbine.js';
import nonstop from '../crowd/meat/nonstop.js';
import machDart from './flyers/machDart.js';
import { boulevard, eightcount } from './blacktop.js';
import spitfire from '../crowd/meat/spitfire.js';
import { lick, rearSpike } from './flyers/coupe.js';
import { startPinwizard, tickPinwizard } from './pinwizard.js';
import { startHighway, tickHighway } from './highway.js';
import { startSixFeet, tickSixFeet } from './sixfeet.js';
import { startThousandOne, tickThousandOne } from './thousandone.js';
import { startWhirl, tickWhirl } from './whirl.js';
import { startFuneral, tickFuneral } from './sky/funeral.js';
import { startFallingStar, tickFallingStar } from './sky/falling-star.js';
import casket from './flyers/casket.js';
import cortege from './flyers/cortege.js';
import ghost from './flyers/ghost.js';
import cooker from './flyers/cooker.js';
import dish from './flyers/dish.js';
import saw from './flyers/saw.js';
import skull from './flyers/skull.js';
import skyBolt from './flyers/skyBolt.js';
import skyMark from './flyers/skyMark.js';
import skyMicro from './flyers/skyMicro.js';
import trash from './flyers/trash.js';
import trashBall from './flyers/trashBall.js';
import body from '../crowd/meat/body.js';
import skydiver from '../crowd/meat/skydiver.js';
import sling from '../crowd/meat/sling.js';
import snack from '../crowd/meat/snack.js';
import tomb from '../crowd/meat/tomb.js';
import roundtrip from '../crowd/meat/roundtrip.js';
import tyre from '../crowd/meat/tyre.js';

import { TOUR_SUPER_MOVES } from './tour.js';

export const SUPER_MOVES = {
  ...TOUR_SUPER_MOVES,
  nitro: { form: CAR, start: startNitro, tick: tickNitro },
  rush: { form: BOT, start: startRush, tick: tickRush },
  ripper: { form: CAR, start: startRipper, tick: tickRipper },
  cyclone: { form: BOT, start: startCyclone, tick: tickCyclone },
  casket: { form: CAR, start: startCasket, tick: tickCasket },
  reaping: { form: BOT, start: startReaping, tick: tickReaping },
  repo: { form: CAR, start: startRepo, tick: tickRepo },
  whirl: { form: BOT, start: startWhirl, tick: tickWhirl },
  returns: { form: CAR, start: startReturns, tick: tickReturns },
  vortex: { form: BOT, start: startVortex, tick: tickVortex },
  cooker: { form: CAR, start: startCooker, tick: tickCooker },
  greasefire: { form: BOT, start: startGreasefire, tick: tickGreasefire },
  boulevard: { form: CAR, ...boulevard },
  eightcount: { form: BOT, ...eightcount },
  mach_madness: { form: CAR, start: startMadness, tick: tickMadness },
  twin_turbine: { form: BOT, start: startTurbine, tick: tickTurbine },
  barrage: { form: CAR, ...barrage },
  suppression: { form: BOT, ...suppression },
  highway: { form: CAR, start: startHighway, tick: tickHighway },
  sixfeet: { form: BOT, start: startSixFeet, tick: tickSixFeet },
  pinwizard: { form: CAR, start: startPinwizard, tick: tickPinwizard },
  thousandone: { form: BOT, start: startThousandOne, tick: tickThousandOne },
  funeral: { form: CAR, start: startFuneral, tick: tickFuneral },
  fallingstar: { form: BOT, start: startFallingStar, tick: tickFallingStar },
};

export const FLYERS = { saw, casket, ghost, cortege, trash, trashBall, cooker, dish, body, sling, snack, tomb, skull,
  tyre, roundtrip, skyBolt, skyMark, skyMicro, skydiver,
  spitfire, lick, rearSpike,
  nonstop, machDart,
  conscript, landmine, siegeShell, heavyRound, podRocket };
