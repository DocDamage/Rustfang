import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { soles117 } from '../../../src/render/crowd/rf117-motion.js';
import { VALVE_PERIOD, VALVE_SEAT, WRENCH_MARK } from '../../../src/render/crowd/jobs/gas.js';

export const valveFrames = Math.round(VALVE_PERIOD*60);

function range(stats,name,value) {
  if (!Number.isFinite(value)) throw Error('Nonfinite valve '+name);
  stats[name+'Min']=Math.min(stats[name+'Min']??Infinity,value);
  stats[name+'Max']=Math.max(stats[name+'Max']??-Infinity,value);
}

export function prepareValveAudit(root,mesh) {
  const rest=restOf(mesh.userData.rest);
  const digits=mesh.userData.fingers[1].digits.slice(0,4);
  const samples=soles117(mesh.geometry);
  const valve=new Matrix4(), wrench=new Matrix4(), joint=new Matrix4();
  const start=new Vector3(), end=new Vector3(), axis=new Vector3();
  const initialValve=new Matrix4(), initialGrip=new Vector3();
  const stats={frames:0};

  function prop(name,out,frame) {
    const item=root.getObjectByName('prop-'+name);
    if(!item?.visible || item.count!==1)throw Error('Missing gas '+name+' at '+frame);
    item.getMatrixAt(0,out);
  }

  function shoeFloor(body,offset,side) {
    const at=offset+(11+side)*12+4, v=samples[side];
    let floor=Infinity;
    for(let i=0;i<v.length;i+=3){
      const y=body[at]*v[i]+body[at+1]*v[i+1]+body[at+2]*v[i+2]+body[at+3];
      floor=Math.min(floor,y);
    }
    return floor;
  }

  return {
    verify(_pose,body,offset,fingers,frame) {
      const locate=(point,data,at)=>new Vector3(...point)
        .applyMatrix4(joint.set(...data.subarray(at,at+12),0,0,0,1));
      prop('riser',valve,frame);
      prop('wrench',wrench,frame);
      start.setFromMatrixPosition(wrench);
      end.set(0,WRENCH_MARK,0).applyMatrix4(wrench);
      axis.subVectors(end,start).normalize();
      if(!frame){
        initialValve.copy(valve);
        initialGrip.copy(end);
      }
      range(stats,'riserDrift',Math.max(...valve.elements.map((v,i)=>Math.abs(v-initialValve.elements[i]))));
      range(stats,'jawGap',start.distanceTo(new Vector3(0,VALVE_SEAT,0).applyMatrix4(valve)));
      range(stats,'wrenchGrip',end.distanceTo(locate(rest.arms[1].palm,body,offset+6*12)));
      range(stats,'sweep',end.distanceTo(initialGrip));
      const fingerRow=offset/156*384;
      range(stats,'fingerToHandle',Math.min(...digits.map(digit=>locate(digit.points[3],fingers,
        fingerRow+(digit.index+2-11)*12).sub(start).cross(axis).length())));
      const brace=locate(rest.arms[0].palm,body,offset+4*12).applyMatrix4(joint.copy(valve).invert());
      range(stats,'braceRadius',Math.hypot(brace.x,brace.z));
      const kneeL=locate(rest.joints[8],body,offset+7*12);
      const kneeR=locate(rest.joints[10],body,offset+9*12);
      range(stats,'raisedKnee',kneeL.y);
      range(stats,'loweredKnee',kneeR.y);
      range(stats,'leftSole',shoeFloor(body,offset,0));
      range(stats,'rightToe',shoeFloor(body,offset,1));
      stats.frames++;
    },
    complete() {
      if(stats.frames!==valveFrames || stats.riserDriftMax>.004 || stats.jawGapMax>.005 ||
        stats.wrenchGripMax>.006 || stats.fingerToHandleMax>.063 || stats.sweepMax<.25 ||
        stats.braceRadiusMin<.024 || stats.braceRadiusMax>.10 || stats.loweredKneeMax>.19 ||
        stats.raisedKneeMin-stats.loweredKneeMax<.23 ||
        stats.leftSoleMin<-.018 || stats.leftSoleMax>.02 || stats.rightToeMin<-.034 || stats.rightToeMax>.063)
        throw Error('Gas valve contact audit failed '+JSON.stringify(stats));
      return stats;
    },
  };
}
