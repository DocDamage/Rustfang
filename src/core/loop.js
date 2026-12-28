// Fixed 60 Hz simulation with smooth drawing in between.
import { SIM } from '../config/sim.js';

const HITCH = 0.08; // seconds; one frame this long among quick ones is something loading, not a slow machine

/**
 * `tick()` advances the simulation; `draw(alpha, flow, dt)` draws one frame. `flow` is how much simulated time has
 * passed, which `loop.pace` may slow down, and `dt` is real time.
 */
export function createLoop({ before, tick, draw }) {
  let last = 0;
  let spare = 0;
  let frames = 0;
  let clock = 0;
  let handle = 0;
  let skipped = false;
  let due = 0;
  const loop = { fps: 60, running: true, onSecond: null, pace: null };

  function frame(stamp) {
    handle = requestAnimationFrame(frame);
    if (loop.cap && stamp < due - 0.5) return;
    const interval = loop.cap ? 1000 / loop.cap : 0;
    due = (stamp - due >= interval ? stamp : due) + interval;
    const limit=loop.teamActive?.()?60:SIM.maxCatchUpTicks;
    const real = Math.min(limit===60?1:.25, Math.max(0, (stamp - last) / 1000));
    last = stamp;
    // Ignore one loading hitch per sample. Repeated stalls must still reach adaptive quality.
    if (real > HITCH && !skipped) skipped = true;
    else {
      frames += 1;
      clock += real;
    }
    if (clock >= 1) {
      skipped = false;
      loop.fps = frames / clock;
      frames = 0;
      clock = 0;
      loop.onSecond?.(loop.fps);
    }
    const dt = Math.min(real, SIM.tick * limit);
    before(dt);
    const flow = loop.running && loop.pace ? dt * loop.pace(dt) : dt;
    if (loop.running) {
      spare += flow;
      let steps = 0;
      while (loop.running && spare >= SIM.tick && steps < limit) {
        tick();
        spare -= SIM.tick;
        steps += 1;
      }
      if (steps === limit) spare = Math.min(spare, SIM.tick);
    }
    draw(Math.min(1, spare / SIM.tick), flow, dt);
  }

  loop.start = () => {
    last = performance.now();
    handle = requestAnimationFrame(frame);
  };
  loop.stop = () => cancelAnimationFrame(handle);
  return loop;
}
