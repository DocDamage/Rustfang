import {prepareSculpt} from '../drivers/sculpts.js';
import { loadout } from '../drivers/kit.js';
import { shapeBody } from '../core/fighter.js';
import { variantOf } from '../modes/variants.js';
import { Vector3 } from 'three';
import { FACTORY } from '../config/paint.js';
import { createEffects } from '../effects/effects.js';
import { createArmsView } from '../render/arms/arms-view.js';
import { createCast } from '../render/cast.js';
import { createPropsView } from '../render/clutter/props-view.js';
import { createCrowdView } from '../render/crowd/crowd-view.js';
import { createSkins } from '../render/skins/skins.js';
import { createStage } from '../render/stage.js';
import { booth } from './booth.js';
import { createDemo, rivalOf } from './demo.js';

export function viewer(canvas) {
  const options = { flashes: false, gore: 'confetti', outline: 0.9, quality: 'medium', resolution: 1.5 };
  const stage = createStage(canvas, options);
  stage.configure();
  const { camera, scene } = stage;
  const deck = createDemo();
  const { world, hero } = deck;
  const skins = createSkins();
  const cast = createCast(stage, world, skins);
  const arms = createArmsView(scene, world, skins);
  const crowd = createCrowdView(scene, world, skins);
  crowd.folk.prepare();
  const props = createPropsView(scene, skins, cast.viewOf);
  const place = booth(scene);
  const focus = new Vector3();
  const effects = createEffects(stage, world, {
    cast, options, rig: { focus, shake() {} }, rumble: { hit() {} }, scenery: { isThin: () => false },
  });
  camera.fov = 37;
  new ResizeObserver(stage.resize).observe(canvas);
  const orbit = { angle: 0.64, pitch: 0.18, zoom: 1, rotate: false };
  let move, running = false, elapsed = 0, accumulator = 0;
  let id, form, pedestrian=false, alternate=false, request = 0;

  let slot=0;
  function equip(index){
    slot=index;
    const kit=hero.driver=loadout(id,slot,alternate);
    return kit.gunName+' + '+kit.melee;
  }
  function play(next) {
    move = next;
    deck.reset(id, next?.form ?? form, next);
    hero.variant=alternate?id:null;
    hero.driver=pedestrian?loadout(id,slot,alternate):null;
    shapeBody(hero);
    cast.show();
    props.show(world.props);
    effects.follow();
    elapsed = accumulator = 0;
    running = true;
  }
  async function choose(name, mode, alt=false, foot=false) {
    const token = ++request;
    await Promise.all([cast.load([name,rivalOf(name)]),foot&&prepareSculpt(name,alt)]);
    if (request !== token) return false;
    id = name;pedestrian=foot;
    alternate=Boolean(alt&&variantOf(name));
    form = mode;
    play();
    return true;
  }
  function transform(to) {
    if (!id || form === to) return;
    play({ form, key: 'transform', seconds: 1.15 });
    form = to;
  }
  function resetCamera() {
    Object.assign(orbit, { angle: 0.64, pitch: 0.18, zoom: 1, rotate: false });
  }
  function position(dt) {
    const target = cast.views[1];
    const motion = cast.views[0].motion;
    const { x, y, z } = motion;
    const enemy = target.motion;
    target.group.visible = Boolean(move?.gap) && target.group.visible;
    const combat = target.group.visible;
    const blend = hero.flip.p;
    const gap = combat ? Math.hypot(x - enemy.x, z - enemy.z) : 0;
    const part = gap ? Math.min(0.48, 3.3 / gap) : 0;
    focus.set(x + part * (enemy.x - x), y + (pedestrian?1.19:1.13 + blend * 1.33), z + part * (enemy.z - z));
    if (combat && gap < 9) focus.y += (enemy.y - y) * 0.26;
    if (orbit.rotate) orbit.angle += dt * 0.48;
    const yaw = orbit.angle + (combat || move?.key === 'wall' ? 0.81 : 0);
    const tilt = orbit.pitch + (1 - blend) * 0.13;
    const wide = Math.max(1, (1.22 - blend * 0.36) / stage.aspect);
    const distance = ((pedestrian?5.35:8.65 + blend * 2.1) + Math.min(gap, 10) * 0.62 + (move?.height ?
      2 : 0)) * wide * orbit.zoom;
    camera.position.set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt));
    camera.position.multiplyScalar(distance).add(focus);
    camera.position.y = Math.max(camera.position.y, 0.35);
    camera.lookAt(focus);
    stage.follow(x, y, z);
    place(x, y, z, move?.key);
  }
  function draw(dt, speed) {
    if (!running) return;
    const flow = speed * dt;
    accumulator += flow;
    while (accumulator >= 1 / 60) {
      deck.tick();
      accumulator -= 1 / 60;
      elapsed += 1 / 60;
    }
    const alpha = accumulator * 60;
    const now = world.time;
    cast.update(alpha, flow, now, camera.position);
    position(dt);
    arms.update(alpha, flow, now, cast.views, camera.position);
    crowd.update(alpha, now, cast.views, camera.position);
    props.update(alpha, flow, now, cast.views[0].motion);
    effects.update(flow, now, camera);
    stage.draw();
  }
  function paint(job = FACTORY) { hero.paint = job; }
  return { equip, choose, play, draw, transform, orbit, resetCamera, paint, get elapsed() { return elapsed; } };
}
