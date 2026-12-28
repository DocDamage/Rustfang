export const motionPreference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export function reducedMotion(options) {
  return options.motion === 'reduced' || (options.motion !== 'full' && Boolean(motionPreference?.matches));
}
