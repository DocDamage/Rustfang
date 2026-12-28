import { portrait,fallbackPortrait } from '../drivers/portrait.js';
import { driverOf } from '../drivers/roster.js';
import { appearances, appearanceKey } from '../modes/appearance.js';
import { PRIZES } from '../config/career.js';
import { css } from '../core/color.js';
import { ALL_IDS, FIGHTERS } from '../config/fighters.js';
import { installFont } from '../lettering/font.js';
import { library,driverLibrary } from './library.js';
import { viewer } from './viewer.js';
const el = (id) => document.getElementById(id);
const canvas = el('machine');
const roster = el('roster');
const moves = el('moves');
const loading = el('loading');
const search = el('search');
const pressed = (id, state) => el(id).setAttribute('aria-pressed', String(state));
const number = (i) => String(i + 1).padStart(2, '0');
const other = (form) => form === 'robot' ? 'car' : 'robot';
const word = (form) => form === 'car' ? 'Vehicle' : 'Robot';
const [route, query] = location.hash.slice(1).split('?');
const [first, mode, cue] = route.split('/');
const paint = el('paint');
for (const p of PRIZES) paint.add(new Option(p.name, p.id));
const params=new URLSearchParams(query);
const initial=params.get('paint');
if (PRIZES.some((p) => p.id === initial)) paint.value = initial;
const entries=appearances(ALL_IDS);
let id=ALL_IDS.includes(first)?first:ALL_IDS[0];
let alternate=first===id&&params.get('alt')==='1';
let foot=mode==='driver',slot=Number(params.get('kit'));
if(!Number.isInteger(slot)||slot<0||slot>5)slot=0;
let form = mode === 'car' ? 'car' : 'robot';
let app, active, replay, list, token = 0, last, ready = false;
let paused = false, loop = false, tour = false, speed = 1;
const buttons = new Map();
const rosterButtons=entries.map(entry=>{
  const button=document.createElement('button'), image=new Image();
  button.title=button.ariaLabel=entry.name;
  button.dataset.appearance=entry.key;
  image.onerror=()=>{if(foot&&!image.src.startsWith('data:'))image.src=fallbackPortrait(entry.id,entry.alt);};
  image.alt='';image.src='assets/covers/'+entry.id+'.webp';
  button.append(image);
  if(entry.alt){
    button.classList.add('alternate');
    button.style.setProperty('--accent',css(entry.edge));
    const label=document.createElement('small');label.textContent='ALT';
    button.append(label);
  }
  button.onclick=()=>select(entry);
  roster.append(button);
  return button;
});
function showMoves() {
  const filter = search.value.trim().toLowerCase();
  moves.replaceChildren();
  buttons.clear();
  const groups = new Map();
  for (const m of list) {
    if (![m.group, m.name, m.input].some((s) => s.toLowerCase().includes(filter))) continue;
    if (!groups.has(m.group)) {
      const group = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = m.group;
      group.append(heading);
      moves.append(group);
      groups.set(m.group, group);
    }
    const button = document.createElement('button');
    const instruction = document.createElement('small');
    button.append(m.name, instruction);
    instruction.textContent = m.input;
    button.title = m.note;
    button.setAttribute('aria-pressed', String(m === active));
    button.onclick = (event) => {
      setTour(false);
      play(m);
      if (event.detail) canvas.focus({ preventScroll: true });
    };
    groups.get(m.group).append(button);
    buttons.set(m, button);
  }
  if (!buttons.size) moves.textContent = 'No moves found';
  moves.scrollTop = 0;
  el('tour').disabled = !buttons.size;
}
function setPause(value) {
  paused = value;
  el('pause').textContent = value ? 'Resume' : 'Pause';
}
function setTour(on) {
  pressed('tour', tour = on);
  el('tour').textContent = on ? 'Stop' : 'Play all';
  if (on) pressed('loop', loop = false);
}
function mark(m) {
  buttons.get(active)?.setAttribute('aria-pressed', 'false');
  active = m;
  buttons.get(m)?.setAttribute('aria-pressed', 'true');
  if (tour) buttons.get(m)?.scrollIntoView({ block: 'nearest' });
  el('current').textContent = m?.name ?? 'Idle';
  el('time').hidden = !m;
  el('time').value = 0;
  if (m) replay = m;
  el('replay').disabled = !replay;
  share();
  setPause(false);
}
function share() {
  const move = list?.includes(replay) ? '/' + replay.key : '';
  const options=new URLSearchParams();
  if(foot&&slot)options.set('kit',slot);
  if(alternate)options.set('alt','1');
  if(paint.value)options.set('paint',paint.value);
  const tag='#'+id+'/'+(foot?'driver':form)+move+(options.size?'?'+options:'');
  if (location.hash !== tag) {
    try { history.replaceState(null, '', tag); } catch { /* Some file viewers disable history. */ }
  }
}
function previewPaint() {
  const job = PRIZES.find((p) => p.id === paint.value)?.paint;
  const chip = paint.previousElementSibling;
  chip.style.setProperty('--main', job ? css(job.main) : 'var(--paper)');
  chip.style.setProperty('--trim', job ? css(job.trim) : 'var(--dim)');
  app?.paint(job);
}
paint.onchange = () => {
  previewPaint();
  if (ready) share();
};
function play(m) {
  if (!ready) return;
  app.play(m);
  mark(m);
}
function refresh() {
  replay = undefined; search.value = '';
  list = foot?driverLibrary(id,slot,alternate):library(id, form);
  el('mode').textContent = (foot?'Driver':word(form)) + ' moves';
  const flip=el('flip');
  flip.firstChild.nodeValue=foot?'Kit ':'Transform ';
  flip.title=foot?app.equip(slot)+' • Next kit (T)':'Transform (T)';
  flip.lastElementChild.textContent=foot?(slot+1)+' / 6':'→ '+word(other(form));
  el('search').placeholder = 'Search ' + list.length + ' moves';
  showMoves();
}
function fail(error) {
  ready = false;
  console.error(error);
  loading.hidden = false;
  loading.textContent = 'Unable to display the machine. Check WebGL 2 and reload.';
}
async function select(entry, key) {
  const name=entry.id;
  const pending = ++token;
  if (!app) return;
  ready = false;
  loading.hidden = false;
  loading.textContent = 'Building ' + entry.name + '…';
  setTour(false);
  try {
    if (!await app.choose(name, form, entry.alt,foot) || pending !== token) return;
    id=name;alternate=entry.alt;
    const i=entries.indexOf(entry),def=FIGHTERS[id];
    el('number').textContent='Appearance '+number(i)+' / '+entries.length;
    document.querySelector('h1').textContent=foot?driverOf(id,alternate).name:entry.name;
    el('driver').textContent=foot?'Machine':'Driver';
    rosterButtons.forEach((button,j)=>{
      const e=entries[j];
      if(!foot)button.firstChild.src='assets/covers/'+e.id+'.webp';
      else if(j===i)button.firstChild.src=portrait(e.id,e.alt);
      else setTimeout(()=>{
        if(foot&&pending===token)button.firstChild.src=portrait(e.id,e.alt);
      },j*35);
      button.title=button.ariaLabel=foot?driverOf(e.id,e.alt).name+' / '+e.name:e.name;
    });
    el('ride').textContent=foot?entry.name+' • '+driverOf(id,alternate).bio
      :def.ride+(alternate?' • '+def.name+' alternate':'');
    rosterButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    rosterButtons[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    ready = true;
    refresh();
    mark();
    if (key) {
      const match = list.find((m) => m.key === key);
      if (match) { play(match); buttons.get(match).scrollIntoView({ block: 'nearest' }); }
    }
    app.draw(0, 0);
    loading.hidden = true;
  } catch (error) { if (pending === token) fail(error); }
}
function transform() {
  if (!ready) return;
  if(foot){slot=(slot+1)%6;setTour(false);refresh();app.play();mark();return;}
  const before = form;
  form = other(form);
  app.transform(form);
  setTour(false);
  refresh();
  mark({ key: 'transform', form: before, name: word(before) + ' → ' + word(form), seconds: 1.15 });
}
function step(delta) {
  const i=entries.findIndex(e=>e.key===appearanceKey(id,alternate));
  select(entries[(i+entries.length+delta)%entries.length]);
}
function frame(now) {
  const dt = Math.min(0.08, (now - (last ?? now)) / 1000);
  last = now;
  if (ready && !document.hidden) {
    try {
      app.draw(dt, paused ? 0 : speed);
      if (active) {
        el('time').value = app.elapsed / active.seconds;
        if (app.elapsed >= active.seconds) {
          if (tour) {
            const order = [...buttons.keys()];
            const next = order[order.indexOf(active) + 1];
            if (!next) setTour(false);
            play(next);
          } else play(loop ? active : undefined);
        }
      }
    } catch (error) { fail(error); }
  }
  requestAnimationFrame(frame);
}
function clean() {
  const on = document.body.classList.toggle('clean');
  el('restore').hidden = !on;
  canvas.focus();
}
function zoom(step) {
  app.orbit.zoom = Math.min(1.8, Math.max(0.42, app.orbit.zoom * step));
}
function spin(value) { pressed('spin', app.orbit.rotate = value); }
el('spin').onclick = () => spin(!app.orbit.rotate);
el('home').onclick = () => { spin(false); app.resetCamera(); };
el('in').onclick = () => zoom(0.85);
el('out').onclick = () => zoom(1 / 0.85);
el('driver').onclick=()=>{
  if(!ready)return;
  foot=!foot;form='robot';
  select(entries.find(e=>e.key===appearanceKey(id,alternate)));
};
el('flip').onclick = transform;
el('previous').onclick = () => step(-1);
el('next').onclick = () => step(1);
el('replay').onclick = () => play(replay);
el('pause').onclick = () => setPause(!paused);
el('speed').onclick = () => {
  speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1;
  el('speed').textContent = speed + '×';
};
el('loop').onclick = () => {
  setTour(false);
  pressed('loop', loop = !loop);
  if (loop && replay && !active) play(replay);
};
el('tour').onclick = () => {
  if (!ready) return;
  setTour(!tour);
  play(tour ? buttons.keys().next().value : undefined);
};
el('restore').onclick = el('clean').onclick = clean;
search.oninput = () => { setTour(false); showMoves(); };
roster.onwheel = (e) => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { roster.scrollLeft += e.deltaY; e.preventDefault(); }
};
canvas.onwheel = (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.001)); };
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  spin(false);
  let x = e.clientX, y = e.clientY;
  canvas.onpointermove = (event) => {
    if (event.pointerId !== e.pointerId || !canvas.hasPointerCapture(e.pointerId)) return;
    const camera = app.orbit;
    camera.angle -= (event.clientX - x) * 0.011;
    camera.pitch = Math.min(1.25, Math.max(-0.17, camera.pitch + (event.clientY - y) * 0.008));
    x = event.clientX;
    y = event.clientY;
  };
};
canvas.onlostpointercapture = () => { canvas.onpointermove = null; };
addEventListener('keydown', (e) => {
  if (e.target === search || e.target === paint || !ready || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest('button, a') && ['Enter', 'Space'].includes(e.code)) return;
  const actions = { ArrowLeft: 'previous', ArrowRight: 'next', KeyT: 'flip', Space: 'pause', KeyR: 'spin',
    Enter: 'replay', KeyH: 'clean', Escape: 'restore', Equal: 'in', Minus: 'out' };
  if (!actions[e.code] || e.repeat || e.code === 'Escape' && el('restore').hidden) return;
  e.preventDefault();
  el(actions[e.code]).click();
});
async function start() {
  await installFont();
  app = viewer(canvas);
  previewPaint();
  await select(entries.find(e=>e.key===appearanceKey(id,alternate))??entries[0],cue);
  requestAnimationFrame(frame);
}
start().catch(fail);
