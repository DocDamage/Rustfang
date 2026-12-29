import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { BODY } from '../../../src/render/crowd/pose.js';
import { TIZZY_KIT, TIZZY_PEDALS } from '../../../src/render/crowd/stage/sugar-circuit.js';

const RADII = {snare:.16,high:.15,low:.15,floor:.19,hat:.15,crash:.25,ride:.22};

export function prepareTizzyReview(root,[actor],program,contact) {
  if (!actor || program.act!=='sugar-circuit') throw Error('Tizzy needs the Sugar Circuit program');
  const { mesh,pose,name } = actor;
  const rest = restOf(mesh.userData.rest);
  const stats = contact[name] = {
    frames:0,heldFrames:0,tossFrames:0,catches:0,forearmCrossings:0,independentAnkleFrames:0,
    kickContacts:0,hiHatPedalContacts:0,gripMax:0,anklePivotMax:0,
    tossHeightMin:Infinity,tossHeightMax:-Infinity,throwCatchGapMax:0,
  };
  const bone = new Matrix4(), matrix = new Matrix4(), ray = new Raycaster();
  const lastRightOrigin = new Vector3();
  let wasAirborne = false;
  let haveRightOrigin = false;

  function prop(key,count,frame) {
    const node = root.getObjectByName('prop-'+key);
    if (!node?.visible || node.count!==count) throw Error(`Tizzy ${key} missing at frame ${frame}`);
    return node;
  }

  function verify(_,palette,offset,frame) {
    function locate(point,joint) {
      const i = offset+joint*12;
      bone.set(...palette.subarray(i,i+12),0,0,0,1);
      return new Vector3(...point).applyMatrix4(bone);
    }
    const kit = prop('sugar-kit',1,frame);
    kit.getMatrixAt(0,matrix);
    const inKit = matrix.clone().invert();
    const sticks = prop('sugar-stick',2,frame);
    const instruments = pose.tools.slice(0,pose.count).filter(tool=>tool.name==='sugar-stick');
    for (const [i,tool] of instruments.entries()) {
      const side = tool.by;
      sticks.getMatrixAt(i,matrix);
      const origin = new Vector3().setFromMatrixPosition(matrix);
      const tip = new Vector3(0,.365,0).applyMatrix4(matrix).applyMatrix4(inKit);
      const isAirborne = side===BODY;
      if (i===1) {
        if (haveRightOrigin && wasAirborne!==isAirborne) {
          stats.throwCatchGapMax = Math.max(stats.throwCatchGapMax,origin.distanceTo(lastRightOrigin));
        }
        if (wasAirborne && !isAirborne) stats.catches++;
        lastRightOrigin.copy(origin);
        wasAirborne = isAirborne;
        haveRightOrigin = true;
      }
      if (isAirborne) {
        stats.tossFrames++;
        const height = origin.clone().applyMatrix4(inKit).y;
        stats.tossHeightMin = Math.min(stats.tossHeightMin,height);
        stats.tossHeightMax = Math.max(stats.tossHeightMax,height);
        continue;
      }
      if (side!==0 && side!==1) throw Error(`Tizzy lost the stick at frame ${frame}`);
      const fore = 4+2*side;
      const palm = locate(rest.arms[side].palm,fore);
      stats.gripMax = Math.max(stats.gripMax,palm.distanceTo(origin));
      stats.heldFrames++;
      if (tool.aimed) for (const [head,[x,y,z]] of Object.entries(TIZZY_KIT)) {
        const radial = Math.hypot(tip.x-x,tip.z-z);
        const clearance = tip.y-y-.012;
        if (radial<RADII[head]*.77 && clearance>=-.025 && clearance<=.031) {
          stats[head+'Contacts'] = (stats[head+'Contacts'] ?? 0)+1;
        }
      }
      const elbow = locate(rest.joints[fore],fore);
      const wrist = locate(mesh.userData.rest.hands[side],fore);
      const line = wrist.sub(elbow);
      ray.set(elbow,line.clone().normalize());
      ray.far = line.length();
      if (ray.intersectObject(kit,false).length) stats.forearmCrossings++;
    }
    const angles = [], toes = [];
    for (const side of [0,1]) {
      const ankle = rest.legs[side].ankle;
      const shoe = locate(ankle,11+side).applyMatrix4(inKit);
      const shin = locate(ankle,8+side*2).applyMatrix4(inKit);
      stats.anklePivotMax = Math.max(stats.anklePivotMax,shoe.distanceTo(shin));
      const toe = locate([ankle[0],.004,.151],11+side).applyMatrix4(inKit);
      toes[side] = toe.y;
      angles[side] = toe.clone().sub(shoe).normalize();
      const [x,y,z] = TIZZY_PEDALS[side];
      if (Math.abs(side ? pose.ankleR : pose.ankleL)<.03 && Math.abs(x-toe.x)<.043 &&
          Math.abs(z-toe.z)<.058 && Math.abs(y-toe.y)<.026) {
        stats[side?'kickContacts':'hiHatPedalContacts']++;
      }
    }
    if (angles[0].angleTo(angles[1])>.061 && Math.abs(toes[0]-toes[1])>.006) stats.independentAnkleFrames++;
    stats.frames++;
  }

  function complete() {
    if (!stats.frames || stats.gripMax>.003 || stats.forearmCrossings || stats.anklePivotMax>.002 ||
        stats.catches<2 || stats.tossHeightMax-stats.tossHeightMin<.44 || stats.throwCatchGapMax>.24 ||
        !stats.kickContacts || !stats.hiHatPedalContacts || !stats.independentAnkleFrames ||
        !stats.snareContacts || !stats.highContacts || !stats.lowContacts ||
        !stats.floorContacts || !stats.hatContacts || !stats.crashContacts || !stats.rideContacts) {
      throw Error('Tizzy failed drum, toss, clearance or foot placement review '+JSON.stringify(stats));
    }
  }

  return { verify, complete };
}
