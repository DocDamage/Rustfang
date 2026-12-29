import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, mix, round, track } from '../moves.js';

const haulHeight = track(0,1.29,.52,.96,.58,.96,.99,1.29,1,1.29);
const release = track(0,0,.535,0,.70,1,.99,0,1,0);
const baseHeight = .03, topHeight = 1.44;
const baseDepth = .56, topDepth = .342;

/** Pull down the fixed line, then reach back from the side as the other hand takes it. */
export function sewerHaul(p,t) {
  const phase = round(t,1.5);
  brace(p,.14,.105,.075);
  const reach = Math.cos(phase*Math.PI*2);
  Object.assign(p,{lean:.29,nod:.30+reach*.05,sway:reach*.057,twist:-reach*.075});
  const line = along(p,'line',0,baseHeight,baseDepth,0,topHeight,topDepth);
  line.haul = [L,R].map(side=>{
    const half = (phase+side*.5)%1;
    const height = haulHeight(half);
    const away = release(half);
    const z = mix(baseDepth,topDepth,(height-baseHeight)/(topHeight-baseHeight));
    hand(p,side,(side===L?1:-1)*away*.136,height,z+away*.027,.22,-.59);
    return half<=.535 || half>=.99;
  });
  tool(p,'cover',BODY,0,.23,0,.44,0,.69);
}
