// The station clock is wall time. Backgrounding, slow motion and pausing never rewind a programme.
export function locateEpisode(station, seconds) {
  const tracks = station.tracks;
  const total = tracks.reduce((sum, t) => sum + t.duration_seconds, 0);
  if (!(total > 0)) return null;
  let time = seconds % total;
  if (time < 0) time += total;
  for (const track of tracks) {
    if (time < track.duration_seconds) return { track, offset: time };
    time -= track.duration_seconds;
  }
  return { track: tracks[0], offset: 0 };
}

export function airing(station, now, index, failed) {
  if (!station?.tracks.length) return null;
  const playable = failed.size ? { tracks: station.tracks.filter((t) => !failed.has(t.id)) } : station;
  return locateEpisode(playable, now + index * 137);
}
