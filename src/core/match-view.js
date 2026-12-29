import {rideView} from '../render/campus/water.js';
import { counterView } from "../render/sports/world-match.js";
import {sportsShot} from '../render/world/park-play.js';
import {riverShot} from '../render/world/river-cast.js';
import {clubShot} from '../render/world/club-show.js';
import { bossShot } from '../render/boss-camera.js';
import { Vector3 } from 'three';
import { clamp, damp } from './maths.js';
import { castSegment } from '../physics/queries.js';
import { reducedMotion } from './input/accessibility.js';
import { isHeldBack } from './bout.js';
import { SHOWCASE } from '../config/gestures.js';

// Keep the camera and frame passes together. Local play and the garage can change mid-match.
export function createMatchView(match, stage, input, views, getBooth) {
  const { world, player, look, rig, teamView, scenery, partnership, rumble, cast, watch, panels } = match;
  const { modeView, showcase, flying, arms, crowd, effects, sportView } = views;
  const humanFocus = new Vector3();
  const humanCamera = new Vector3();
  let buildTime = 0;
  function steadyRumble() {
    if (!player.alive) return '';
    if (player.car.boosting) return 'boost';
    if (player.car.drifting) return 'drift';
    return player.jump.charging || player.attack.holding ? 'charge' : '';
  }

  return {
    drawEmpty(dt, middle) {
      stage.club=null;
      const { view } = match;
      buildTime += dt;
      view.group.visible = false;
      scenery.update(1, 0, world.time, player, view.motion, stage.camera.position);
      effects.update(dt, world.time, stage.camera);
      scenery.clearView(stage.camera.position, [], dt, buildTime, -1);
      stage.follow(middle.x, 0, middle.z);
    },
    draw(alpha, flow, dt, orbit) {
      const { local } = match, booth = getBooth();
      if(!orbit&&!local&&!panels.on&&teamView.stationary(world.sports?.match,dt,alpha))return;
      modeView.update();
      if(orbit||!world.sports?.match)teamView.clear();
      const now = world.time - (1 - alpha) / 60;
      stage.club=null;
      if(!orbit&&!local&&world.clubs?.panel&&!world.river?.menu&&!panels.on){
        clubShot(world.clubs,stage.camera,input.options.reducedMotion||stage.compact);
        stage.club=scenery.view.focused?.(world.clubs,stage.camera.position,now);
        if(stage.club)return;
      }
      showcase.update(orbit ? (booth ? 'garage' : 'title') : '', orbit ? dt : flow);
      stage.page.blurring = input.options.blur && !reducedMotion(input.options)
        && player.car.boosting && !orbit;
      const eye = stage.camera.position;
      cast.update(alpha, flow, now, eye);
      sportView.update(alpha, flow, now);
      const seen = watch.pick(cast.viewOf(player), cast, dt);
      const { ride } = seen.fighter.body;
      scenery.update(alpha, flow, now, player, seen.motion, eye);
      flying.update(alpha, cast.views.find((view) => view.cable.on)?.cable ?? seen.cable);
      arms.update(alpha, flow, now, cast.views, eye, local?.camera.position);
      crowd.update(alpha, now, cast.views, eye);
      if (booth) booth.frame(seen.motion, dt);
      else if (orbit) rig.orbit(seen.motion, dt, performance.now() / 1000);
      else if (bossShot(world,stage.camera,rig,input.options)) { /* encounter camera */ }
      else if (watch.away) rig.circle(seen.motion, world, dt, performance.now() / 1000);
      else if (isHeldBack(world) && world.bout.clock < SHOWCASE.stand) rig.present(seen.motion, look, dt);
      else if (sportView.on) sportView.shoot(dt, input.options);
      else if (partnership.active) {
        const { body, prev } = partnership.human;
        humanFocus.set(prev.x + (body.x - prev.x) * alpha, prev.y + (body.y - prev.y) * alpha + 1.24,
          prev.z + (body.z - prev.z) * alpha);
        const distance = 6.8 * input.options.cameraDistance;
        const pitch = clamp(look.pitch + 0.11, -0.5, 0.75);
        humanCamera.set(-Math.sin(look.yaw) * distance * Math.cos(pitch), 0.8 + Math.sin(pitch) * distance,
          -Math.cos(look.yaw) * distance * Math.cos(pitch)).add(humanFocus);
        const clear = castSegment(world.colliders, humanFocus.x, humanFocus.y, humanFocus.z,
          humanCamera.x, humanCamera.y, humanCamera.z);
        humanCamera.lerp(humanFocus, clear < 1 ? 1 - Math.max(0.15, clear - 0.07) : 0);
        stage.camera.position.lerp(humanCamera, damp(17, dt));
        stage.camera.up.set(0, 1, 0);
        stage.camera.lookAt(humanFocus);
        rig.snap(humanFocus);
      } else rig.update(seen.motion, look, world, dt, performance.now() / 1000);
      if(!orbit&&!local&&world.coco?.active)rideView(world.coco,stage.camera);
      let park=null; // where a park challenge is, for its shadows
      if(!orbit&&!local&&(world.clubs?.panel||world.river?.menu||world.sports?.active)){
        if(world.sports?.match)teamView.update(world.sports.match,dt,alpha);
        else if(world.sports?.active){
          park=sportsShot(world.sports,stage.camera,input.options.reducedMotion,now-world.time);
        }
        else if(world.river?.menu)riverShot(world.river,stage.camera,input.options.reducedMotion);
        else clubShot(world.clubs,stage.camera,input.options.reducedMotion);
        seen.group.visible=false;
        if(seen.driverRig)seen.driverRig.root.visible=false;
        if(seen.damageRoot)seen.damageRoot.visible=false;
      }
      if(!orbit&&!local&&!panels.on&&world.sports?.desk?.near&&!world.clubs?.panel&&!world.river?.menu)
        counterView(world.sports,stage.camera);
      panels.release(stage.camera);
      if (!orbit && !local && input.options.comicPanels && !input.options.reducedMotion) {
        panels.update(seen.fighter, dt, stage.camera);
      } else if (panels.on) panels.clear();
      world.bout?.story?.draw?.(stage, cast, flow);
      effects.impact.update(dt, stage.camera);
      effects.update(flow, now, stage.camera);
      stage.atmosphere(world);
      const points = partnership.active ? [humanFocus] : rig.points(seen.motion);
      scenery.clearView(eye, points, dt, now, ride.on ? ride.curve.group : -1, local?.camera.position);
      if (booth) stage.follow(seen.motion.x, 0, seen.motion.z);
      else if (sportView.on && !orbit) stage.follow(sportView.focus.x, 0, sportView.focus.z);
      else if (park) stage.follow(park.x, park.y, park.z);
      else stage.follow(rig.focus.x, rig.focus.y, rig.focus.z);
      if (!orbit && !watch.winner) rumble.update(dt, steadyRumble());
      if (local && !orbit && !sportView.on) {
        const second = cast.viewOf(local.fighter);
        local.camera.aspect = stage.aspect / 2;
        local.camera.updateProjectionMatrix();
        local.rig.update(second.motion, local.look, world, dt, performance.now() / 1000);
      }
    },
    drawSplit(display) {
      const { local } = match;
      if (!local || sportView.on) return false; // both players share the broadcast of a ball game
      const separate = display.active();
      stage.camera.aspect = separate ? stage.aspect : stage.aspect / 2;
      stage.camera.updateProjectionMatrix();
      if (!separate) stage.drawHalf(stage.camera, 0);
      const eye = local.camera.position;
      const seen = cast.viewOf(local.fighter);
      scenery.clearView(eye, local.rig.points(seen.motion), 0, world.time, -1, stage.camera.position);
      stage.follow(local.rig.focus.x, local.rig.focus.y, local.rig.focus.z, local.camera);
      if (separate) {
        local.camera.aspect = display.aspect;
        local.camera.updateProjectionMatrix();
        stage.draw(null, local.camera);
        display.present(stage.renderer.domElement, local.fighter);
        const focus = rig.focus;
        stage.follow(focus.x, focus.y, focus.z);
        stage.draw();
      } else stage.drawHalf(local.camera, 1);
      return true;
    },
  };
}
