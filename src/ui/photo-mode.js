import { PAD } from '../core/input/bindings.js';
import { make } from './dom.js';

export function createPhotoMode(stage, input, canvas, root) {
  const panel = make('div', 'photo-controls',
    'PHOTO MODE · LS move · RS look · LT/RT height · LB/RB FOV · A capture · B back · WASD / arrows / Enter / Esc');
  Object.assign(panel.style, { position: 'absolute', left: '50%', bottom: '4%', transform: 'translateX(-50%)',
    color: '#f2ecd8', background: '#201c25e6', padding: '8px', textAlign: 'center', zIndex: '30' });
  panel.hidden = true;
  root.append(panel);
  let saved = null, snap = false;
  const camera = stage.camera;
  function start() {
    saved = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), fov: camera.fov,
      aspect: camera.aspect, up: camera.up.clone() };
    camera.aspect = stage.aspect;
    camera.updateProjectionMatrix();
    panel.hidden = false;
  }
  function exit() {
    if (!saved) return;
    camera.position.copy(saved.position);
    camera.quaternion.copy(saved.quaternion);
    camera.up.copy(saved.up);
    camera.fov = saved.fov;
    camera.aspect = saved.aspect;
    camera.updateProjectionMatrix();
    panel.hidden = true;
    saved = null;
    snap = false;
  }
  function update(dt) {
    const { pad, keys, menu } = input;
    const k = (code) => Number(keys.down.has(code));
    const x = pad.left.x + k('KeyD') - k('KeyA');
    const y = pad.left.y + k('KeyW') - k('KeyS');
    const height = pad.values[PAD.RT] - pad.values[PAD.LT] + k('KeyR') - k('KeyF');
    camera.translateX(x * dt * 12);
    camera.translateZ(-y * dt * 12);
    camera.position.y += height * dt * 9;
    camera.rotateY(-(pad.right.x + k('ArrowRight') - k('ArrowLeft')) * dt * 1.4);
    camera.rotateX((pad.right.y + k('ArrowUp') - k('ArrowDown')) * dt * 1.4);
    const zoom = Number(Boolean(pad.buttons & (1 << PAD.RB))) - Number(Boolean(pad.buttons & (1 << PAD.LB)));
    camera.fov = Math.max(25, Math.min(95, camera.fov + zoom * dt * 35));
    camera.updateProjectionMatrix();
    stage.follow(camera.position.x, camera.position.y, camera.position.z);
    if (menu.confirm || keys.fresh.has('Enter')) snap = true;
    return menu.back;
  }
  function draw() {
    stage.draw();
    if (!snap) return;
    snap = false;
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'rustfang-photo.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }
  return { start, exit, update, draw };
}
