import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

function range(report, field, value) {
  if (!Number.isFinite(value)) throw Error('Nonfinite sewer haul '+field);
  report[field+'Min']=Math.min(report[field+'Min'] ?? Infinity,value);
  report[field+'Max']=Math.max(report[field+'Max'] ?? -Infinity,value);
}

/** Measure one full haul from the actual RFS forearm and finger palettes. */
export function prepareSewerHaul(root,mesh) {
  const rest=restOf(mesh.userData.rest);
  const fingers=mesh.userData.fingers;
  if (fingers?.length!==2) throw Error('Sewer haul needs a two-hand Tailor rig');
  const record={frames:0,oneHandFrames:0,bothHandsFrames:0,left:{closes:0,releases:0},right:{closes:0,releases:0}};
  const line=new Matrix4(), cover=new Matrix4(), transform=new Matrix4();
  const start=new Vector3(), axis=new Vector3(), end=new Vector3(), savedLine=new Vector3();
  const savedEnd=new Vector3(), savedCover=new Matrix4();
  const position=(restPoint,data,offset)=>new Vector3(...restPoint)
    .applyMatrix4(transform.set(...data.subarray(offset,offset+12),0,0,0,1));
  const lineDistance=point=>point.clone().sub(start).cross(axis).length();

  function prop(name,where,frame) {
    const item=root.getObjectByName('prop-'+name);
    if(!item?.visible || item.count!==1) throw Error('Missing sewer '+name+' on frame '+frame);
    item.getMatrixAt(0,where);
  }

  return {
    verify(pose,body,offset,fingerPalette,frame) {
      prop('line',line,frame);
      prop('cover',cover,frame);
      start.setFromMatrixPosition(line);
      end.set(0,1,0).applyMatrix4(line);
      axis.copy(end).sub(start).normalize();
      if (!frame) {
        savedLine.copy(start);
        savedEnd.copy(end);
        savedCover.copy(cover);
      }
      range(record,'lineDrift',Math.max(start.distanceTo(savedLine),end.distanceTo(savedEnd)));
      range(record,'coverDrift',Math.max(...cover.elements.map((v,i)=>Math.abs(v-savedCover.elements[i]))));
      range(record,'lineLength',end.distanceTo(start));
      const holds=pose.tools.slice(0,pose.count).find(tool=>tool.name==='line')?.haul;
      if (!holds?.some(Boolean)) throw Error('Both gloves released the line at frame '+frame);
      record[holds.every(Boolean)?'bothHandsFrames':'oneHandFrames']++;
      for (let side=0; side<2; side++) {
        const stats=side?record.right:record.left;
        const palm=position(rest.arms[side].palm,body,offset+(4+side*2)*12);
        if (holds[side]) {
          stats.closes++;
          range(stats,'palmToAxis',lineDistance(palm));
          range(stats,'haulTravel',palm.clone().sub(start).dot(axis));
          const tips=fingers[side].digits.slice(0,4).map(digit=>
            position(digit.points[3],fingerPalette,offset/156*384+(digit.index+2-11)*12));
          range(stats,'fingerToAxis',Math.min(...tips.map(lineDistance)));
        } else {
          stats.releases++;
          range(stats,'releaseClearance',lineDistance(palm));
        }
      }
      record.frames++;
    },
    complete() {
      const hands=[record.left,record.right];
      if (record.frames!==90 || record.oneHandFrames<72 || record.bothHandsFrames<1 ||
          record.lineDriftMax>.004 || record.coverDriftMax>.004 || record.lineLengthMin<1.20 ||
          hands.some(hand=>hand.closes<44 || hand.releases<34 || hand.palmToAxisMax>.027 ||
            hand.fingerToAxisMax>.056 || hand.releaseClearanceMax<.090 ||
            hand.haulTravelMax-hand.haulTravelMin<.24)) {
        throw Error('Sewer haul contact audit failed '+JSON.stringify(record));
      }
      return record;
    },
  };
}
