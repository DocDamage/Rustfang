// Exercise the ticket booth with the real arena registry and match rules.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Group, MeshBasicMaterial } from 'three';
import { createPickupsView } from '../src/render/arms/pickups-view.js';
import { createArenas } from '../src/core/arenas.js';
import { tickReturns } from '../src/core/comeback.js';
import { startBout } from '../src/core/line-up.js';
import { createMenuActions } from '../src/core/menu-actions.js';
import { createRounds } from '../src/core/rounds.js';
import { addFighter, createWorld, setPlace } from '../src/core/sim.js';
import { BOUT } from '../src/config/bout.js';
import { loadElmWorld } from '../src/stages/elm-city/world-data.js';
import { SECRET } from '../src/story/encounter.js';
import { boothPages } from '../src/ui/booth-pages.js';

const world = createWorld(67);
const player = addFighter(world, 'hellblock');
const match = {
  player, world, choose() {},
  go: place => setPlace(world, place),
  fight: (place, level, bots, story, rule) => startBout(world, place, ['tombhaul'], level, undefined, undefined, rule),
};
const arenas = createArenas(match);
assert(!arenas.names().includes('Elm City Armageddon'));
for (const name of ['Timberfall', 'Gilded Apocalypse']) assert.equal(arenas.plan(name).kind, 'world');
for (const {arena} of Object.values(SECRET)) assert(arenas.plan(arena).stage);
for (const name of ['The Colosseum', 'Wasteland Grand Prix']) assert(arenas.modes(name).length);

const original = globalThis.fetch;
globalThis.fetch = async url => new Response(await readFile(url));
try { await loadElmWorld(); } finally { globalThis.fetch = original; }
const names = arenas.names();
assert.equal(new Set(names).size, names.length);
assert(names.includes('Elm City Armageddon') && names.includes('Fair Haven - Poplar St'));
const rounds = createRounds(match, arenas);
const act = createMenuActions({}, match, arenas, {}, rounds, {
  begin: mode => mode === 'fight' ? rounds.fight() : rounds.practise(),
});
let page;
const nav = { open(name) { page = name; }, back() { page = ''; }, redraw() {} };
const pages = boothPages(act, nav, {}, {});
function select(from, name) {
  pages[from]().rows.find(row => row.label === 'Arena').press();
  pages[page]().rows.find(row => row.label === name).press();
  assert.equal(page, '');
  assert.equal(rounds.arena, name);
}

select('training', 'I-95 North');
assert.equal(world.place.name, rounds.city);
await pages.training().rows[0].press();
assert.equal(world.place.name, 'I-95 North');
assert.equal(world.dummies.length, 3);
const root = new Group();
const view = createPickupsView(root, new MeshBasicMaterial(), { layerOf: () => 0 });
const items = world.pickups.map(p => ({ ...p, x: 20, z: 20, health: true }));
assert(items.length > 32);
for (const batch of [items.slice(0, 12), items, items.slice(0, 8)]) {
  view.update(batch, 1, 1, { x: 0, z: 0 });
  for (const mesh of root.children) {
    assert(mesh.count <= mesh.instanceMatrix.count);
    if (mesh.instanceColor) assert.equal(mesh.count, batch.length);
  }
}
select('setup', 'York Street');
assert.equal(world.place.name, 'I-95 North');
rounds.rule = 'car';
await pages.setup().rows[0].press();
assert.equal(world.place.name, 'York Street');
assert.equal(world.sinking, null);
assert.equal(world.bout.rule, 'car');
assert(world.fighters.every(f => f.form === 'car'));
assert.deepEqual(world.bout.stageStarts, world.place.plan.starts);
const opponent = world.fighters[1];
Object.assign(opponent, { alive: false, backAt: 0, lives: 2 });
tickReturns(world);
assert(opponent.alive && opponent.form === 'car');
assert(opponent.body.y >= world.colliders.land.heightAt(opponent.body.x, opponent.body.z) + BOUT.drop);
assert(Math.hypot(opponent.body.x - player.body.x, opponent.body.z - player.body.z) < 190);
player.swims = true;
tickReturns(world);
world.time += 3;
tickReturns(world);
assert(!player.swims && player.form === 'car');
console.log('Practice, Quick Match, district spawns, respawns and vehicle recovery passed.');
