import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

function track(values, field, value) {
  values[field+'Min']=Math.min(values[field+'Min'] ?? Infinity,value);
  values[field+'Max']=Math.max(values[field+'Max'] ?? -Infinity,value);
}

/** Measure the work cycle against the microphone that is bound into the vest. */
export function preparePatrolRadio(model) {
  const asset=model.userData.rest;
  const {arms}=restOf(asset);
  const hand=model.userData.fingers[1];
  if(!asset.radio || !hand?.digits.length)throw Error('RF001A shoulder radio or weight metadata is missing');
  const transform=new Matrix4();
  const poseAt=(point,data,start)=>new Vector3(...point).applyMatrix4(transform.set(...data.subarray(start,start+12),0,0,0,1));
  const record={frames:0,idleFrames:0,contactFrames:0,returnFrames:0};
  let first,contactStarted,last;
  return {
    verify(pose,body,offset,fingerPalette,frame) {
      const radio=poseAt(asset.radio.contact,body,offset+12);
      const speaker=poseAt(asset.radio.speaker,body,offset+12);
      const palm=poseAt(arms[1].palm,body,offset+72);
      const fingerOffset=offset/156*384;
      const tips=hand.digits.map(digit=>poseAt(digit.points[3],fingerPalette,fingerOffset+(digit.index+2-11)*12));
      const wristGap=palm.distanceTo(radio);
      const fingerGap=Math.min(...tips.map(tip=>Math.min(tip.distanceTo(radio),tip.distanceTo(speaker))));
      if (!frame)first=palm.clone().sub(radio);
      last=palm.clone().sub(radio);
      record.frames++;
      if(pose.hands[1].y>1.34){
        contactStarted=true;
        record.contactFrames++;
        track(record,'contactPalmGap',wristGap);
        track(record,'contactFingerGap',fingerGap);
      }else if(pose.hands[1].y<1.03){
        record[contactStarted?'returnFrames':'idleFrames']++;
        track(record,contactStarted?'returnPalmGap':'idlePalmGap',wristGap);
      }
      return fingerGap;
    },
    complete() {
      record.returnDisplacement=first.distanceTo(last);
      if(record.frames!==270||record.idleFrames<1||record.contactFrames<65||record.returnFrames<100||
         record.contactPalmGapMax>.068||record.contactFingerGapMin>.051||
         record.returnPalmGapMin<.24||record.returnDisplacement>.040){
        throw Error('RF001A missed the modeled radio or did not return to duty stance '+JSON.stringify(record));
      }
      return record;
    },
  };
}
