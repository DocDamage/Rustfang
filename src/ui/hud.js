// Everything on screen during play: gauges, weapons, radar, rivals, the combo callout and the aim marker.
import { Vector3 } from 'three';
import { createAlerts } from './alerts.js';
import { createCue } from './cue.js';
import { classSetter, fill, make, textSetter } from './dom.js';
import { createLoadout } from './loadout.js';
import { createPartsNote } from './parts-note.js';
import { createRadar } from './radar.js';
import { createRivals } from './rivals.js';
import { createSinkingNote } from './sinking-note.js';
import { createSpeedLines } from './speed-lines.js';
import { createStatus } from './status.js';
import { createStuntNote } from './stunt-note.js';
import { createStyleMeter } from './style-meter.js';

const spot = new Vector3();
const ahead = new Vector3();

export function createHud(world, input) {
  const { events } = world;
  const heroOf = () => world.hero;
  const status = createStatus();
  const loadout = createLoadout(input, events, heroOf);
  const radar = createRadar(events);
  const rivals = createRivals(events);
  const alerts = createAlerts(events, input, heroOf);
  const sinking = createSinkingNote(events);
  const parts = createPartsNote(events, heroOf);
  const cue = createCue(input);
  const fps = make('div', 'fps');
  const callout = make('div', 'callout');
  const calloutName = make('strong');
  const calloutHits = make('span');
  fill(callout, calloutName, calloutHits);
  const marker = make('div', 'marker');
  const reticle = make('div', 'reticle');
  const style = createStyleMeter();
  const stunt = createStuntNote(events);
  const lines = createSpeedLines();
  const [edge, ...notes] = alerts.nodes;
  const root = fill(make('div', 'hud'), edge, lines, status.root, loadout.root, radar.root, rivals.root, rivals.feed,
    fps, callout, style.root, stunt.root, marker, reticle, sinking.root, parts.root, cue.root, ...notes);
  const setLines = classSetter(lines, 'open');
  const setFps = textSetter(fps);
  const setName = textSetter(calloutName);
  const setHits = textSetter(calloutHits);
  const setCallout = classSetter(callout, 'open');
  const setMarker = classSetter(marker, 'open');
  const setReticle = classSetter(reticle, 'open');
  let hits = 0;

  function drawCallout(f) {
    const { combo } = f;
    const open = combo.timer > 0 && combo.hits > 0;
    setCallout(open);
    if (!open) {
      hits = 0;
      return;
    }
    setName(combo.name);
    setHits(`${combo.hits} HIT${combo.hits === 1 ? '' : 'S'}  ${combo.damage.toFixed(0)} DMG`);
    if (combo.hits === hits) return;
    hits = combo.hits;
    callout.classList.remove('bump');
    void callout.offsetWidth; // restarts the bump animation
    callout.classList.add('bump');
  }

  function drawAim(look, aiming, camera) {
    const lock = aiming ? look.lock : null;
    setReticle(aiming && !lock);
    setMarker(Boolean(lock));
    if (!lock) return;
    spot.set(lock.body.x, lock.body.y + 2.1, lock.body.z).project(camera);
    marker.style.transform = `translate(${(spot.x * 50 + 50).toFixed(2)}vw, ${(50 - spot.y * 50).toFixed(2)}vh)`;
  }

  return {
    root,
    groups: {
      ...status.groups, ...loadout.groups, ...alerts.groups,
      radar: [radar.root], rivals: [rivals.root], feed: [rivals.feed],
      combat: [callout], style: [style.root], stunts: [stunt.root], performance: [fps], effects: [lines],
      aim: [marker, reticle], parts: [parts.root], collapse: [sinking.root], cue: [cue.root],
    },
    showFps: (value) => setFps(`${Math.round(value)} FPS`),
    update({ player, look, watch }, aiming, camera, dt) {
      const seen = watch.away && watch.target ? watch.target : player;
      setLines(!input.options.reducedMotion && world.slow.left > 0.1);
      style.update(player);
      stunt.update();
      status.update(seen, Boolean(world.bout));
      loadout.update(seen);
      parts.update(player, dt);
      cue.update(player, world);
      drawCallout(player);
      drawAim(look, aiming && player.alive, camera);
      camera.getWorldDirection(ahead);
      const yaw = Math.atan2(ahead.x, ahead.z);
      alerts.update(world, watch, camera, yaw, dt);
      if (!world.bout) return;
      radar.update(world, seen, yaw);
      rivals.update(world, dt);
      sinking.update(world, seen, yaw);
    },
  };
}
