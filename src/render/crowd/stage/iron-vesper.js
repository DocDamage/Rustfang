// Iron Vesper: evensong, at a hundred and twenty decibels.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, glides, groove, hit, neck, salutes, stays, swings } from './common.js';
import { seated } from './drums.js';

// Local head and cymbal centers on the two-kick Iron Vesper kit.
export const ASH_KIT = {
  snare: [.44,.861,-.12], high: [.18,.951,.10], low: [-.18,.951,.10],
  floor: [-.50,.836,-.08], hat: [.78,.96,-.22], crash: [-.62,1.33,.12],
  ride: [.66,1.23,.10],
};
const KIT_FORWARD = .60;

function ashHit(p, side, [x,y,z], stroke) {
  const s = side === L ? 1 : -1;
  const lift = y > 1.16 ? .067 : .134;
  const inward = s * .052;
  const reach = Math.sqrt(.365**2-lift**2-inward**2);
  const recovery = 1-stroke;
  const forward = KIT_FORWARD+z;
  hand(p,side,x-inward,y+.012+lift+.123*recovery,forward-reach+.035*recovery,.36);
  const stick = along(p,'iron-stick',0,0,0,x,y+.012+.25*recovery,forward-.093*recovery);
  stick.by = side;
}

function morgaGuitar(p, placement, solo) {
  const size = .85;
  neck(p,'iron-guitar',{...placement,size,along:-.05,fretGrip:true,off:0});
  const guitar = p.tools[p.count-1];
  guitar.left /= size;
  guitar.ry = -.72;
  p.hands[L].z += .039;
  const {x,y,z} = p.hands[R];
  // Bring the wrist out over the guitar's wing. The wrist backtracks as the solo steepens the neck.
  hand(p,R,x-.095+.04*solo,y-.050-.053*solo,z+.233+.192*solo,.724,1.919);
  if (!placement.off) guitar.pick = [placement.pick/size,-.047,.052];
  return guitar;
}

