import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { MOTH_MIC_HEAD, MOTH_MOUTH_OFFSET, MOTH_PAD_LEVEL } from '../../../src/render/crowd/stage/moth-pad.js';

function record(stats,name,value) {
  stats[name+'Min']=Math.min(stats[name+'Min'] ?? Infinity,value);
  stats[name+'Max']=Math.max(stats[name+'Max'] ?? -Infinity,value);
}

export function prepareShowcase(root,actors,program,contact) {
  if (actors.length!==1 || program.act!=='mothbyte' || program.bpm!==128) throw Error('Wrong Mothbyte show');
  const [{name,mesh,pose}]=actors;
  const {arms,joints}=restOf(mesh.userData.rest);
  const hands=mesh.userData.fingers;
  const index=hands[1].digits[0];
  const mouth=joints[2].map((value,i)=>value+MOTH_MOUTH_OFFSET[i]);
  const wristCenter=arms[0].palm.map((value,i)=>value*.51+joints[4][i]*.49);
  const matrix=new Matrix4(), prop=new Matrix4();
  const initial=new Vector3();
  const stats=contact[name]={padFrames:0,tapFrames:0,padContacts:0,micFrames:0,vocalFrames:0,mothFrames:0};
  const strikes=new Set(), positions=new Set(), heldBeats=new Set();

  function read(name,frame) {
    const instanced=root.getObjectByName('prop-'+name);
    if (!instanced?.visible || instanced.count!==1) throw Error(name+' missing at frame '+frame);
    instanced.getMatrixAt(0,prop);
  }

  return {
    verify(_actor,palette,offset,frame,beat,fingers,floor) {
      const locate=(point,joint,values=palette,start=offset)=>new Vector3(...point)
        .applyMatrix4(matrix.set(...values.subarray(start+joint*12,start+joint*12+12),0,0,0,1));
      read('moth-rig',frame);
      const origin=new Vector3().setFromMatrixPosition(prop);
      if (!frame) initial.copy(origin);
      record(stats,'rigDrift',origin.distanceTo(initial));
      record(stats,'rigHeight',origin.y-floor);
      read('moth-pad',frame);
      record(stats,'strapOffset',locate(wristCenter,4).distanceTo(new Vector3().setFromMatrixPosition(prop)));
      stats.padFrames++;

      const pick=pose.tools.slice(0,pose.count).find(tool=>tool.name==='moth-pad')?.pick;
      if (pick) {
        const tip=locate(index.points[3],index.index+2-11,fingers,offset/156*384);
        const gap=tip.distanceTo(new Vector3(...pick).applyMatrix4(prop));
        heldBeats.add(Math.floor(beat*2)/2);
        record(stats,'tapGap',gap);
        const effects=root.getObjectByName('prop-moth-moth');
        if (effects?.visible && effects.count===3) stats.mothFrames++;
        if (pick[2]<MOTH_PAD_LEVEL+.021) {
          stats.tapFrames++;
          if (gap<.035) {
            stats.padContacts++;
            strikes.add(Math.round(beat*2)/2);
            positions.add(pick.slice(0,2).join(','));
          }
        }
      } else {
        read('moth-mic',frame);
        const capsule=new Vector3(0,MOTH_MIC_HEAD,0).applyMatrix4(prop);
        const gap=locate(mouth,2).distanceTo(capsule);
        record(stats,'micGrip',locate(arms[1].palm,6).distanceTo(new Vector3().setFromMatrixPosition(prop)));
        record(stats,'micGap',gap);
        stats.micFrames++;
        if (gap<.13) stats.vocalFrames++;
      }
    },
    complete() {
      stats.strikes=[...strikes];
      stats.uniquePads=positions.size;
      stats.glitchHalfBeats=[...heldBeats];
      if (stats.rigDriftMax>.009 || stats.strapOffsetMin<.033 || stats.strapOffsetMax>.064 ||
          stats.micGripMax>.004 || stats.vocalFrames<stats.micFrames*.84 || stats.mothFrames<65 ||
          stats.padContacts<stats.tapFrames*.80 || stats.uniquePads<7 || stats.strikes.length<9)
        throw Error('Mothbyte missed stage contact '+JSON.stringify(stats));
    },
  };
}
