// Stage layouts are authored, immutable at runtime, and separate from user-editable stunt layouts.
import { ARENA } from '../config/arena.js';
import { buildArena } from '../arena/build.js';
import { GILDED } from './gilded.js';
import { THE_MARGIN } from './the-margin.js';
import { TIMBERFALL } from './timberfall.js';
import { UNPAID_VAULT } from './unpaid-vault.js';

export const STAGES = [TIMBERFALL, GILDED, UNPAID_VAULT, THE_MARGIN];
export const stageNames = () => STAGES.map(stage => stage.name);
export const findStage = name => STAGES.find(stage => stage.name === name || stage.id === name);
export function stagePlan(stage) {
  const plan = buildArena(stage, { ...ARENA, reach: stage.reach });
  plan.stage = { id: stage.id, theme: stage.theme, reach: stage.reach };
  plan.plan = { starts: stage.starts.map(row => [...row]) };
  plan.homes = [1, 3, 5].map(i => {
    const [x, z, yaw] = stage.starts[i];
    return { x, y: 0, z, yaw, spar: i === 3 ? 'swing' : '' };
  });
  plan.pickups = stage.pickups.map(row => [...row]);
  plan.props = stage.props.map(item => ({ ...item }));
  plan.parts.forEach((part, index) => { part.style = stage.pieces[index].style; });
  return plan;
}
