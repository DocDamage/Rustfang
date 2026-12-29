import { Matrix4, Raycaster, Vector3 } from 'three';
import { fit, restOf } from '../../../src/render/crowd/folk-pose.js';
import { L, R } from '../../../src/render/crowd/pose.js';
import { FOG_MIC_SOCKET, FOG_MOUTH, FOG_VOCODER_SOCKET, fogWarp } from '../../../src/render/crowd/stage/fog-index.js';

export function prepareShowcase(root,[fog],program,contact) {
  if (fog?.name!=='mu-fog-index' || program.act!=='fog-index' || program.bpm!==150) {
    throw Error('Expected Fog Index at The Webster at 150 bpm');
  }
  const {mesh,pose} = fog;
  const rest = restOf(mesh.userData.rest);
  const socket = point => new Vector3(...point);
  const bone = new Matrix4(), mic = new Matrix4(), rig = new Matrix4(), wire = new Matrix4();
  const ray = new Raycaster();
  const stats = contact[fog.name] = {
    frames:0, heldFrames:0, filterFrames:0, knobContactFrames:0, independentAnkleFrames:0,
    armCrossingFrames:0, legCrossingFrames:0, gripMax:0, micMin:1, micMax:0,
    cableMax:0, knobMin:1, knobMax:0, anklePivotMax:0, soleMin:1, rigMovementMax:0, shellFrames:0,
  };
  let rigStart;

  function prop(name, transform, frame) {
    const prop = root.getObjectByName('prop-'+name);
    if(!prop?.visible || prop.count!==1) throw Error(`Fog Index ${name} missing in frame ${frame}`);
    prop.getMatrixAt(0,transform);
    return prop;
  }

  function verify(_, palette, offset, frame, beat, fingers, floor) {
    function point(at, joint, data=palette, start=offset) {
      const i=start+joint*12;
      bone.set(...data.subarray(i,i+12),0,0,0,1);
      return socket(at).applyMatrix4(bone);
    }
    const vocoder = prop('fog-rig',rig,frame);
    prop('fog-mic',mic,frame);
    prop('fog-cord',wire,frame);
    const fixed = socket([0,0,0]).applyMatrix4(rig);
    rigStart ??= fixed;
    stats.rigMovementMax=Math.max(stats.rigMovementMax,fixed.distanceTo(rigStart));

    const held = pose.tools.slice(0,pose.count).find(tool=>tool.name==='fog-mic');
    if(held?.by===R) stats.heldFrames++;
    const right = point(rest.arms[R].palm,6);
    stats.gripMax=Math.max(stats.gripMax,right.distanceTo(socket([0,0,0]).applyMatrix4(mic)));
    const mouth = point(fit(rest,...FOG_MOUTH,new Vector3()).toArray(),2);
    const grille = socket([0,.13,0]).applyMatrix4(mic);
    const gap=mouth.distanceTo(grille);
    stats.micMin=Math.min(stats.micMin,gap);
    stats.micMax=Math.max(stats.micMax,gap);
    const socketGap = socket(FOG_MIC_SOCKET).applyMatrix4(mic).distanceTo(socket([0,0,0]).applyMatrix4(wire));
    const rigGap = socket(FOG_VOCODER_SOCKET).applyMatrix4(rig).distanceTo(socket([0,1,0]).applyMatrix4(wire));
    stats.cableMax=Math.max(stats.cableMax,socketGap,rigGap);

    function crosses(a,b) {
      const direction = b.clone().sub(a);
      ray.set(a,direction.clone().normalize());
      ray.far=direction.length();
      return ray.intersectObject(vocoder,false).length>0;
    }
    if ([L,R].some(side=>crosses(point(rest.joints[4+2*side],4+2*side),
      point(mesh.userData.rest.hands[side],4+2*side)))) stats.armCrossingFrames++;
    if ([L,R].some(side=>crosses(point(rest.joints[7+2*side],7+2*side),
      point(rest.joints[8+2*side],7+2*side)))) stats.legCrossingFrames++;

    const instrument = pose.tools.slice(0,pose.count).find(tool=>tool.name==='fog-rig');
    if (fogWarp({beat})>.85 && instrument.pick) {
      const digit = mesh.userData.fingers[L].digits[0];
      const tip = point(digit.points[3],digit.index+2-11,fingers,offset/156*384);
      const knob=socket(instrument.pick).applyMatrix4(rig);
      const reach=tip.distanceTo(knob);
      stats.filterFrames++;
      stats.knobMin=Math.min(stats.knobMin,reach);
      stats.knobMax=Math.max(stats.knobMax,reach);
      if(reach<.043) stats.knobContactFrames++;
    }

    const pitch=[];
    for (const side of [L,R]) {
      const axle=rest.legs[side].ankle;
      const ankle=point(axle,11+side);
      const shin=point(axle,8+side*2);
      const toe=point([axle[0],.003,.147],11+side);
      const heel=point([axle[0],.003,-.072],11+side);
      stats.anklePivotMax=Math.max(stats.anklePivotMax,ankle.distanceTo(shin));
      stats.soleMin=Math.min(stats.soleMin,toe.y-floor,heel.y-floor);
      pitch[side]=toe.sub(heel).normalize();
    }
    if(pitch[L].angleTo(pitch[R])>.046) stats.independentAnkleFrames++;
    const smoke=mesh.getObjectByName('fog-index-smoke-shell');
    if (smoke?.material.transparent && smoke.geometry.instanceCount===1) stats.shellFrames++;
    stats.frames++;
  }

  function complete() {
    if (!stats.frames || stats.heldFrames!==stats.frames || stats.shellFrames!==stats.frames ||
        stats.gripMax>.003 || stats.micMin<.039 || stats.micMax>.19 || stats.cableMax>.003 ||
        stats.knobContactFrames<8 || stats.armCrossingFrames || stats.legCrossingFrames ||
        stats.anklePivotMax>.003 || stats.soleMin<-.036 || !stats.independentAnkleFrames || stats.rigMovementMax>.006) {
      throw Error('Fog Index stage contact audit failed '+JSON.stringify(stats));
    }
  }
  return {verify,complete};
}
