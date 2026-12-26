import { CAR_MOVES } from '../../config/car-moves.js';
import { SUPERS } from '../../config/supers.js';
import { fly, strikeWith } from '../flyers.js';

const spike = { ...CAR_MOVES.blacktop.back.spike, shot: true, kind: 'spike' };
const hot = { ...SUPERS.lick, shot: true, light: true, kind: 'smoke' };

export function rearSpike(s, dt, world) {
  const wall = fly(s, dt, world);
  if (strikeWith(s, spike, spike.radius, world) || wall || s.hits.length) s.life = 0;
}

export function lick(s, dt, world) {
  strikeWith(s, hot, hot.radius, world);
}
