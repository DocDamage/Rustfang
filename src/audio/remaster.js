const folder = new URL('../../assets/voice-remaster/', import.meta.url);
const plainKey = /^[a-z0-9][a-z0-9_-]{0,99}$/i;
const fileName = /^[a-f0-9]{64}\.ogg$/;
const tables = ['recipes', 'speech', 'media', 'radio'];
let request;
let loaded;

export function sanitizeRemaster(data) {
  if (data?.schema !== 1) return null;
  const valid = {};
  for (const name of tables) {
    const entries = Object.entries(data[name] ?? {}).filter(([key, clip]) => {
      const pathKey = name === 'media' && /^assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+$/i.test(key)
        && !key.split('/').includes('..') && !key.includes('/./');
      return (pathKey || name !== 'media' && plainKey.test(key)) && typeof clip?.file === 'string'
        && fileName.test(clip.file) && Number.isFinite(clip.seconds) && clip.seconds > 0
        && (name !== 'speech' || typeof clip.text === 'string');
    });
    valid[name] = new Map(entries);
  }
  return valid;
}

export function loadRemaster() {
  request ??= fetch(new URL('manifest.json', folder)).then((res) => res.ok ? res.json() : null)
    .then((data) => { loaded = sanitizeRemaster(data); return loaded; }).catch(() => null);
  return request;
}

export const remasterReady = () => Boolean(loaded);
export const clipUrl = ({ file }) => new URL(file, folder);
export const speechClip = (id) => loaded?.speech.get(id);
export const mediaClip = (path) => loaded?.media.get(path);
export const radioClips = () => loaded?.radio ?? [];

export function clipPlayer() {
  let current;
  return {
    stop() {
      if (!current) return;
      current.onended = current.onerror = null;
      current.pause();
      current.removeAttribute('src');
      current = null;
    },
    play(clip, volume, finished = () => {}) {
      this.stop();
      const audio = new Audio(clipUrl(clip));
      current = audio;
      audio.volume = Math.max(0, Math.min(1, volume));
      const done = () => {
        if (current !== audio) return;
        this.stop();
        finished();
      };
      audio.onended = audio.onerror = done;
      audio.play().catch(done);
    },
  };
}
