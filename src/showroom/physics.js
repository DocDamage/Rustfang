import { PHYSICS_TIERS } from '../drivers/physics-config.js';

export function physicsPanel(el, params) {
  const button = el('physics-toggle'), panel = el('physics');
  const quality = el('physics-quality'), clip = el('physics-clip');
  let rig, autoOpen = params.get('physics') === '1';
  const sliders = new Map();
  const label = s => s[0].toUpperCase() + s.slice(1);
  for (const tier of PHYSICS_TIERS) quality.add(new Option(label(tier), tier));
  for (const key of ['stiffness','gravity','damping','elasticity','collision']) {
    const row = document.createElement('label');
    const input = document.createElement('input'), value = document.createElement('output');
    input.type = 'range';
    input.min = key === 'stiffness' ? 10 : 0;
    input.max = 200;
    input.step = 5;
    input.setAttribute('aria-label', label(key));
    input.oninput = () => {
      value.value = input.value + '%';
      rig.physicsControls[key] = input.valueAsNumber / 100;
    };
    sliders.set(key,input);
    row.append(label(key), value, input);
    el('physics-sliders').append(row);
  }
  function show(open) {
    if (open && !el('colors').hidden) el('color-toggle').click();
    panel.hidden = !open;
    panel.parentElement.classList.toggle('physics-open',open);
    button.setAttribute('aria-expanded',String(open));
  }
  function sync() {
    quality.value = rig.previewQuality ?? '';
    clip.value = rig.physicsClipName ?? '';
    rig.physicsControls ??= {};
    for (const [key,input] of sliders) {
      input.value = 100 * (rig.physicsControls[key] ?? 1);
      input.oninput();
    }
  }
  button.onclick = () => show(panel.hidden);
  el('color-toggle').addEventListener('click', () => show(false));
  el('physics-close').onclick = () => { show(false); button.focus(); };
  quality.onchange = () => { rig.previewQuality = quality.value || undefined; };
  clip.onchange = () => { rig.physicsClipName = clip.value; };
  el('physics-reset').onclick = () => {
    rig.physicsControls = {};
    rig.previewQuality = undefined;
    rig.physicsClipName = '';
    sync();
  };
  return target => {
    show(false);
    rig = target;
    button.hidden = !rig?.physics;
    if (button.hidden) return;
    clip.length = 1;
    for (const item of rig.physics.clips ?? []) clip.add(new Option(label(item.name)+' loop',item.name));
    clip.disabled = clip.length === 1;
    sync();
    if (autoOpen) show(true);
    autoOpen = false;
  };
}
