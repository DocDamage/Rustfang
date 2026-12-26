// Things that need noticing at once: the countdown, where a hit came from, low armor, and whose fight is on screen.
import { Vector3 } from 'three';
import { BOUT } from '../config/bout.js';
import { classSetter, css, fill, make, textSetter } from './dom.js';
import { buttonIcon } from './button-icon.js';
import { lettered } from './lettered.js';

const ARCS = 3;
const ARC_LASTS = 0.7;
const TAG_LASTS = 2.6;
const TAG_REACH = 70;
const GO = 0.8; // seconds FIGHT! stays up
const spot = new Vector3();

export function createAlerts(events, input, heroOf) {
  const count = make('div', 'count');
  let counted = '';
  const setBig = classSetter(count, 'open');
  const edge = make('div', 'edge');
  const setEdge = classSetter(edge, 'open');
  const arcs = Array.from({ length: ARCS }, () => ({ node: make('div', 'hit-arc'), left: 0, x: 0, z: 0 }));
  const who = make('b');
  const next = make('span', 'spectate-key');
  const spectate = fill(make('div', 'spectate'), make('span', '', 'WATCHING'), who, next, make('span', '', 'Next'));
  const setWho = textSetter(who);
  const setSpectate = classSetter(spectate, 'open');
  const tagName = make('b');
  const tagBar = make('i');
  const tag = fill(make('div', 'tag'), tagName, fill(make('div', 'tag-bar'), tagBar));
  const setTag = classSetter(tag, 'open');
  const setTagName = textSetter(tagName);
  let tagged = null;
  let tagLeft = 0;
  let device = '';

  function struckFrom(x, z) {
    const arc = arcs.reduce((a, b) => (b.left < a.left ? b : a));
    Object.assign(arc, { left: ARC_LASTS, x, z });
  }
  function touched(f) {
    tagged = f;
    tagLeft = TAG_LASTS;
  }

  events.on('hurt', (f) => {
    const { by } = f.credit;
    if (f === heroOf() && by) struckFrom(by.body.x, by.body.z);
    else if (by === heroOf()) touched(f);
  });
  events.on('bullet', (s) => {
    if (s.target === heroOf()) struckFrom(s.x0, s.z0);
    else if (s.by === heroOf() && s.target?.def) touched(s.target);
  });
  events.on('blocked', ({ from }) => {
    if (from === heroOf() && from) tagLeft = Math.max(tagLeft, 0.5);
  });

  function drawCount(bout, hero, now) {
    const waiting = bout?.phase === 'countdown';
    const go = bout?.phase === 'fight' && bout.clock < GO;
    const gone = bout?.phase === 'fight' && !hero.alive && hero.lives > 0;
    setBig(Boolean(waiting || go || gone));
    const text = waiting ? String(Math.max(1, Math.ceil(((BOUT.countdown - bout.clock) / BOUT.countdown) * 3)))
      : go ? 'FIGHT!' : gone ? `BACK IN ${Math.max(1, Math.ceil(hero.backAt - now))}` : counted;
    if (text === counted) return;
    counted = text;
    count.replaceChildren(lettered(text, go ? '#ffc62e' : '#ff7a1a', { arc: go ? 0.12 : 0 }));
  }

  function drawArcs(me, yaw, dt) {
    for (const arc of arcs) {
      if (arc.left <= 0) continue;
      arc.left -= dt;
      const dx = arc.x - me.body.x;
      const dz = arc.z - me.body.z;
      const angle = yaw - Math.atan2(dx, dz);
      arc.node.style.transform = `rotate(${angle.toFixed(3)}rad)`;
      arc.node.style.opacity = Math.max(0, arc.left / ARC_LASTS).toFixed(2);
    }
  }

  function drawTag(me, camera, dt) {
    tagLeft -= dt;
    const open = tagLeft > 0 && tagged?.alive
      && Math.hypot(tagged.body.x - me.body.x, tagged.body.z - me.body.z) < TAG_REACH;
    if (open) spot.set(tagged.body.x, tagged.body.y + 6, tagged.body.z).project(camera);
    setTag(Boolean(open && spot.z < 1));
    if (!open || spot.z >= 1) return;
    setTagName(tagged.def.name);
    tag.style.setProperty('--own', css(tagged.def.signature));
    tagBar.style.transform = `scaleX(${(tagged.armor / tagged.def.armor).toFixed(3)})`;
    tag.style.transform = `translate(${(spot.x * 50 + 50).toFixed(2)}vw, ${(50 - spot.y * 50).toFixed(2)}vh)`;
  }

  return {
    groups: { edge: [edge], danger: arcs.map((a) => a.node), tag: [tag], spectate: [spectate], count: [count] },
    nodes: [edge, ...arcs.map((arc) => arc.node), tag, spectate, count],
    update(world, watch, camera, yaw, dt) {
      const { hero, bout } = world;
      drawCount(bout, hero, world.time);
      setEdge(hero.alive && hero.armor < hero.def.armor * 0.3);
      drawArcs(hero, yaw, dt);
      drawTag(hero, camera, dt);
      const other = watch.away && watch.target && watch.target !== hero ? watch.target : null;
      setSpectate(Boolean(other));
      if (!other) return;
      setWho(other.def.name);
      who.style.color = css(other.def.signature);
      const now = `${input.device}/${input.padType}`;
      if (now === device) return;
      device = now;
      next.replaceChildren(buttonIcon(input, 'robot', 'jump'));
    },
  };
}
