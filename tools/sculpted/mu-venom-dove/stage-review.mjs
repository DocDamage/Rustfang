import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

function range(stats,key,value) {
  stats[key+'Min']=Math.min(stats[key+'Min']??Infinity,value);
  stats[key+'Max']=Math.max(stats[key+'Max']??-Infinity,value);
}

function surfaceProbe(geometry) {
  const cellSize=.035,cells=new Map(),p=geometry.attributes.position;
  const index=geometry.index;
  const cell=v=>Math.floor(v/cellSize);
  const entries=index?.count??p.count;
  for(let i=0;i<entries;i+=3){
    const xyz=[0,1,2].map(k=>{
      const id=index?index.getX(i+k):i+k;
      return [p.getX(id),p.getY(id),p.getZ(id)];
    });
    const [a,b,c]=xyz;
    const denominator=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
    if(Math.abs(denominator)<1e-9) continue;
    const x=xyz.map(p=>p[0]),y=xyz.map(p=>p[1]);
    for(let u=cell(Math.min(...x));u<=cell(Math.max(...x));u++){
      for(let v=cell(Math.min(...y));v<=cell(Math.max(...y));v++){
        const key=u+','+v;
        if(!cells.has(key)) cells.set(key,[]);
        cells.get(key).push([a,b,c,1/denominator]);
      }
    }
  }
  return (x,y,side)=>{
    let depth=-Infinity;
    for(const [a,b,c,inv] of cells.get(cell(x)+','+cell(y))??[]){
      const dx=x-c[0],dy=y-c[1];
      const u=((b[1]-c[1])*dx+(c[0]-b[0])*dy)*inv;
      const v=((c[1]-a[1])*dx+(a[0]-c[0])*dy)*inv;
      const w=1-u-v;
      if(Math.min(u,v,w)>-1e-6) depth=Math.max(depth,side*(u*a[2]+v*b[2]+w*c[2]));
    }
    return depth;
  };
}

