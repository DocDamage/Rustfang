// All simulation state for one fighter. Nothing here knows about rendering or input devices.
import { DRIVE } from '../config/drive.js';
import { ROBOT } from '../config/robot.js';
import { SWIM } from '../config/swim.js';
import { TURBO } from '../config/turbo.js';
import { createOutfit } from '../build/dress.js';
import { tidySign } from '../build/signature.js';
import { createChase } from '../combat/chase.js';
import { createGrab } from '../combat/grip.js';
import { createStunt } from '../combat/stunts.js';
import { createStyleState } from '../combat/style.js';
import { createClash, createTie } from '../combat/tie.js';
import { createTravel } from '../combat/travel.js';
import { createStore } from '../crowd/store.js';
import { createSign } from '../signature/state.js';
import { createLine } from '../traversal/line.js';
import { createArms } from '../weapons/arms-state.js';
import { createBody } from '../physics/body.js';
import { copyTurn, createTurn } from './turns.js';

export const CAR = 'car';
export const BOT = 'robot';

const NEVER = -100;

export function createFighter(def, x, y, z, yaw) {
  const f = {
    def, giant:false, driver:null,
    athlete: null, // what it is doing in a ball game (see sports/animate.js)
    tour: { pressure: 100, tokens: def.id === 'prismwrit' ? 2 : 0, moving: 0, path: [], anchor: 0, credited: 0,
      ramAfter: 0 },
    form: CAR,
    flip: { p: 0, age: 9, perfectUntil: NEVER, lastPress: NEVER, lastHit: NEVER },
    yaw,
    body: createBody(x, y, z),
    prev: { x, y, z, yaw, p: 0, pitch: 0, roll: 0, tilt: createTurn() },
    car: { steer: 0, drifting: false, driftAt: NEVER, slip: 0, boosting: false, pitch: 0, roll: 0,
      spinX: 0, spinY: 0, spinZ: 0, jumped: false, looseGrip: 0, reversing: false,
      jack: 0 }, // how far the body is lifted off its wheels
    jump: { charging: false, time: 0, buffer: NEVER, leftGround: NEVER },
    dash: { time: 0, x: 0, z: 0, room: Infinity },
    climb: { active: false, torn: 0, fist: 1, nx: 0, nz: 0, up: 0, side: 0, blockUntil: NEVER, blockX: 0, blockZ: 0,
      stickSpeed: 0, dash: 0, run: 0 },
    air: { flips: 0, held: NEVER },
    slide: { on: false, from: NEVER, speed: 0 },
    trick: { name: '', at: NEVER, time: 0.5, way: 1 }, // a flourish for the animation only
    // Dodging and parrying. `safe` and `parryUntil` are moments in simulation time.
    evade: { time: 0, safe: NEVER, restUntil: NEVER, parryAt: NEVER, parryUntil: NEVER, slipAt: NEVER,
      countered: NEVER, met: false, spent: false, x: 0, z: 0 },
    shield: { at: NEVER, until: NEVER },
    // Losing control: seconds left of it, when this run of it began and was last seen, and how long to stay down.
    projectile: null,
    hurt: { time: 0, safe: NEVER, since: NEVER, last: NEVER, down: 0 },
    alive: true,
    state: 'ok', // ok, stagger, air, down, held or dead
    armor: def.armor,
    mending: false, // whether it is growing back
    lives: 1, // counting this one
    backAt: Infinity, // when the next one starts
    rammedAt: NEVER,
    openUntil: NEVER,
    smokeUntil: NEVER, // hard to make out until then (see combat/smoke.js)
    hurtAt: NEVER,
    wallHits: 0,
    travel: createTravel(), // walls and floors the last blow can still send it through
    skipUntil: NEVER, // until when a light attack brings Sawtooth back out of his own flip
    credit: { by: null, at: NEVER }, // who gets the point if this fighter is wrecked now
    super: { doneAt: NEVER, charge: 1, on: '', time: 0, step: 0, hits: [], wind: 0, target: null, missed: false,
      stuck: 0, x: 0, y: 0, z: 0, uppedAt: NEVER },
    rage: 0, // up to 100, then an ultimate
    arms: createArms(),
    swing: { kind: '', bar: null, x: 0, y: 0, z: 0, along: 0, px: 0, pz: 1, angle: 0, turn: 0, length: 0, at: NEVER,
      free: NEVER },
    style: createStyleState(),
    stunt: createStunt(),
    slam: false, // the next landing throws everyone nearby
    swims: false, towAt: 0,
    riding: null, // where on the falling tower this fighter is standing
    impact: { at: NEVER, speed: 0, nx: 0, nz: 0, shape: null },
    turn: { time: 0, from: 0, to: 0 },
    hop: { until: NEVER, vx: 0, vz: 0 },
    // Signature traversal: rockets, wings, hook, skates, hover jets or ground pound. x, y, z is where a hook bites.
    gear: { on: false, time: 0, at: NEVER, x: 0, y: 0, z: 0, length: 0, speed: 0, hooked: false },
    line: createLine(), // where a thrown hook is
    ...createOutfit(), // the parts it has on, what they do, and what battle has taken
    signed: tidySign(def.id), // the socket of the signature part it uses
    sign: createSign(), // and what it is doing with it
    turbo: { value: TURBO.max, wait: 0 },
    attack: createAttackState(),
    strike: { kind: '', time: 0, damage: 0, hits: [] },
    hold: { target: null, time: 0 },
    // What a car is doing with its attack button (see the car-moves folder). `free` is when it may do the next.
    tactic: { on: '', phase: '', time: 0, hits: [], met: false, target: null, way: 1, speed: 0, free: NEVER },
    turret: null, // which way it looks, for those who have one, while a move is aiming it
    ram: { target: null, at: NEVER },
    launched: { target: null, at: NEVER },
    lock: { target: null, until: NEVER }, // whoever Skyreaver has pointed out to his missiles
    chase: createChase(), // whoever was just thrown, and whoever is being followed
    grab: createGrab(), // what is in its hands
    meat: createStore(), // who is on board
    gasp: { used: false, on: false, until: NEVER, dealt: 0 }, // burning instead of dying, once a life
    finish: { target: null, since: NEVER, doneAt: NEVER }, // who could be finished now, and since when heavy is held
    clash: createClash(), // when it last locked fists, and with whom
    tie: createTie(), // whoever this fighter is locked together with
    combo: { hits: 0, damage: 0, timer: 0, log: '', best: 0, name: '' },
    reaction: null,
    hitstop: 0,
    // Moments the renderer animates from, in simulation time.
    marks: { land: NEVER, landSpeed: 0, vault: NEVER, stick: NEVER, crash: NEVER, crashSpeed: 0,
      jump: NEVER, leap: 0, dash: NEVER, flip: NEVER, moved: 0, horn: NEVER, taunt: NEVER, signed: NEVER },
  };
  shapeBody(f);
  f.body.yaw = yaw;
  return f;
}

