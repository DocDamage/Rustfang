// Sugar Circuit: more hair than some countries, and every hand in the air for all of it.
import { BODY, L, R, along, hand, step, tool } from '../pose.js';
import { brace, idle, mix, round, sway } from '../moves.js';
import { FIRST, LATER, TAU, akimbo } from '../jobs/common.js';
import { beats, busk, during, groove, hit, neck, salutes, slung, stays, swings } from './common.js';
import { seated } from './drums.js';

export const TIZZY_KIT = {
  snare: [.44,.861,-.12], high: [.18,.951,.10], low: [-.18,.951,.10],
  floor: [-.50,.836,-.08], hat: [.78,.96,-.22], crash: [-.62,1.33,.12],
  ride: [.66,1.23,.10],
};
export const TIZZY_KIT_FORWARD = .55;
export const TIZZY_PEDALS = [[.34,.023,-.130],[-.145,.023,-.133]];

function tizzyStroke(p, side, [x,y,z], stroke) {
  const rise = 1-stroke;
  const lift = y > 1.16 ? .081 : .139;
  const inward = (side === L ? 1 : -1) * .048;
  const reach = Math.sqrt(.365**2-lift**2-inward**2);
  const forward = TIZZY_KIT_FORWARD+z;
  hand(p,side,x-inward,y+.012+lift+.126*rise,forward-reach+.016*rise,.35);
  along(p,'sugar-stick',0,0,0,x,y+.012+.211*rise,forward-.092*rise).by = side;
}

function tizzyCatch(p, phase, envelope) {
  const start = 2.56;
  const stop = 3.43;
  const k = Math.max(0,Math.min(1,(phase-start)/(stop-start)));
  const y = 1.37;
  const arc = 4*k*(1-k);
  const from = p.hands[R];
  hand(p,R,mix(from.x,-.335,envelope),mix(from.y,y,envelope),mix(from.z,.235,envelope),.35);
  const stick = p.tools[p.count-1];
  if (k > 0 && k < 1) {
    Object.assign(stick,{by:BODY,aimed:false,x:-.335+.056*Math.sin(k*TAU),
      y:y+.65*arc,z:.235+.082*arc,rx:.27,rz:.36+k*TAU*3});
    p.nod = -.36*arc;
  } else {
    const aim = Math.max(0,1-envelope*1.22);
    if (aim > 0) {
      stick.tx = mix(-.335-.125,stick.tx,aim);
      stick.ty = mix(y+.34,stick.ty,aim);
      stick.tz = mix(.32,stick.tz,aim);
    } else {
      Object.assign(stick,{aimed:false,rx:.27,rz:.36});
    }
  }
}

function kipGuitar(p, at, up, fret, pick, lift = 0, behind = 0) {
  const size = .82;
  neck(p,'sugar-guitar',{at,up,far:fret*size,pick,along:-.043,size,fretGrip:true});
  const guitar = p.tools[p.count-1];
  guitar.left = fret;
  const transition = 4*behind*(1-behind);
  const raise = Math.sin(Math.PI*lift)*(1-behind);
  guitar.ry = mix(-.38,2.85,behind)-.546*lift+1.42*transition;
  const right = p.hands[R];
  hand(p,R,right.x-.098+.063*lift+.076*transition-.035*raise,
    right.y+.05-.09*lift-.083*transition,
    right.z+mix(.068,-.215,behind)-.054*lift-.103*transition+.120*raise,
    .52+.32*lift,mix(1.54,-1.6,behind)-1.08*lift+2.276*transition+.91*raise);
  const left = p.hands[L];
  hand(p,L,left.x,left.y,left.z-.032*behind,.38+.56*lift,mix(-.5,-1.2,behind));
  guitar.pick = [pick/size,-.042,.045];
  const release = Math.min(1,2.2*lift*(1-behind));
  if(release>.02){
    // Sweep the free hand around the star's far point while the fret hand lifts it.
    hand(p,R,mix(right.x,-.62,release),mix(right.y,1.45,release),
      mix(right.z,.13,release),mix(right.out,1.03,release),mix(right.poleZ,.61,release));
    if(release>.15)guitar.pick=null;
  }
  return guitar;
}

function rioBass(p, at, up, fret, pick) {
  const size=.84;
  neck(p,'sugar-bass',{at,up,far:fret*size,pick,along:-.038,size,fretGrip:true});
  const bass=p.tools[p.count-1];
  bass.left=fret;
  bass.ry=-.42;
  bass.pick=[pick/size,.029,.045];
  p.hands[L].z-=.055;
  const right=p.hands[R];
  const lift=up-.44;
  hand(p,R,right.x-.018+.038*lift,right.y+.140+.1*lift,right.z-.009,.59,-3.35);
}

