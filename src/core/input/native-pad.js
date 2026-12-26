// Optional same-origin SDL bridge. No network activity in the normal web build.
const key = new URLSearchParams(globalThis.location?.search ?? '').get('native');
let pads = [], updated = 0, running = false;
const actuators = new Map();
const headers = { 'X-Rustfang-Key': key ?? '' };

function effect(index, action, data = {}) {
  return fetch('/__native/effect', { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ index, action, ...data }), keepalive: action === 'stop' }).catch(() => {});
}
function actuator(index) {
  if (!actuators.has(index)) actuators.set(index, {
    effects: ['dual-rumble', 'trigger-rumble'],
    playEffect: (type, e) => effect(index, 'rumble', { low: e.strongMagnitude, high: e.weakMagnitude,
      left: e.leftTrigger, right: e.rightTrigger, duration: e.duration }),
    reset: () => effect(index, 'stop'),
  });
  return actuators.get(index);
}
async function poll() {
  try {
    const res = await fetch('/__native/pads', { headers, cache: 'no-store' });
    if (!res.ok) throw Error('SDL bridge unavailable');
    const list = await res.json();
    pads = list.map(p => ({ ...p, buttons: p.buttons.map(value => ({ value, pressed: value >= 0.5 })),
      vibrationActuator: actuator(p.index), setAdaptive: (left, right) => effect(p.index, 'adaptive', { left, right }),
      setContext: context => effect(p.index, 'context', { context }),
      setLED: (red, green, blue) => effect(p.index, 'led', { red, green, blue }),
    }));
    updated = performance.now();
  } catch { pads = []; }
  if (running) setTimeout(poll, 10);
}
export function readGamepads() {
  if (!key) return globalThis.navigator?.getGamepads?.() ?? [];
  if (!running) {
    running = true;
    poll();
    globalThis.addEventListener?.('pagehide', () => {
      running = false;
      pads.forEach(p => p.vibrationActuator.reset());
    }, { once: true });
  }
  return performance.now() - updated < 300 ? pads : [];
}
