// Everything one machine sounds like while it moves: engine, road, tyres, turbo, flames and signature gear.
import { LOOPS } from '../config/cues.js';
import { DRIVING, ENGINES, SOUND, VOICES } from '../config/sound.js';
import { clamp01, damp } from '../core/maths.js';
import { blendRevs, createGearbox, tickGearbox } from './gearbox.js';
import { createLoopVoice } from './loop.js';

const PARTS = ['idle', 'low', 'mid', 'high', 'redline'];
const NEAR = 8;
const BRIDGE = 3.5; // metres above the street at which the road is made of steel

export function createEngineVoice(mixer, bank, cues, world) {
  let pan = null;
  const out = () => {
    if (!pan) {
      pan = new PannerNode(mixer.ctx, { panningModel: 'equalpower', distanceModel: 'inverse', refDistance: NEAR,
        rolloffFactor: SOUND.fade * 1.25 });
      pan.connect(mixer.bus.engines);
    }
    return pan;
  };
  const loop = () => createLoopVoice(mixer, bank, out);
  const engine = PARTS.map(loop);
  const decel = loop();
  const extra = { road: loop(), drift: loop(), boost: loop(), fire: loop(), gear: loop() };
  const loud = { road: 0, drift: 0, boost: 0, fire: 0, gear: 0 };
  const shares = new Float32Array(PARTS.length);
  const box = createGearbox();
  const voice = { fighter: null, level: 0, seat, update };
  let marks = [];
  let wasPushing = false;

  /** Gives this voice to another machine. */
  function seat(f) {
    voice.fighter = f;
    voice.level = 0;
    marks = f ? Object.values(ENGINES[VOICES[f.def.id].engine].loops) : [];
    Object.assign(box, createGearbox());
  }

  function steady(name, sound, goal, rate, dt, quick = 12) {
    loud[name] += (goal - loud[name]) * damp(quick, dt);
    extra[name].set(sound, loud[name] < 0.004 ? 0 : loud[name] * voice.level, rate, dt);
  }

  function update(motion, dt, silent) {
    const f = voice.fighter;
    if (!f || !mixer.ctx) return;
    const own = VOICES[f.def.id];
    const kind = ENGINES[own.engine];
    const driving = f.form === 'car';
    const { body: b, car } = f;
    const speed = Math.hypot(b.vx, b.vz);
    const pace = speed / f.def.topSpeed;
    out();
    pan.positionX.value = motion.x;
    pan.positionY.value = motion.y + 1;
    pan.positionZ.value = motion.z;
    voice.level += ((silent || !f.alive ? 0 : 1) - voice.level) * damp(9, dt);

    const ahead = b.vx * Math.sin(f.yaw) + b.vz * Math.cos(f.yaw);
    const push = driving ? clamp01((ahead - (box.last ?? ahead)) / Math.max(dt, 0.001) / 9 + pace * 0.75) : 0;
    box.last = ahead;
    const changed = tickGearbox(box, driving ? pace : 0, car.boosting ? 1 : push, b.grounded, dt);
    if (driving && changed === 'up' && f === world.hero) cues.on('shift', f, 1, own.pitch);
    const lifted = wasPushing && box.load < 0.25;
    if (driving && lifted && box.revs > 0.7) cues.on('backfire', f, 0.7);
    wasPushing = box.load > 0.6;

    const rpm = kind.idle + (kind.redline - kind.idle) * clamp01(box.revs);
    blendRevs(marks, rpm, shares);
    const full = DRIVING.idle + (DRIVING.full - DRIVING.idle) * Math.max(clamp01(box.revs * 1.2) * 0.6, box.load);
    const total = voice.level * (driving ? full : DRIVING.robot);
    const slack = driving && box.revs > 0.3 ? 1 - box.load : 0;
    PARTS.forEach((part, i) => {
      const loudness = total * shares[i] * (1 - slack * 0.7);
      engine[i].set(`${own.engine}_${part}_loop`, loudness, (rpm / marks[i]) * own.pitch, dt);
    });
    decel.set(`${own.engine}_decel_loop`, total * slack * DRIVING.low, (rpm / kind.decel) * own.pitch, dt);

    const rolling = driving && b.grounded ? clamp01(pace) : 0;
    const steel = b.y > BRIDGE && world.place.kind === 'city';
    steady('road', steel ? LOOPS.bridge : LOOPS.road, rolling ** 1.3 * DRIVING.road, 0.6 + pace * 0.7, dt);
    steady('drift', LOOPS.drift, car.drifting && rolling > 0.1 ? DRIVING.drift * clamp01(0.4 + Math.abs(car.slip)) : 0,
      0.85 + pace * 0.25, dt);
    steady('boost', LOOPS.boost, driving && car.boosting ? DRIVING.boost : 0, 0.9 + box.revs * 0.35, dt, 18);
    steady('fire', LOOPS.fire, f.alive && (f.gasp.on || f.arms.burn > 0) ? DRIVING.fire : 0, 1, dt, 6);
    steady('gear', own.gear, f.gear.on && own.gear ? DRIVING.gear : 0, 0.85 + clamp01(speed / 30) * 0.4, dt, 14);
  }
  return voice;
}
