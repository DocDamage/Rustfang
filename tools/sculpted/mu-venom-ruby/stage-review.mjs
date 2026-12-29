import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { L, R } from '../../../src/render/crowd/pose.js';
import { RUBY_KIT, RUBY_PEDALS, rubyPoint } from '../../../src/render/crowd/stage/venom-ruby.js';

const RADII = {snare:.16,high:.15,low:.15,floor:.19,hat:.15,crash:.25,ride:.22};

export function prepareRubyReview(root, [actor], program, contact) {
  if (!actor || program.act!=='velvet-venom') throw Error('Ruby needs the Velvet Venom program');
  const {mesh,pose,name}=actor;
  const rest=restOf(mesh.userData.rest);
  const stats=contact[name]={
    frames:0,heldFrames:0,pointFrames:0,forearmCrossings:0,thighCrossings:0,
    independentAnkleFrames:0,kickContacts:0,hiHatPedalContacts:0,gripMax:0,anklePivotMax:0,
    stoolGapMax:0,pointReachMax:0,minPedalDistance:[1,1],
  };
  const bone=new Matrix4(), matrix=new Matrix4(), ray=new Raycaster();

  function prop(key,count,frame) {
    const node=root.getObjectByName('prop-'+key);
    if (!node?.visible || node.count!==count) throw Error(`Ruby ${key} missing at frame ${frame}`);
    return node;
  }

  function verify(_,palette,offset,frame,beat) {
    function locate(point,joint) {
      const i=offset+joint*12;
      bone.set(...palette.subarray(i,i+12),0,0,0,1);
      return new Vector3(...point).applyMatrix4(bone);
    }
    const kit=prop('venom-kit',1,frame);
    kit.getMatrixAt(0,matrix);
    const inKit=matrix.clone().invert();
    const sticks=prop('venom-stick',2,frame);
    const tools=pose.tools.slice(0,pose.count).filter(tool=>tool.name==='venom-stick');
    function crossed(start,end) {
      const axis=end.clone().sub(start);
      ray.set(start,axis.clone().normalize());
      ray.far=axis.length();
      return ray.intersectObject(kit,false).length>0;
    }
    for (const [i,tool] of tools.entries()) {
      const side=tool.by;
      if (side!==L && side!==R) throw Error(`Ruby lost a drumstick in frame ${frame}`);
      sticks.getMatrixAt(i,matrix);
      const origin=new Vector3().setFromMatrixPosition(matrix);
      const tip=new Vector3(0,.365,0).applyMatrix4(matrix).applyMatrix4(inKit);
      const fore=4+2*side;
      const palm=locate(rest.arms[side].palm,fore);
      stats.gripMax=Math.max(stats.gripMax,palm.distanceTo(origin));
      stats.heldFrames++;
      if (side===R && rubyPoint(beat)>.81) {
        const start=origin.clone().applyMatrix4(inKit);
        const delta=tip.clone().sub(start);
        stats.pointReachMax=Math.max(stats.pointReachMax,delta.z);
        if(delta.z>.29 && delta.x<-.054 && tip.y>1.31) stats.pointFrames++;
      } else if (tool.aimed) {
        for (const [head,[x,y,z]] of Object.entries(RUBY_KIT)) {
          const radial=Math.hypot(tip.x-x,tip.z-z);
          const gap=tip.y-y-.012;
          if (radial<RADII[head]*.76 && gap>=-.025 && gap<=.034) {
            stats[head+'Contacts']=(stats[head+'Contacts'] ?? 0)+1;
          }
        }
      }
      if(crossed(locate(rest.joints[fore],fore),locate(mesh.userData.rest.hands[side],fore))) {
        stats.forearmCrossings++;
      }
    }
    const heelPitch=[],toeHeights=[];
    for(const side of [L,R]) {
      const ankle=rest.legs[side].ankle;
      const shoe=locate(ankle,11+side).applyMatrix4(inKit);
      const shin=locate(ankle,8+side*2).applyMatrix4(inKit);
      stats.anklePivotMax=Math.max(stats.anklePivotMax,shoe.distanceTo(shin));
      const toe=locate([ankle[0],.004,.144],11+side).applyMatrix4(inKit);
      toeHeights[side]=toe.y;
      heelPitch[side]=toe.clone().sub(shoe).normalize();
      const [x,y,z]=RUBY_PEDALS[side];
      stats.minPedalDistance[side]=Math.min(stats.minPedalDistance[side],toe.distanceTo(new Vector3(x,y,z)));
      if(Math.abs(side===L ? pose.ankleL : pose.ankleR)<.037 &&
         Math.abs(x-toe.x)<.042 && Math.abs(y-toe.y)<.026 && Math.abs(z-toe.z)<.059) {
        stats[side===R ? 'kickContacts' : 'hiHatPedalContacts']++;
      }
      const thigh=7+side*2;
      const knee=locate(rest.joints[thigh+1],thigh);
      const hip=locate(rest.joints[thigh],thigh);
      if(crossed(hip.lerp(knee,.31),knee)) stats.thighCrossings++;
    }
    if(heelPitch[0].angleTo(heelPitch[1])>.068 && Math.abs(toeHeights[0]-toeHeights[1])>.007) {
      stats.independentAnkleFrames++;
    }
    const hips=locate([0,rest.joints[0][1]-.041,-.084],0).applyMatrix4(inKit);
    stats.stoolGapMax=Math.max(stats.stoolGapMax,Math.abs(hips.y-.566));
    stats.frames++;
  }

  function complete() {
    if(!stats.frames || stats.gripMax>.003 || stats.forearmCrossings || stats.thighCrossings ||
       stats.anklePivotMax>.002 || stats.stoolGapMax>.081 || stats.pointFrames<12 ||
       !stats.kickContacts || !stats.hiHatPedalContacts || !stats.independentAnkleFrames ||
       Object.keys(RUBY_KIT).some(head=>!stats[head+'Contacts'])) {
      throw Error('Ruby performance contact audit failed '+JSON.stringify(stats));
    }
  }

  return {verify,complete};
}
