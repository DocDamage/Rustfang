import { BODY, L, R, hand, tool } from '../pose.js';
import { idle, mix, round, sway } from '../moves.js';
import { LATER } from '../jobs/common.js';
import { during, groove, hit, salutes, swings } from './common.js';

// The top of the sampler pads in the prop's own coordinates.
export const PAD_LEVEL = 1.017;
const PAD_ORIGIN = [.10, .02];
const PAD_SPACING = .052;

function pad(q) {
  const stroke = hit(q, .5);
  const [col,row] = [[0,0],[1,0],[2,1],[0,1],[1,1],[2,0],[3,1],[1,0]][Math.round(q.beat*2)%8];
  return [PAD_ORIGIN[0]+(col-1.5)*PAD_SPACING,
    PAD_LEVEL+.103*Math.max(0,(.84-stroke)/.84),PAD_ORIGIN[1]+(row-1.5)*PAD_SPACING];
}

export const MILE_MARKER = {
  stage(p,q) {
    groove(p,q,1,.28);
    const prepare = 1 - during(q,3.55,15.92);
    const exitCue = during(q,8.1,12.25);
    const finish = during(q,12.15,15.45);
    const accent = hit(q), swing = swings(q,4);
    p.aside = (p.aside-.30*exitCue+.10*finish)*(1-prepare);
    p.ahead = .15*exitCue+.11*finish;
    p.drop = (p.drop*.49+.025*accent)*(1-.52*prepare);
    p.turn = p.turn*.40+.34*prepare-.22*exitCue;
    p.lean = .23*prepare+.047*accent-.057*exitCue;
    p.sway *= .45;
    p.twist *= .45;
    p.look = .06*prepare-.20*exitCue+.14*swing*(1-prepare);
    p.nod = .16*prepare+.104*accent-.082*exitCue;
    for (const foot of p.feet) {
      foot.y *= .34+.37*exitCue;
      foot.z *= .39+.21*exitCue;
    }

    // Inches away from the edge of the sampler, the wrist leads the strike.
    // Correct the deck's local position for root travel and keep it on its floor mark.
    const size = (1.86/862)*(870-189)/1.36;
    const far = .374-p.aside/size, depth = .367-p.ahead/size;
    const c = Math.cos(p.turn), s = Math.sin(p.turn);
    const rig = tool(p,'mile-rig',BODY,0,-p.turn,0,far*c-depth*s,-p.rise/size,far*s+depth*c);
    const tap = pad(q);
    const x = rig.x+tap[0]*c-tap[2]*s;
    const z = rig.z+tap[0]*s+tap[2]*c;
    const throwOut = .32+.17*exitCue;
    const chop = swings(q,2);
    const verse = [.303+.132*chop+.104*exitCue,1.30+.225*exitCue+.125*accent-.084*finish-p.drop,
      throwOut+.13*accent];
    hand(p,L,mix(verse[0],x-.010,prepare),mix(verse[1],tap[1]+.095,prepare),
      mix(verse[2],z-.092,prepare),.38,-.55);
    if(prepare>.83) {
      rig.pick = tap;
      rig.pickBy = L;
    }
    const pitch = -.60-.16*prepare;
    hand(p,R,-.066+.034*prepare-.045*exitCue,1.437-p.drop-.051*prepare+.021*swing,
      .185+.078*prepare+.016*accent,.17,-.44);
    tool(p,'mile-mic',R,pitch,.20*exitCue,.13*exitCue);
    if(prepare<.12)salutes(p,q);
  },
  work(p,t) {
    // On one arm like a tray, with the other hand for the drums.
    idle(p,t);
    const beat = t*88/60;
    const kick = Math.max(0, Math.cos(beat*Math.PI*2))**3;
    const hat = Math.max(0, Math.cos(beat*Math.PI*4))**3;
    const far = LATER(round(t,11));
    hand(p,L,.12,1.1,.34,.1);
    tool(p,'mile-sampler',BODY,.2,0,0,.02,1.13,.4);
    hand(p,R,-.1+Math.floor(beat%4)*.045,1.21+(1-hat)*.07,.42,.35);
    p.drop = .03+kick*.03;
    Object.assign(p,{nod:mix(.34,.04,far)+kick*.12,look:mix(0,sway(t,5)*.5,far),sway:sway(beat,4)*.05});
  },
  walk(p,t,beat) {
    hand(p,L,.28,.98,.1);
    tool(p,'mile-record',L,0,1.45,.1,.03,.08);
    Object.assign(p,{nod:.1+Math.sin(beat*2)*.07,sway:Math.cos(beat)*.07});
  },
};
