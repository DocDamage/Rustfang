// Velvet Venom: the slow ones are worse.
import { BODY, L, R, along, hand, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { LATER, TAU } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, slung, stays, swings } from './common.js';
import { rubyStage } from './venom-ruby.js';

/** From side to side and never quite straight, the way a snake stands up. */
function coil(p, q, every = 8, k = 1) {
  const a = (q.beat / every) * TAU;
  Object.assign(p, { sway: Math.sin(a) * 0.13 * k, twist: Math.sin(a - 0.9) * 0.2 * k,
    tilt: Math.sin(a - 1.8) * -0.17 * k });
}

function ravenGuitar(p, at, up, fret, pick) {
  const size = .84;
  neck(p,'venom-guitar',{ at, up, far:fret*size, pick, along:-.035, size, fretGrip:true });
  const guitar = p.tools[p.count-1];
  guitar.left = fret;
  guitar.ry = -.41;
  guitar.pick = [pick/size,-.033,.044];
  const left = p.hands[L], right = p.hands[R];
  hand(p,L,left.x,left.y,left.z-.027,.40,-.43);
  hand(p,R,right.x-.042,right.y+.096,right.z+.029,.51,1.31);
  return guitar;
}

function doveBass(p, at, up, fret, stroke) {
  const size=.84;
  neck(p,'venom-bass',{at,up,far:fret*size,along:.021,pick:stroke,size,fretGrip:true});
  const bass=p.tools[p.count-1];
  bass.left=fret;
  bass.ry=-.38;
  bass.pick=[stroke/size,.025,.046];
  p.hands[L].z-=.045;
  const right=p.hands[R];
  const lift=up-.46;
  hand(p,R,right.x-.047+.047*lift,right.y+.109+.12*lift,right.z-.036,.78,-4.04);
}

