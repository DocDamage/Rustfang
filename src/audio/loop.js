// One endless sound that starts when it is first wanted and stops when it has been quiet for a while.
const QUIET = 0.003;
const PATIENCE = 1.5;

export function createLoopVoice(mixer, bank, to) {
  let source = null;
  let gain = null;
  let name = '';
  let silent = 0;

  function stop() {
    if (!source) return;
    source.stop();
    source.disconnect();
    source = null;
  }

  return {
    get playing() { return name && source ? name : ''; },
    /** Call every frame. Changing `wanted` swaps the recording. */
    set(wanted, loud, rate, dt) {
      const { ctx } = mixer;
      if (!ctx) return;
      if (wanted !== name) {
        stop();
        name = wanted;
      }
      silent = loud > QUIET ? 0 : silent + dt;
      if (silent > PATIENCE) stop();
      if (!source) {
        const buffer = loud > QUIET && bank.get(name);
        if (!buffer) return;
        if (!gain) {
          gain = new GainNode(ctx, { gain: 0 });
          gain.connect(to());
        }
        source = new AudioBufferSourceNode(ctx, { buffer, loop: true });
        source.connect(gain);
        source.start(0, (ctx.currentTime * 7.3) % buffer.duration); // no two machines in step
      }
      gain.gain.setTargetAtTime(loud, ctx.currentTime, 0.035);
      source.playbackRate.setTargetAtTime(Math.min(3, Math.max(0.3, rate)) * mixer.pace, ctx.currentTime, 0.03);
    },
    stop,
  };
}
