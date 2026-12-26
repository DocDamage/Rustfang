// Match restrictions live on the bout. Practice, Story and the showroom keep the original hybrid rules.
import { raceMode } from '../config/spectacle.js';
import { ACT } from './input/actions.js';
import { BOT, CAR, shapeBody } from './fighter.js';

export const FORM_RULES = { hybrid: 'Hybrid', robot: 'Robots only', car: 'Vehicles only', race: 'Racing only' };
export const allowedForms = (mode) => Object.keys(FORM_RULES).filter((id) => id !== 'race' || raceMode(mode));
export function chooseRule(mode, rule) {
  return allowedForms(mode).includes(rule) ? rule : 'hybrid';
}

export function applyForm(f, bout) {
  if (!bout?.rule || bout.rule === 'hybrid') return;
  f.form = bout.rule === 'robot' ? BOT : CAR;
  f.flip.p = f.prev.p = f.form === BOT ? 1 : 0;
  shapeBody(f);
}

const DRIVE = ACT.handbrake | ACT.lookBack | ACT.jump | ACT.boost | ACT.horn | ACT.radio | ACT.pause | ACT.board;
export function racingInput(cmd) {
  return { ...cmd, pressed: cmd.pressed & DRIVE, held: cmd.held & DRIVE, released: cmd.released & DRIVE };
}
