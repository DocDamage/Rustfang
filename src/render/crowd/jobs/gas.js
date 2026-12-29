import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { kneel, mix, round, track } from '../moves.js';

export const VALVE_PERIOD = 1.9;
export const VALVE_SEAT = .45;
export const WRENCH_MARK = .30;
const valveDepth = .58;
const stroke = track(0,0,.49,1,.73,1,1,0);

/** Brace the riser and keep the wrench jaws on the ferrule through the turn and reset. */
export function gasValve(p, t) {
  const phase = round(t,VALVE_PERIOD);
  const a = mix(-.53,.72,stroke(phase));
  kneel(p);
  p.drop = .486;
  p.ankleL = 0;
  p.ankleR = .34;
  step(p,L,.035,0,.285);
  step(p,R,-.026,.062,-.39);
  Object.assign(p,{lean:.51,nod:.27,twist:a*.18,sway:a*.031,look:a*.21});
  const x = -Math.sin(a)*WRENCH_MARK;
  const z = valveDepth-Math.cos(a)*WRENCH_MARK;
  hand(p,L,.053,.615,valveDepth-.009,.22,.1);
  hand(p,R,x,VALVE_SEAT,z,.27,-.18);
  along(p,'wrench',0,VALVE_SEAT,valveDepth,x,VALVE_SEAT,z,.90).wrenchGrip = WRENCH_MARK;
  tool(p,'riser',BODY,0,0,0,0,0,valveDepth);
}

export function carryGasWrench(p) {
  tool(p,'wrench',R,2.80,0,-.17).wrenchGrip = WRENCH_MARK;
}
