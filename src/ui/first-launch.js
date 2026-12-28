// A static choice first. Do not construct the world, renderer or audio until the player continues.
import { loadOptions, saveOptions } from '../core/input/options.js';
import { createPadReader } from '../core/input/pad.js';
import { recall, remember } from '../core/storage.js';
import { fill, make } from './dom.js';

import { boothLines } from '../audio/voice-lines.js';
import { clipPlayer, loadRemaster, remasterReady, speechClip } from '../audio/remaster.js';
import { LESSONS } from './training.js';

const KEY = 'rustfang.admission.v1';
const booth = new Map(boothLines(LESSONS).map(({ id, text }) => [text, id]));
const recording = clipPlayer();

export function stopBoothVoice() {
  recording.stop();
  globalThis.speechSynthesis?.cancel();
}

export async function firstLaunch() {
  loadRemaster();
  if (recall(KEY) === true) return false;
  const options = loadOptions();
  const pad = createPadReader();
  const flash = make('button');
  const play = make('button', '', 'Play intro  /  2 min');
  const skip = make('button', '', 'Skip to booth');
  const all = [flash, play, skip];
  const root = fill(make('section', 'admission'), fill(make('article'),
    make('b', '', 'RUSTFANG     /     BEFORE THE BELL'),
    make('h2', '', 'FLASHING LIGHTS'),
    make('p', '', 'Fast movement and flashes may affect people with photosensitive epilepsy. '
      + 'You can turn off impact flashes here and change this later in Accessibility.'),
    ...all, make('small', '', 'Up / Down to move    •    Enter or the bottom face button to choose')));
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Flashing lights warning');
  document.body.append(root);
  let at = 1;
  function select(i) {
    at = (i + 3) % 3;
    all.forEach((b, n) => b.classList.toggle('selected', n === at));
    flash.textContent = 'Impact flashes   /   ' + (options.flashes ? 'On' : 'Off');
  }
  for (const [i, button] of all.entries()) button.onfocus = () => select(i);
  flash.focus();
  return new Promise((resolve) => {
    let frame;
    function choose(i) {
      if (!i) {
        options.flashes = !options.flashes;
        saveOptions(options);
        select(0);
        return;
      }
      cancelAnimationFrame(frame);
      removeEventListener('keydown', key);
      remember(KEY, true);
      root.remove();
      resolve(i === 1);
    }
    function key(e) {
      if (e.code === 'Tab') {
        e.preventDefault();
        select(at + (e.shiftKey ? -1 : 1));
        all[at].focus();
        return;
      }
      if (e.repeat) return;
      if (!['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', 'Escape'].includes(e.code)) return;
      e.preventDefault();
      if (['ArrowUp', 'KeyW'].includes(e.code)) select(at - 1);
      if (['ArrowDown', 'KeyS'].includes(e.code)) select(at + 1);
      all[at].focus();
      if (e.code === 'Escape') choose(2);
    }
    let held = false;
    function poll() {
      frame = requestAnimationFrame(poll);
      pad.poll(options);
      const bits = pad.buttons & ~pad.previous;
      if (bits & 4096 || !held && pad.left.y > 0.55) select(at - 1);
      if (bits & 8192 || !held && pad.left.y < -0.55) select(at + 1);
      held = Math.abs(pad.left.y) > 0.4;
      if (bits & 3) choose(bits & 2 ? 2 : at);
    }
    all.forEach((b, n) => {
      b.onmouseenter = () => select(n);
      b.onclick = () => choose(n);
    });
    addEventListener('keydown', key);
    poll();
  });
}

export function speak(options, text) {
  stopBoothVoice();
  const volume = options.volume * options.voiceVolume;
  if (!volume) return;
  const clip = speechClip(booth.get(text));
  if (clip) return recording.play(clip, volume);
  if (remasterReady() && !booth.has(text)) return;
  const engine = globalThis.speechSynthesis;
  if (!engine || !globalThis.SpeechSynthesisUtterance) return;
  const voice = engine.getVoices().find((v) => v.localService && v.lang.startsWith('en'));
  if (!voice) return;
  const line = new SpeechSynthesisUtterance(text);
  Object.assign(line, { voice, pitch: 0.76, rate: 1.07, volume: options.voiceVolume * options.volume });
  engine.speak(line);
}
