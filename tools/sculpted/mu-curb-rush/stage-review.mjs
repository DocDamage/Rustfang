import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '/src/render/crowd/folk-pose.js';
import { BRICK_KIT } from '/src/render/crowd/stage/curb-voltage.js';
import { auditBrickForearms } from '../mu-curb-brick/stage-review.mjs';

const drumHeads = [
  [['snare', .16], ['tom', .15], ['hat', .15]],
  [['floor', .19], ['low', .15], ['crash', .25]],
];

function extrema(stats, key, value) {
  stats[key+'Min'] = Math.min(stats[key+'Min'] ?? Infinity, value);
  stats[key+'Max'] = Math.max(stats[key+'Max'] ?? -Infinity, value);
}

function increment(stats,key) {
  stats[key] = (stats[key] ?? 0) + 1;
}

/** Check the equipment transforms and the bone palettes used in the HDR capture. */
export function prepareCurbVoltage(root, actors, plan, contact) {
  if (plan.act !== 'curb-voltage' || plan.venue !== 'Xfinity Theatre' || plan.bpm !== 130) {
    throw Error('Capture needs the 130 BPM Curb Voltage bill at Xfinity Theatre');
  }
  const bone = new Matrix4();
  const matrix = new Matrix4();
  const ray = new Raycaster();
  for (const actor of actors) {
    actor.rest = restOf(actor.mesh.userData.rest);
    contact[actor.name] = actor.name === 'mu-curb-jinx' ? {forearmCrossings:0, thighCrossings:0} : {};
  }

  function prop(name, frame, index = 0, count = 1) {
    const mesh = root.getObjectByName('prop-'+name);
    if (!mesh?.visible || mesh.count !== count) throw Error(name+' missing or duplicated at frame '+frame);
    mesh.getMatrixAt(index,matrix);
    return matrix.clone();
  }

  function verify(actor, palette, offset, frame, beat, fingers) {
    const { name, rest, pose, mesh } = actor;
    const stats = contact[name];
    const locate = (point,joint) => new Vector3(...point)
      .applyMatrix4(bone.set(...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
    const palm = side => locate(rest.arms[side].palm,4+side*2);
    const point = (matrix,at) => new Vector3(...at).applyMatrix4(matrix);
    const placed = pose.tools.slice(0,pose.count);
    const indexTip = side => {
      const {points,index} = mesh.userData.fingers[side].digits[0];
      const at = offset/156*384+(index+2-11)*12;
      return new Vector3(...points[3]).applyMatrix4(bone.set(...fingers.subarray(at,at+12),0,0,0,1));
    };
    if (name === 'mu-curb-rush') {
      const mic = prop('curb-mic',frame);
      const rig = prop('curb-rig',frame);
      const gripGap = palm(1).distanceTo(point(mic,[0,0,0]));
      extrema(stats,'micGripGap',gripGap);
      extrema(stats,'mouthToMic',locate([0,1.66,.107],2).distanceTo(point(mic,[0,.13,0])));
      if (gripGap > .003) throw Error('Rush lost the microphone at '+frame);
      if (beat > 4 && beat < 11 && pose.rise > .105) {
        increment(stats,'jumpFrames');
        extrema(stats,'jumpRise',pose.rise);
      }
      if (Math.abs(beat-9.5)<.055) {
        extrema(stats,'raisedPalm',pose.hands[0].y);
      }
      const tap = placed.find(tool=>tool.name==='curb-rig').pick;
      if (tap) {
        const tip = indexTip(0).applyMatrix4(rig.clone().invert());
        const error = tip.distanceTo(new Vector3(...tap));
        extrema(stats,'padTrackingError',error);
        if (tap[1] < 1.065) {
          increment(stats,'padTapFrames');
          extrema(stats,'tapGap',error);
          extrema(stats,'tipHeightAtTap',tip.y-1.034);
          if (Math.abs(tip.y-1.034)<.018 && Math.abs(tip.x-tap[0])<.029 && Math.abs(tip.z-tap[2])<.029) {
            increment(stats,tap[0]<.05?'leftPadContacts':'rightPadContacts');
          }
        }
        if (tap[1] > 1.18) {
          increment(stats,'padLiftFrames');
          extrema(stats,'padLift',tip.y-1.034);
        }
      }
      return;
    }
    if (name === 'mu-curb-jinx') {
      const guitar = prop('curb-guitar',frame);
      const pedal = prop('curb-pedal',frame);
      const fret = placed.find(tool=>tool.name==='curb-guitar');
      if (!fret?.left || !fret.pick) throw Error('Jinx lost the authored guitar controls at '+frame);
      const fretGap = palm(0).distanceTo(point(guitar,[0,fret.left,0]));
      const pickGap = indexTip(1).distanceTo(point(guitar,fret.pick));
      extrema(stats,'fretGap',fretGap);
      extrema(stats,'pickGap',pickGap);
      if (fretGap > .003) throw Error('Jinx missed the fretboard at '+frame);
      const instrument = root.getObjectByName('prop-curb-guitar');
      const crosses = (from,to) => {
        const segment = to.sub(from);
        ray.set(from,segment.clone().normalize());
        ray.far = segment.length();
        return ray.intersectObject(instrument,false).length > 0;
      };
      const wrist = locate(mesh.userData.rest.hands[1],6);
      const elbow = locate(rest.joints[6],6);
      if (crosses(elbow,wrist)) increment(stats,'forearmCrossings');
      for (const joint of [7,9]) {
        const thigh = locate(rest.joints[joint].map((p,axis)=>p+(axis===2?.055:0)),joint);
        const knee = locate(rest.joints[joint+1].map((p,axis)=>p+(axis===2?.04:0)),joint+1);
        if (crosses(thigh,knee)) increment(stats,'thighCrossings');
      }
      const toe = locate([-.14869,0,.07859],12);
      toe.applyMatrix4(pedal.invert());
      const stomp = toe.distanceTo(new Vector3(0,.08,-.02));
      if (Math.abs(Math.round(beat/8)*8-beat)<.11) {
        increment(stats,'pedalStrikeFrames');
        extrema(stats,'pedalGap',stomp);
        extrema(stats,'pedalHeightError',toe.y-.08);
      } else {
        extrema(stats,'pedalRecovery',stomp);
      }
      return;
    }
    const kit = prop('curb-kit',frame);
    auditBrickForearms(actor,palette,offset,root.getObjectByName('prop-curb-kit'),stats);
    const sticks = placed.filter(tool=>tool.name==='curb-stick');
    if (sticks.length !== 2) throw Error('Brick lost a drumstick at '+frame);
    sticks.forEach((tool,side)=>{
      const stick = prop('curb-stick',frame,side,2);
      const grip = tool[side ? 'right' : 'left'] || 0;
      const gap = palm(side).distanceTo(point(stick,[0,grip,0]));
      extrema(stats,'stickGripGap',gap);
      if (gap > .003) throw Error('Brick lost his stick grip at frame '+frame+' by '+gap+'m');
      const tip = point(stick,[0,.365,0]).applyMatrix4(kit.clone().invert());
      extrema(stats,side ? 'rightStrokeHeight' : 'leftStrokeHeight',tip.y);
      for (const [head, radius] of drumHeads[side]) {
        const [x,y,z] = BRICK_KIT[head];
        const gap = tip.y-y-.012;
        const radial = Math.hypot(tip.x-x,tip.z-z);
        if (radial < .85*radius && gap > -.015 && gap < .026) {
          increment(stats,head+'Hits');
          extrema(stats,'drumContactHeightError',gap);
        }
      }
    });
    increment(stats,'kitFrames');
  }

  function complete() {
    const rush = contact['mu-curb-rush'], jinx = contact['mu-curb-jinx'], brick = contact['mu-curb-brick'];
    if (rush && (!rush.jumpFrames || !rush.leftPadContacts || !rush.rightPadContacts || !rush.padLiftFrames ||
        rush.mouthToMicMax > .20 || rush.tapGapMax > .030 || rush.padLiftMin < .11)) {
      throw Error('Rush did not finish his vocal, jump, and sampler phrases '+JSON.stringify(rush));
    }
    if (jinx && (!jinx.pedalStrikeFrames || jinx.pickGapMax > .055 || jinx.pedalGapMax > .026 ||
        jinx.forearmCrossings || jinx.thighCrossings)) {
      throw Error('Jinx did not finish her guitar and pedal phrases '+JSON.stringify(jinx));
    }
    if (brick && (drumHeads.flat().some(([head])=>!brick[head+'Hits']) ||
        brick.forearmKitCrossings || brick.forearmTorsoClearanceMin < 0 ||
        brick.leftStrokeHeightMax-brick.leftStrokeHeightMin < .1 ||
        brick.rightStrokeHeightMax-brick.rightStrokeHeightMin < .1)) {
      throw Error('Brick did not finish his drum phrases '+JSON.stringify(brick));
    }
  }
  return { verify, complete };
}
