// The Webster solo. The fixed vocoder stays in reach during the filter break.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, mix, round } from '../moves.js';
import { FIRST, LATER, between, folded } from '../jobs/common.js';
import { busk, during, groove, hit, stays, swings } from './common.js';

export const FOG_MOUTH = [0, 1.513, .071];
export const FOG_MIC_SOCKET = [0, -.079, 0];
export const FOG_VOCODER_SOCKET = [-.178, 1.003, -.118];
const WARP = [8, 13];

export const fogWarp = q => during(q, ...WARP);

export const fogIndex = {
  stage(p, q) {
    groove(p, q, -1, .48);
    p.turn *= .72;
    p.aside *= .29;
    const warp = fogWarp(q);
    const burst = during(q, 13.35, 16);
    const phrase = Math.PI * (q.beat % 16) / 8;
    p.lean = mix(.143, -.10, burst) + .052*warp + .033*Math.sin(phrase);
    p.nod = .12 + .17*hit(q) - .29*burst;
    p.look += .096 * Math.cos(phrase) + .033 * Math.sin(2*phrase);
    p.tilt = Math.tanh(4*swings(q,1))*.104;
    p.twist += p.tilt*.64;
    p.ankleL = Math.min(.24,p.feet[L].y*1.32);
    p.ankleR = Math.min(.24,p.feet[R].y*1.32);

    const rig = stays(p, 'fog-rig', .421, .405);
    const knob = .09*Math.tanh(4*swings(q,2));
    const control = [knob, 1.053, .05];
    const c = Math.cos(p.turn), s = Math.sin(p.turn);
    const knobX = rig.x + c*control[0] - s*control[2];
    const knobZ = rig.z + s*control[0] + c*control[2];
    const tap = hit(q, .5);
    const breath = .03+.055*(1-tap);
    const gesture = swings(q, 2);
    hand(p, L, mix(.36+.11*gesture, knobX-.046, warp),
      mix(mix(1.27+.135*hit(q),1.78,burst),rig.y+control[1]+breath,warp),
      mix(.31+.09*gesture,knobZ-.048,warp),.39,.19);
    if (warp > .48) {
      rig.pick = control;
      rig.pickBy = L;
    }

    const micY = 1.307 - p.drop - .11*p.lean + .025*burst;
    hand(p, R, -.082, micY, .237+.27*p.lean,.12,.34);
    // Aim from the solved grip toward the posed mouth in createProps.
    Object.assign(tool(p, 'fog-mic', R), { aimed:true, tx:0, ty:FOG_MOUTH[1], tz:FOG_MOUTH[2] });
    along(p, 'fog-cord', 0, micY-.08, .22, rig.x, 1, rig.z);
  },
  work(p, t) {
    const q = busk(t, 74, ['tick','tick','tick','tick']);
    const u = round(t, 12);
    const [listen, speak] = [FIRST(u), LATER(u)];
    brace(p, .04, .06, .05);
    tool(p, 'fog-vocoder', BODY, .35, 0, 0, .16, 1.02, .34);
    hand(p, L, .14+swings(q,4)*.05, 1.13, .4, .3);
    between(p, R, speak, [-.42,1.44,.4], [-.06,1.35,.24], .1);
    if (listen < .05 && speak < .05) hand(p, R, -.2,1.16,.36,.3);
    tool(p, 'fog-mic', R, mix(1.2,-.3,speak));
    const { x,y,z } = p.hands[R];
    along(p, 'fog-cord',x,y-.07,z,.04,1.05,.38);
    Object.assign(p,{ nod:mix(.3,.12,listen), tilt:-.2*listen+swings(q,1)*.05*speak,
      look:-.4*listen, lean:.1*speak });
  },
  walk(p) {
    folded(p);
    hand(p,L,.22,.98,.2);
    tool(p,'fog-vocoder',BODY,0,0,1.5,.36,.98,.06).size=.8;
    hand(p,R,-.26,.94,.12);
    tool(p,'fog-mic',R,2.6);
    p.nod=.16;
  },
};
