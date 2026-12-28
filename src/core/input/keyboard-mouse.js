// Keyboard, mouse and pointer lock.
export function createKeyboardMouse(target) {
  const state = {
    down: new Set(), pressed: new Set(), fresh: new Set(), mouseX: 0, mouseY: 0, wheel: 0, active: false, locked: false,
  };

  const press = (code) => {
    if (!state.down.has(code)) state.pressed.add(code);
    state.down.add(code);
    state.active = true;
  };

  const typing = (e) => e.target.matches?.('input[type=text], textarea');

  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    const capturing = document.querySelector('.pause.open .capturing');
    if (e.code === 'Tab' && !capturing && document.querySelector('.pause.open, .title.open, .story-page.open')) return;
    const button = e.target.closest?.('.pause button, .title button, .story-page button');
    if (!capturing && button && (e.code === 'Enter' || e.code === 'Space')) {
      if (e.repeat) e.preventDefault();
      return;
    }
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) press(e.code === 'ShiftRight' ? 'ShiftLeft' : e.code);
  });
  addEventListener('keyup', (e) => state.down.delete(e.code === 'ShiftRight' ? 'ShiftLeft' : e.code));
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') state.active = true;
  });
  target.addEventListener('mousedown', (e) => press(`Mouse${e.button}`));
  addEventListener('mouseup', (e) => state.down.delete(`Mouse${e.button}`));
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => {
    state.down.clear();
    state.pressed.clear();
    state.fresh.clear();
    state.mouseX = state.mouseY = state.wheel = 0;
    state.active = false;
  });
  addEventListener('wheel', (e) => {
    state.wheel += Math.sign(e.deltaY);
  }, { passive: true });
  document.addEventListener('mousemove', (e) => {
    if (!state.locked) return;
    state.mouseX += e.movementX;
    state.mouseY += e.movementY;
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) state.active = true;
  });
  document.addEventListener('pointerlockchange', () => {
    state.locked = document.pointerLockElement === target;
    state.onLockChange?.(state.locked);
  });

  state.lock = () => {
    const request = target.requestPointerLock?.();
    // The browser may refuse right after Esc; play continues and the next click asks again.
    request?.catch?.(() => {});
  };
  state.unlock = () => {
    if (document.pointerLockElement) document.exitPointerLock();
  };
  /** Clears one-frame values after they have been turned into a command. `fresh` keeps this frame's presses. */
  state.endFrame = () => {
    const spare = state.fresh;
    state.fresh = state.pressed;
    spare.clear();
    state.pressed = spare;
    state.mouseX = 0;
    state.mouseY = 0;
    state.wheel = 0;
    state.active = false;
  };
  return state;
}
