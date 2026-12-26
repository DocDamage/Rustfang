// Optional, independently streamed talk radio for Rustfang.
const DEFAULT_MANIFEST = new URL('../../assets/radio/manifest.json', import.meta.url);
export function locateEpisode(station, seconds) {
  const tracks = station.tracks;
  if (!tracks.length) return null;
  const total = tracks.reduce((a,t)=>a+t.duration_seconds,0);
  if (!(total>0)) return null;
  let time = ((seconds % total)+total)%total;
  for (const track of tracks) {
    if (time < track.duration_seconds) return { track, offset: time };
    time -= track.duration_seconds;
  }
  return { track: tracks[0], offset: 0 };
}
export function createRadio(mixer, options, { manifestUrl = DEFAULT_MANIFEST, clock = ()=>Date.now()/1000 } = {}) {
  let stations = [], enabled = false, selected = 0, element, gain, source, active, generation = 0;
  let loaded = false, unavailable = false, failed = new Set(), lastAttempt = 0, requested = false;
  let volume = .8, disposed = false;
  const manifest = new URL(manifestUrl, globalThis.location?.href ?? DEFAULT_MANIFEST);
  async function load() {
    if (requested || unavailable) return;
    requested = true;
    try {
      const res = await fetch(manifest);
      if (!res.ok) throw Error('Radio pack unavailable');
      const data = await res.json();
      if (data.schema !== 1 || !Array.isArray(data.stations)) throw Error('Invalid radio manifest');
      stations = data.stations.map(s => ({ ...s, tracks: (s.tracks ?? []).filter(t => {
        try {
          const url = new URL(t.file, manifest);
          return url.origin === manifest.origin && url.pathname.startsWith(new URL('.', manifest).pathname)
            && t.duration_seconds > 0;
        } catch { return false; }
      }) })).filter(s => s.tracks.length);
      loaded = true;
    } catch { requested = false; unavailable = true; }
  }
  function init() {
    if (element || !mixer.ctx || !mixer.bus.music || disposed) return;
    element = new Audio();
    element.preload = 'metadata';
    gain = mixer.ctx.createGain();
    gain.gain.value = 0;
    source = mixer.ctx.createMediaElementSource(element);
    source.connect(gain).connect(mixer.bus.music);
    element.addEventListener('ended', ()=>{ active = null; });
    element.addEventListener('error', ()=>{ if(active) failed.add(active.id); active=null; });
  }
  function stop() {
    generation++;
    active = null;
    if (element) { element.pause(); element.removeAttribute('src'); element.load(); }
  }
  function tune(index) {
    if (!stations.length) return false;
    selected = ((index%stations.length)+stations.length)%stations.length;
    stop(); return true;
  }
  function update(dt, phase) {
    if (disposed) return;
    if (!enabled || !loaded || !stations.length || !mixer.ctx) return;
    init();
    if (!element) return;
    const playing = phase === 'playing';
    const target = playing ? volume : 0;
    gain.gain.setTargetAtTime(target, mixer.ctx.currentTime, .12);
    if (!playing) { element.pause(); return; }
    const station = stations[selected];
    const p = locateEpisode(station, clock() + selected*137);
    if (!p || failed.has(p.track.id)) {
      // Skip only the failed local file, without retrying every frame.
      const good = station.tracks.find(t=>!failed.has(t.id));
      if (!good) return;
      if(active?.id===good.id && !element.ended) return;
      start(good, 0); return;
    }
    if (active?.id !== p.track.id || element.ended) start(p.track,p.offset);
    else if (element.paused && clock()-lastAttempt>1) {
      lastAttempt=clock();
      if (Math.abs(element.currentTime-p.offset)>3) { try { element.currentTime=p.offset; } catch {} }
      element.play().catch(()=>{});
    }
  }
  function start(track, offset) {
    const token = ++generation;
    active = track;
    element.pause();
    element.src = new URL(track.file,manifest).href;
    element.onloadedmetadata = ()=>{
      if (token!==generation || !enabled || disposed) return;
      try { element.currentTime = Math.min(offset,Math.max(0,element.duration-.05)); } catch {}
    };
    lastAttempt=clock();
    element.play().catch(()=>{});
  }
  return {
    load, update, tune, next:()=>tune(selected+1), previous:()=>tune(selected-1),
    setEnabled(value) { enabled=Boolean(value); if(!enabled) stop(); else load(); },
    setVolume(value) { volume=Number.isFinite(value)?Math.max(0,Math.min(1,value)):.8; },
    get enabled(){return enabled;}, get unavailable(){return unavailable;},
    get audible(){return enabled && Boolean(active && element && !element.paused && element.readyState >= 2);},
    get ready(){return loaded && stations.length>0;},
    get station(){return stations[selected]??null;}, get nowPlaying(){return active??null;},
    get stations(){return stations.slice();},
    dispose(){ if(disposed)return; disposed=true; stop(); source?.disconnect(); gain?.disconnect(); }
  };
}
