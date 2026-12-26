// The tower that can be brought down: it takes damage, groans, leans for three seconds, and falls in planned pieces.
import { TOWER } from '../config/ruin.js';
import { knock, wound } from '../combat/victim.js';
import { addBlock, addBox, addRamp, removeShape, slideBlock } from '../physics/colliders.js';
import { board, isOn, throwRiders } from './riders.js';
import { planFall, wayFrom } from './tower-plan.js';

const SIDES = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };

/** `empty` clears the building's rooms once it is lost. */
export function createTower(world, name, flattened, empty) {
  const group = world.place.city.groups.find((g) => g.name === name);
  const [box, core] = [...group.boxes].sort((a, b) => a.y1 - b.y1);
  const middle = { x: (box.x0 + box.x1) / 2, z: (box.z0 + box.z1) / 2 };
  const slices = [];

  const tower = {
    group, box, core, middle, phase: 'stand', // stand, groan, fall, break, down
    strength: TOWER.strength, stage: 0, harm: { 'x+': 0, 'x-': 0, 'z+': 0, 'z-': 0 }, by: null,
    time: 0, angle: 0, speed: 0, plan: null, danger: null, landed: 0,
    hurt, tick,
    /** Its block is going under, and it goes along. */
    abandon: () => Object.assign(tower, { phase: 'down', danger: null }),
  };

  function hurt(x, y, z, radius, power, by) {
    if (tower.phase !== 'stand' || world.sinking?.soon(middle.x, middle.z)) return;
    if (x < box.x0 - radius || x > box.x1 + radius || z < box.z0 - radius || z > box.z1 + radius
      || y > core.y1 + radius) return;
    const side = Object.keys(SIDES).reduce((a, b) => (toward(b, x, z) > toward(a, x, z) ? b : a));
    const blow = power * (by?.def ? by.def.mass ** TOWER.weight : 1);
    tower.harm[side] += blow;
    tower.strength -= blow;
    tower.by = by ?? tower.by;
    const stage = TOWER.stages.filter((share) => tower.strength <= TOWER.strength * (1 - share)).length;
    if (stage > tower.stage) {
      tower.stage = stage;
      world.events.emit('towerHurt', tower);
    }
    if (tower.strength <= 0) giveWay();
  }

  const toward = (side, x, z) => (x - middle.x) * SIDES[side][0] + (z - middle.z) * SIDES[side][1];

  /** From solid walls to slices that can slide a little as it leans. */
  function giveWay() {
    const way = wayFrom(tower.harm);
    tower.plan = planFall(world, box, core, way, flattened);
    tower.phase = 'groan';
    tower.time = 0;
    empty(group.id, box);
    for (const s of world.colliders.list.filter((shape) => shape.group === group.id)) removeShape(world.colliders, s);
    addBox(world.colliders, box.x0, 0, box.z0, box.x1, TOWER.stump, box.z1, group.id);
    const each = (box.y1 - TOWER.stump) / TOWER.slices;
    for (let i = 0; i <= TOWER.slices; i++) {
      const b = i < TOWER.slices ? box : core;
      const y0 = i < TOWER.slices ? TOWER.stump + i * each : box.y1;
      const y1 = i < TOWER.slices ? y0 + each : core.y1;
      const s = addBlock(world.colliders, { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, y0, y1,
        hx: (b.x1 - b.x0) / 2, hz: (b.z1 - b.z0) / 2, group: group.id });
      slices.push({ shape: s, middle: (y0 + y1) / 2 - TOWER.stump, moved: 0 });
    }
    const { frame } = tower.plan;
    const reach = core.y1 - TOWER.stump;
    const xs = [middle.x - frame.dx * frame.deep, frame.x + frame.dx * reach];
    const zs = [middle.z - frame.dz * frame.deep, frame.z + frame.dz * reach];
    const pad = frame.wide + 5;
    tower.danger = {
      x0: Math.min(...xs) - (frame.dz ? pad : 0), x1: Math.max(...xs) + (frame.dz ? pad : 0),
      z0: Math.min(...zs) - (frame.dx ? pad : 0), z1: Math.max(...zs) + (frame.dx ? pad : 0),
    };
    // Bars slung from its walls go with it.
    const near = (bar, end) => {
      const [x, z] = [bar.x + bar.dx * bar.half * end, bar.z + bar.dz * bar.half * end];
      return x > box.x0 - 1 && x < box.x1 + 1 && z > box.z0 - 1 && z < box.z1 + 1;
    };
    const bars = world.perches.bars.filter((bar) => !near(bar, 1) && !near(bar, -1));
    for (const f of world.fighters) if (f.swing.kind === 'bar' && !bars.includes(f.swing.bar)) f.swing.kind = '';
    world.perches = { ...world.perches, bars };
    world.events.emit('perches', world.perches);
    world.events.emit('towerGroans', tower);
  }

  function groan(dt) {
    const u = Math.min(1, tower.time / TOWER.groan);
    // It gives in jerks rather than smoothly.
    const goal = TOWER.lean * (u * u * 0.7 + 0.3 * (Math.floor(u * 4) / 4));
    tower.angle += (goal - tower.angle) * Math.min(1, dt * 9);
    const { frame } = tower.plan;
    for (const s of slices) {
      const shift = s.middle * Math.sin(tower.angle) - s.moved;
      s.moved += shift;
      slideBlock(s.shape, frame.dx * shift, frame.dz * shift);
      for (const f of world.fighters) {
        if (!isOn(f, box, s.shape.minY) || f.body.y > s.shape.maxY + (s === slices.at(-1) ? 9 : 0.5)) continue;
        f.body.x += frame.dx * shift;
        f.body.z += frame.dz * shift;
      }
    }
    if (u < 1) return;
    tower.phase = 'fall';
    tower.time = 0;
    tower.speed = 0;
    for (const s of slices) removeShape(world.colliders, s.shape);
    for (const f of world.fighters) if (isOn(f, box, TOWER.stump + 1)) board(f, tower, world.time);
    world.events.emit('towerFalls', tower);
  }

  function fall(dt) {
    tower.speed += Math.sin(tower.angle) * TOWER.topple ** 2 * dt;
    tower.angle += tower.speed * dt;
    if (tower.angle < tower.plan.stop) return;
    tower.angle = tower.plan.stop;
    tower.phase = 'break';
    tower.time = 0;
    throwRiders(world, tower);
    world.events.emit('towerBreaks', tower);
  }

  /** Pieces rain down one after another. When the last is down, the wreck is part of the city. */
  function crumble() {
    for (const p of tower.plan.pieces) {
      if (p.down || tower.time < p.lands) continue;
      p.down = true;
      tower.landed += 1;
      world.events.emit('pieceLands', { piece: p, tower });
    }
    if (tower.landed < tower.plan.pieces.length) return;
    tower.phase = 'down';
    tower.danger = null;
    const { wreck } = tower.plan;
    const dry = (b) => !world.sinking || world.sinking.isDry((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2);
    wreck.blocks = wreck.blocks.filter(dry);
    wreck.ramps = wreck.ramps.filter(dry);
    const { blocks, ramps } = wreck;
    world.ruin.flatten(blocks, tower.by);
    for (const b of blocks) addBox(world.colliders, b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, group.id).easy = b.y0 === 0;
    for (const r of ramps) {
      addRamp(world.colliders, r.x0, r.y0, r.z0, r.x1, r.y1, r.z1, r.rise, group.id).easy = true;
    }
    crush([...blocks, ...ramps]);
    world.ruin.shape += 1;
    world.events.emit('towerFell', tower);
  }

  function crush(blocks) {
    tower.crushed = [];
    for (const f of world.fighters) {
      const b = f.body;
      const under = blocks.filter((k) => b.x > k.x0 - 0.8 && b.x < k.x1 + 0.8 && b.z > k.z0 - 0.8 && b.z < k.z1 + 0.8
        && b.y < k.y1 - 0.3 && b.y + b.height > k.y0);
      if (!f.alive || !under.length) continue;
      if (f.climb.active) f.climb.active = false;
      b.y = Math.max(...under.map((k) => k.y1)) + 0.05;
      f.prev.y = b.y;
      wound(f, f.def.armor * TOWER.crush, tower.by, world);
      tower.crushed.push(f);
      world.events.emit('crushed', f);
      if (f.alive) knock(f, { from: null, vx: 0, vy: 9, vz: 0, heavy: true }, world);
    }
  }

  function tick(dt) {
    if (tower.phase === 'stand' || tower.phase === 'down') return;
    tower.time += dt;
    if (tower.phase === 'groan') groan(dt);
    else if (tower.phase === 'fall') fall(dt);
    else crumble();
  }

  return tower;
}
