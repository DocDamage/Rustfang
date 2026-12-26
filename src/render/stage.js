// The renderer, the lights, and quality that steps down by itself when the frame rate drops.
import {
  Color, DirectionalLight, Fog, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { INK } from '../config/ink.js';
import { LOOK, QUALITY } from '../config/look.js';
import { installInk } from './ink/chunks.js';
import { createPage } from './ink/page.js';
import { SHARED } from './ink/shared.js';
import { createSky } from './sky.js';

installInk();

export function createStage(canvas, options = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.info.autoReset = false;
  const scene = new Scene();
  scene.background = new Color(LOOK.haze);
  scene.fog = new Fog(LOOK.haze, LOOK.fogNear, LOOK.fogFar);
  const camera = new PerspectiveCamera(68, 1, 0.3, 700);
  const sky = createSky();
  const fill = new HemisphereLight(LOOK.skyLight, LOOK.groundLight, LOOK.fillPower);
  const sun = new DirectionalLight(LOOK.sun, LOOK.sunPower);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LOOK.shadowSize, LOOK.shadowSize);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  const reach = LOOK.shadowReach;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 10, far: 320 });
  scene.add(sky, fill, sun, sun.target);

  const page = createPage(renderer, scene.fog, options);

  const quality = { step: QUALITY.startStep, low: 0, high: 0 };
  let width = 0;
  let height = 0;

  function applyQuality() {
    const step = QUALITY.steps[quality.step];
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * step.ratio * (options.resolution ?? 1) / 1.5);
    renderer.setSize(width, height, false);
    page.samples = step.samples;
    sun.castShadow = step.shadows;
  }

  const stage = {
    renderer, scene, camera, quality, page,
    configure() {
      const setting = options.quality + ':' + options.resolution;
      if (quality.setting === setting) return;
      quality.setting = setting;
      quality.step = ({ high: 0, medium: 2, low: 3 })[options.quality] ?? QUALITY.startStep;
      quality.low = quality.high = 0;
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
      if (options.quality && options.quality !== 'auto') return;
      if (options.cap && options.cap < 60) fps *= 60 / options.cap;
      quality.low = fps < QUALITY.lowFps ? quality.low + 1 : 0;
      quality.high = fps > QUALITY.highFps ? quality.high + 1 : 0;
      if (quality.low >= QUALITY.dropAfter && quality.step < QUALITY.steps.length - 1) {
        quality.step += 1;
      } else if (quality.high >= QUALITY.raiseAfter && quality.step > 0) {
        quality.step -= 1;
      } else {
        return;
      }
      quality.low = 0;
      quality.high = 0;
      applyQuality();
    },
    conditions(event) {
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
    follow(x, y, z) {
      sky.position.copy(camera.position);
      const snap = (reach * 2) / LOOK.shadowSize * 8;
      const sx = Math.round(x / snap) * snap;
      const sy = Math.round(y / snap) * snap;
      const sz = Math.round(z / snap) * snap;
      sun.target.position.set(sx, sy, sz);
      sun.position.set(sx + 62, sy + 118, sz - 74);
    },
    /** Thins the haze, so the arena editor can see from one end to the other. */
    clearAir(on) {
      scene.fog.near = on ? LOOK.fogFar : LOOK.fogNear;
      scene.fog.far = on ? LOOK.fogFar * 3 : LOOK.fogFar;
    },
    /** Width of the screen over its height. */
    get aspect() { return width / Math.max(1, height); },
    /** With a `panel`, draws only that part of a comic page. */
    draw(panel = null) {
      SHARED.inkTime.value = (performance.now() / 1000) % 600;
      page.draw(scene, camera, panel);
    },
  };
  stage.resize();
  addEventListener('resize', stage.resize);
  return stage;
}
