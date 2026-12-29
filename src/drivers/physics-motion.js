// Blender exports local, absolute xyzw rotations in the same axes as the
// bind skeleton. Only the named tracks take priority over live physics.
import { Quaternion } from 'three';

const next = new Quaternion();
const frameOK = q => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) &&
  q.some(value => value !== 0);

function release(rig) {
  const playback = rig.physicsPlayback;
  if (!playback) return;
  for (const [bone, track] of playback.tracks) {
    // Preserve a fresh action pose written earlier in this frame.
    if (bone.quaternion.equals(track.last)) bone.quaternion.copy(track.rest);
  }
  rig.physicsPlayback = null;
}

/** Start, explicitly restart, or stop (empty name) a recorded simulation. */
export function playPhysicsClip(rig, name, now, loop = false) {
  release(rig);
  rig.physicsClipName = '';
  const clip = name && rig.physics?.clips?.find(item => item.name === name);
  if (!clip || !Number.isFinite(clip.fps) || clip.fps <= 0 || !Number.isFinite(now)) return false;
  const tracks = new Map();
  let frames = 0;
  for (const { bone: key, rotations } of clip.tracks ?? []) {
    const bone = rig.bones[key];
    if (!bone?.isBone || !rotations?.length || !rotations.every(frameOK)) continue;
    frames = Math.max(frames, rotations.length);
    tracks.set(bone, { rotations, rest: bone.quaternion.clone(), last: new Quaternion() });
  }
  if (!frames) return false;
  rig.physicsClipName = name;
  rig.physicsPlayback = { name, start: now, frames, tracks, fps: clip.fps, loop };
  return true;
}

/** Preview selection loops until cleared. Direct calls can play a single take. */
export function samplePhysicsClip(rig, now) {
  if ((rig.physicsClipName || '') !== (rig.physicsPlayback?.name ?? '')) {
    playPhysicsClip(rig, rig.physicsClipName, now, true);
  }
  const clip = rig.physicsPlayback;
  if (!clip) return null;
  if (now < clip.start) clip.start = now;
  const frame = (now - clip.start) * clip.fps;
  if (!clip.loop && frame >= clip.frames) {
    playPhysicsClip(rig, '', now);
    return null;
  }
  const t = frame % clip.frames;
  for (const [bone, { rotations, last }] of clip.tracks) {
    const i = Math.min(Math.floor(t), rotations.length - 1);
    const j = clip.loop && Math.floor(t) === clip.frames - 1 ? 0 : Math.min(i + 1, rotations.length - 1);
    next.fromArray(rotations[j]).normalize();
    last.fromArray(rotations[i]).normalize().slerp(next, t - Math.floor(t));
    bone.quaternion.copy(last);
  }
  return clip.tracks;
}