export const IRON_VESPER = {
  // Sings it like a hymn, and then takes the roof off it.
  'mu-iron-morga': {
    stage(p, q) {
      groove(p, q, 1, 0.35);
      p.turn = Math.abs(p.turn) > 1 ? 0 : p.turn*.34;
      p.aside *= 0.15;
      glides(p);
      const [solo, amen] = [during(q, 5, 11), during(q, 12.5, 16)];
      stays(p,'iron-stand',.046,.225);
      morgaGuitar(p,{up:mix(.39+swings(q,8)*.06,.93,solo),at:[-.12,1.018+solo*.042,.30],
        far:.57-solo*swings(q,1,0,.16),pick:swings(q,.5)*.023,off:amen>.10},solo);
      if (amen > 0.05) {
        const from = p.hands[R];
        hand(p, R, mix(from.x, -0.4, amen), mix(from.y, 1.86, amen), mix(from.z, 0.16, amen), 0.3);
      }
      Object.assign(p,{nod:mix(.035,.17+hit(q)*.22,solo)-amen*.091,
        lean:mix(.12,-.11,Math.max(solo,amen)),tilt:swings(q,8)*.074});
      salutes(p, q, R);
    },
    work(p, t) {
      const q = busk(t, 66, ['sway', 'sway', 'sway', 'sway']);
      const high = during(q, 9, 15);
      brace(p, 0.01, 0.02, 0.05);
      morgaGuitar(p,{up:mix(.48,.94,high),at:[-.12,1.04,.31],far:.58-swings(q,4,0,.16),
        pick:swings(q,.5)*.023},high);
      Object.assign(p, { nod: mix(0.18, -0.26, high), lean: mix(0.08, -0.18, high), sway: swings(q, 8) * 0.08,
        look: swings(q, 16) * 0.2 });
    },
    walk(p, t, beat) {
      // Neck up in front, like something carried down an aisle.
      hand(p, R, -0.1, 0.98, 0.34, 0.3);
      hand(p, L, 0.05, 1.32, 0.34, 0.4);
      along(p, 'iron-guitar', -0.03, 0.96, 0.3, 0.02, 1.9, 0.38);
      Object.assign(p, { sway: Math.cos(beat) * 0.03, nod: -0.08 });
    },
  },
  // Cairn keeps the bass low through the head circles.
  'mu-iron-cairn': {
    stage(p, q) {
      groove(p, q, -1, 0.2);
      if (Math.abs(p.turn) > 1) p.turn = 0;
      p.aside *= 0.25;
      p.drop = 0.02 + p.drop * 0.3;
      const [mill, a] = [during(q, 6, 15), (q.beat / 2) * TAU];
      cairnBass(p,{at:[-.15,.91,.34], up:.34+during(q,0,5)*.19,
        far:.67-swings(q,8,0,.17),pick:hit(q,.5)*.031-.016});
      Object.assign(p,{lean:.13+mill*(.063+Math.cos(a)*.11),sway:mill*Math.sin(a)*.13,
        tilt:mill*Math.sin(a+.5)*.36,nod:mix(.09+hit(q)*.26,.15+Math.cos(a+.5)*.29,mill)});
      for (const side of [L, R]) Object.assign(p.feet[side], { x: side === L ? 0.03 : -0.03, y: 0, z: 0 });
    },
    work(p, t) {
      // Keeps time with a boot, and the paving gives way first.
      const q = busk(t, 72, ['sway', 'sway', 'sway', 'sway']);
      const stamp = hit(q, 2);
      brace(p, 0.02, 0.03, 0.04);
      p.feet[R].y = 0.09 * (1 - stamp) * Math.max(0, swings(q, 2, -1, 1, 0));
      cairnBass(p,{at:[-.15,.91,.34],up:.36,far:.67-swings(q,8,0,.17),pick:hit(q)*.031-.016});
      Object.assign(p, { nod: 0.14 + stamp * 0.26, sway: swings(q, 4) * 0.05, look: swings(q, 32) * 0.35,
        lean: 0.08 });
    },
    walk(p, t, beat) {
      hand(p, R, -0.16, 1.22, 0.26);
      along(p, 'iron-bass', -0.26, 1.54, -0.44, -0.14, 1.2, 0.3);
      hand(p, L, 0.34, 0.94, 0.08 - Math.sin(beat) * 0.12, 0.2);
      Object.assign(p, { sway: Math.cos(beat) * 0.07, nod: 0.04 });
    },
  },
  // Two of everything, because one of everything kept breaking.
  'mu-iron-ash': {
    stage(p, q, house) {
      if (house) {
        seated(p, q, true, 'iron-kit', 'iron-stick', 4, true);
        return;
      }
      const b = q.beat % 8;
      const spin = during(q,3.05,4.65,8);
      const fill = during(q,5.18,7.96,8);
      const accent = Math.min(1, 2.2*during(q,0,1.56,8));
      const beat = hit(q,.5);
      const blend = (from,to,k) => from.map((v,i)=>mix(v,to[i],k));
      const {snare,high,low,floor,hat,crash,ride} = ASH_KIT;
      let left = blend(hat,snare,during(q,.85,2.39,4));
      left = blend(left,high,fill);
      left = blend(left,ride,during(q,4.45,6.19,8));
      const right = blend(blend(floor,crash,accent),low,fill);
      const kickL = hit(q,.5,.25);
      const kickR = hit(q,.5);
      brace(p,.26,.14,.02);
      step(p,L,.149,.018+.012*(1-kickL),.285);
      step(p,R,-.149,.018+.012*(1-kickR),.285);
      p.ankleL = .17*(1-kickL);
      p.ankleR = .17*(1-kickR);
      p.shift = -.105;
      tool(p,'iron-kit',BODY,0,0,0,0,0,KIT_FORWARD);
      if (spin > .25) {
        hand(p,L,.37,1.28+.24*spin,.16,.46);
        tool(p,'iron-stick',L,-.55,0,q.beat*TAU*2);
      } else {
        ashHit(p,L,left,b<1.5?hit(q,.25):hit(q,.5,.125));
      }
      ashHit(p,R,right,hit(q,.5,.25));
      Object.assign(p,{ lean:.14+beat*.045,nod:.14+beat*.15,tilt:swings(q,4)*.078,
        twist:swings(q,4)*.103,sway:swings(q,2)*.043 });
    },
    work(p, t) {
      const q = busk(t, 126, ['snap', 'snap', 'snap', 'snap']);
      const crash = during(q, 7, 8, 8);
      brace(p, 0.1, 0.16, 0.02);
      tool(p, 'iron-barrel', BODY, 0, 0, 0, 0, 0, 0.6);
      const [left, right, hub] = [[-0.24, 0.84, 0.56], [0.25, 0.74, 0.56], [0, 1.18, 0.76]];
      beats(p, 'iron-stick', L, hit(q, 0.5, 0.25), right);
      Object.assign(p.tools[p.count-1],{by:L,x:0,y:0,z:0});
      beats(p, 'iron-stick', R, crash > 0.1 ? hit(q) : hit(q, 0.5), crash > 0.1 ? hub : left);
      Object.assign(p.tools[p.count-1],{by:R,x:0,y:0,z:0});
      Object.assign(p, { nod: 0.24 + hit(q) * 0.24, lean: 0.24 - crash * 0.14, twist: swings(q, 4) * 0.14,
        tilt: swings(q,
        2) * 0.08 });
    },
    walk(p, t, beat) {
      // Taps them together. Everybody within a street knows what that is the start of.
      idle(p, t);
      p.plant = false;
      const tap = Math.max(0, Math.sin(beat * 2)) ** 2;
      hand(p, R, -0.18, 1.2, 0.34, 0.3);
      along(p, 'iron-stick', 0, 0, 0, 0.1, 1.42, 0.42).by = R;
      hand(p, L, 0.2 + (1 - tap) * 0.07, 1.22, 0.34, 0.3);
      along(p, 'iron-stick', 0, 0, 0, -0.06 + (1 - tap) * 0.16, 1.45, 0.4).by = L;
      Object.assign(p, { sway: Math.cos(beat) * 0.08, nod: 0.06 + tap * 0.1 });
    },
  },
};

function cairnBass(p,placement) {
  const size=.85;
  neck(p,'iron-bass',{...placement,size,along:-.056,fretGrip:true});
  const bass=p.tools[p.count-1];
  bass.left/=size;
  bass.ry=-.495;
  bass.pick=[placement.pick/size,.0265,.044];
  p.hands[L].z-=.081;
  const {x,y,z}=p.hands[R];
  const neckLift=(placement.up-.34)/.19;
  hand(p,R,x+.0214+.0314*neckLift,y+.1782+.0511*neckLift,z-.0593-.0043*neckLift,.405,-2.104);
}
