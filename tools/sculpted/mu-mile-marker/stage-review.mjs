import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { PAD_LEVEL } from '../../../src/render/crowd/stage/mile-marker.js';

function range(record, field, value) {
  record[field+'Min']=Math.min(record[field+'Min'] ?? Infinity,value);
  record[field+'Max']=Math.max(record[field+'Max'] ?? -Infinity,value);
}

export function prepareShowcase(root, actors, program, contact) {
  if(actors.length!==1 || program.act!=='mile-marker' || program.bpm!==120)throw Error('Wrong Mile Marker show');
  const [{name,mesh,pose}]=actors;
  const {arms}=restOf(mesh.userData.rest);
  const {digits}=mesh.userData.fingers[0];
  const index=digits[0];
  const bone=new Matrix4(), rig=new Matrix4(), mic=new Matrix4();
  const initial=new Vector3();
  const strikes=new Set();
  const stats=contact[name]={tapFrames:0,padContacts:0,micFrames:0,vocalFrames:0,gestureFrames:0};
  function held(name, out, frame) {
    const prop=root.getObjectByName('prop-'+name);
    if(!prop?.visible || prop.count!==1)throw Error(name+' missing at frame '+frame);
    prop.getMatrixAt(0,out);
  }
  return {
    verify(_actor,palette,offset,frame,beat,fingerPalette,floor) {
      const locate=(point,joint,values=palette,start=offset)=>new Vector3(...point)
        .applyMatrix4(bone.set(...values.subarray(start+joint*12,start+joint*12+12),0,0,0,1));
      held('mile-rig',rig,frame);
      held('mile-mic',mic,frame);
      const origin=new Vector3().setFromMatrixPosition(rig);
      if(!frame)initial.copy(origin);
      range(stats,'samplerDrift',origin.distanceTo(initial));
      range(stats,'samplerHeight',origin.y-floor);
      const palm=locate(arms[1].palm,6);
      range(stats,'micGrip',palm.distanceTo(new Vector3().setFromMatrixPosition(mic)));
      const mouth=locate([0,1.667,.084],2);
      const gap=mouth.distanceTo(new Vector3(0,.13,0).applyMatrix4(mic));
      stats.micFrames++;
      range(stats,'micGap',gap);
      if(gap<.18)stats.vocalFrames++;
      const tap=pose.tools.slice(0,pose.count).find(tool=>tool.name==='mile-rig')?.pick;
      if(tap) {
        const tip=locate(index.points[3],index.index+2-11,fingerPalette,offset/156*384);
        const button=new Vector3(...tap).applyMatrix4(rig);
        const fingerGap=tip.distanceTo(button);
        range(stats,'tapGap',fingerGap);
        if(tap[1]<PAD_LEVEL+.023) {
          stats.tapFrames++;
          if(fingerGap<.035){
            stats.padContacts++;
            strikes.add(Math.round(beat*2)/2);
          }
        }
      }
      if(beat>8 && beat<12 && pose.hands[0].y>1.38)stats.gestureFrames++;
    },
    complete() {
      stats.distinctPadStrikes=[...strikes];
      const opening=Array.from({length:8},(_,index)=>index/2);
      if(stats.samplerDriftMax>.009 || stats.micGripMax>.003 || opening.some(beat=>!strikes.has(beat)) ||
        stats.vocalFrames<stats.micFrames*.75 || stats.gestureFrames<12)
        throw Error('Mile Marker missed stage contact '+JSON.stringify(stats));
    },
  };
}
