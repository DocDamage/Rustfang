import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

const SCALE = 1.90 / 859;
const BOOT_POINTS = [[79,0,-35],[79,0,62],[46,0,14],[112,0,14]];

function range(stats, field, value) {
  stats[field+'Min'] = Math.min(stats[field+'Min'] ?? Infinity,value);
  stats[field+'Max'] = Math.max(stats[field+'Max'] ?? -Infinity,value);
}

export function prepareShowcase(root, actors, program, contact) {
  if (actors.length!==1 || program.act!=='gravel-jack' || program.bpm!==70) throw Error('Wrong Gravel Jack show');
  const [{name,mesh}] = actors;
  const rest = restOf(mesh.userData.rest);
  const bone = new Matrix4(), cabinet = new Matrix4(), mic = new Matrix4(), inverse = new Matrix4();
  const home = new Vector3();
  const stats = contact[name] = {frames:0,vocalFrames:0,boxFrames:0,laughFrames:0};
  function prop(name, matrix, frame) {
    const item = root.getObjectByName('prop-'+name);
    if (!item?.visible || item.count!==1) throw Error(`${name} missing in frame ${frame}`);
    item.getMatrixAt(0,matrix);
  }
  return {
    verify(_actor,palette,offset,frame,beat,_fingerPalette,floor) {
      const point = (q,joint) => new Vector3(...q).applyMatrix4(bone.set(
        ...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
      prop('jack-box',cabinet,frame);
      prop('jack-mic',mic,frame);
      const base = new Vector3().setFromMatrixPosition(cabinet);
      if (!frame) home.copy(base);
      range(stats,'cabinetDrift',base.distanceTo(home));
      range(stats,'cabinetGround',Math.abs(base.y-floor));
      range(stats,'micGrip',point(rest.arms[1].palm,6).distanceTo(new Vector3().setFromMatrixPosition(mic)));
      const mouth = point([0,(870-91)*SCALE,44*SCALE],2);
      const micDistance = mouth.distanceTo(new Vector3(0,.142,0).applyMatrix4(mic));
      stats.frames++;
      if (beat<14) {
        stats.vocalFrames += Number(micDistance<.16);
        range(stats,'vocalMicDistance',micDistance);
      } else if (beat>14.75 && beat<15.25) {
        stats.laughFrames++;
        range(stats,'laughMicDistance',micDistance);
      }
      if (beat>5.8 && beat<12.2) {
        inverse.copy(cabinet).invert();
        stats.boxFrames++;
        for (const sample of BOOT_POINTS) {
          const onBox = point(sample.map(n=>n*SCALE),11).applyMatrix4(inverse);
          range(stats,'soleHeightError',Math.abs(onBox.y-.503));
          range(stats,'soleEdgeClearance',Math.min(.48-Math.abs(onBox.x),.21-Math.abs(onBox.z)));
        }
        const plant = point([-79*SCALE,0,14*SCALE],12);
        range(stats,'otherBootGround',Math.abs(plant.y-floor));
      }
    },
    complete() {
      if (stats.cabinetDriftMax>.012 || stats.cabinetGroundMax>.012 || stats.micGripMax>.004 ||
          stats.vocalFrames<stats.frames*.69 || stats.boxFrames<stats.frames*.37 ||
          stats.soleHeightErrorMax>.025 || stats.soleEdgeClearanceMin<.015 ||
          stats.otherBootGroundMax>.025 || stats.laughFrames<6 || stats.laughMicDistanceMin<.20) {
        throw Error('Gravel Jack missed a stage contact '+JSON.stringify(stats));
      }
    },
  };
}
