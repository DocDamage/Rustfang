import { createRadioInserts } from './radio-inserts.js';
import { AD_COUNT, stationAd, stationIdent } from './voice-lines.js';
import { clipPlayer, loadRemaster, radioClips, remasterReady, speechClip } from './remaster.js';

export function presenter(options) {
  const clips = clipPlayer();
  const inserts = createRadioInserts();
  loadRemaster();
  let current;
  let deadline = 0;
  let identAt = 0;
  let last = '';
  let caption = '';
  function stop() {
    clips.stop();
    if (current?.utterance) globalThis.speechSynthesis?.cancel();
    caption = '';
    current = null;
  }
  function play(clip, text, now, gain) {
    current = { volume: gain };
    deadline = now + clip.seconds + 0.5;
    caption = text;
    clips.play(clip, gain, stop);
  }
  const volume = () => options.volume * options.voiceVolume * options.musicVolume * options.radioVolume;
  function say({ id, text }, slot, now) {
    const gain = volume();
    if (!gain || current) return;
    const clip = speechClip(id);
    if (clip) {
      return play(clip, text, now, gain);
    }
    if (remasterReady()) return;
    const engine = globalThis.speechSynthesis;
    const voices = engine?.getVoices().filter((v) => v.localService && v.lang.startsWith('en'));
    if (!voices?.length || engine.speaking || !options.voiceVolume || !options.volume || !options.musicVolume) return;
    const line = new SpeechSynthesisUtterance(text);
    current = line;
    line.utterance = true;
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
    tune: inserts.tune, completed: inserts.completed,
    update(station, now, active, programReady = active) {
      if (current && (now > deadline || Math.abs(current.volume -
        options.volume * options.voiceVolume * options.musicVolume * options.radioVolume) > 0.001)) stop();
      if (!active || !options.radioHosts) {
        stop();
        return;
      }
      const slot = station.index % 4;
      if (last !== station.id) {
        stop();
        last = station.id;
        identAt = now + 0.55;
      }
      if (identAt && now >= identAt) {
        identAt = 0;
        say(stationIdent(station), slot, now);
      }
      // A shared ad slot once every five minutes. Changing the dial cannot restart the same break.
      if (!programReady) return;
      const breakId = Math.floor(now / 300);
      if (now % 300 < 1 && this.lastBreak !== breakId && !identAt) {
        this.lastBreak = breakId;
        say(stationAd(breakId % AD_COUNT, (slot + 1) % 4), (slot + 1) % 4, now);
      }
      const editorial = radioClips();
      if (editorial.size && !current && volume()) {
        const next = inserts.take(editorial);
        if (next) play(next, next.text, now, volume());
      }
    },
  };
}
