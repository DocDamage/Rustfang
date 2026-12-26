// The same local-only speech facility used at the ticket booth. No recording is changed.
const hosts = ['Night Shift', 'Switchback', 'Copper', 'Mags'];
const spots = [
  'This traffic report is brought to you by Gallows Towing. Rush hour just got lighter.',
  'Hungry? Follow the smoke to Grease Trap Kitchen. The first hundred customers get a fork.',
  'One wish, exactly as spoken. Pick up a ticket at the Midway. Terms apply forever.',
  'Down a wheel? Visit the Rustfang garage. We know where your last one went.',
  'A message from the pit crew. If you can still hear this, your engine is too quiet.',
];
export function presenter(options) {
  let current;
  let deadline = 0;
  let identAt = 0;
  let last = '';
  let caption = '';
  function stop() {
    if (current) globalThis.speechSynthesis?.cancel();
    caption = '';
    current = null;
  }
  function say(text, slot, now) {
    const engine = globalThis.speechSynthesis;
    const voices = engine?.getVoices().filter((v) => v.localService && v.lang.startsWith('en'));
    if (!voices?.length || engine.speaking || !options.voiceVolume || !options.volume || !options.musicVolume) return;
    const line = new SpeechSynthesisUtterance(text);
    current = line;
    deadline = now + 12;
    caption = text;
    Object.assign(line, { voice: voices[slot % voices.length], pitch: [0.86, 1.08, 0.72, 1][slot],
      rate: 1.03, volume: options.volume * options.voiceVolume * options.musicVolume * options.radioVolume });
    line.onend = line.onerror = () => {
      if (current === line) { current = null; caption = ''; }
    };
    engine.speak(line);
  }
  return {
    get caption() { return caption; }, stop,
    update(station, now, active) {
      if (current && (now > deadline || Math.abs(current.volume -
        options.volume * options.voiceVolume * options.musicVolume * options.radioVolume) > 0.001)) stop();
      if (!active || !options.radioHosts) {
        stop();
        return;
      }
      const slot = station.index % hosts.length;
      if (last !== station.id) {
        stop();
        last = station.id;
        identAt = now + 0.55;
      }
      if (identAt && now >= identAt) {
        identAt = 0;
        say(station.fm + ' FM. ' + station.name + '. You are riding with ' + hosts[slot] + '.', slot, now);
      }
      // A shared ad slot once every five minutes. Changing the dial cannot restart the same break.
      const breakId = Math.floor(now / 300);
      if (now % 300 < 1 && this.lastBreak !== breakId && !identAt) {
        this.lastBreak = breakId;
        say(spots[breakId % spots.length], (slot + 1) % 4, now);
      }
    },
  };
}
