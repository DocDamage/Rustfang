import {fixedView} from "./sports/depth.js";
import {createClubPass} from './club-pass.js';
import { outdoorLighting } from './atmosphere.js';
import { createReflection } from './reflections.js';
// The renderer, the lights, and quality that steps down by itself when the frame rate drops.
import {
  Color, DirectionalLight, Fog, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { INK } from '../config/ink.js';
import { adjustQuality, resetQuality, pixelRatio } from './quality.js';
import { LOOK, QUALITY } from '../config/look.js';
import { installInk } from './ink/chunks.js';
import { localLights } from './local-lights.js';
import { realismPilot } from '../sculpted/realism.js';
import { createPage as linearPage } from './ink/gear/page.js';
import { installInk as installLinear } from './ink/gear/chunks.js';
import { createPage } from './ink/page.js';
import { SHARED } from './ink/shared.js';
import { createSky } from './sky.js';

if (realismPilot) installLinear();
else installInk();

export function createStage(canvas, options = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  // Software WebGL uses system memory for both GPU and CPU copies, including the texture array.
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=debug&&
    /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const compact=options.quality==='low'||(options.quality==='auto'&&
    (software||(globalThis.navigator?.deviceMemory??8)<=4));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.info.autoReset = false;
  const scene = new Scene();
  scene.background = new Color(LOOK.haze);
  scene.fog = new Fog(LOOK.haze, LOOK.fogNear, LOOK.fogFar);
  const camera = new PerspectiveCamera(68, 1, 0.3, 700);
  const sky = createSky();
  scene.userData.stageSky = sky;
  const fill = new HemisphereLight(LOOK.skyLight, LOOK.groundLight, LOOK.fillPower);
  const sun = new DirectionalLight(LOOK.sun, LOOK.sunPower);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LOOK.shadowSize, LOOK.shadowSize);
  // A turntable only needs to cover the platform. Scale the depth offset
  // with shadow texel size so boot and wheel shadows stay in contact.
  const reach = options.shadowReach ?? LOOK.shadowReach;
  sun.shadow.bias = -0.0006 * (reach / LOOK.shadowReach);
  sun.shadow.normalBias = 0.06 * (reach / LOOK.shadowReach);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 320 });
  scene.add(sky, fill, sun, sun.target);

  const page = (realismPilot ? linearPage : createPage)(renderer, scene.fog, options);
  const fixed=software?fixedView(renderer,scene,page):null;

  const quality = {};
  resetQuality(quality, options);
  let width = 0;
  let height = 0;

  function applyQuality() {
    const step = QUALITY.steps[quality.step];
    renderer.setPixelRatio(pixelRatio(quality.step, options, devicePixelRatio));
    renderer.setSize(width, height, false);
    page.level = quality.step;
    page.samples = step.samples;
    sun.castShadow = step.shadows;
    page.compact=quality.step===3;
    scene.userData.lowRoad=page.compact;
    SHARED.inkCompact.value=page.compact?1:0;
  }

  const clubPass=createClubPass(renderer);
  const reflect=createReflection(renderer,scene,compact);
  let land,override=false,lighting,source;
  const daylight=outdoorLighting(scene,sky,sun,fill);
  const stage = {
    renderer, scene, camera, quality, page, compact, software,
    releaseTeamView() {
      // Drop the old scene and render targets before streaming the next venue.
      // Otherwise a fixed-camera render may keep both stadiums alive until the next draw.
      fixed?.(null);
      renderer.renderLists.dispose();
    },
    configure() {
      const setting = options.quality + ':' + options.resolution;
      if (quality.setting === setting) return;
      quality.setting = setting;
      resetQuality(quality, options);
      if (compact && options.quality==='auto') quality.step=2;
      applyQuality();
    },
    resize() {
      width = canvas.clientWidth || innerWidth;
      height = canvas.clientHeight || innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      applyQuality();
    },
    /** Called once a second with the measured frame rate. */
    watchFrameRate(fps) {
      if (adjustQuality(quality, options, fps)) applyQuality();
    },
    atmosphere(world){
      if(realismPilot && source!==world){
        source=world;lighting=localLights(world,options);
      }
      land=world.colliders.land;
      daylight.update(world.air,!override);
    },
    vegasTime(minutes) {
      const hour=minutes/60;
      const daylight=Math.min(1,Math.max(0,Math.cos((hour-12)*Math.PI/12)*3));
      const night=Math.min(1,Math.max(0,-Math.cos((hour-12)*Math.PI/12)*3-.3));
      const light=1-night*.62;
      sky.material.color.setRGB(light,light+daylight*.38,1+daylight*.5);
      scene.fog.near=135;
      scene.fog.far=490;
      scene.fog.color.setRGB(.175*light+.15*daylight,.058*light+.33*daylight,.165-.09*night+.31*daylight);
      sun.intensity=LOOK.sunPower*light;
      fill.intensity=LOOK.fillPower*(1-night*.45);
    },
    conditions(event) {
      override=['night_race','last_ride','dirt_storm'].includes(event);
      const storm = event === 'dirt_storm';
      const night = event === 'night_race';
      const midway = event === 'last_ride';
      if (midway) {
        scene.fog.near = 20;
        scene.fog.far = 130;
        scene.fog.color.setHex(0x3a6569);
        sky.material.color.setHex(0x50898c);
        SHARED.inkSun.value.setHex(0xffeab8).multiplyScalar(INK.sunGain);
        SHARED.inkShadeTint.value.setHex(0x42727c).multiplyScalar(INK.shadeGain);
        fill.intensity = LOOK.fillPower * 0.87;
        sun.intensity = LOOK.sunPower * 0.84;
        return;
      }
      scene.fog.near = storm ? 5 : night ? 25 : LOOK.fogNear;
      sky.material.color.setHex(night ? 0x424478 : storm ? 0xdfa561 : 0xffffff);
      SHARED.inkSun.value.setHex(night ? 0xa4b9ff : INK.sun).multiplyScalar(INK.sunGain * (night ? 0.58 : 1));
      SHARED.inkShadeTint.value.setHex(night ? 0x424878 : INK.shade).multiplyScalar(INK.shadeGain);
      scene.fog.far = storm ? 62 : night ? 142 : LOOK.fogFar;
      scene.fog.color.setHex(storm ? 0xb37649 : night ? 0x272336 : LOOK.haze);
      fill.intensity = LOOK.fillPower * (night ? 0.45 : 1);
      sun.intensity = LOOK.sunPower * (night ? 0.32 : 1);
    },
    /** Keeps the sky and the sun's shadow window around the action. */
    follow(x, y, z, eye = camera) {
      sky.position.copy(eye.position);
      const snap = (reach * 2) / LOOK.shadowSize * 8;
      const sx = Math.round(x / snap) * snap;
      const sy = Math.round(y / snap) * snap;
      const sz = Math.round(z / snap) * snap;
      sun.target.position.set(sx, sy, sz);
      sun.position.copy(sun.target.position).add(daylight.direction);
    },
    /** Thins the haze, so the arena editor can see from one end to the other. */
    clearAir(on) {
      scene.fog.near = on ? LOOK.fogFar : LOOK.fogNear;
      scene.fog.far = on ? LOOK.fogFar * 3 : LOOK.fogFar;
    },
    /** Width of the screen over its height. */
    get aspect() { return width / Math.max(1, height); },
    /** With a `panel`, draws only that part of a comic page. */
    drawHalf(eye, side) {
      SHARED.inkTime.value = (performance.now() / 1000) % 600;
      lighting?.(eye.position,sun.intensity<1.95,page.machines);
      reflect(eye,land);
      page.draw(scene, eye, { x: side * 0.5, y: 0, w: 0.5, h: 1, split: true });
    },
    draw(panel = null, eye = camera) {
      if(fixed){
        if(stage.fixedTeam&&!panel&&eye===camera)return fixed(stage.fixedTeam,eye);
        fixed(null);
      }
      if(stage.club&&!panel&&eye===camera)return clubPass.draw(stage.club,eye);
      clubPass.release();
      SHARED.inkTime.value = (performance.now() / 1000) % 600;
      lighting?.(eye.position,sun.intensity<1.95,page.machines);
      reflect(eye,land);
      page.draw(scene, eye, panel);
    },
  };
  stage.resize();
  addEventListener('resize', stage.resize);
  return stage;
}
