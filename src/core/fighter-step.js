import {parkCommand} from '../stages/world/grift-passengers.js';
import { changeKit } from '../drivers/kit.js';
// One simulation tick for a fighter, in either form.
import { racingInput } from './form-rules.js';
import { DRIVE } from '../config/drive.js';
import { carryRider } from '../city/riders.js';
import { jumpOut, pressDash, queueAttacks, tickAttack } from '../combat/attack.js';
import { tickRam, tickStrike } from '../combat/car-strike.js';
import { runChase, steerChase } from '../combat/chase.js';
import { holdClash, strain } from '../combat/clash.js';
import { tickCombo } from '../combat/damage.js';
import { moveEvade, tickEvade } from '../combat/evade.js';
import { pressFinisher, runFinisher } from '../combat/finisher.js';
import { tickGasp } from '../combat/gasp.js';
import { pressGrab, struggle, tickGrab } from '../combat/grab.js';
import { tickHold } from '../combat/hold.js';
import { runPlunge } from '../combat/plunge.js';
import { tickStyle } from '../combat/style.js';
import { smashOut } from '../combat/travel.js';
import { GRIPS, slipLoose } from '../combat/tie.js';
import { driftHurt, overdue, recover, tickVictim } from '../combat/victim.js';
import { pressCarMove, runCarMove } from '../car-moves/car-moves.js';
import { gain } from '../signature/resources.js';
import { landSignature, pressSignature, runSignature, whileSigning } from '../signature/signature.js';
import { tickMeat } from '../crowd/shoot.js';
import { moveBody } from '../physics/body.js';
import { tickClimb } from '../robots/climb.js';
import { tickJump } from '../robots/leap.js';
import { tickLocomotion } from '../robots/locomotion.js';
import { isUltimate } from '../config/kits.js';
import { FLIP } from '../config/flip.js';
import { PARKOUR } from '../config/traversal.js';
import { runSuper, tickSuper } from '../supers/super.js';
import { tickAirMoves } from '../traversal/air-moves.js';
import { tickArms } from '../weapons/arms.js';
import { bodySlam } from '../traversal/body-slam.js';
import { cutThrough } from '../traversal/dash-cut.js';
import { stopGear, tickGear, touchGear } from '../traversal/gear.js';
import { endSlide, tickSlide } from '../traversal/slide.js';
import { reachOut, tickSwing } from '../traversal/swing.js';
import { startTrick } from '../traversal/tricks.js';
import { checkPerfect, tickFlip } from '../transform/flip.js';
import { landCar, tickCarAir } from '../vehicles/car-air.js';
import { alignToWall, tickDrive } from '../vehicles/drive.js';
import { meetWall, noteImpact } from './meet-wall.js';
import { CAR, flatSpeed, rememberPrevious } from './fighter.js';
import { ACT, clearCommand, createCommand, wasPressed } from './input/actions.js';
import { tickStunt } from '../combat/stunts.js';
import { tickShout } from './shout.js';
import { tickTurbo } from './turbo.js';
import { turnAside } from './turns.js';

function noteLanding(f, world) {
  const speed = f.body.landSpeed;
  f.marks.land = world.time;
  f.marks.landSpeed = f.body.afloat ? Math.min(speed, 7) : speed;
  if (!f.body.afloat) world.events.emit('land', f);
  if (speed > 5) checkPerfect(f, world.time, world);
  landSignature(f, world);
}

