// Draws everything in the hands of the people nearby.
import { Euler, InstancedMesh, Matrix4, Quaternion, Vector3, Vector4 } from 'three';
import { buildPieces } from '../shapes.js';
import { HEAD_BONE, fit } from './folk-pose.js';
import { BODY, HEAD, R } from './pose.js';
import { GEAR_1, GEAR_1_COLORS } from './prop-models-acts-1.js';
import { GEAR_2, GEAR_2_COLORS } from './prop-models-acts-2.js';
import { DAYS } from './prop-models-days.js';
import { DUTY, HOME } from './prop-models-duty.js';
import { NIGHT } from './prop-models-night.js';
import { HELD, POLES, PROP_COLORS } from './prop-models.js';
import { LARGE } from './prop-models-large.js';
import { FOG_MIC_SOCKET, FOG_MOUTH, FOG_VOCODER_SOCKET } from './stage/fog-index.js';
import { MOTH_MOUTH_OFFSET, MOTH_RIG_MARK, mothPadMatrix } from './stage/moth-pad.js';

export const PROPS = { ...POLES, ...HELD, ...LARGE, ...NIGHT, ...DAYS, ...DUTY, ...HOME, ...GEAR_1,
  ...GEAR_2 };
const COLORS = { ...PROP_COLORS, ...GEAR_1_COLORS, ...GEAR_2_COLORS };
const MOST = 24; // of a kind, at once
const STRETCH = { line: 1, cord: 1, tape: 1, lead: 1, trickle: 1,
  'sol-bellows': 1, 'fog-cord': 1, 'rites-cord': 1 }; // as long as from one end to the other
const UP = new Vector3(0, 1, 0);

// All sizes in the tool model's own frame. A loop handle runs across
// the palm, while a shaft normally follows the model's local Y axis.
const handles = new Map();
function handleOf(name) {
  if (handles.has(name)) return handles.get(name);
  const parts = PROPS[name].flat(3);
  const atGrip = p => Math.hypot(...p.at) < .055 && !p.turn;
  const rod = parts.find(p => p.kind === 'rod' && atGrip(p) && p.size[2] >= .06);
  const shaft = rod ?? parts.find(p => p.kind === 'rod' && !p.turn && p.size[3] === 'y' &&
    p.size[2] > .4 && Math.hypot(p.at[0], p.at[2]) < .01);
  const loop = parts.find(p => p.kind === 'tube' && p.points.some(q => Math.hypot(...q) < .09));
  let axis = UP, radius = .021;
  if (shaft) {
    axis = new Vector3().setComponent('xyz'.indexOf(shaft.size[3]), 1);
    radius = (shaft.size[0] + shaft.size[1]) * .5;
  } else if (loop) {
    radius = loop.radius;
    let best = Infinity;
    for (let i = 1; i < loop.points.length; i++) {
      const a = new Vector3().fromArray(loop.points[i-1]), b = new Vector3().fromArray(loop.points[i]);
      const distance = a.clone().lerp(b,.5).lengthSq();
      if (distance < best) { best = distance; axis = b.sub(a).normalize(); }
    }
  }
  const handle = { axis, radius: Math.min(.048, Math.max(.01, radius)) };
  handles.set(name, handle);
  return handle;
}