export const VELVET_VENOM = {
  // Does not blink. Somebody in row six counted.
  'mu-venom-raven': {
    stage(p, q) {
      groove(p, q, 1, 0.3);
      p.turn = Math.abs(p.turn)>1 ? 0 : p.turn*.34;
      p.aside *= 0.15;
      p.drop *= .54;
      coil(p, q, 8, .53);
      const [strike, charm] = [during(q, 13, 15.5), during(q, 6, 12)];
      const mic = stays(p, 'venom-stand', .048, .212);
      mic.size = 1.064;
      const guitar = ravenGuitar(p,[-.115-.066*charm,1.027+.078*charm,.328+.060*charm],
        .52+.58*charm+swings(q,8)*.051,.61+swings(q,4)*.084-charm*.134,swings(q,.5)*.014);
      if (strike > 0.05) {
        // Along the stand with one finger, all the way up.
        const from = p.hands[R];
        const arc = 4*strike*(1-strike);
        hand(p,R,mix(from.x,mic.x-.098,strike)-.035*arc,
          mix(from.y,mix(1.09,1.48,(q.beat%16-13)/2.5),strike)+.051*arc,
          mix(from.z,mic.z-.036,strike)+.158*arc,mix(from.out,.61,strike),mix(from.poleZ,.50,strike));
        guitar.pick = null;
      }
      Object.assign(p, { lean: mix(.09,-.14,charm)+strike*.052, nod: mix(-.021,-.15,charm)+hit(q,2)*.062 });
      salutes(p, q, R);
      if(q.flash && q.good) guitar.pick = null;
    },
    work(p, t) {
      // A tune for charming things out of baskets, played to the drains.
      const q = busk(t, 78, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.05, 0.08, 0.08);
      coil(p, q, 8, 1.1);
      const down = LATER(round(t, 12));
      ravenGuitar(p,[-.12,1.028,.339],mix(.85,.36,down),.59+swings(q,3)*.10,swings(q,.5)*.017);
      Object.assign(p, { lean: mix(-0.08, 0.3, down), nod: mix(-0.1, 0.26, down), look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      slung(p, 'venom-guitar');
      hand(p, R, -0.42, 1.06 + Math.sin(t * 2) * 0.08, 0.12, 0.3);
      Object.assign(p, { sway: Math.cos(beat) * 0.13, twist: Math.sin(beat) * 0.16, tilt: Math.cos(beat - 0.8) * -0.08,
        nod: -0.04, look: sway(t, 5) * 0.3 });
    },
  },
  // Plays four notes. They are the right four.
  'mu-venom-dove': {
    stage(p, q) {
      groove(p, q, -1, 0.3);
      if (Math.abs(p.turn) > 1) p.turn *= 0.3;
      coil(p, q, 8, -0.7);
      p.twist *= .29;
      const [away, slide] = [during(q, 8, 13), during(q, 14, 16)];
      p.aside *= 0.5;
      p.turn = mix(p.turn, -0.95, away);
      p.drop = .028 + p.drop * .32 + hit(q, 2) * .029;
      doveBass(p,[-.143,.999,.342+away*.012],.47+away*.22,
        mix(.73,.49,slide)+swings(q,4,0,.059),hit(q,.5)*.024-.012);
      Object.assign(p, { look: 0.75 * away, nod: 0.04 + hit(q, 2) * 0.14, lean: mix(0.02, -0.16, away) });
    },
    work(p, t) {
      // Against a lamp post that nobody else can see.
      const q = busk(t, 82, ['sway', 'sway', 'sway', 'sway']);
      brace(p, 0.04, 0.03, 0.1);
      doveBass(p,[-.143,.999,.351],.51+swings(q,4,0,.05),.62+swings(q,8,0,.18),hit(q,.5)*.024-.012);
      Object.assign(p, { lean: -0.12, sway: -0.07 + swings(q, 4) * 0.05, nod: 0.12 + hit(q, 2) * 0.08, look: swings(q,
        32)
        * 0.5, tilt: swings(q, 8) * 0.08 });
    },
    walk(p, t, beat) {
      // By the neck, like something that will not be trying that again.
      hand(p, L, 0.32, 0.96, 0.06);
      along(p, 'venom-bass', 0.36, 0.56, -0.42, 0.33, 0.98, 0.1, Math.PI / 2);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.12, nod: -0.06 });
    },
  },
  // Points at somebody before every chorus. They remember it for years.
  'mu-venom-ruby': {
    stage: rubyStage,
    work(p, t) {
      const q = busk(t, 100, ['snap', 'snap', 'snap', 'snap']);
      const cross = during(q, 8, 16);
      brace(p, 0.1, 0.14, 0.02);
      tool(p, 'venom-trunk', BODY, 0, 0, 0, 0, 0, 0.6);
      const [high, low] = [[-0.22, 0.82, 0.56], [0.24, 0.7, 0.56]];
      beats(p, 'venom-stick', L, hit(q, 1, 0.5), cross > 0.5 && q.beat % 2 < 1 ? high : low);
      Object.assign(p.tools[p.count - 1], { by: L, x: 0, y: 0, z: 0 });
      beats(p, 'venom-stick', R, hit(q, 0.5), cross > 0.5 && q.beat % 2 < 1 ? low : high);
      Object.assign(p.tools[p.count - 1], { by: R, x: 0, y: 0, z: 0 });
      Object.assign(p, { nod: 0.18 + hit(q) * 0.16, lean: 0.24, twist: swings(q, 4) * 0.18, sway: swings(q, 4) * 0.1,
        look: swings(q, 16) * 0.3 });
    },
    walk(p, t, beat) {
      idle(p, t);
      p.plant = false;
      hand(p, L, 0.34, 1.12, 0.2, 0.4);
      tool(p, 'venom-stick', L, 0, 0, -t * 11);
      hand(p, R, -0.14, 1.36, 0.26, 0.5);
      tool(p, 'venom-stick', R, 0.2, 0, -0.9);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.12, nod: -0.04 });
    },
  },
};