function tickCar(f, cmd, dt, world) {
  const b = f.body;
  const jumpedBefore = f.marks.jump;
  tickJump(f, cmd, dt, world);
  const grounded = b.grounded && jumpedBefore === f.marks.jump;
  if (runSuper(f, cmd, dt, world)) b.vy -= DRIVE.gravity * dt;
  else if (runCarMove(f, cmd, dt, world) || runSignature(f, cmd, dt, world)) f.jump.charging = false;
  else if (grounded) tickDrive(f, cmd, dt, world.time);
  else tickCarAir(f, cmd, dt, world);
  if (world.bout?.rule !== 'race' && f.state === 'ok' && !isUltimate(f.super.on)) {
    if (!f.tactic.on && !f.sign.on) tickRam(f, world);
    if (f.form !== CAR) return; // reared up into a clash
    tickStrike(f, dt, world);
  }
  steerChase(f, dt, world);
  const { vx, vz } = b;
  b.yaw = f.yaw;
  moveBody(world.colliders, b, dt);
  f.yaw = b.yaw;
  const through = b.wall.hit && (world.props.ram(f, b.wall, vx, vz) || world.ruin?.ram(f, b.wall, vx, vz));
  if (!through) noteImpact(f, world);
  if (b.grounded && !grounded) {
    landCar(f);
    noteLanding(f, world);
  }
  if (b.grounded) alignToWall(f, dt);
}

function landRobot(f, world) {
  noteLanding(f, world);
  if (f.slam) bodySlam(f, world);
  else if (!f.attack.move && (f.dash.rolls
    || (f.body.landSpeed > PARKOUR.rollDrop && flatSpeed(f) > PARKOUR.rollSpeed))) {
    startTrick(f, 'roll', world, PARKOUR.rollTime);
    world.events.emit('roll', f);
  }
  f.slam = false;
  f.dash.rolls = false;
}

/** Thrown, staggered or flat on its back: the body moves, the robot has no say. */
function tumble(f, dt, world) {
  const b = f.body;
  const { grounded } = b;
  driftHurt(f, dt, world);
  b.yaw = f.yaw;
  moveBody(world.colliders, b, dt);
  if (b.grounded && !grounded) noteLanding(f, world);
}

function tickRobot(f, cmd, dt, world) {
  const b = f.body;
  if (f.state !== 'ok') {
    tumble(f, dt, world);
    return;
  }
  if (f.tie.kind === 'plunge') {
    runPlunge(f, cmd, dt, world);
    return;
  }
  if (f.tie.kind === 'clash') {
    holdClash(f, dt, world);
    return;
  }
  if (tickSwing(f, cmd, dt, world)) return;
  if (wasPressed(cmd, ACT.dash)) pressDash(f, cmd, world);
  const jumpBefore = f.marks.jump;
  tickJump(f, cmd, dt, world);
  if (jumpBefore !== f.marks.jump) jumpOut(f, world.time);
  tickAirMoves(f, cmd, dt, world);
  if (f.dash.time > 0) stopGear(f, null, world);
  if (f.climb.active) {
    tickAttack(f, cmd, dt, world);
    if (f.climb.active) tickClimb(f, cmd, dt, world);
    return;
  }
  const owned = runChase(f, dt, world) || runSuper(f, cmd, dt, world) || runSignature(f, cmd, dt, world)
    || moveEvade(f, dt) || tickAttack(f, cmd, dt, world);
  if (owned && f.slide.on) endSlide(f);
  if (!owned && !tickGear(f, cmd, dt, world) && !tickSlide(f, cmd, dt, world)) tickLocomotion(f, cmd, dt);
  if (world.time < f.hop.until && !owned) {
    b.vx = f.hop.vx;
    b.vz = f.hop.vz;
  }
  tickHold(f, dt);
  tickGrab(f, world);
  tickStrike(f, dt, world);
  if (f.dash.time > 0) cutThrough(f, world);
  const wasGrounded = b.grounded;
  const { vx, vy, vz } = b;
  b.yaw = f.yaw;
  moveBody(world.colliders, b, dt);
  f.yaw = b.yaw;
  touchGear(f, vx, vy, vz, world);
  if (b.grounded && !wasGrounded) landRobot(f, world);
  if (f.evade.time <= 0 && !smashOut(f, vx, vz, world)) meetWall(f, cmd, vx, vz, world);
  if (!f.sign.on && !f.super.on && !f.tie.kind) reachOut(f, world);
}

function keepSane(f) {
  const b = f.body;
  if (Number.isFinite(b.x + b.y + b.z + b.vx + b.vy + b.vz + f.yaw)) return;
  b.x = f.prev.x;
  b.y = f.prev.y;
  b.z = f.prev.z;
  b.vx = 0;
  b.vy = 0;
  b.vz = 0;
  f.yaw = f.prev.yaw;
}

