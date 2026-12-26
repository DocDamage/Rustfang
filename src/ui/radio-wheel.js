// The dial runs on real time even when the match slows down.
import { ACT } from '../core/input/actions.js';
import { KEY_BINDINGS } from '../core/input/bindings.js';
import { padButtonFor } from '../core/input/map-pad.js';
import { keyName, padButtonName } from '../core/input/pad-type.js';
import { saveOptions } from '../core/input/options.js';
import { DIAL } from '../config/radio.js';
import { emblem } from './dial-art.js';

const tau = Math.PI * 2;
const n = DIAL.length;
const pages = ACT.weaponPrev | ACT.weaponNext;
const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

export function createRadioWheel(root, input, audio) {
  const { radio } = audio;
  const wheel = document.createElement('div');
  const notice = document.createElement('div');
  wheel.className = 'rf-tuner';
  notice.className = 'rf-broadcast';
  notice.setAttribute('role', 'status');
  wheel.hidden = notice.hidden = true;
  root.append(wheel, notice);
  wheel.innerHTML = `<div class="rf-dial">
    <article><small></small><strong></strong><em></em><span></span><progress></progress><time></time></article>
    </div><footer></footer>`;
  const dial = wheel.firstElementChild;
  const [band, station, kind, title, bar, timer] = dial.firstElementChild.children;
  const slots = DIAL.map(({ id, fm, index }) => {
    const mark = document.createElement('div');
    const angle = tau * index / n;
    mark.style.left = 50 + 43.5 * Math.sin(angle) + '%';
    mark.style.top = 50 - 43.5 * Math.cos(angle) + '%';
    mark.append(emblem(id), fm);
    dial.append(mark);
    return mark;
  });

  let since, source, x, y, last, memo, showUntil;
  function display() {
    const s = radio.station;
    const point = radio.position(s.index);
    slots.forEach((slot, i) => slot.classList.toggle('tuned', i === s.index));
    band.textContent = s.index ? s.fm + ' FM' : 'Radio off';
    station.textContent = s.name;
    kind.textContent = s.genre;
    title.textContent = point?.track.title || '';
    bar.hidden = !point;
    if (point) bar.value = point.offset / point.track.duration_seconds;
    const duration = point && clock(point.offset) + ' / ' + clock(point.track.duration_seconds);
    timer.textContent = !s.index ? '' : !input.options.radioVolume ? 'Muted' : radio.status || duration || '';
  }
  function cancel() {
    radio.audition();
    wheel.hidden = notice.hidden = true;
    since = last = memo = source = undefined;
  }
  function announce(now, button) {
    const s = radio.station;
    const item = radio.position(s.index)?.track;
    const warning = !input.options.radioVolume ? 'Muted' : radio.status;
    const line = s.index ? s.fm + '  /  ' + s.name : 'Radio off';
    const detail = radio.caption || (s.index ? warning || item?.title : 'Hold ' + button + ' for radio');
    const message = line + '\n' + detail;
    if (message !== memo) {
      notice.textContent = memo = message;
      showUntil = now + 4600;
    }
    notice.hidden = now > showUntil && !radio.caption;
  }
  function commit(index) {
    radio.tune(index);
    saveOptions(input.options);
    audio.squelch();
    cancel();
  }
  function select() {
    const { look, keys } = input;
    const prev = input.latched & ACT.weaponPrev || keys.fresh.has('ArrowLeft');
    const next = input.latched & ACT.weaponNext || keys.fresh.has('ArrowRight');
    let index = radio.index;
    if (prev || next) {
      index = (index + n + (prev ? -1 : 1)) % n;
      x = y = 0;
    } else if (Math.hypot(look.x, look.y) > 0.45) {
      x = look.x * 100;
      y = -look.y * 100;
    } else if (look.mouseX || look.mouseY) {
      x += look.mouseX;
      y += look.mouseY;
      const scale = Math.max(1, Math.hypot(x, y) / 105);
      x /= scale;
      y /= scale;
    }
    if (Math.hypot(x, y) > 19) index = (n + Math.round(Math.atan2(x, -y) * n / tau)) % n;
    look.x = look.y = look.mouseX = look.mouseY = 0;
    input.latched &= ~pages;
    input.command.held &= ~pages;
    if (index !== radio.index) {
      radio.audition(index);
      audio.squelch();
    }
    display();
  }

  let lastStation = 1;
  function step(match) {
    const now = performance.now();
    const { options, pad, keys } = input;
    const quick = options.quickWheels !== false;
    const button = padButtonFor(options, 'car', quick ? 'horn' : 'taunt');
    const result = input.quick.result ?? match.local?.input.quick.result;
    if (result != null) commit(result);
    if (match.world.bout && keys.fresh.has('KeyN') && KEY_BINDINGS.both.radio !== 'KeyN') commit(radio.index + 1);
    const onPad = input.device === 'pad';
    const label = onPad ? padButtonName(input.padType, button) : keyName(KEY_BINDINGS.both.radio);
    const down = pad.buttons & (1 << button);
    if (!source) {
      if (input.latched & ACT.radio) source = 'keys';
      else if (!quick && down && input.latched & ACT.taunt) source = 'pad';
      if (source) since = now;
    }
    input.latched &= ~ACT.radio;
    if (source === 'pad') {
      input.latched &= ~ACT.taunt;
      input.command.held &= ~ACT.taunt;
    }
    if (source && !(source === 'pad' ? down : keys.down.has(KEY_BINDINGS.both.radio))) {
      if (!wheel.hidden) {
        select();
        commit(radio.index);
      }
      else if (source === 'keys') {
        if (radio.index) lastStation = radio.index;
        commit(match.world.bout ? (radio.index ? 0 : lastStation) : radio.index + 1);
      }
      else { input.latched |= ACT.taunt; source = undefined; }
    }
    if (source && now - since >= 210) {
      if (wheel.hidden) {
        wheel.hidden = false;
        notice.hidden = true;
        x = y = 0;
        radio.audition(radio.index);
        wheel.lastElementChild.textContent = (source === 'pad' ? 'Stick to browse' : 'Mouse / scroll / arrows') +
          '   •   Release to tune';
      }
      select();
    } else if (now >= (last || 0)) {
      announce(now, label);
      last = now + 150;
    }
  }
  return { step, cancel, get open() { return !wheel.hidden; } };
}