export const SUGAR_CIRCUIT = {
  // The solo is played behind the head. It is not a better solo for it, but nobody has ever asked for the other one.
  'mu-sugar-kip': {
    stage(p, q) {
      groove(p,q,1,.25);
      p.turn = Math.abs(p.turn)>1 ? 0 : p.turn*.36;
      p.aside *= .15;
      p.drop *= .35;
      const lift = during(q,7,12), behind = during(q,7.38,11.62), point = during(q,13,16);
      const stand = stays(p,'sugar-stand',.071,.194);
      stand.size = 1.012;
      const played = kipGuitar(p,[-.12+.036*lift,1.015+.79*lift-.214*behind,.300-.565*behind],
        mix(.49+swings(q,4)*.092,.14,lift),.57-.14*lift+mix(swings(q,4),swings(q,1),lift)*(.064+.041*behind),
        swings(q,.5)*.019,lift,behind);
      if (point > 0.05) {
        const from = p.hands[R];
        hand(p,R,mix(from.x,-.39,point),mix(from.y,1.81+hit(q)*.043,point),mix(from.z,.25,point),.48);
        played.pick = null;
      }
      const hips=swings(q,2);
      Object.assign(p,{nod:.026+.19*lift-.12*point,lean:.102+.14*lift-.19*point,
        sway:hips*.042,tilt:hips*-.045,shift:hit(q,2)*.030});
      salutes(p, q, R);
      if (q.flash && q.good) played.pick = null;
    },
    work(p, t) {
      // Sends it all the way round on the strap, and is as surprised as anybody when it comes back.
      const q = busk(t, 116, ['sway', 'snap', 'sway', 'snap']);
      const u = round(t, 9);
      const spin = Math.min(1, Math.max(0, (u - 0.78) / 0.13));
      groove(p, q, 1, 0.4);
      p.aside = 0;
      p.turn = 0;
      if (spin > 0 && spin < 1) {
        const a = spin * TAU;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        along(p, 'sugar-guitar', -0.1 * c - 0.34 * s, 1.04, 0.3 * c - 0.02, 0.24 * c - 0.34 * s, 1.24,
          0.32 * c - 0.34 * s,
          a);
        hand(p, L, 0.5, 1.5, 0.1, 0.5);
        hand(p, R, -0.5, 1.5, 0.1, 0.5);
      } else neck(p, 'sugar-guitar', { up: 0.46 + swings(q, 4) * 0.1, far: 0.62 - swings(q, 2, 0, 0.12), pick: swings(q,
        0.5) * 0.07 });
      const hips = swings(q, 2);
      Object.assign(p, { nod: -0.06 + hit(q) * 0.12, lean: -0.1, sway: hips * 0.12, tilt: hips * -0.14, look: swings(q,
        8)
        * 0.3 });
    },
    walk(p, t, beat) {
      slung(p, 'sugar-guitar');
      const shoot = Math.max(0, sway(t, 1.6)) ** 0.5;
      hand(p, R, -0.3, 1.22 + shoot * 0.14, 0.24 + shoot * 0.3, 0.3);
      akimbo(p, L);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.14, nod: -0.08, tilt: sway(t,
        3.2) * 0.1 });
    },
  },
  // Up with the neck, down with the neck, and a look for the third row.
  'mu-sugar-rio': {
    stage(p, q) {
      groove(p, q, -1, 0.29);
      if (Math.abs(p.turn) > 1) p.turn = 0;
      const [dip, back] = [swings(q, 4), during(q, 10, 15)];
      p.aside *= 0.34;
      p.twist *= .30;
      p.drop = .036 + p.drop*.31 + back*.052;
      rioBass(p,[-.14,.95,.328+back*.006],.43+dip*.10+back*.19,.63+swings(q,8,0,.21),hit(q,.5)*.028-.014);
      const hips = swings(q, 2);
      Object.assign(p, { sway: hips * .079, tilt: hips * -.13, lean: mix(.06,-.16,back),
        nod: mix(.04,-.23,back)+hit(q)*.14, shift: hit(q)*.019+back*.026 });
    },
    work(p, t) {
      const q = busk(t, 108, ['cruise', 'sway', 'cruise', 'sway']);
      const toss = LATER(round(t, 7));
      brace(p, 0.05, 0.1, 0.06);
      rioBass(p,[-.14,.95,.33],.43+swings(q,4)*.11,.63+swings(q,8,0,.21),hit(q,.5)*.028-.014);
      // The hair has to go somewhere every so often.
      const flick = Math.sin(toss * Math.PI);
      Object.assign(p, { sway: swings(q, 2) * 0.12, nod: 0.08 + flick * 0.3 - toss * 0.26, tilt: swings(q, 2) * -0.1
        + flick * 0.3, look: swings(q, 16) * 0.35 });
    },
    walk(p, t, beat) {
      slung(p, 'sugar-bass', 0.94);
      const brush = FIRST(round(t, 5));
      const arc=Math.sin(Math.PI*brush);
      hand(p,R,mix(-.32,-.22,brush)-.086*arc,mix(.96,1.55,brush),.11+.09*arc+.032*brush,.41,.32);
      Object.assign(p, { sway: Math.cos(beat) * 0.12, twist: Math.sin(beat) * 0.1, nod: -0.12 * brush,
        tilt: -0.14 * brush });
    },
  },
  // Every stick that goes up comes down. Which hand it comes down in is part of the show.
  'mu-sugar-tizzy': {
    stage(p, q, house) {
      if (house) {
        seated(p,q,true,'sugar-kit','sugar-stick',4,true);
        return;
      }
      const phase = q.beat % 8;
      const { snare, high, low, floor, hat, crash, ride } = TIZZY_KIT;
      const toward = (a,b,k) => a.map((v,i)=>mix(v,b[i],k));
      const transition = (beat, start, len) => {
        const k = Math.min(1,Math.max(0,(beat-start)/len));
        return k*k*(3-2*k);
      };
      const phrase = phase % 4;
      const offHat = transition(phrase,.68,.27)*(1-transition(phrase,1.10,.31));
      const fill = transition(phase,5.13,.36)*(1-transition(phase,7.54,.42));
      const cymbal = 1-transition(phase,.21,.33);
      const toss = transition(phase,2.11,.42)*(1-transition(phase,3.47,.40));
      const lateRide = transition(phase,4.06,.36)*(1-transition(phase,4.84,.32));
      const left = toward(toward(toward(hat,snare,offHat),high,fill),ride,lateRide);
      const right = toward(toward(floor,crash,cymbal),low,fill);
      const kick = hit(q,.5);
      const closeHat = hit(q,.5,.25);
      brace(p,.326,.13,.03);
      p.shift = -.16;
      step(p,L,.202,.024+.007*(1-closeHat),.253);
      step(p,R,-.007,.024+.008*(1-kick),.249);
      p.ankleL = -.21*(1-closeHat);
      p.ankleR = -.18*(1-kick);
      tool(p,'sugar-kit',BODY,0,0,0,0,0,TIZZY_KIT_FORWARD);
      tizzyStroke(p,L,left,hit(q,.5));
      tizzyStroke(p,R,right,hit(q,.5,.25));
      Object.assign(p,{lean:.15+kick*.044,nod:.11+kick*.14,
        tilt:swings(q,4)*.063,twist:swings(q,4)*.083,sway:swings(q,2)*.047});
      if (toss>0) tizzyCatch(p,phase,toss);
    },
    work(p, t) {
      const q = busk(t, 124, ['snap', 'snap', 'snap', 'snap']);
      const show = during(q, 12, 16);
      brace(p, 0.2, 0.18, 0.04);
      p.lean = 0.3;
      tool(p, 'sugar-case', BODY, 0, 0, 0, 0, 0, 0.6).size = 1.3;
      beats(p, 'sugar-stick', L, hit(q, 1, 0.5), [0.16, 0.58, 0.56], 0.3);
      Object.assign(p.tools[p.count-1],{by:L,x:0,y:0,z:0});
      beats(p, 'sugar-stick', R, hit(q, 0.5), [-0.16, 0.58, 0.56], 0.3);
      Object.assign(p.tools[p.count-1],{by:R,x:0,y:0,z:0});
      if (show > 0.3) {
        const side = q.beat % 2 < 1 ? L : R;
        const stick = p.tools.slice(0,p.count).find(it=>it.name==='sugar-stick' && it.by===side);
        hand(p,side,side===L?.44:-.44,1.52,.2,.4);
        Object.assign(stick,{aimed:false,rx:-.21,rz:q.beat*TAU*2});
      }
      Object.assign(p, { nod: 0.2 + hit(q) * 0.2 - show * 0.36, lean: 0.3 - show * 0.24, tilt: swings(q, 2) * 0.16,
        twist: swings(q, 4) * 0.1 });
    },
    walk(p, t, beat) {
      idle(p, t);
      p.plant = false;
      const k = Math.min(1, round(t, 1.2) / 0.75);
      hand(p, R, -0.28, 1.14, 0.28, 0.3);
      tool(p, 'sugar-stick', BODY, 0, 0, k * TAU * 2, -0.28, 1.16 + Math.sin(k * Math.PI) * 0.62, 0.3);
      hand(p, L, 0.3, 1.12 + Math.sin(beat) * 0.06, 0.24, 0.3);
      tool(p, 'sugar-stick', L, 0.7);
      Object.assign(p, { rise: Math.abs(Math.sin(beat)) * 0.04, sway: Math.cos(beat) * 0.1, nod: -0.16 * Math.sin(k
        * Math.PI), look: 0 });
    },
  },
};
