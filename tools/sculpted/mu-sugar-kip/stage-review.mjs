import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';

function range(stats,key,value) {
  stats[key+'Min'] = Math.min(stats[key+'Min'] ?? Infinity,value);
  stats[key+'Max'] = Math.max(stats[key+'Max'] ?? -Infinity,value);
}

function prepareKipReview(root,actor,stats) {
  const bone=new Matrix4(), matrix=new Matrix4(), ray=new Raycaster();
  const {mesh,pose}=actor;
  const rest=restOf(mesh.userData.rest);
  const digit=mesh.userData.fingers[1].digits[0];
  Object.assign(stats,{vocalFrames:0,pickingFrames:0,stringContacts:0,soloFrames:0,soloStringContacts:0,
    saluteFrames:0,forearmCrossings:0,thighCrossings:0,fingerCrossings:0});
  return {
    verify(palette,offset,frame,beat,fingers) {
      const locate=(p,joint,indices=palette,start=offset)=>new Vector3(...p)
        .applyMatrix4(bone.set(...indices.subarray(start+joint*12,start+joint*12+12),0,0,0,1));
      const prop=name=>{
        const model=root.getObjectByName('prop-'+name);
        if(!model?.visible || model.count!==1)throw Error(name+' missing or duplicated at frame '+frame);
        model.getMatrixAt(0,matrix);
        return [model,matrix.clone()];
      };
      const [,stand]=prop('sugar-stand');
      const mouth=locate([0,1.705,.083],2);
      const grille=new Vector3(0,1.47,-.025).applyMatrix4(stand);
      if(beat<6.6){
        const gap=grille.distanceTo(mouth);
        range(stats,'vocalGap',gap);
        if(gap<.175)stats.vocalFrames++;
      }
      const [guitar,model]=prop('sugar-guitar');
      const tool=pose.tools.slice(0,pose.count).find(t=>t.name==='sugar-guitar');
      if(!tool?.left || tool.left>.74)throw Error('Kip fret anchor outside the neck at '+frame);
      const fret=new Vector3(0,tool.left,0).applyMatrix4(model);
      const fretGap=locate(rest.arms[0].palm,4).distanceTo(fret);
      range(stats,'fretGap',fretGap);
      range(stats,'fret',tool.left);
      if(fretGap>.0025)throw Error('Kip missed the fretboard at '+frame);
      const back=locate([0,1.742,-.103],2);
      const forward=mouth.clone().sub(back).normalize();
      const center=new Vector3(0,0,0).applyMatrix4(model);
      const headClearance=back.clone().sub(center).dot(forward);
      const solo=beat>=8.24 && beat<=10.77;
      if(solo){
        range(stats,'behindHeadClearance',headClearance);
        if(headClearance>.035 && center.y>back.y-.19 && center.y<back.y+.23)stats.soloFrames++;
      }
      if(tool.pick){
        const start=offset/156*384;
        const tip=locate(digit.points[3],digit.index-9,fingers,start);
        const target=new Vector3(...tool.pick).applyMatrix4(model);
        const gap=tip.distanceTo(target);
        range(stats,'pickGap',gap);
        if(beat>=7 && beat<=12)range(stats,'soloPickGap',gap);
        if(solo){
          range(stats,'soloPickingPalmGap',locate(rest.arms[1].palm,6).distanceTo(target));
          if(gap<.029)stats.soloStringContacts++;
        }
        if(gap<.029)stats.stringContacts++;
        stats.pickingFrames++;
        const inverse=model.clone().invert();
        const inward=new Vector3(0,0,-1).transformDirection(model);
        for(const finger of mesh.userData.fingers[1].digits){
          for(let j=1;j<4;j++){
            const point=locate(finger.points[j],finger.index+Math.min(j,2)-11,fingers,start);
            const surface=point.clone().applyMatrix4(inverse).setZ(.13).applyMatrix4(model);
            ray.set(surface,inward);
            ray.far=.19;
            const hit=ray.intersectObject(guitar,false)[0];
            if(!hit)continue;
            const clearance=hit.point.sub(point).dot(inward);
            range(stats,'fingerFaceClearance',clearance);
            if(clearance<-.012){
              stats.fingerCrossings++;
              range(stats,'fingerCrossingBeat',beat);
            }
          }
        }
      }else if(pose.hands[1].y>1.66){
        stats.saluteFrames++;
      }
      const crosses=(a,b)=>{
        const segment=b.sub(a);
        ray.set(a,segment.clone().normalize());
        ray.far=segment.length();
        return ray.intersectObject(guitar,false).length>0;
      };
      for(const side of [0,1]){
        const joint=4+2*side;
        const elbow=locate(rest.joints[joint],joint), wrist=locate(mesh.userData.fingers[side].wrist,joint);
        if(crosses(elbow,wrist)){
          stats.forearmCrossings++;
          range(stats,side?'pickingForearmCrossingBeat':'frettingForearmCrossingBeat',beat);
        }
      }
      for(const joint of [7,9]){
        const thigh=locate(rest.joints[joint].map((p,i)=>p+(i===2?.065:0)),joint);
        const knee=locate(rest.joints[joint+1].map((p,i)=>p+(i===2?.046:0)),joint+1);
        if(crosses(thigh,knee))stats.thighCrossings++;
      }
    },
    complete() {
      if(stats.vocalFrames<34 || stats.soloFrames<23 || !stats.saluteFrames ||
         stats.soloStringContacts<.80*stats.soloFrames || stats.soloPickingPalmGapMax>.17 ||
         stats.stringContacts<.70*stats.pickingFrames || stats.pickGapMax>.065 ||
         stats.forearmCrossings || stats.thighCrossings || stats.fingerCrossings ||
         stats.fretMax-stats.fretMin<.12)throw Error('Kip contact audit failed '+JSON.stringify(stats));
    },
  };
}

export async function prepareSugarCircuit(root,actors,program,contact) {
  if(program.act!=='sugar-circuit' || program.venue!=='Total Mortgage Arena' || program.bpm!==123){
    throw Error('Capture needs the 123 BPM Sugar Circuit bill at Total Mortgage Arena');
  }
  const reviews={};
  for(const actor of actors){
    if(actor.name==='mu-sugar-kip'){
      const review=prepareKipReview(root,actor,contact[actor.name]={});
      reviews[actor.name]={verify:(_actor,...args)=>review.verify(...args),complete:review.complete};
    }else if(actor.name==='mu-sugar-rio'){
      const {prepareRioReview}=await import('../mu-sugar-rio/stage-review.mjs');
      reviews[actor.name]=prepareRioReview(root,[actor],program,contact);
    }else if(actor.name==='mu-sugar-tizzy'){
      const {prepareTizzyReview}=await import('../mu-sugar-tizzy/stage-review.mjs');
      reviews[actor.name]=prepareTizzyReview(root,[actor],program,contact);
    }
  }
  return {
    verify(actor,...args){reviews[actor.name].verify(actor,...args);},
    complete(){for(const review of Object.values(reviews))review.complete();},
  };
}
