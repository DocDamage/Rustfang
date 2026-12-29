import {driverShots} from './arms/driver-shots.js';
import {sampleHands} from './strike-pose.js';
import {shellGeometry} from './world/sheet-shell.js';
import {skinDamage} from './skin-damage.js';
import {debrisView} from './debris-view.js';
import { syncWater } from "./water-surface.js";
import { driverLayer,presentDriverGun } from '../drivers/motion.js';
// Everyone on stage. Each machine is built once, a little at a time while the title is up, and then kept.
import { DETAIL } from '../config/look.js';
import { FIGHTER_IDS } from '../config/fighters.js';
import { GASP } from '../config/finish.js';
import { BOT } from '../core/fighter.js';
import { clamp01 } from '../core/maths.js';
import { loadLook, lookOf } from '../vehicles/roster.js';
import { createFighterView } from './fighter-view.js';
import { variantLook } from '../vehicles/boss-variants.js';
import { forge } from './part-mesh.js';
import { withBlenderArmor } from '../vehicles/blender-meshes.js';
import { lendPictures } from './skins/lend.js';

// The booth displays one machine. choose() and load() fetch the selected roster on demand.
const opening = FIGHTER_IDS.slice(0, 1);
export function createCast({ scene, page, quality }, world, skins, options) {
  const drivers=driverLayer(scene, options),shots=driverShots(world);
  const damage=skinDamage(world);
  const debris=debrisView(scene,world);
  const views = new Map();
  const steps = new Map(); // machines still being built
  let shown = [];
  let loading = false;

  /** Every step of putting one machine together, ending with its picture. */
  function* build(id, f, alt = false) {
    const look = withBlenderArmor(id, alt ? variantLook(id,lookOf(id)) : lookOf(id), alt);
    const lent = lendPictures(id, look, skins);
    yield;
    const mesh = yield* forge(look.model.parts, { ...look.model.colors, owner: id }, skins);
    skins.follow(lent, mesh.geometry);
    yield;
    const view = createFighterView(f, world, mesh, look, id);
    view.lend = () => lendPictures(id, look, skins);
    view.variant = alt ? id : null;
    views.set(alt ? id + '-boss' : id, view);
  }

  function finish(id, f, alt = false) {
    const key=alt ? id + '-boss' : id;
    if (!steps.has(key)) steps.set(key, build(id, f, alt));
    const work = steps.get(key);
    while (!work.next().done);
    steps.delete(key);
  }

  // Grabbed fighters need their holder's current pose. Defer just those views, reusing the same list.
  const held = [];
  const near2 = DETAIL.from[0] ** 2, far2 = DETAIL.from[1] ** 2;
  function pose(view, holder, alpha, flow, now, eye) {
    const { x, y, z } = view.motion;
    const distance2 = (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2;
    const compact=world.place.kind==='world'&&quality?.step===3;
    view.setDetail(distance2 < near2 ? 0 : distance2 < far2 ? 1 : 2);
    if(compact && distance2>20 && view.road){
      page.lightModels.push(view.road);
      if(view.road.kit.road)page.lightModels.push(view.road.kit.road);
    }
    view.update(alpha, flow, now, holder);
    const f = view.fighter;
    const away = view.style.vanishes && f.dash.time > 0 && f.form === BOT;
    view.group.visible = !away && !(view.wreck.on && view.wreck.gone);
    const shot=f.driver?shots.aim(f):null,guest=f===world.hero?world.coco:null;
    const root=drivers.draw(view,now,flow,guest,{shot,distance2,compact})??view.group;
    sampleHands(world,view);
    if(view.damageRoot&&(view.damageRoot!==root||view.damageOwner!==f||
      view.damagePlacement!==f.placement||(!view.wasAlive&&f.alive)))damage.reset(view.damageRoot);
    view.damageRoot=root;view.damageOwner=f;view.damagePlacement=f.placement;view.wasAlive=f.alive;
    damage.apply(f,root);
    if(f.driver){
      presentDriverGun(view.driverRig,shot,now);
      shots.capture(f,view.driverRig);
    }
  }

  const cast = {
    get views() { return shown; },
    viewOf: (f) => shown.find((view) => view.fighter === f),
    /** Shows the machines of everyone in the world. Their models have to be loaded. */
    show() {
      const next = world.fighters.map((f, i) => {
        const { id, signature } = f.def;
        const alt=f.variant===id, key=alt ? id + '-boss' : id;
        if (!views.has(key)) finish(id, f, alt);
        const view = views.get(key);
        view.lend();
        view.seat(f);
        view.setPlace(i);
        view.meet = cast.viewOf;
        page.setMark(i, signature);
        return view;
      });
      for (const view of shown) if (!next.includes(view)) scene.remove(view.group);
      for (const view of next) scene.add(view.group);
      shown = next;
      page.machines=next;
    },
    /** Spends a few milliseconds on machines nobody has asked for yet. */
    prepare(budget) {
      const id = opening.find((name) => !views.has(name));
      if (!id || loading) return;
      if (!lookOf(id)) {
        loading = true;
        loadLook(id).finally(() => { loading = false; });
        return;
      }
      if (!steps.has(id)) steps.set(id, build(id, world.fighters[0]));
      const until = performance.now() + budget;
      const work = steps.get(id);
      while (performance.now() < until) {
        if (!work.next().done) continue;
        steps.delete(id);
        return;
      }
    },
    /** How many machines are ready to fight, out of how many. */
    get ready() { return opening.filter((id) => views.has(id)).length / opening.length; },
    // Loose arms and wreck props may render before the alternate's mesh is constructed.
    async loadSkins(ids) {
      const looks=await Promise.all(ids.map(loadLook));
      looks.forEach((look,i)=>lendPictures(ids[i],look,skins));
    },
    /** Loads the models of a whole line-up. */
    async load(ids) {
      await Promise.all(ids.map(loadLook));
      // Wrecks can use the arriving fighter's decals as soon as the bout event fires.
      for (const id of ids){
        if (!views.has(id)) finish(id, world.hero);
        // Build sheet adjacency at load, outside combat and the frame loop.
        views.get(id).group.traverse(m=>{
          if(m.isSkinnedMesh&&m.geometry?.attributes.position)shellGeometry(m.geometry);
        });
      }
    },
    /** The fewest pieces that still look right from where the camera is. */
    update(alpha, flow, now, eye) {
      syncWater(world);
      drivers.clear(world.fighters);
      held.length = 0;
      if(page.lightModels)page.lightModels.length=0;
      for (let i = 0; i < shown.length; i++) {
        const view = shown[i];
        const { alive, gasp, tie } = view.fighter;
        if (alive && tie.kind === 'grab' && !tie.lead) held.push(view);
        else pose(view, null, alpha, flow, now, eye);
        page.setBurn(i, alive && gasp.on ? 2 - clamp01((gasp.until - now) / GASP.time) : 0);
      }
      for (const view of held) pose(view, cast.viewOf(view.fighter.tie.with), alpha, flow, now, eye);
      shots.finish(flow);
      debris();
    },
  };
  return cast;
}
