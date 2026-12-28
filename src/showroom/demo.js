// The viewer runs an isolated fixed-step fight. No player profiles, matchmaking or arena saves.
import { EMPTY_YARD } from '../arena/plaza.js';
import { dress } from '../build/dress.js';
import { TRAVERSAL } from '../config/traversal.js';
import { startMove } from '../combat/attack.js';
import { noteThrow, startChase } from '../combat/chase.js';
import { startClash } from '../combat/clash.js';
import { breakFree } from '../combat/combo-break.js';
import { startGasp } from '../combat/gasp.js';
import { startPlunge } from '../combat/plunge.js';
import { bookOf } from '../combat/combo-book.js';
import { BOT, CAR, rememberPrevious, shapeBody } from '../core/fighter.js';
import { ACT, createCommand } from '../core/input/actions.js';
import { startBout } from '../core/line-up.js';
import { arenaPlan } from '../core/places.js';
import { addFighter, createWorld, placeFighter, stepWorld } from '../core/sim.js';
import { addBox } from '../physics/colliders.js';
import { startGear } from '../traversal/gear.js';
import { playSport } from './sports.js';
import { PASSENGERS, TOWN } from './town.js';

const heldFrames = new Map(Object.entries({ jump: 34, gear: 75, wall: 75, gun: 50, slide: 55, dash: 2, flip: 2 }));
export const rivalOf = (id) => id === 'sawtooth' ? 'hellblock' : 'sawtooth';

function stand(world, f, form, z, y, yaw) {
  placeFighter(world, f, 0, y, z, yaw);
  f.form = form;
  f.flip.p = Number(form === BOT);
  f.body.grounded = !y;
  shapeBody(f);
  rememberPrevious(f);
}

function press(cmd, action) {
  cmd.pressed |= ACT[action];
  cmd.held |= ACT[action];
}

function prepare(world, f, other, cmd, demo) {
  const { key, way, socket, height, weapon, grab } = demo;
  if (height) f.body.vy = 6;
  if (grab) press(cmd, 'grab');
  if (way) {
    cmd.moveX = Number(way === 'side');
    cmd.moveY = Number(way === 'ahead') - Number(way === 'back');
    press(cmd, 'carMove');
  } else if (socket) {
    Object.assign(f.sign, { grime: 1, drift: 1, gyro: true, lift: 1, heat: 1 });
    f.marks.dash = world.time;
    cmd.moveX = 0.8;
    press(cmd, 'signature');
  } else if (weapon) {
    f.arms.slots = [{ id: weapon, ammo: 3 }];
    f.arms.pick = 0;
    press(cmd, 'fire');
  } else if (!demo.move) {
    switch (key) {
      case 'gasp': startGasp(f, world); break;
      case 'clash': startClash(f, other, world); break;
      case 'chase':
        other.body.grounded = false;
        other.state = 'air';
        Object.assign(other.body, { y: 3, vy: 7, vz: 8 });
        noteThrow(f, other, world.time);
        startChase(f, world);
        break;
      case 'break': breakFree(f, world); break;
      case 'plunge':
        other.body.y = height;
        other.climb.nx = 1;
        startPlunge(f, other, world);
        break;
      case 'floor': startMove(f, bookOf(f).ids.get('fallingSlam'), cmd, world); break;
      case 'patch': {
        f.loss.wheel = true;
        const wheel = world.props.spawn('wheel', 0, 0.6, 4, 0, 0, 0);
        wheel.from = f.def.id;
        wheel.bornAt -= 2;
        cmd.throttle = 1;
        f.body.vz = 5;
        break;
      }
      case 'part':
      case 'bolt': {
        const item = world.props.spawn('slicks', 0, 0.5, 1, 0, 0, 0);
        item.from = f.def.id;
        world.props.take(item, f);
        Object.assign(f.grab, { item, at: world.time });
        break;
      }
      case 'wall': cmd.moveY = 1; f.body.vz = 18; break;
      case 'bar': f.body.vz = 10; break;
      case 'rear': cmd.moveX = 1; other.armor = 1; press(cmd, 'finisher'); break;
      case 'crusher':
      case 'toll':
      case 'finisher': other.armor = 1; press(cmd, 'finisher'); break;
      case 'cargo': f.meat.cargo.push(0, 1, 2); press(cmd, 'grab'); break;
      case 'boost': cmd.throttle = 1; f.body.vz = 20; press(cmd, key); break;
      case 'drift': f.body.vz = 29; cmd.throttle = 1; cmd.moveX = 1; press(cmd, 'handbrake'); break;
      case 'spin': f.body.vz = 25; f.car.driftAt = world.time; press(cmd, 'transform'); break;
      case 'scoop': Object.assign(f.ram, { target: other, at: world.time }); press(cmd, 'transform'); break;
      case 'drop': press(cmd, 'transform'); break;
      case 'evade': cmd.moveX = 1; press(cmd, 'shield'); break;
      case 'slide': cmd.moveY = 1; f.body.vz = 16; press(cmd, 'dash'); break;
      case 'gear': cmd.moveY = 1; cmd.held |= ACT.jump; startGear(f, cmd, world); break;
      case 'flip': cmd.moveX = 1; press(cmd, 'jump'); break;
      default: if (ACT[key]) press(cmd, key);
    }
  }
}