export function prepareDoveReview(root,actors,program,contact) {
  const {name,mesh,pose}=actors.find(actor=>actor.name==='mu-venom-dove');
  const {joints,arms}=restOf(mesh.userData.rest);
  const {hands,flareSamples,thighSamples,hairSamples}=mesh.userData.rest;
  const {position,skinIndex,skinWeight,finish}=mesh.geometry.attributes;
  const pickingHand=mesh.userData.fingers[1];
  const pick=pickingHand.digits[0];
  if(program.act!=='velvet-venom' || !flareSamples?.length || !thighSamples?.length || !hairSamples?.length) {
    throw Error('Dove needs her fitted bass and costume geometry');
  }
  const handSamples=[];
  for(let i=0;i<position.count;i++){
    const joint=skinIndex.array[4*i], classification=finish.array[4*i+3];
    if(classification<128 || classification>=192 || position.getY(i)>1.15) continue;
    if(joint===6 || (joint>=pickingHand.palm && joint<43 && joint!==pick.index+2)) handSamples.push(i);
  }
  const stats=contact[name]={pickingFrames:0,stringContactFrames:0,leanFrames:0,
    checkedHandVertices:handSamples.length,checkedFlareVertices:flareSamples.length,
    checkedThighVertices:thighSamples.length,checkedHairVertices:hairSamples.length,
    forearmCrossings:0,handOcclusions:0,thighCrossings:0,flareCrossings:0,hairCrossings:0};
  const bone=new Matrix4(),bass=new Matrix4(),inverseBass=new Matrix4(),inverseChest=new Matrix4();
  const probe=new Vector3(),posed=new Vector3(),scratch=new Vector3(),ray=new Raycaster();
  const skinned=new Map();
  let propSurface;

  function verify(actor,palette,offset,frame,beat,fingers) {
    if(actor.name!==name) return;
    const prop=root.getObjectByName('prop-venom-bass');
    const tool=pose.tools.slice(0,pose.count).find(tool=>tool.name==='venom-bass');
    if(!prop?.visible || prop.count!==1 || !tool?.pick || !tool.left) throw Error('Missing Dove bass at frame '+frame);
    prop.getMatrixAt(0,bass);
    inverseBass.copy(bass).invert();
    propSurface??=surfaceProbe(prop.geometry);
    const fingerOffset=offset/156*384;
    const locate=(point,joint)=>{
      const body=joint<11, source=body?palette:fingers;
      const first=body?offset+joint*12:fingerOffset+(joint-11)*12;
      return new Vector3(...point).applyMatrix4(bone.set(...source.subarray(first,first+12),0,0,0,1));
    };
    const fretGap=locate(arms[0].palm,4).distanceTo(new Vector3(0,tool.left,0).applyMatrix4(bass));
    range(stats,'fretGap',fretGap);
    range(stats,'fret',tool.left);
    if(fretGap>.003 || tool.left<.14 || tool.left>.91) throw Error('Dove missed the fretboard at frame '+frame);
    const tip=locate(pick.points[3],pick.index+2);
    const pickGap=tip.distanceTo(new Vector3(...tool.pick).applyMatrix4(bass));
    const scale=bass.elements.slice(8,11).reduce((sum,value)=>sum+value*value,0)**.5;
    const localTip=tip.clone().applyMatrix4(inverseBass);
    const stringGap=Math.min(...[-.013,-.013/3,.013/3,.013].map(x=>
      Math.hypot(localTip.x-x,localTip.z-.044,Math.max(0,-.18-localTip.y,localTip.y-.96))*scale));
    range(stats,'pickGap',pickGap);
    range(stats,'stringGap',stringGap);
    if(stringGap<.022) stats.stringContactFrames++;
    stats.pickingFrames++;

    const elbow=locate(joints[6],6),wrist=locate(hands[1],6);
    range(stats,'pickingWristDepth',scratch.copy(wrist).applyMatrix4(inverseBass).z);
    range(stats,'pickingPalmDepth',locate([-.344,.974,.061],pickingHand.palm).applyMatrix4(inverseBass).z);
    inverseChest.set(...palette.subarray(offset+12,offset+24),0,0,0,1).invert();
    const chestElbow=scratch.copy(elbow).applyMatrix4(inverseChest);
    range(stats,'pickingElbowDrop',joints[5][1]-chestElbow.y);
    range(stats,'pickingElbowAhead',chestElbow.z-joints[5][2]);
    range(stats,'pickingElbowOutside',joints[5][0]-chestElbow.x);
    scratch.copy(wrist).sub(elbow);
    ray.set(elbow,scratch.clone().normalize());
    ray.far=scratch.length();
    if(ray.intersectObject(prop,false).length) stats.forearmCrossings++;

    skinned.clear();
    const isLean=beat>8.4 && beat<12.8;
    if(isLean) stats.leanFrames++;
    for(const [samples,side,key] of [
      [handSamples,1,'handOcclusions'],[thighSamples,-1,'thighCrossings'],
      [flareSamples,-1,'flareCrossings'],[hairSamples,-1,'hairCrossings'],
    ]){
      for(const id of samples){
        posed.set(0,0,0);
        probe.fromBufferAttribute(position,id);
        for(let k=0;k<4;k++){
          const weight=skinWeight.array[4*id+k]/255;
          if(!weight) continue;
          const joint=skinIndex.array[4*id+k];
          if(!skinned.has(joint)){
            const body=joint<11,source=body?palette:fingers;
            const first=body?offset+joint*12:fingerOffset+(joint-11)*12;
            bone.set(...source.subarray(first,first+12),0,0,0,1);
            skinned.set(joint,new Matrix4().multiplyMatrices(inverseBass,bone));
          }
          posed.addScaledVector(scratch.copy(probe).applyMatrix4(skinned.get(joint)),weight);
        }
        if(posed.y<-.33 || posed.y>1.16 || Math.abs(posed.x)>(posed.y>.205?.115:.24)) continue;
        if(side>0) range(stats,'pickingHandDepth',posed.z);
        const surface=propSurface(posed.x,posed.y,side);
        if(!Number.isFinite(surface)) continue;
        const clearance=(side*posed.z-surface)*scale;
        if(side>0) range(stats,'handSurfaceGap',clearance);
        if(key==='thighCrossings') range(stats,'thighSurfaceGap',clearance);
        if(key==='flareCrossings') range(stats,isLean?'leanFlareGap':'flareSurfaceGap',clearance);
        if(key==='hairCrossings') range(stats,'hairSurfaceGap',clearance);
        if(clearance<-.003){
          stats[key]++;
          if(key==='handOcclusions'){
            stats.occludedJoints??={};
            const joint=skinIndex.array[id*4];
            stats.occludedJoints[joint]=(stats.occludedJoints[joint]??0)+1;
          }
        }
      }
    }
  }

  function complete() {
    if(!stats.pickingFrames || stats.stringContactFrames<.8*stats.pickingFrames || stats.pickGapMax>.044 ||
       stats.fretMax-stats.fretMin<.17 || !stats.leanFrames || stats.forearmCrossings || stats.handOcclusions ||
       stats.thighCrossings || stats.flareCrossings || stats.hairCrossings ||
       stats.pickingWristDepthMin<.057 || stats.pickingPalmDepthMin<.055 ||
       stats.pickingElbowDropMin<.17 || stats.pickingElbowAheadMax>.145 || stats.pickingElbowOutsideMin<.026) {
      throw Error('Dove bass contact audit failed '+JSON.stringify(stats));
    }
  }
  return {verify,complete};
}