/** On a curve "forward" is carried round with the body, and so are the aim and the pose it is drawn from. */
function followTurn(f, cmd, turned) {
  if (turned === 0) return;
  cmd.aimYaw += turned;
  f.prev.yaw += turned;
  turnAside(f.prev.tilt, -turned);
}

const BOUND = ['clash', ...GRIPS]; // tied to somebody, and staying in robot form until it is over
const limp = createCommand();

/** What the fighter's body still obeys while it has lost control: only where it was looking. */
function goLimp(cmd) {
  clearCommand(limp);
  limp.aimYaw = cmd.aimYaw;
  limp.aimPitch = cmd.aimPitch;
  return limp;
}

/** A flip in mid-air is the quick way out of a throw. */
const mayFlip = (f, world) => f.state === 'ok' || (f.state === 'air' && world.time - f.hurt.since > FLIP.recover);

export function stepFighter(f, given, dt, world) {
  const order = world.bout?.rule === 'race' ? racingInput(given) : whileSigning(f, given);
  let cmd = order;
  // Preserve the last tick's start before interpolation overwrites it.
  const frame=f.strikeFrame??={};
  frame.x=f.prev.x;frame.y=f.prev.y;frame.z=f.prev.z;frame.yaw=f.prev.yaw;
  frame.placement=f.placement;
  rememberPrevious(f);
  if (!f.alive) return;
  if(world.place.boarding&&parkCommand(f,order,dt,world.place))return;
  if (f.riding) {
    carryRider(f, order, f.riding.tower, dt, world);
    return;
  }
  const { turned } = f.body.ride;
  changeKit(f,order,world);
  tickGasp(f, world);
  if (!f.alive) return;
  slipLoose(f, world.time);
  if (overdue(f, world)) f.hitstop = 0;
  gain(f, given, dt, world);
  tickTurbo(f, dt);
  tickCombo(f, dt);
  tickStyle(f, dt);
  tickEvade(f, order, dt, world);
  if (BOUND.includes(f.tie.kind) || isUltimate(f.super.on)) {
    if (f.tie.kind === 'clash') strain(f, order, world);
    const still = goLimp(order);
    if (f.tie.kind) cmd = still;
    tickFlip(f, still, dt, world);
  } else if (mayFlip(f, world)) {
    if ((!world.bout?.rule || world.bout.rule === 'hybrid') && wasPressed(order, ACT.transform)) recover(f, world);
    tickFlip(f, order, dt, world);
  } else {
    cmd = goLimp(order);
    tickFlip(f, cmd, dt, world);
  }
  if (f.state === 'held') {
    struggle(f, order, world);
    tickVictim(f, dt, world);
    return;
  }
  pressFinisher(f, cmd, world);
  if (f.tie.kind === 'finish' && f.tie.lead) {
    runFinisher(f, dt, world);
    return;
  }
  pressGrab(f, cmd, world);
  tickMeat(f, cmd, dt, world);
  queueAttacks(f, cmd, world.time);
  tickSuper(f, cmd, dt, world);
  pressCarMove(f, cmd, world);
  pressSignature(f, cmd, world);
  tickShout(f, cmd, world);
  tickArms(f, cmd, dt, world);
  if (f.hitstop > 0) {
    // Hit-stop never eats a dash or a jump.
    const eager = wasPressed(cmd, ACT.dash) || wasPressed(cmd, ACT.jump);
    f.hitstop = eager ? 0 : f.hitstop - dt;
    if (f.hitstop > 0) return;
  }
  if (f.form === CAR) tickCar(f, cmd, dt, world);
  else tickRobot(f, cmd, dt, world);
  tickVictim(f, dt, world);
  tickStunt(f, dt, world);
  keepSane(f);
  followTurn(f, cmd, f.body.ride.turned - turned);
  f.marks.moved += flatSpeed(f) * dt;
}