function sequence(f, demo) {
  const { key, move } = demo;
  const { inputs } = bookOf(f);
  const input = move?.input ?? (key === 'burst' ? 'LL' : key === 'skyway' ? 'LLH' : '');
  if (key === 'blade_waltz') return bookOf(f).all.filter((m) => m.id.startsWith(key));
  const prefix = [];
  for (let i = 1; i < input.length; i++) {
    const step = inputs.get(input.slice(0, i));
    if (step) prefix.push(step);
  }
  if (move) prefix.push(move);
  else if (input) prefix.push(inputs.get(input), 'transform');
  return prefix;
}

export function createDemo() {
  const place = arenaPlan(EMPTY_YARD);
  const hook = arenaPlan({ ...EMPTY_YARD, pieces: [{ k: 'block', x: 0, y: 0, z: 25, w: 12, h: 32, l: 3, r: 0 }] });
  const bar = arenaPlan(EMPTY_YARD);
  bar.perches.bars.push({ x: 0, y: 8, z: 0, dx: 1, dz: 0, half: 5 });
  const wall = arenaPlan(EMPTY_YARD);
  addBox(wall.colliders, -7, 0, 4, 7, 14, 5);
  // Keep only the props needed for the selected demonstration.
  for (const fixture of [place, hook, bar, wall]) fixture.props = [];
  const world = createWorld(TOWN, place);
  world.cast.length = PASSENGERS;
  const hero = addFighter(world, 'hellblock');
  let cmds, preview, frame, moves, next;
  function reset(id, form, demo = {}) {
    preview = demo;
    frame = 0;
    cmds = [createCommand(), createCommand()];
    cmds[1].aimYaw = Math.PI;
    dress(hero, id, undefined, hero.paint, demo.socket);
    const anchor = demo.key === 'gear' && TRAVERSAL[id].gear === 'hook';
    const fixture = demo.key === 'contestant' ? arenaPlan(EMPTY_YARD) : demo.key === 'bar' ? bar
      : demo.key === 'wall' ? wall : place;
    startBout(world, anchor ? hook : fixture, [rivalOf(id)], 0);
    hero.athlete = null;
    hero.badges = demo.key === 'toll' ? { finish: true } : undefined;
    world.bout.phase = 'fight';
    world.pickups.length = 0;
    stand(world, hero, form, 0, demo.height || 0, 0);
    const other = world.fighters[1];
    stand(world, other, demo.grab || demo.key === 'crusher' ? CAR : BOT, demo.gap || 85, 0, Math.PI);
    hero.super.charge = 1;
    hero.rage = 100;
    hero.tour.tokens = 3;
    moves = sequence(hero, demo);
    next = demo.grab ? 22 : 0;
  }
  function tick() {
    const cmd = cmds[0], { key } = preview;
    if (!frame) prepare(world, hero, world.fighters[1], cmd, preview);
    if (key === 'escape') {
      if (!frame) press(cmds[1], 'grab');
      if (frame > 12 && frame < 50 && frame % 5 === 0 && hero.tie.kind === 'grab') press(cmd, 'transform');
    }
    if (key === 'bolt' && frame === 34) press(cmd, 'transform');
    if (key === 'bar' && frame === 40) press(cmd, 'jump');
    if (key === 'plunge' && frame % 17 === 0 && hero.tie.kind) press(cmd, 'light');
    if (key === 'clash' && world.time >= hero.tie.cue && !hero.tie.press) press(cmd, 'heavy');
    if (key === 'gasp' && frame === 30) press(cmd, 'light');
    if (frame === 12 && (key === 'scoop' || key === 'drop')) press(cmd, 'heavy');
    if (frame === 48 && preview.weapon === 'mine') press(cmd, 'fire');
    if (moves.length && frame >= next && hero.hitstop <= 0) {
      const move = moves.shift();
      if (move === 'transform') press(cmd, move);
      else {
        startMove(hero, move, cmd, world);
        next = frame + Math.ceil(60 * (move.startup + Math.min(0.22, move.active) + 0.04));
      }
    }
    stepWorld(world, cmds);
    if (preview.sport) playSport(hero, preview, frame / 60, world.time, 1 / 60);
    cmds[1].pressed = cmds[1].held = 0;
    cmd.pressed = cmd.released = 0;
    ++frame;
    if (frame === (heldFrames.get(key) ?? 20)) {
      cmd.released = cmd.held;
      cmd.held = 0;
      cmd.moveX = cmd.moveY = cmd.throttle = 0;
    }
  }
  return { world, hero, reset, tick };
}
