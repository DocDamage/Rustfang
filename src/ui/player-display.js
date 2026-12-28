// A second presentation window for the same game and controllers.
import { playerStatus } from './split-status.js';

export function createPlayerDisplay(onBlur) {
  let display;
  let screenDetails;
  let target;
  let hostScreen;
  let ownedFullscreen = false;

  function active() {
    if (!display) return false;
    try {
      return !display.window.closed && display.window.document === display.document;
    } catch {
      return false;
    }
  }

  function close() {
    const previous = display;
    display = null;
    screenDetails?.removeEventListener('screenschange', screensChanged);
    screenDetails = target = hostScreen = null;
    // A navigated window is no longer ours to manage.
    if (previous) {
      try {
        if (previous.window.document === previous.document) previous.window.close();
      } catch { /* The window navigated away. */ }
    }
    if (ownedFullscreen && document.fullscreenElement === document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
    ownedFullscreen = false;
  }

  function screensChanged() {
    if (target && !screenDetails.screens.includes(target)) close();
  }

  async function place(window) {
    try {
      const details = await globalThis.getScreenDetails?.();
      if (!details || !active() || display.window !== window) return;
      hostScreen = details.currentScreen;
      target = details.screens.find(screen => screen !== hostScreen);
      if (!target) return;
      window.moveTo(target.availLeft, target.availTop);
      window.resizeTo(target.availWidth, target.availHeight);
      screenDetails = details;
      details.addEventListener('screenschange', screensChanged);
    } catch { /* Manual window placement stays available. */ }
  }

  function open() {
    if (active()) return 'Player 2 display is already open.';
    close();
    const window = globalThis.open('', '_blank', 'popup,width=960,height=540');
    if (!window) return 'Allow pop-ups to open the Player 2 display.';
    const doc = window.document;
    doc.title = 'Rustfang · Player 2';
    const style = doc.createElement('style');
    style.textContent = `
      body { margin: 0; color: #f2ecd8; background: #15121c; font: 600 16px system-ui; }
      canvas, .overlays { position: fixed; inset: 0; width: 100%; height: 100%; }
      .overlays { pointer-events: none; }
      button, output, p { padding: 8px 12px; background: #201c25; color: inherit; }
      button { position: fixed; top: 12px; right: 12px; font: inherit; cursor: pointer; z-index: 30; }
      output { position: fixed; bottom: 3%; left: 2%; }
      p { position: fixed; top: 50%; left: 50%; margin: 0; transform: translate(-50%, -50%); }
      :fullscreen button { display: none; }
    `;
    doc.head.append(style);
    const canvas = doc.createElement('canvas');
    const overlays = doc.createElement('div');
    overlays.className = 'overlays';
    const status = doc.createElement('output');
    const notice = doc.createElement('p');
    notice.setAttribute('role', 'status');
    notice.textContent = 'Resume the match in the Player 1 window.';
    const button = doc.createElement('button');
    button.textContent = 'Full screen · Player 2';
    button.onclick = async () => {
      try {
        await doc.documentElement.requestFullscreen(target ? { screen: target } : undefined);
      } catch {
        try { await doc.documentElement.requestFullscreen(); }
        catch { button.textContent = 'Use your browser’s full-screen shortcut'; }
      }
    };
    doc.body.append(canvas, overlays, status, notice, button);
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      window.close();
      return 'Player 2 display could not start. Split-screen is available.';
    }
    display = { window, document: doc, canvas, context, overlays, status, notice };
    window.addEventListener('blur', onBlur);
    void place(window);
    return 'Full-screen controls are available in both windows.';
  }

  globalThis.addEventListener('pagehide', close);
  return {
    open, close, active,
    checkWindow() {
      if (display && !active()) close();
    },
    get overlays() { return active() ? display.overlays : null; },
    get aspect() { return display.canvas.clientWidth / Math.max(1, display.canvas.clientHeight); },
    hasFocus: () => active() && display.document.hasFocus(),
    async fullscreen() {
      try {
        await document.documentElement.requestFullscreen(hostScreen ? { screen: hostScreen } : undefined);
        ownedFullscreen = true;
      } catch {
        await document.documentElement.requestFullscreen();
        ownedFullscreen = true;
      }
      if (!active()) close();
    },
    phase(phase) {
      if (!active()) return close();
      display.notice.hidden = phase === 'playing';
    },
    present(source, fighter) {
      const { canvas, context, status } = display;
      if (canvas.width !== source.width) canvas.width = source.width;
      if (canvas.height !== source.height) canvas.height = source.height;
      context.drawImage(source, 0, 0);
      const text = playerStatus(fighter, 2);
      if (status.textContent !== text) status.textContent = text;
    },
  };
}
