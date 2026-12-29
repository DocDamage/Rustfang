import { Matrix4, Raycaster, Vector3 } from 'three';
import { ASH_KIT } from '/src/render/crowd/stage/iron-vesper.js';
import { restOf } from '/src/render/crowd/folk-pose.js';

const drumRadius = { snare: .16, high: .15, low: .15, floor: .19, hat: .15, crash: .25, ride: .22 };

function record(stats,key,value) {
  stats[key+'Min'] = Math.min(stats[key+'Min'] ?? Infinity,value);
  stats[key+'Max'] = Math.max(stats[key+'Max'] ?? -Infinity,value);
}

/** Read the pose, sticks, drumheads and ankles that the HDR scene actually draws. */
export function prepareAshReview(root,[actor],program,contact) {
  if (program.act !== 'iron-vesper') throw Error('Ash needs the Iron Vesper program');
  const { name, mesh, pose } = actor;
  const rest = restOf(mesh.userData.rest);
  const stats = contact[name] = { frames:0, twirlFrames:0, forearmCrossings:0, independentAnkleFrames:0 };
  const bone = new Matrix4(), fixture = new Matrix4();
  const ray = new Raycaster();
  const lastTip = new Vector3();

  function prop(name,count,frame) {
    const model = root.getObjectByName('prop-'+name);
    if (!model?.visible || model.count !== count) throw Error(name+' absent at frame '+frame);
    return model;
  }

  function verify(_,palette,offset,frame) {
    function locate(point,joint) {
      const i = offset+joint*12;
      bone.set(...palette.subarray(i,i+12),0,0,0,1);
      return new Vector3(...point).applyMatrix4(bone);
    }
    const kit = prop('iron-kit',1,frame);
    kit.getMatrixAt(0,fixture);
    const inverseKit = fixture.clone().invert();
    const sticks = prop('iron-stick',2,frame);
    const held = pose.tools.slice(0,pose.count).filter(tool=>tool.name==='iron-stick');
    const axes = [];
    const ankles = [];
    for (const [i, tool] of held.entries()) {
      const side = tool.by;
      if (side !== 0 && side !== 1) throw Error('Ash lost a stick assignment at frame '+frame);
      const fore = 4+2*side;
      sticks.getMatrixAt(i,fixture);
      const origin = new Vector3().setFromMatrixPosition(fixture);
      const grip = locate(rest.arms[side].palm,fore).distanceTo(origin);
      record(stats,'stickGripGap',grip);
      if (grip > .003) throw Error('Ash lost a drumstick at frame '+frame+' by '+grip+'m');
      const tip = new Vector3(0,.365,0).applyMatrix4(fixture).applyMatrix4(inverseKit);
      record(stats,side?'rightTipHeight':'leftTipHeight',tip.y);
      if (!tool.aimed && side === 0) {
        if (stats.twirlFrames) record(stats,'twirlTipTravel',tip.distanceTo(lastTip));
        stats.twirlFrames++;
        lastTip.copy(tip);
      }
      if (tool.aimed) for (const [head, [x,y,z]] of Object.entries(ASH_KIT)) {
        const radial = Math.hypot(tip.x-x,tip.z-z);
        const surface = tip.y-y-.012;
        if (radial < drumRadius[head]*.76 && surface > -.018 && surface < .030) {
          stats[head+'Contacts'] = (stats[head+'Contacts'] ?? 0)+1;
          record(stats,'strikeHeightError',surface);
        }
        if (radial < drumRadius[head]) record(stats,head+'MinError',Math.abs(surface));
      }
      const elbow = locate(rest.joints[fore],fore);
      const wrist = locate(mesh.userData.rest.hands[side],fore);
      const section = wrist.sub(elbow);
      ray.set(elbow,section.clone().normalize());
      ray.far = section.length();
      if (ray.intersectObject(kit,false).length) stats.forearmCrossings++;
      const ankle = rest.legs[side].ankle;
      const a = locate(ankle,11+side).applyMatrix4(inverseKit);
      const shinEnd = locate(ankle,8+side*2).applyMatrix4(inverseKit);
      record(stats,'anklePivotGap',a.distanceTo(shinEnd));
      const toe = locate([ankle[0],.019,.15],11+side).applyMatrix4(inverseKit);
      axes[side] = toe.clone().sub(a).normalize();
      ankles[side] = toe.y;
      record(stats,side?'rightToeHeight':'leftToeHeight',toe.y);
      if ((side ? pose.ankleR : pose.ankleL) < .026) {
        const pedal = new Vector3(side ? -.27 : .27,.024,-.195);
        if (Math.abs(toe.x-pedal.x)<.043 && Math.abs(toe.z-pedal.z)<.069 &&
            Math.abs(toe.y-pedal.y)<.027) {
          const count = side?'rightKickContacts':'leftKickContacts';
          stats[count] = (stats[count] ?? 0)+1;
        }
      }
    }
    if (axes[0]?.angleTo(axes[1])>.073) stats.independentAnkleFrames++;
    record(stats,'toeHeightDifference',Math.abs(ankles[0]-ankles[1]));
    stats.frames++;
  }

  function complete() {
    if (!stats.frames || !stats.twirlFrames || stats.twirlTipTravelMax < .045 ||
        stats.forearmCrossings || !stats.independentAnkleFrames || stats.anklePivotGapMax > .002 ||
        !stats.leftKickContacts || !stats.rightKickContacts ||
        !stats.snareContacts || !stats.hatContacts || !stats.highContacts ||
        !stats.lowContacts || !stats.floorContacts ||
        !(stats.crashContacts || stats.rideContacts)) {
      throw Error('Ash missed the kit, the stick twirl or independent footwork '+JSON.stringify(stats));
    }
  }

  return { verify, complete };
}
