import {prepareSculpt} from '../drivers/sculpts.js';
import { loadout } from '../drivers/kit.js';
import { shapeBody } from '../core/fighter.js';
import { variantOf } from '../modes/variants.js';
import { BoxGeometry, CylinderGeometry, DirectionalLight, Mesh, MeshLambertMaterial, Vector3 } from 'three';
import { CONTESTANTS } from '../contestants/roster.js';
import { createPartnership } from '../contestants/partnership.js';
import { createRehearsal } from '../contestants/rehearsal.js';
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
  const options = { flashes: false, gore: 'confetti', outline: 0.9, quality: 'medium', resolution: 1.35, shadowReach: 16 };
  const stage = createStage(canvas, options);
  stage.configure();
  const { camera, scene } = stage;
  const deck = createDemo();
  const { world, hero } = deck;
  const partnership = createPartnership(world, hero);
  const rehearsal = createRehearsal(world, hero);
  const skins = createSkins();
  const cast = createCast(stage, world, skins, options);
  const arms = createArmsView(scene, world, skins);
  const crowd = createCrowdView(scene, world, skins, stage.compact, options);
  crowd.folk.prepare();
  const props = createPropsView(scene, skins, cast.viewOf);
  const place = booth(scene);
  const focus = new Vector3();
  const portrait = new DirectionalLight(0xffe8de, 1.15);
  portrait.visible = false;
  scene.add(portrait, portrait.target);
  const wall = new Mesh(new BoxGeometry(), new MeshLambertMaterial({ color: 0x70858a }));
  const rail = new Mesh(new CylinderGeometry(0.09, 0.09, 1), new MeshLambertMaterial({ color: 0xff791d }));
  const water = new Mesh(new BoxGeometry(50, 0.02, 48), new MeshLambertMaterial({ color: 0x244e74,
    transparent: true, opacity: 0.62 }));
  const offset = new Vector3(), up = new Vector3(0, 1, 0);
  scene.add(wall, rail, water);

  function fixtures(fixture) {
    wall.visible = Boolean(fixture?.box);
    rail.visible = Boolean(fixture?.rail);
    water.visible = fixture?.water !== undefined;
    if (wall.visible) {
      const { minX, maxX, minY, maxY, minZ, maxZ } = fixture.box;
      wall.position.set((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2);
      wall.scale.set(maxX - minX, maxY - minY, maxZ - minZ);
    }
    if (rail.visible) {
      const { from, to } = fixture.rail;
      offset.set(to.x - from.x, to.y - from.y, to.z - from.z);
      rail.position.set(from.x, from.y, from.z).addScaledVector(offset, 0.5);
      rail.scale.y = offset.length();
      rail.quaternion.setFromUnitVectors(up, offset.normalize());
    }
    if (water.visible) water.position.set(0, fixture.water, 4);
  }
  fixtures(null);
  const effects = createEffects(stage, world, {
    cast, options, rig: { focus, shake() {} }, rumble: { hit() {} }, scenery: { isThin: () => false },
  });
  camera.fov = 37;
  new ResizeObserver(stage.resize).observe(canvas);
  const orbit = { angle: 0.64, pitch: 0.18, zoom: 1, rotate: false };
  let move, running = false, elapsed = 0, accumulator = 0;
  let id, form, human, paired, pedestrian=false, alternate=false, request = 0;

  let slot=0;
  function equip(index){
    slot=index;
    const kit=hero.driver=loadout(id,slot,alternate);
    return kit.gunName+' + '+kit.melee;
  }
  function play(next) {
    move = next;
    if (human) {
      const machineForm = next?.key?.endsWith('-car') || next?.key === 'showcase' && human.id === 'luz'
        ? 'car' : next?.key?.endsWith('-robot') ? 'robot' : form;
      deck.reset(human.machine, machineForm, { key: 'contestant' });
      rehearsal.reset(partnership, human, next, paired);
    } else {
      deck.reset(id, next?.form ?? form, next);
      hero.variant=alternate?id:null;
      hero.driver=pedestrian?loadout(id,slot,alternate):null;
      shapeBody(hero);
    }
    fixtures(human ? world.contestantFixture : null);
    cast.show();
    props.show(world.props);
    effects.follow();
    elapsed = accumulator = 0;
    running = true;
  }
  async function choose(name, mode, alt = false, foot = false, withMachine = true) {
    const token = ++request;
    const spec = CONTESTANTS[name];
    const machine = spec?.machine ?? name;
    await Promise.all([cast.load([machine, rivalOf(machine)]), foot && prepareSculpt(machine, alt)]);
    if (request !== token) return false;
    id = name;pedestrian=foot;
    alternate=Boolean(alt&&variantOf(name));
    form = mode;
    human = spec;
    paired = withMachine;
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
    const subject = human && partnership.human?.visible ? partnership.human.body : motion;
    const { x, y, z } = subject;
    const enemy = target.motion;
    const humanFight = human && move && ['Combat', 'Specials', 'Showcase', 'Weapons'].includes(move.group);
    target.group.visible = Boolean(move?.gap || humanFight) && target.group.visible;
    if (human && !paired) cast.views[0].group.visible = false;
    const combat = target.group.visible;
    const blend = human && partnership.human?.visible ? 0 : hero.flip.p;
    const gap = combat ? Math.hypot(x - enemy.x, z - enemy.z) : 0;
    const part = gap ? Math.min(0.48, 3.3 / gap) : 0;
    // Bring the unposed driver closer while leaving space for raised
    // weapons, jumps and the second fighter during move previews.
    const standing = pedestrian && !move && !combat;
    focus.set(x + part * (enemy.x - x), y + (standing ? 1.08 : pedestrian ? 1.19 : 1.13 + blend * 1.33), z + part * (enemy.z - z));
    if (combat && gap < 9) focus.y += (enemy.y - y) * 0.26;
    if (orbit.rotate) orbit.angle += dt * 0.48;
    const driver=cast.views[0].driverRig;
    const inspect=pedestrian&&orbit.portrait&&!move&&driver?.bones?.face;
    if(inspect){
      inspect.getWorldPosition(focus);
      inspect.getWorldDirection(offset);
      focus.y+=.108;
      for(const limb of driver.limbs)for(const item of limb.items)item.visible=false;
    }
    const yaw = orbit.angle + (inspect?Math.atan2(offset.x,offset.z)-.64:combat || move?.key === 'wall' ? 0.81 : 0);
    const tilt = inspect?orbit.pitch-.18:orbit.pitch+(1-blend)*.13;
    const wide = Math.max(1, (1.22 - blend * 0.36) / stage.aspect);
    const base = human ? paired ? 8.15 : 5.5 : standing ? 4.55 : pedestrian ? 5.35 : 8.65;
    const normal = (base + blend * 2.1 + Math.min(gap, 10) * 0.62 + (move?.height ? 2 : 0)) * wide * orbit.zoom;
    const distance=inspect?Math.max(.64,1.02*orbit.zoom):normal;
    camera.position.set(Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt));
    camera.position.multiplyScalar(distance).add(focus);
    camera.position.y = Math.max(camera.position.y, 0.35);
    camera.lookAt(focus);
    portrait.visible = Boolean(human);
    if (portrait.visible) {
      portrait.position.copy(camera.position);
      portrait.position.y += 3;
      portrait.target.position.copy(focus);
    }
    stage.follow(x, y, z);
    place(x, y, z, human ? '' : move?.key);
  }
  function draw(dt, speed) {
    if (!running) return;
    const flow = speed * dt;
    accumulator += flow;
    while (accumulator >= 1 / 60) {
      if (human) rehearsal.tick();
      else deck.tick();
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
  return { equip, choose, play, draw, transform, orbit, resetCamera, paint,
    get view(){return cast.views[0];},get elapsed() { return elapsed; } };
}
