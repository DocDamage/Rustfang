import {metroText} from '../stages/nyc/subway.js';
import {liftAt} from '../stages/world/grift-rooms.js';
import {closestRide} from '../stages/world/grift-passengers.js';
// Everything on screen during play: gauges, weapons, radar, rivals, the combo callout and the aim marker.
import { Vector3 } from 'three';
import { trackContact } from '../combat/contact.js';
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
  const contact = make('div', 'contact');
  const recent = trackContact(world);
  const marker = make('div', 'marker');
  const reticle = make('div', 'reticle');
  const style = createStyleMeter();
  const stunt = createStuntNote(events);
  const lines = createSpeedLines();
  const [edge, ...notes] = alerts.nodes;
  const root = fill(make('div', 'hud'), edge, lines, status.root, loadout.root, radar.root, rivals.root, rivals.feed,
    fps, callout, style.root, stunt.root, contact, marker, reticle, sinking.root, parts.root, cue.root, ...notes);
  const credit=make("div","map-credit");
  credit.style.cssText="position:absolute;bottom:2px;right:6px;color:white;background:#0009;font:11px sans-serif";
  credit.textContent="© OpenStreetMap contributors (ODbL) · openstreetmap.org/copyright";
  credit.hidden=true;root.append(credit);
  const sign=make('div','park-prompt');
  sign.style.cssText='position:absolute;bottom:14%;left:50%;transform:translateX(-50%);background:#17152dee;' +
    'border:2px solid #ffbf43;padding:8px 16px;color:#fff1bc;font:bold 16px sans-serif;' +
    'text-align:center';
  sign.hidden=true;root.append(sign);
  const setRide=textSetter(sign);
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

  function drawContact(camera, watch) {
    const hit = recent();
    if (!hit || watch.away) {
      if (!contact.hidden) contact.hidden = true;
      return;
    }
    const { x, y, z } = hit.target.body;
    spot.set(x, y + (hit.target.form === 'car' ? 2.3 : 4.6), z).project(camera);
    if (Math.abs(spot.z) > 1 || Math.abs(spot.x) > 1 || Math.abs(spot.y) > 1) {
      contact.hidden = true;
      return;
    }
    const left = Math.min(88, Math.max(12, spot.x * 50 + 50));
    const top = Math.max(13, 50 - spot.y * 50);
    const age = (world.time - hit.at) / hit.life;
    const lift = input.options.reducedMotion ? 0 : age * 3;
    contact.hidden = false;
    contact.style.left = left + '%';
    contact.style.top = (top - lift) + '%';
    contact.style.opacity = Math.min(1, (1 - age) * 4);
    contact.dataset.tone = hit.tone;
    const damage = hit.damage ? Math.max(1, Math.round(hit.damage)) : '';
    const label = (hit.label + ' ' + damage).trim();
    if (contact.textContent !== label) contact.textContent = label;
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
      combat: [callout], contact: [contact], style: [style.root], stunts: [stunt.root],
      performance: [fps], effects: [lines],
      aim: [marker, reticle], parts: [parts.root], collapse: [sinking.root], cue: [cue.root],
    },
    showFps: (value) => setFps(`${Math.round(value)} FPS`),
    update({ player, look, watch }, aiming, camera, dt) {
      const seen = watch.away && watch.target ? watch.target : player;
      setLines(!input.options.reducedMotion && player.tie.kind === 'finish' && world.slow.left > 0.1);
      credit.hidden=!(world.place.nycPlan||world.place.nyc||world.place.rio||world.place.orlando);
      const ride=world.place.boarding&&player.alive&&(player.passenger?.ride??closestRide(world.place,player.body));
      sign.hidden=!ride;
      if(ride?.metro)setRide(metroText(player.passenger,ride));
      else if(ride)setRide(ride.label+'  •  '+(ride.wait&&!player.passenger?
        'Arrives in '+ride.wait+' s':player.passenger?
        'H / D-pad ↑ to exit   •   Jump to launch':'H / D-pad ↑ to board'));
      const lift=world.place.lifts&&!player.passenger&&liftAt(world.place,player.body);
      if(lift){
        sign.hidden=false;
        setRide(`Floor ${1+Math.round(player.body.y/4)} / ${lift.levels}` +
          '  •  H / D-pad ↑ to ascend  •  Brake + tap to descend');
      }
      style.update(player);
      stunt.update();
      status.update(seen, Boolean(world.bout));
      loadout.update(seen);
      parts.update(player, dt);
      cue.update(player, world);
      drawCallout(player);
      drawContact(camera, watch);
      drawAim(look, aiming && player.alive && world.bout?.rule !== 'race', camera);
      loadout.root.hidden = world.bout?.rule === 'race';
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