export function createProps(root, material, skins) {
  const meshes = {};
  const own = new Matrix4();
  const spin = new Quaternion();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const from = new Vector3();
  const to = new Vector3();
  const size = new Vector3();
  const direction = new Vector3();
  const fiddleBridge = new Vector3();
  const bowHair = new Vector3();
  const microphoneSocket = new Vector3();
  const recorderSocket = new Vector3();
  const recorderClip = new Vector3();
  const grips = [new Vector4(), new Vector4()];
  const pickNormals = [new Vector3(), new Vector3()];

  /** Built the first time somebody turns up with one. */
  function meshOf(name) {
    if (meshes[name]) return meshes[name];
    const mesh = new InstancedMesh(buildPieces(PROPS[name].flat(3), COLORS, skins.layerOf), material, MOST);
    Object.assign(mesh, { count: 0, visible: false, frustumCulled: false, name: `prop-${name}` });
    root.add(mesh);
    meshes[name] = mesh;
    return mesh;
  }

  /** Where `tool` is, in the space of whoever has it. */
  function place(tool, rest, palms, grown) {
    const scale = rest.size * tool.size * grown;
    size.setScalar(scale);
    if (tool.by === BODY) fit(rest, tool.x, tool.y, tool.z, from);
    else if (tool.by === HEAD) {
      const [x, y, z] = rest.joints[HEAD_BONE];
      from.set(x + tool.x * rest.size, y + tool.y * rest.size, z + tool.z * rest.size);
    }
    else {
      const { x, y, z } = palms[tool.by];
      from.set(x + tool.x * rest.size, y + tool.y * rest.size, z + tool.z * rest.size);
    }
    if (tool.aimed) {
      fit(rest, tool.tx, tool.ty, tool.tz, to).sub(from);
      // A pole can out-reach one or both arms. Use the line through the
      // achieved IK anchors, keeping the distances authored along the shaft.
      const l = tool.left, r = tool.right;
      if (l > 0 && r > 0 && Math.abs(l-r) > .001 && palms[0].distanceToSquared(palms[1]) > .000001) {
        to.subVectors(palms[0], palms[1]).normalize().multiplyScalar(Math.sign(l-r));
        // Grow across the shaft only, so the two hands never reach past its ends.
        size.y = rest.size * tool.size;
        from.lerpVectors(palms[0], palms[1], .5).addScaledVector(to, -(l+r)*.5*size.y);
      } else if (l > 0 || r > 0) {
        from.copy(palms[l > 0 ? 0 : 1]).addScaledVector(direction.copy(to).normalize(), -Math.max(l,r)*scale);
      }
      const long = to.length();
      if (STRETCH[tool.name]) size.y = long * grown;
      quat.setFromUnitVectors(UP, to.divideScalar(long || 1)).multiply(spin.setFromAxisAngle(UP, tool.ry));
    } else {
      quat.setFromEuler(euler.set(tool.rx, tool.ry, tool.rz));
      if (tool.about) quat.multiply(spin.setFromAxisAngle(UP, tool.about));
    }
    return own.compose(from, quat, size);
  }

  return {
    begin() {
      for (const mesh of Object.values(meshes)) mesh.count = 0;
    },
    /** `had` is what they had a moment ago, for growing into view whatever is new. */
    put(pose, rest, palms, head, base, had, grown, hips, leftForearm) {
      for (const grip of grips) {
        grip.set(0, 0, 0, 0);
        grip.pickNormal = null;
      }
      let bowed = false;
      let wiredMic = false, wiredRecorder = false, wiredFog = false;
      for (let i = 0; i < pose.count; i++) {
        const tool = pose.tools[i];
        const mesh = meshOf(tool.name);
        if (mesh.count >= MOST) continue;
        const amount = had.has(tool.name) ? 1 : grown;
        place(tool, rest, palms, amount);
        if (tool.name === 'moth-pad') {
          mothPadMatrix(rest,leftForearm,rest.size*tool.size*amount,own);
        }
        if (tool.name === 'moth-rig') {
          const [x,z] = MOTH_RIG_MARK;
          from.set(x-pose.aside,-pose.rise,z-pose.ahead).applyAxisAngle(UP,-pose.turn);
          quat.setFromAxisAngle(UP,-pose.turn);
          own.compose(from,quat,size);
        }
        if (tool.name === 'moth-mic') {
          const [x,y,z] = rest.joints[HEAD_BONE];
          const [dx,dy,dz] = MOTH_MOUTH_OFFSET;
          to.set(x+dx,y+dy,z+dz).applyMatrix4(head).sub(from);
          quat.setFromUnitVectors(UP,to.normalize());
          own.compose(from,quat,size);
        }
        if (tool.name === 'rites-spine-mic') {
          microphoneSocket.set(0,-.1,0).applyMatrix4(own);
          wiredMic = true;
        }
        if (tool.name === 'rites-recorder') {
          recorderSocket.set(-.147,.11,.045).applyMatrix4(own);
          recorderClip.set(-.112,.137,-.04).applyMatrix4(own);
          wiredRecorder = true;
        }
        if (tool.name === 'rites-belt-strap' && wiredRecorder) {
          // The clip sits on the moving belt. The other end fills the recorder's D-ring.
          fit(rest,.112,.992,.045,from).applyMatrix4(hips);
          to.subVectors(recorderClip,from);
          size.y = to.length();
          quat.setFromUnitVectors(UP,to.normalize());
          own.compose(from,quat,size);
        }
        if (tool.name === 'rites-cord' && wiredMic && wiredRecorder) {
          // Attach the cable after arm IK and the recorder have been solved.
          to.subVectors(recorderSocket,microphoneSocket);
          size.y = to.length();
          quat.setFromUnitVectors(UP,to.normalize());
          own.compose(microphoneSocket,quat,size);
        }
        if (tool.name === 'fog-rig' || tool.name === 'fog-vocoder') {
          recorderSocket.fromArray(FOG_VOCODER_SOCKET);
          if (tool.name === 'fog-vocoder') recorderSocket.y -= .91;
          recorderSocket.applyMatrix4(own);
          wiredFog = true;
        }
        if (tool.name === 'fog-mic') {
          if (tool.aimed) {
            fit(rest,...FOG_MOUTH,to).applyMatrix4(head).sub(from);
            quat.setFromUnitVectors(UP,to.normalize());
            own.compose(from,quat,size);
          }
          microphoneSocket.fromArray(FOG_MIC_SOCKET).applyMatrix4(own);
          wiredMic = true;
        }
        if (tool.name === 'fog-cord' && wiredMic && wiredFog) {
          to.subVectors(recorderSocket,microphoneSocket);
          size.y = to.length();
          quat.setFromUnitVectors(UP,to.normalize());
          own.compose(microphoneSocket,quat,size);
        }
        if (tool.name === 'briar-fiddle' && tool.left > 0) {
          fiddleBridge.set(0,.17,.0465).applyMatrix4(own);
          bowed = true;
        }
        if (bowed && tool.name === 'briar-bow' && tool.right > 0) {
          // Cross the actual bridge with the bow hair while the frog stays in the solved palm.
          to.subVectors(fiddleBridge,palms[1]).normalize();
          for (let j = 0; j < 3; j++) {
            quat.setFromUnitVectors(UP,to);
            bowHair.set(0,0,-.01*size.z).applyQuaternion(quat);
            to.subVectors(fiddleBridge,palms[1]).sub(bowHair).normalize();
          }
          quat.setFromUnitVectors(UP,to);
          from.copy(palms[1]).addScaledVector(to,-tool.right*size.y);
          own.compose(from,quat,size);
        }
        if (pose.sweepFloor !== undefined && tool.name === 'broom' && tool.aimed) {
          // Slide the broom along the two-palm axis to put the low bristle corner on the street.
          const e = own.elements;
          const low = e[13] - .005*e[5] - .2*Math.abs(e[1]) - .035*Math.abs(e[9]);
          if (e[5] > .4) {
            const delta = (pose.sweepFloor - low) / e[5];
            from.addScaledVector(to.setFromMatrixColumn(own,1), delta);
            const upper = direction.subVectors(palms[0],from).length();
            size.y = Math.max(size.y, upper / 1.54);
            own.compose(from, quat, size);
          }
        }
        const valve = pose.valveGrip && tool.name === 'key';
        if (valve || (pose.drillGrip && tool.name === 'jackhammer')) {
          const span = valve ? .3 : .24;
          const height = valve ? 1.03 : 1.02;
          // Keep the left grip during the forehead wipe.
          const both = valve || pose.drillGrip === 'both';
          if (both && palms[0].distanceToSquared(palms[1]) > 1e-6) {
            direction.subVectors(palms[0], palms[1]);
            size.x = direction.length() / (2*span);
            quat.setFromUnitVectors(to.set(1,0,0), direction.normalize());
            if (valve) {
              // Keep the foot on the street as the worker turns the crossbar.
              const vertical = to.copy(UP).applyQuaternion(quat).y;
              if (vertical > .8) size.y = (palms[0].y + palms[1].y) / (2*height*vertical);
            }
          }
          from.set(span*size.x,height*size.y,0).applyQuaternion(quat).negate().add(palms[0]);
          own.compose(from, quat, size);
          direction.set(1,0,0).applyQuaternion(quat).transformDirection(base).multiplyScalar(amount);
          grips[0].set(direction.x,direction.y,direction.z,(valve ? .022 : .027)*tool.size);
          if (both) grips[1].copy(grips[0]);
        } else if (pose.sackGrip && tool.name === 'sack' && tool.by === BODY) {
          // The red tie sits 0.25 above the mesh origin. Use the blended wrists,
          // so even an unreachable lift stays attached to the rendered hands.
          const carry = pose.sackGrip === 'carry';
          if (carry) {
            from.copy(palms[1]);
            quat.setFromEuler(euler.set(.08, 0, -.26));
          } else from.lerpVectors(palms[0], palms[1], .5);
          direction.copy(UP).applyQuaternion(quat);
          from.addScaledVector(direction, -.25 * size.y);
          own.compose(from, quat, size);
          direction.transformDirection(base).multiplyScalar(amount);
          grips[1].set(direction.x, direction.y, direction.z, .045 * tool.size);
          if (!carry) grips[0].copy(grips[1]);
        } else if (tool.wrenchGrip) {
          if (tool.by === BODY) {
            // The jaw stays seated on the valve while the handle follows the solved hand.
            direction.subVectors(palms[R],from);
            size.y = direction.length()/tool.wrenchGrip;
            quat.setFromUnitVectors(UP,direction.normalize()).multiply(spin.setFromAxisAngle(UP,tool.ry));
          } else {
            direction.copy(UP).applyQuaternion(quat);
            from.addScaledVector(direction,-tool.wrenchGrip*size.y);
          }
          own.compose(from,quat,size);
          direction.transformDirection(base).multiplyScalar(amount);
          grips[R].set(direction.x,direction.y,direction.z,.022*tool.size);
        } else if (tool.name === 'line' && tool.haul) {
          direction.copy(UP).transformDirection(own).transformDirection(base);
          for (let side = 0; side < 2; side++) {
            if (tool.haul[side]) grips[side].set(direction.x*amount,direction.y*amount,direction.z*amount,.013);
          }
        } else if (tool.left > 0 || tool.right > 0 ||
            (tool.by < BODY && Math.hypot(tool.x, tool.y, tool.z) < .05)) {
          const handle = handleOf(tool.name);
          direction.copy(tool.by === BODY ? UP : handle.axis).applyQuaternion(quat).transformDirection(base);
          for (let side = 0; side < 2; side++) {
            if (tool.by !== side && !((side ? tool.right : tool.left) > 0)) continue;
            grips[side].set(direction.x*amount, direction.y*amount, direction.z*amount,
              handle.radius*tool.size);
          }
        }
        if (tool.pick) {
          direction.fromArray(tool.pick).applyMatrix4(own).applyMatrix4(base);
          const side = tool.pickBy ?? 1;
          grips[side].set(direction.x,direction.y,direction.z,-1);
          if (tool.name === 'mile-rig' || tool.name === 'fog-rig') {
            grips[side].pickNormal = pickNormals[side].set(0,1,0).transformDirection(own).transformDirection(base);
          }
          if (tool.name === 'iron-guitar' || tool.name === 'iron-bass' || tool.name === 'sugar-guitar' ||
              tool.name === 'sugar-bass' || tool.name === 'venom-guitar' || tool.name === 'venom-bass' ||
              tool.name === 'moth-pad') {
            grips[side].pickNormal = pickNormals[side].set(0,0,1).transformDirection(own).transformDirection(base);
          }
        }
        if (tool.by === HEAD) own.premultiply(head);
        own.premultiply(base);
        mesh.setMatrixAt(mesh.count, own);
        mesh.count += 1;
      }
      return grips;
    },
    end() {
      for (const mesh of Object.values(meshes)) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = mesh.visible;
      }
    },
  };
}
