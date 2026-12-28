// A form handoff belongs to one pair. Only one member has control and takes a handoff hit at each frame.
import { ACT, wasPressed } from '../core/input/actions.js';
import { BOT, rememberPrevious } from '../core/fighter.js';
import { lerp, smooth } from '../core/maths.js';
import { moveBody } from '../physics/body.js';
import { castSegment, coveredBetween, groundAt } from '../physics/queries.js';
import { CONTESTANTS, PAIRS } from './roster.js';
import { createHuman, tickHurt } from './human.js';
import { tickCombat } from './combat.js';
import { carry, tickTravel } from './travel.js';
import { callMachine, driveRecall, park } from './recall.js';

const floor = {};
const SIDE = [-1, 1];

const snapshot = (body) => ({ x: body.x, y: body.y, z: body.z });

function port(machine, side) {
  const { body: b, yaw } = machine;
  const radius = b.radius + (machine.form === BOT ? 0.54 : 0.68);
  const ahead = machine.form === BOT ? 0.33 : 0.17;
  return { x: b.x + Math.cos(yaw) * radius * side + Math.sin(yaw) * ahead,
    y: b.y, z: b.z - Math.sin(yaw) * radius * side + Math.cos(yaw) * ahead, side };
}

function clearPort(world, machine, side) {
  const b = machine.body;
  const point = port(machine, side);
  const y = groundAt(world.colliders, point.x, point.z, b.y + 0.72, 0.04, 0.16, floor).y;
  if (y > b.y + 0.7 || coveredBetween(world.colliders, point.x, point.z, 0.27, y + 0.08, y + 1.82)) return null;
  if (castSegment(world.colliders, b.x, b.y + 0.83, b.z, point.x, Math.max(y, b.y) + 0.83, point.z) < 0.99) return null;
  point.y = b.grounded ? y : b.y;
  return point;
}