function createAttackState() {
  return {
    move: null, last: null, startedAt: NEVER, time: 0, phase: 'none', holding: false, charge: 0, hits: [], string: '',
    air: false, stringUntil: NEVER, queue: [], target: null, dirX: 0, dirZ: 1, power: 1, landed: false,
    buffered: 0, bufferedAt: NEVER };
}

/** Swaps the collision shape to match the current form. */
export function shapeBody(f) {
  const b = f.body;
  const c = f.form === CAR ? DRIVE : ROBOT;
  b.radius = f.driver?.height ? .46 : f.giant?2.1:c.radius;
  b.height = f.driver?.height ?? (f.giant?9.24:c.height);
  b.step = c.step;
  b.snap = c.snap;
  b.draft = f.form === CAR ? SWIM.draft.car : SWIM.draft.robot;
  b.axle = f.form === CAR ? DRIVE.axle : 0;
  b.weight = c.gravity;
  b.clings = f.form === BOT;
  b.rides = true;
  b.ride.vert = false;
  b.crest = f.form === CAR ? DRIVE.crestLaunch : 9;
}

export function rememberPrevious(f) {
  const p = f.prev;
  p.x = f.body.x;
  p.y = f.body.y;
  p.z = f.body.z;
  p.yaw = f.yaw;
  p.p = f.flip.p;
  p.pitch = f.car.pitch;
  p.roll = f.car.roll;
  copyTurn(p.tilt, f.body.tilt);
}

export const flatSpeed = (f) => Math.hypot(f.body.vx, f.body.vz);
