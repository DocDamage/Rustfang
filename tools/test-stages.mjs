// Authored stages: run with node tools/test-stages.mjs.
import assert from 'node:assert/strict';
import { createCrew } from '../src/ai/crew.js';
import { createStreets, indexOf, isOpen, openNear, SIZE, spread, lost } from '../src/ai/streets.js';
import { createArenas } from '../src/core/arenas.js';
import { createCommand } from '../src/core/input/actions.js';
import { rivalsOf, startBout } from '../src/core/line-up.js';
import { addFighter, createWorld, stepWorld } from '../src/core/sim.js';
import { groundAt } from '../src/physics/queries.js';
import { STAGES, stagePlan } from '../src/stages/registry.js';
import { PROPS } from '../src/config/props.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };
let tests = 0;
const check = (label, value) => { assert.ok(value, label); tests++; };
const menuWorld = createWorld();
const arenas = createArenas({ world: menuWorld, go() {} });
for (const stage of STAGES) {
  const plan = stagePlan(stage);
  const world = createWorld(186, plan);
  const street = createStreets(world);
  const open = spot => {
    const [x,z] = spot;
    return isOpen(street,x,z) && groundAt(plan.colliders,x,z,200,0,.5,ground).y === 0;
  };
  check(stage.id+' menu selection', arenas.names().includes(stage.name)
    && arenas.plan(stage.name).stage.id === stage.id);
  check(stage.id+' structure count', plan.parts.length === stage.pieces.length && plan.parts.length > 25);
  check(stage.id+' six distinct starts', stage.starts.length === 6
    && new Set(stage.starts.map(p=>p.join())).size===6);
  check(stage.id+' ground starts, spawn and pickups', [...stage.starts,stage.spawn,...stage.pickups].every(open));
  const bare = stagePlan(stage);
  const bareStreets = createStreets({ colliders: bare.colliders });
  check(stage.id+' real props', stage.props.every(p=>Object.hasOwn(PROPS,p.kind) && isOpen(bareStreets,p.x,p.z)
    && groundAt(bare.colliders,p.x,p.z,200,0,.5,ground).y===0));
  const far = new Int16Array(SIZE*SIZE);
  spread(street,openNear(street,stage.starts[0][0],stage.starts[0][1]),far);
  check(stage.id+' connected entrances and pickups', [...stage.starts,...stage.pickups].every(
    ([x,z])=>!lost(far[indexOf(x,z)])));
  check(stage.id+' arena walls', !isOpen(street,stage.reach+1,0)&&!isOpen(street,0,-stage.reach-1));
  const fighter = addFighter(world,'hellblock');
  startBout(world,plan,rivalsOf(fighter.def.id),1);
  const crew = createCrew(world,world.fighters.slice(1),1);
  const player = createCommand();
  for (let i=0;i<600;i++) {
    crew.think();
    stepWorld(world,[player,...crew.commands]);
  }
  check(stage.id+' match tick', world.bout.phase==='fight' && world.fighters.every(f=>
    [f.body.x,f.body.y,f.body.z].every(Number.isFinite)));
  check(stage.id+' replay fresh physics', stagePlan(stage).colliders!==plan.colliders);
  console.log(stage.name+': '+plan.parts.length+' pieces, '+stage.props.length+' interactive props; 600 ticks');
}
console.log(tests+' stage assertions passed');
