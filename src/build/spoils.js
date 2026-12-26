// To the victor, one part off whoever has just been finished.
import { SLOTS } from '../config/parts.js';

/** What there is to take: something new off its own machine first, then something new it had stolen. */
export function spoilsOf(victim, has) {
  const worn = SLOTS.flatMap((slot) => [victim.fit?.[slot], victim.build?.[slot]]);
  return worn.find((id) => id && !has(id)) ?? null;
}

export function watchSpoils(world, locker) {
  world.events.on('killed', ({ target, by, finished }) => {
    if (world.bout?.story?.boss) return;
    if (!finished || !world.bout || by !== world.hero) return;
    const sign = locker.finish(by.def.id);
    if (sign) world.events.emit('mastered', sign);
    const part = spoilsOf(target, locker.has);
    if (!part) return;
    locker.earn(part);
    (world.bout.spoils ??= []).push(part);
    world.events.emit('unlocked', { part, from: target });
  });
}
