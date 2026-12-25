// One-way messages from the simulation to rendering, effects, rumble and UI.
export function createEvents() {
  const listeners = new Map();
  return {
    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    emit(type, data) {
      const list = listeners.get(type);
      if (!list) return;
      for (let i = 0; i < list.length; i++) list[i](data);
    },
  };
}
