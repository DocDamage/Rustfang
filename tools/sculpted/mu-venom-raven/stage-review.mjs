import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

function range(stats, name, amount) {
  stats[name+'Min']=Math.min(stats[name+'Min'] ?? Infinity, amount);
  stats[name+'Max']=Math.max(stats[name+'Max'] ?? -Infinity, amount);
}

function prepareRavenReview(root, actors, _program, contact) {
  const actor=actors[0];
  const {mesh,pose}=actor;
  const rig=restOf(mesh.userData.rest);
  const hands=mesh.userData.fingers;
  const matrix=new Matrix4(), bone=new Matrix4(), ray=new Raycaster();
  const stats=contact[actor.name]={vocalFrames:0,playingFrames:0,stringContacts:0,
    charmFrames:0,standTraceFrames:0,forearmCrossings:0,thighCrossings:0,fingerCrossings:0};
  return {
    verify(_actor,palette,offset,frame,beat,fingerPalette) {
      const index=(offset/156)*384;
      const locate=(point,joint,values=palette,start=offset)=>new Vector3(...point)
        .applyMatrix4(bone.set(...values.subarray(start+joint*12,start+joint*12+12),0,0,0,1));
      const finger=(side,digit,k)=>locate(digit.points[k],digit.index+Math.min(k,2)-11,fingerPalette,index);
      const prop=name=>{
        const visible=root.getObjectByName('prop-'+name);
        if(!visible?.visible || visible.count!==1)throw Error(name+' missing at frame '+frame);
        visible.getMatrixAt(0,matrix);
        return [visible,matrix.clone()];
      };
      const [,stand]=prop('venom-stand');
      const [guitar,body]=prop('venom-guitar');
      const mic=new Vector3(0,1.47,-.032).applyMatrix4(stand);
      const mouth=locate([0,1.619,.094],2);
      if(beat<5.8){
        const gap=mouth.distanceTo(mic);
        range(stats,'vocalGap',gap);
        if(gap<.16)stats.vocalFrames++;
      }
      if(beat>13.2 && beat<15.2){
        const indexTip=finger(1,hands[1].digits[0],3).applyMatrix4(stand.clone().invert());
        const radius=Math.hypot(indexTip.x,indexTip.z);
        range(stats,'standTraceGap',radius);
        if(radius<.17)stats.standTraceFrames++;
      }
      const tool=pose.tools.slice(0,pose.count).find(candidate=>candidate.name==='venom-guitar');
      if(!tool || tool.left<.22 || tool.left>.74)throw Error('Raven fret anchor outside the neck at '+frame);
      const palm=locate(rig.arms[0].palm,4);
      const fret=new Vector3(0,tool.left,0).applyMatrix4(body);
      const gap=palm.distanceTo(fret);
      if(gap>.0025)throw Error('Raven missed the frets at '+frame+' by '+gap+' m');
      range(stats,'fretGap',gap);
      range(stats,'fret',tool.left);
      if(beat>=7.25 && beat<=10.8){
        stats.charmFrames++;
        range(stats,'neckLift',fret.y-new Vector3().setFromMatrixPosition(body).y);
      }
      const inverse=body.clone().invert();
      if(tool.pick){
        stats.playingFrames++;
        const tip=finger(1,hands[1].digits[0],3);
        const gap=tip.distanceTo(new Vector3(...tool.pick).applyMatrix4(body));
        range(stats,'pickGap',gap);
        if(gap<.033)stats.stringContacts++;
      }
      const inward=new Vector3(0,0,-1).transformDirection(body);
      for(const hand of hands){
        const side=hand===hands[1]?1:0;
        for(const digit of hand.digits){
          for(let k=1;k<4;k++){
            const point=finger(side,digit,k);
            const local=point.clone().applyMatrix4(inverse);
            const surface=local.clone().setZ(.135).applyMatrix4(body);
            ray.set(surface,inward);
            ray.far=.18;
            const hit=ray.intersectObject(guitar,false)[0];
            if(!hit)continue;
            const clearance=hit.point.sub(point).dot(inward);
            if(side===1){
              range(stats,'pickingFaceClearance',clearance);
              if(clearance<-.014){
                stats.fingerCrossings++;
                range(stats,'pickingCrossingBeat',beat);
              }
            }else {
              const onFretboard=local.y>.13 && local.y<.76 && Math.abs(local.x)<.054;
              if(!onFretboard && local.y<.20 && clearance<-.018){
                stats.fingerCrossings++;
                range(stats,'fretCrossingBeat',beat);
              }
            }
          }
        }
      }
      const crosses=(start,end)=>{
        const segment=end.sub(start);
        ray.set(start,segment.clone().normalize());
        ray.far=segment.length();
        return ray.intersectObject(guitar,false).length>0;
      };
      for(const side of [0,1]){
        const fore=4+2*side;
        if(crosses(locate(rig.joints[fore],fore),locate(hands[side].wrist,fore))){
          stats.forearmCrossings++;
          range(stats,side?'rightCrossingBeat':'leftCrossingBeat',beat);
        }
      }
      for(const thigh of [7,9]){
        const upper=rig.joints[thigh].map((v,k)=>k===2?v+.064:v);
        const lower=rig.joints[thigh+1].map((v,k)=>k===2?v+.046:v);
        if(crosses(locate(upper,thigh),locate(lower,thigh+1)))stats.thighCrossings++;
      }
    },
    complete() {
      if(stats.vocalFrames<48 || stats.charmFrames<40 || stats.neckLiftMin<.30 || stats.standTraceFrames<15 ||
         stats.stringContacts<stats.playingFrames*.79 || stats.pickGapMax>.063 ||
         stats.fretMax-stats.fretMin<.13 || stats.forearmCrossings || stats.thighCrossings || stats.fingerCrossings)
        throw Error('Raven performance contact audit failed '+JSON.stringify(stats));
    },
  };
}

export async function prepareVelvetVenom(root, actors, program, contact) {
  if(program.act!=='velvet-venom' || program.venue!=='The Klein' || program.bpm!==124)
    throw Error('Capture needs Velvet Venom’s 124 BPM set at The Klein');
  const reviews={};
  for(const actor of actors){
    const args=[root,[actor],program,contact];
    if(actor.name==='mu-venom-raven'){
      reviews[actor.name]=prepareRavenReview(...args);
    }else if(actor.name==='mu-venom-dove'){
      const {prepareDoveReview}=await import('../mu-venom-dove/stage-review.mjs');
      reviews[actor.name]=prepareDoveReview(...args);
    }else if(actor.name==='mu-venom-ruby'){
      const {prepareRubyReview}=await import('../mu-venom-ruby/stage-review.mjs');
      reviews[actor.name]=prepareRubyReview(...args);
    }else {
      throw Error('Unexpected Velvet Venom performer '+actor.name);
    }
  }
  return {
    verify(actor,...args){reviews[actor.name].verify(actor,...args);},
    complete(){for(const review of Object.values(reviews))review.complete();},
  };
}

