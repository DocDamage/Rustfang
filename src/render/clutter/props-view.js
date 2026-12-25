// Draws everything that can be picked up: standing about, tumbling down the road, or in somebody's hands.
import { InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { SINK } from '../../config/city.js';
import { CLUTTER } from '../../config/clutter.js';
import { PROP } from '../../config/props.js';
import { clamp01 } from '../../core/maths.js';
import { heldMatrix } from '../grip-view.js';
import { createMachineMaterial } from '../machine-material.js';
import { buildPieces } from '../shapes.js';
import * as big from './big-models.js';
import { COLORS } from './colors.js';
import { engine } from './engine-model.js';
import { isLoose, looseModel, looseName } from './loose-models.js';
import * as roof from './roof-models.js';
import * as street from './street-models.js';

const MODELS = { ...street, ...roof, ...big, engine };
const LOOSE = 6; // of one part off one fighter, at most
const SNATCH = 0.18; // seconds from the ground to the hands
// Heights they tumble about.
const MIDDLE = { dumpster: 0.8, bus: 1.6, chunk: 0.9, lamp: 2.4, lampOut: 2.4, sign: 1.5, axle: 1.2 };
const matrix = new Matrix4();
const grip = new Matrix4();
const pos = new Vector3();
const lift = new Vector3();
const hands = new Vector3();
const size = new Vector3(1, 1, 1);
const spin = new Quaternion();
const facing = new Quaternion();
const axis = new Vector3();
const UP = new Vector3(0, 1, 0);

/** `viewOf` finds the picture of whoever is holding something. */
export function createPropsView(root, skins, viewOf) {
  const material = createMachineMaterial(skins.map);
  const meshes = new Map();
  let props = null;
  let looks = [];
  let lights = [];
  let sortWait = 0;

  function meshFor(kind, count) {
    const old = meshes.get(kind);
    if (old && old.instanceMatrix.count >= count) return old;
    const geometry = old?.geometry ?? (MODELS[kind] ? buildPieces(MODELS[kind].flat(4), COLORS, skins.layerOf)
      : looseModel(kind, skins));
    const mesh = new InstancedMesh(geometry, material, count);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false });
    if (old) {
      root.remove(old);
      old.dispose();
    }
    root.add(mesh);
    meshes.set(kind, mesh);
    return mesh;
  }

  /** Streetlights stutter before they go out. */
  const kindOf = (item, now) => {
    const { kind, out, id } = item;
    if (isLoose(item)) return looseName(item);
    if (out === Infinity || now < out - SINK.flicker) return kind;
    return now >= out || Math.sin(now * 31 + id) + Math.sin(now * 73) > 0.3 ? 'lampOut' : kind;
  };

  const lookOf = (item) => {
    looks[item.id] ??= { slot: -1, kind: '', turn: new Quaternion(), yaw: NaN };
    return looks[item.id];
  };

  function put(item, look, alpha, now) {
    if (look.slot < 0) return;
    const mesh = meshes.get(look.kind);
    if (item.state === 'home' && look.yaw !== item.yaw) {
      look.turn.setFromAxisAngle(UP, item.yaw);
      look.yaw = item.yaw;
    }
    const middle = item.state === 'home' ? 0 : MIDDLE[item.kind] ?? 0.45;
    pos.set(item.px + (item.x - item.px) * alpha, item.py + (item.y - item.py) * alpha + middle,
      item.pz + (item.z - item.pz) * alpha).sub(lift.set(0, middle, 0).applyQuaternion(look.turn));
    if (item.state === 'held') takeUp(item, look, now);
    mesh.setMatrixAt(look.slot, matrix.compose(pos, look.turn, size));
    mesh.instanceMatrix.needsUpdate = true;
  }

  /** Off the ground and into the hands. */
  function takeUp(item, look, now) {
    const view = viewOf(item.by);
    if (!view) return;
    heldMatrix(grip, view, item.spec);
    hands.setFromMatrixPosition(grip);
    facing.setFromRotationMatrix(grip);
    const t = clamp01((now - item.by.grab.at) / SNATCH);
    look.from ??= pos.clone();
    if (t >= 1) {
      pos.copy(hands);
      look.turn.copy(facing);
    } else {
      pos.lerpVectors(look.from, hands, t * t);
      look.turn.slerp(facing, t);
    }
  }

  /** Only things near the player hold a slot in their mesh; the rest are not drawn. */
  function sort({ x, z }, alpha, now) {
    for (const mesh of meshes.values()) mesh.count = 0;
    for (const item of props.items) {
      const look = lookOf(item);
      const near = Math.abs(item.x - x) < CLUTTER.seen && Math.abs(item.z - z) < CLUTTER.seen && item.y > -40;
      look.kind = kindOf(item, now);
      look.slot = -1;
      if (!near) continue;
      const mesh = meshFor(look.kind, isLoose(item) ? LOOSE : 1);
      if (mesh.count >= mesh.instanceMatrix.count) continue;
      look.slot = mesh.count++;
      put(item, look, alpha, now);
    }
  }

  return {
    root,
    /** Builds the arms and wheels these fighters may lose, before anybody is watching. */
    expect(ids) {
      for (const from of ids) for (const kind of ['arm', 'wheel']) meshFor(looseName({ kind, from }), LOOSE);
    },
    /** Draws another place's things from now on. */
    show(next) {
      props = next;
      looks = [];
      sortWait = 0;
      const counts = { chunk: PROP.spare, door: PROP.spare, axle: PROP.spare, engine: PROP.spare };
      for (const { kind } of props.items) counts[kind] = (counts[kind] ?? 0) + 1;
      if (counts.lamp) counts.lampOut = counts.lamp;
      for (const [kind, count] of Object.entries(counts)) meshFor(kind, count);
      lights = props.items.filter(({ kind }) => kind === 'lamp');
    },
    /** `near` is where things have to be drawn. */
    update(alpha, dt, now, near) {
      sortWait -= dt;
      for (const item of props.awake) if (lookOf(item).kind !== kindOf(item, now)) sortWait = 0;
      for (const item of lights) if (item.out < Infinity && lookOf(item).kind !== kindOf(item, now)) sortWait = 0;
      if (sortWait <= 0) {
        sortWait = CLUTTER.sort;
        sort(near, alpha, now);
      }
      for (const item of props.awake) {
        const look = lookOf(item);
        look.yaw = NaN;
        if (item.state !== 'held') look.from = null;
        if (item.rate && dt > 0) {
          look.turn.premultiply(spin.setFromAxisAngle(axis.set(item.ax, item.ay, item.az).normalize(), item.rate * dt));
        }
        put(item, look, alpha, now);
      }
    },
  };
}
