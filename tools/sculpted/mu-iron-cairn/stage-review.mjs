import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

const front = new Vector3(0,0,1);
const chest = [[1.24,.235,.152],[1.31,.248,.157],[1.42,.255,.162],
  [1.53,.264,.168],[1.60,.267,.166],[1.67,.242,.120],[1.72,.172,.101]];
const bounds = [[-.33,.18,-.26,.27],[.14,.97,-.027,.027],[.90,1.18,-.18,.14]];

function extent(stats, name, value) {
  stats[name+'Min']=Math.min(stats[name+'Min']??Infinity,value);
  stats[name+'Max']=Math.max(stats[name+'Max']??-Infinity,value);
}

function chestDepth(x,z) {
  const i=chest.findIndex(row=>row[0]>z);
  const [low,a,b]=chest[i-1], [high,c,d]=chest[i];
  const t=(z-low)/(high-low);
  const width=a+(c-a)*t, depth=b+(d-b)*t;
  return depth*Math.max(0,1-(x/width)**2)**.45;
}

export function prepareCairnReview(root,actors,program,contact) {
  const { name, mesh, pose }=actors.find(actor=>actor.name==='mu-iron-cairn');
  const rest=restOf(mesh.userData.rest);
  const {beardSamples,hands}=mesh.userData.rest;
  const {position,skinIndex,skinWeight,finish}=mesh.geometry.attributes;
  if (!beardSamples?.length) throw Error('Cairn’s beard surface samples are missing');
  if (program.act!=='iron-vesper') throw Error('Wrong concert bill for Cairn');
  const pickingSamples=[];
  const pickingHand=mesh.userData.fingers[1];
  const indexTip=pickingHand.digits[0].index+2;
  for (let i=0;i<position.count;i++) {
    const skin=finish.array[4*i+3], joint=skinIndex.array[i*4], height=position.getY(i);
    if ((joint!==pickingHand.fore && (joint<pickingHand.palm || joint>=43)) || skin<128 || skin>=192 ||
        height<.908 || height>1.111 || (joint===indexTip && height<.945)) continue;
    pickingSamples.push(i);
  }
  const stats=contact[name]={pickingFrames:0,stringContactFrames:0,headCircleFrames:0,beardSamples:beardSamples.length,
    beardBassCrossings:0,forearmCrossings:0,pickingHandOcclusions:0};
  const bone=new Matrix4(), bassMatrix=new Matrix4(), inverseBass=new Matrix4(), inverseChest=new Matrix4();
  const probe=new Vector3(), posed=new Vector3(), local=new Vector3(), from=new Vector3(), ray=new Raycaster();
  const skinMatrices=[new Matrix4(),new Matrix4(),new Matrix4()];
  const fistMatrices=new Map();

  function verify(actor,palette,offset,frame,beat,fingers) {
    if (actor.name!==name) return;
    const prop=root.getObjectByName('prop-iron-bass');
    const tool=pose.tools.slice(0,pose.count).find(tool=>tool.name==='iron-bass');
    if (!prop?.visible || prop.count!==1 || !tool?.left || !tool.pick) throw Error('Missing Cairn bass at frame '+frame);
    prop.getMatrixAt(0,bassMatrix);
    inverseBass.copy(bassMatrix).invert();
    const locate=(point,joint)=>new Vector3(...point)
      .applyMatrix4(bone.set(...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
    const fret=new Vector3(0,tool.left,0).applyMatrix4(bassMatrix);
    const fretGap=locate(rest.arms[0].palm,4).distanceTo(fret);
    extent(stats,'fretGap',fretGap);
    extent(stats,'fret',tool.left);
    if (fretGap>.003 || tool.left<.14 || tool.left>.92) throw Error('Cairn missed the fretboard at frame '+frame);
    const {index,points}=pickingHand.digits[0];
    const at=offset/156*384+(index+2-11)*12;
    const tip=new Vector3(...points[3]).applyMatrix4(bone.set(...fingers.subarray(at,at+12),0,0,0,1));
    const gap=tip.distanceTo(new Vector3(...tool.pick).applyMatrix4(bassMatrix));
    extent(stats,'pickGap',gap);
    if (gap<.025) stats.stringContactFrames++;
    stats.pickingFrames++;

    const elbow=locate(rest.joints[6],6), wrist=locate(hands[1],6);
    extent(stats,'pickingWristDepth',local.copy(wrist).applyMatrix4(inverseBass).z);
    const palmAt=offset/156*384+(pickingHand.palm-11)*12;
    const palmMatrix=bone.set(...fingers.subarray(palmAt,palmAt+12),0,0,0,1);
    extent(stats,'pickingPalmDepth',local.set(-.356,1.037,.079).applyMatrix4(palmMatrix).applyMatrix4(inverseBass).z);
    inverseChest.set(...palette.subarray(offset+12,offset+24),0,0,0,1).invert();
    const shoulder=rest.joints[5];
    const chestElbow=local.copy(elbow).applyMatrix4(inverseChest);
    extent(stats,'pickingElbowDrop',shoulder[1]-chestElbow.y);
    extent(stats,'pickingElbowAhead',chestElbow.z-shoulder[2]);
    extent(stats,'pickingElbowOutside',shoulder[0]-chestElbow.x);
    const forearm=wrist.clone().sub(elbow);
    ray.set(elbow,forearm.clone().normalize());
    ray.far=forearm.length();
    if (ray.intersectObject(prop,false).length) stats.forearmCrossings++;
    fistMatrices.clear();
    const palmNormal=front.clone().transformDirection(bassMatrix).negate();
    for (const id of pickingSamples) {
      probe.fromBufferAttribute(position,id);
      posed.set(0,0,0);
      for (let i=0;i<4;i++) {
        const weight=skinWeight.array[id*4+i]/255;
        if (!weight) continue;
        const joint=skinIndex.array[id*4+i];
        if (!fistMatrices.has(joint)) {
          const rows=joint<11?palette:fingers;
          const begin=joint<11?offset+joint*12:offset/156*384+(joint-11)*12;
          bone.set(...rows.subarray(begin,begin+12),0,0,0,1);
          fistMatrices.set(joint,new Matrix4().multiplyMatrices(inverseBass,bone));
        }
        posed.addScaledVector(local.copy(probe).applyMatrix4(fistMatrices.get(joint)),weight);
      }
      if (posed.y<-.33 || posed.y>.19 || Math.abs(posed.x)>.27) continue;
      extent(stats,'pickingHandDepth',posed.z);
      if (posed.z>=.044) continue;
      from.copy(posed).setZ(.115).applyMatrix4(bassMatrix);
      ray.set(from,palmNormal);
      ray.far=from.distanceTo(local.copy(posed).applyMatrix4(bassMatrix))-.002;
      if (ray.intersectObject(prop,false).length) {
        stats.pickingHandOcclusions++;
        stats.occludedJoints ??= {};
        const joint=skinIndex.array[id*4];
        stats.occludedJoints[joint]=(stats.occludedJoints[joint]??0)+1;
      }
    }
    if (beat < 6 || beat > 15) return;
    stats.headCircleFrames++;
    for (let i=0;i<3;i++) skinMatrices[i].set(...palette.subarray(offset+i*12,offset+(i+1)*12),0,0,0,1);
    const localZ=front.clone().transformDirection(bassMatrix);
    for (const id of beardSamples) {
      const p=probe.fromBufferAttribute(position,id);
      posed.set(0,0,0);
      for (let i=0;i<4;i++) {
        const weight=skinWeight.array[id*4+i]/255;
        if (!weight) continue;
        posed.addScaledVector(local.copy(p).applyMatrix4(skinMatrices[skinIndex.array[id*4+i]]),weight);
      }
      local.copy(posed).applyMatrix4(inverseChest);
      if (p.y < 1.638 && p.z > .182 && local.y > 1.24 && local.y < 1.69) {
        extent(stats,'beardChestClearance',local.z-chestDepth(local.x,local.y));
      }
      local.copy(posed).applyMatrix4(inverseBass);
      const distance=Math.min(...bounds.map(([low,high,left,right])=>Math.hypot(
        Math.max(low-local.y,local.y-high,0),Math.max(left-local.x,local.x-right,0),
        Math.max(-.019-local.z,local.z-.048,0))));
      extent(stats,'beardBassEnvelope',distance*bassMatrix.elements.slice(8,11).reduce((sum,value)=>sum+value**2,0)**.5);
      if (distance || local.z < -.025 || local.z > .06) continue;
      from.copy(local).setZ(-.055).applyMatrix4(bassMatrix);
      ray.set(from,localZ);
      ray.far=from.distanceTo(posed)+.003;
      if (ray.intersectObject(prop,false).length) stats.beardBassCrossings++;
    }
  }

  function complete() {
    if (!stats.pickingFrames || stats.stringContactFrames<stats.pickingFrames*.75 || stats.fretMax-stats.fretMin<.14 || !stats.headCircleFrames ||
        stats.pickGapMax>.061 || stats.forearmCrossings || stats.beardBassCrossings || stats.pickingHandOcclusions ||
        stats.pickingWristDepthMin<.058 || stats.pickingPalmDepthMin<.057 ||
        stats.pickingElbowDropMin<.18 || stats.pickingElbowAheadMax>.10 || stats.pickingElbowOutsideMin<.035 ||
        stats.beardChestClearanceMin<-.003) {
      throw Error('Cairn performance contact audit failed '+JSON.stringify(stats));
    }
  }

  return {verify,complete};
}
