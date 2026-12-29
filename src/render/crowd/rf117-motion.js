// The opt-in RF117A street model wears a long skirt and a rigid pair of
// pumps. The Fab samples are absolute limb angles, not joint rotations.
import { WALK, RUN } from './rf117-samples.js';

const TAU = 2 * Math.PI;
import { reviewCast } from '../../sculpted/realism.js';
export const usesFab = name => reviewCast.includes(name);
function mix(a, b, t) { return a + (b-a)*t; }
function smooth(t) { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); }
function running(speed) { return smooth((speed-1.8)/1.5); }

// Metres, not wall time. Changes in speed alter the next increment only.
export function phase117(metres, speed) {
  return TAU * metres / mix(1.16,1.68,running(speed));
}

// Periodic Catmull-Rom interpolation, including the tangent across frame 0.
function angle(keys, u) {
  const n=keys.length, f=u*n, i=Math.floor(f), t=f-i;
  const a=keys[(i+n-1)%n], b=keys[i%n], c=keys[(i+1)%n], d=keys[(i+2)%n];
  return b + .5*t*((c-a) + t*((2*a-5*b+4*c-d) + t*(3*(b-c)+d-a)));
}

export function gait117(p, beat, speed) {
  const cycle=beat/TAU-Math.floor(beat/TAU);
  const blend=running(speed), clip=blend<.5 ? WALK : RUN;
  p.fab117={source:clip.source,frame:cycle*clip.thighL.length,cycle,speed,blend};
  const sample = key => mix(angle(WALK[key],cycle),angle(RUN[key],cycle),blend);
  const swing=mix(.66,.69,blend);
  for (const side of ['L','R']) {
    const thigh=sample('thigh'+side), shin=sample('shin'+side);
    const arm=sample('arm'+side), fore=sample('fore'+side);
    p['leg'+side]=swing*thigh;
    p['knee'+side]=swing*Math.max(.035,thigh-shin);
    p['arm'+side]=.76*arm;
    p['elbow'+side]=.76*Math.max(.05,fore-arm);
  }
  p.beat=beat;
  p.moving=1;
  p.drop=0;
  p.lean=mix(.025,.14,blend);
  p.nod=-.095*blend;
  p.twist=(p.legL-p.legR)*.145;
  p.sway=.019*Math.sin(beat);
  p.out=mix(.025,.115,blend);
  // The two run flight windows are centred on the leg crossovers.
  const air=Math.max(0,Math.cos((cycle-.315)*2*TAU));
  p.rise=.059*air*air*blend;
}

// During stance the sole travels back at the same speed as the character
// advances. Rotate the whole chain at the hip, preserving the Fab knee angle.
// Fade this correction out before the recovery swing.
export function plant117(pose, rest) {
  const {cycle, speed, blend}=pose.fab117;
  const stride=TAU/phase117(1,speed);
  for (const side of ['L','R']) {
    const u=(cycle+(side==='L'?0:.5)+.25)%1-.25;
    // Leave the wrap at -.25 / .75 entirely inside the free swing.
    const weight=smooth((u+.09)/.09)*smooth((mix(.59,.29,blend)-u)/.09);
    const phase=u<0?u+1:u;
    const push=mix(.455,.19,blend);
    const tilt=mix(.31,.57,blend)*smooth((phase-push)/.16)*(1-smooth((phase-.68)/.21))
      -.10*smooth((phase-.81)/.10)*(1-smooth((phase-.91)/.09));
    pose['ankle'+side]=tilt;
    // Clear the floor on recovery even with the pumps angled toe-down.
    const flexPhase=phase<.1?phase+1:phase;
    const flex=(1-blend)*.62*smooth((flexPhase-.65)/.19)*(1-smooth((flexPhase-.90)/.15));
    pose['knee'+side]+=flex/rest.stride;
    pose['leg'+side]+=.5*flex/rest.stride;
    if (!weight) continue;
    const a=rest.stride*pose['leg'+side], b=a-rest.stride*pose['knee'+side];
    // Solve only to the ankle. Subtract the independently rotated
    // ankle-to-ball offset from the desired floor contact.
    const i=side==='L'?0:1;
    const hip=rest.joints[7+2*i], knee=rest.joints[8+2*i], ankle=rest.legs[i].ankle;
    const upper=hip[1]-knee[1], lower=knee[1]-ankle[1];
    const dz=knee[2]-hip[2], footZ=ankle[2]-knee[2];
    const z=upper*Math.sin(a)+dz*Math.cos(a)+lower*Math.sin(b)+footZ*Math.cos(b);
    const y=upper*Math.cos(a)-dz*Math.sin(a)+lower*Math.cos(b)-footZ*Math.sin(b);
    const target=mix(.30,.178,blend)-u*stride-.057*Math.cos(tilt)+ankle[1]*Math.sin(tilt);
    const delta=Math.asin(Math.max(-1,Math.min(1,target/Math.hypot(y,z))))-Math.atan2(z,y);
    pose['leg'+side]+=weight*delta/rest.stride;
  }
}

// Cache the actual outsole and heel vertices once, in model coordinates.
// Each shoe is rigid below the ankle transition.
export function soles117(geometry) {
  const pos=geometry.attributes.position;
  const soles=[[],[]];
  for (let i=0; i<pos.count; i++) {
    if (pos.getY(i)>.12) continue;
    const x=pos.getX(i);
    soles[x>0?0:1].push(x,pos.getY(i),pos.getZ(i));
  }
  return soles.map(v=>new Float32Array(v));
}

export function floor117(bones, soles) {
  let floor=Infinity;
  for (let side=0; side<2; side++) {
    const e=bones[11+side].elements, v=soles[side];
    for (let j=0; j<v.length; j+=3) {
      floor=Math.min(floor,e[1]*v[j]+e[5]*v[j+1]+e[9]*v[j+2]+e[13]);
    }
  }
  return Number.isFinite(floor)?floor:0;
}