export function createPartnership(world, machine, primary = true) {
  let human, phase, order;
  let active = false, solo = false;
  let message = '', messageUntil = 0;
  const report = (text) => {
    message = text;
    messageUntil = world.time + 2.6;
  };

  function removeTarget() {
    const at = world.targets.indexOf(human);
    if (at >= 0) world.targets.splice(at, 1);
  }

  function reset(spec = PAIRS[machine.def.id], foot = false, without = false) {
    removeTarget();
    human = spec ? createHuman(spec, machine, world) : null;
    active = Boolean(human && foot);
    phase = order = null;
    solo = without;
    machine.parked = active;
    message = '';
    if (human) {
      if (active) {
        const start = clearPort(world, machine, -1) ?? port(machine, -1);
        Object.assign(human.body, start, { grounded: machine.body.grounded });
        world.targets.push(human);
      }
      human.visible = active;
      human.prev = snapshot(human.body);
    }
  }

  function findPort(cmd, entering) {
    const wanted = cmd.moveX > 0.2 ? 1 : -1;
    const choices = SIDE.map((side) => clearPort(world, machine, side)).filter(Boolean);
    if (!entering) return choices.find((p) => p.side === wanted) ?? choices[0];
    const h = human.body;
    const distance = (p) => Math.hypot(p.x - h.x, p.z - h.z);
    return choices.sort((a, b) => distance(a) - distance(b)).find((p) => distance(p) <= 1.63
      && Math.abs(p.y - h.y) <= (machine.form === BOT ? 2.05 : 1.18)
      && castSegment(world.colliders, h.x, h.y + 0.85, h.z, p.x, p.y + 0.85, p.z) >= 0.99);
  }

  function handoff(cmd) {
    if (solo || !machine.alive || machine.state !== 'ok' || machine.super.on || machine.tie.kind
      || machine.flip.age < 0.18 || human.move || human.stunned > 0 || human.state === 'held') return false;
    const port = findPort(cmd, active);
    if (!port || active && order) {
      report(active ? 'Get beside the machine to board' : 'Exit blocked');
      return false;
    }
    const label = active ? 'enter' : 'exit';
    const [total, latch] = (active ? human.spec.entries : human.spec.exits)[machine.form];
    const b = machine.body;
    const center = { x: lerp(b.x, port.x, 0.4), y: b.y + (machine.form === BOT ? 1.4 : 0.6),
      z: lerp(b.z, port.z, 0.4) };
    const incoming = Math.hypot(b.vx, b.vz);
    const speed = Math.min(incoming * 0.65, human.spec.id === 'luz' ? 14 : 8);
    phase = { label, form: machine.form, port, total, latch, frame: 0, committed: false,
      start: active ? snapshot(human.body) : center, end: active ? center : port,
      vx: incoming >= 0.1 ? b.vx / incoming * speed : 0, vz: incoming >= 0.1 ? b.vz / incoming * speed : 0 };
    order = null;
    if (!active) {
      human.visible = true;
      human.yaw = machine.yaw;
      Object.assign(human.body, center);
      human.prev = snapshot(human.body);
      park(machine);
      machine.parked = true;
    }
    return true;
  }

  function tickHandoff(transfer) {
    const { label, form, total, latch, start, end, vx, vz } = transfer;
    const entering = label === 'enter';
    if (!transfer.committed && (entering && human.stunned > 0 || machine.state !== 'ok')) {
      phase = null;
      human.visible = active;
      machine.parked = active;
      report('Boarding interrupted');
      return;
    }
    const frame = ++transfer.frame;
    const blend = smooth(Math.min(1, frame / latch));
    human.yaw = machine.yaw;
    human.mode = label + '-' + form;
    if (!transfer.committed) {
      const rise = Math.sin(blend * Math.PI) * (form === BOT ? 0.31 : 0.15);
      Object.assign(human.body, { x: lerp(start.x, end.x, blend), y: lerp(start.y, end.y, blend) + rise,
        z: lerp(start.z, end.z, blend) });
    }
    if (frame === latch) {
      transfer.committed = true;
      active = !entering;
      human.visible = active;
      machine.parked = active;
      removeTarget();
      if (active) {
        world.targets.push(human);
        Object.assign(human.body, { vx, vy: machine.body.grounded ? 0 : -1.5, vz, grounded: machine.body.grounded });
        if (Math.hypot(vx, vz) > 4) {
          human.dashUntil = world.time + 0.19;
          if (form === 'car') carry(human, world, 'rollingExit');
        }
      }
      world.events.emit('contestantHandoff', { human, machine, kind: label, form });
    }
    if (frame >= total) phase = null;
  }

  const api = {
    get human() { return human; }, get active() { return active; }, get solo() { return solo; },
    get available() { return Boolean(human); }, get returning() { return Boolean(order); },
    get transition() { return phase; },
    get message() { return world.time < messageUntil ? message : ''; },
    reset,
    start(id, without = false) { reset(CONTESTANTS[id], true, without); },
    step(cmd, dt, held = false) {
      if (!solo && PAIRS[machine.def.id] !== human?.spec) reset();
      if (!human) return false;
      if (!machine.alive && !solo) {
        removeTarget();
        human.visible = false;
        machine.parked = active = false;
        phase = order = null;
        human.alive = false;
        return false;
      }
      if (!human.alive && machine.alive) reset();
      if (held) return active;
      human.prev = snapshot(human.body);
      if (!phase && wasPressed(cmd, ACT.pilot)) handoff(cmd);
      if (phase) {
        tickHandoff(phase);
        rememberPrevious(machine);
        return true;
      }
      if (!active) return false;
      machine.super.charge = Math.min(1, machine.super.charge + dt / machine.def.recharge);
      if (!world.bout) machine.rage = Math.min(100, machine.rage + 14 * dt);
      if (!solo && wasPressed(cmd, ACT.recall)) {
        order = callMachine(machine, human, world, order);
        report(order ? 'Machine returning' : 'No reachable pickup point');
      }
      if (!solo && !order && !machine.body.grounded) {
        rememberPrevious(machine);
        machine.body.vy -= 27 * dt;
        moveBody(world.colliders, machine.body, dt);
        if (machine.body.grounded) park(machine);
      }
      if (order) {
        const status = driveRecall(machine, order, world, dt);
        if (status !== 'coming') {
          park(machine);
          rememberPrevious(machine);
          order = null;
          report(status === 'arrived' ? 'Machine ready to board' : 'Recall stopped at an obstruction');
          world.events.emit('contestantRecall', { human, machine, status });
        }
      }
      if (human.hitstop > 0) {
        human.hitstop -= dt;
      } else if (!tickHurt(human, world, dt)) {
        tickCombat(human, machine, cmd, world, dt);
        tickTravel(human, cmd, world, dt);
      }
      return true;
    },
  };
  if (primary) {
    world.partnership = api;
    world.events.on('place', () => reset());
  } else world.rivalPartnership = api;
  reset();
  return api;
}
