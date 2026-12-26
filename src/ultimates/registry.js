// Every ultimate: its form, how it starts, what it does during the warning, and what it does after.
import { BOT, CAR } from '../core/fighter.js';
import { opzero, firingline } from './warbringer.js';
import { lastlap, lastcount } from './blacktop.js';
import { runBuzzsaw, startBuzzsaw, windBuzzsaw } from './buzzsaw.js';
import { runDinner, startDinner, windDinner } from './dinner.js';
import { runSpecial, startSpecial, windSpecial } from './special.js';
import { runCleaning, startCleaning, windCleaning } from './cleaning.js';
import { redlineDive, redlineRun } from './redline.js';
import { runCrawl, startCrawl, windCrawl } from './crawl.js';
import { runCrusher, startCrusher, windCrusher } from './crusher.js';
import { runCuts, startCuts, windCuts } from './cuts.js';
import { runGrave, startGrave, windGrave } from './grave.js';
import { runImpound, startImpound, windImpound } from './impound.js';
import { runJudgement, startJudgement, windJudgement } from './judgement.js';
import { runProcession, startProcession, windProcession } from './procession.js';
import { runProtocol, startProtocol, windProtocol } from './protocol.js';
import { runRound, startRound, windRound } from './round.js';
import { runSkidchain, startSkidchain, windSkidchain } from './skidchain.js';
import { runSkidlanes, startSkidlanes, windSkidlanes } from './skidlanes.js';
import { runWrecking, startWrecking, windWrecking } from './wrecking.js';
import { runSwallow, startSwallow, windSwallow } from './swallow.js';
import { runWheels, startWheels, windWheels } from './wheels.js';

import { TOUR_ULTIMATE_MOVES } from '../supers/tour.js';

export const ULTIMATE_MOVES = {
  ...TOUR_ULTIMATE_MOVES,
  wheels: { form: CAR, start: startWheels, wind: windWheels, run: runWheels },
  round: { form: BOT, start: startRound, wind: windRound, run: runRound },
  buzzsaw: { form: CAR, start: startBuzzsaw, wind: windBuzzsaw, run: runBuzzsaw },
  cuts: { form: BOT, start: startCuts, wind: windCuts, run: runCuts },
  procession: { form: CAR, start: startProcession, wind: windProcession, run: runProcession },
  grave: { form: BOT, start: startGrave, wind: windGrave, run: runGrave },
  impound: { form: CAR, start: startImpound, wind: windImpound, run: runImpound },
  wrecking: { form: BOT, start: startWrecking, wind: windWrecking, run: runWrecking },
  cleaning: { form: CAR, start: startCleaning, wind: windCleaning, run: runCleaning },
  swallow: { form: BOT, start: startSwallow, wind: windSwallow, run: runSwallow },
  dinner: { form: CAR, start: startDinner, wind: windDinner, run: runDinner },
  special: { form: BOT, start: startSpecial, wind: windSpecial, run: runSpecial },
  redline_run: { form: CAR, ...redlineRun },
  redline_dive: { form: BOT, ...redlineDive },
  crusher: { form: CAR, start: startCrusher, wind: windCrusher, run: runCrusher },
  crawl: { form: BOT, start: startCrawl, wind: windCrawl, run: runCrawl },
  skidlanes: { form: CAR, start: startSkidlanes, wind: windSkidlanes, run: runSkidlanes },
  skidchain: { form: BOT, start: startSkidchain, wind: windSkidchain, run: runSkidchain },
  protocol: { form: CAR, start: startProtocol, wind: windProtocol, run: runProtocol },
  judgement: { form: BOT, start: startJudgement, wind: windJudgement, run: runJudgement },
  lastlap: { form: CAR, ...lastlap },
  lastcount: { form: BOT, ...lastcount },
  opzero: { form: CAR, ...opzero },
  firingline: { form: BOT, ...firingline },
};
