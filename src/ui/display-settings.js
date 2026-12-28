const SYNC = 'The browser synchronizes presentation with the display. Frame cap limits how often the game draws.';

export function displayRows(nav, doc = document, win = window) {
  const root = doc.documentElement;
  let details;
  let selected;
  let busy = false;
  const fullscreen = () => doc.fullscreenElement === root;
  const available = () => doc.fullscreenEnabled && typeof root.requestFullscreen === 'function';
  const monitors = () => typeof win.getScreenDetails === 'function';
  const screenName = (screen) => {
    if (!screen) return 'Current display';
    const number = details.screens.indexOf(screen) + 1;
    return screen.label ? number + '. ' + screen.label : 'Display ' + number;
  };
  const refresh = () => nav.refresh();
  doc.addEventListener('fullscreenchange', refresh);

  async function toggle() {
    if (busy) return;
    if (!available()) {
      nav.say('Fullscreen is unavailable here. Try opening the game in its own browser tab.');
      return;
    }
    busy = true;
    try {
      if (fullscreen()) await doc.exitFullscreen();
      else await root.requestFullscreen(selected ? { screen: selected } : undefined);
    } catch {
      nav.say('The browser blocked fullscreen. Try clicking Fullscreen or activating it with Enter.');
    } finally {
      busy = false;
      refresh();
    }
  }

  function cycle(step) {
    if (!details || busy) return;
    const choices = [undefined, ...details.screens];
    selected = choices[(choices.indexOf(selected) + step + choices.length) % choices.length];
    nav.say(fullscreen() ? 'Exit and enter fullscreen to apply the monitor selection.' : '');
  }

  async function chooseMonitor() {
    if (busy) return;
    if (details) {
      cycle(1);
      return;
    }
    if (!monitors() || !available()) {
      nav.say('To use another monitor, move this browser window there and then enter fullscreen.');
      return;
    }
    busy = true;
    try {
      details = await win.getScreenDetails();
      details.addEventListener('screenschange', () => {
        if (selected && !details.screens.includes(selected)) {
          selected = undefined;
          nav.say('The selected monitor was disconnected. Using the current display.');
        }
        refresh();
      });
      details.addEventListener('currentscreenchange', refresh);
      nav.say('Use the arrows to choose a monitor, then enter fullscreen.');
    } catch {
      nav.say('Monitor access was blocked. Move the browser window to the monitor you want and try fullscreen.');
    } finally {
      busy = false;
      refresh();
    }
  }

  return [
    { label: 'Fullscreen', value: () => !available() ? 'Unavailable' : fullscreen() ? 'On' : 'Off',
      note: 'Enter or exit browser fullscreen. Esc also exits fullscreen.', press: toggle },
    { label: 'Monitor', value: () => screenName(selected),
      note: () => !available() || !monitors() ? 'Move the browser window to change displays.'
        : details ? 'Choose the display to use next time you enter fullscreen.'
          : 'Activate to allow the browser to list connected displays.',
      press: chooseMonitor, adjust: cycle },
    { label: 'VSync', value: () => 'Browser managed', note: SYNC, press: () => nav.say(SYNC) },
  ];
}
