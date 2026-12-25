// How far open a mouth is, for the parts that say they gape: 0 shut, 1 as far as is decent, more for an occasion.
const BITES = { straight: 0.9, haymaker: 1.2, lunge: 1, garbageDisposal: 1.4, bulkPickup: 1.5, fallingSlam: 1.2 };

export function gapeOf(f, now) {
  const { on, step, wind } = f.super;
  if (on === 'vortex') return step === 0 ? 1.7 : 0;
  if (on === 'returns') return 1.5;
  if (on === 'swallow') return wind > 0 || step === 0 ? 2.4 : 2;
  if (on === 'special' || on === 'greasefire' || on === 'cooker') return 1.3;
  if (f.tie.kind === 'finish' && f.tie.lead) return Math.abs(Math.sin(now * 9)) * 1.6;
  if (now - f.marks.taunt < 1) return 1.1;
  return BITES[f.attack.move?.id] ?? 0;
}
