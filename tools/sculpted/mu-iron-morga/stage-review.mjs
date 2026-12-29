import { Matrix4, Raycaster, Vector3 } from 'three';
import { restOf } from '/src/render/crowd/folk-pose.js';

function range(stats,key,value) {
  stats[key+'Min'] = Math.min(stats[key+'Min'] ?? Infinity,value);
  stats[key+'Max'] = Math.max(stats[key+'Max'] ?? -Infinity,value);
}

function morgaReview(root,actor,stats) {
  const bone = new Matrix4(), instance = new Matrix4(), ray = new Raycaster();
  const {mesh,pose} = actor;
  const rest = restOf(mesh.userData.rest);
  Object.assign(stats,{vocalFrames:0,pickingFrames:0,stringContacts:0,soloFrames:0,saluteFrames:0,
    forearmCrossings:0,thighCrossings:0,fingerCrossings:0});
  return {
    verify(palette,offset,frame,beat,fingerPalette) {
      const locate = (point,joint) => new Vector3(...point)
        .applyMatrix4(bone.set(...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
      const prop = name => {
        const model = root.getObjectByName('prop-'+name);
        if (!model?.visible || model.count !== 1) throw Error(name+' missing or duplicated at frame '+frame);
        model.getMatrixAt(0,instance);
        return [model,instance.clone()];
      };
      const [,mic] = prop('iron-stand');
      const mouth = locate([0,1.722,.069],2);
      const grille = new Vector3(0,1.47,-.024).applyMatrix4(mic);
      const gap = mouth.distanceTo(grille);
      if (beat < 4.85) {
        range(stats,'vocalGap',gap);
        if (gap < .175) stats.vocalFrames++;
      }

      const [guitar,guitarMatrix] = prop('iron-guitar');
      const tool = pose.tools.slice(0,pose.count).find(tool=>tool.name==='iron-guitar');
      if (!tool?.left) throw Error('Morga fret grip is missing at frame '+frame);
      const fret = new Vector3(0,tool.left,0).applyMatrix4(guitarMatrix);
      const fretGap = locate(rest.arms[0].palm,4).distanceTo(fret);
      range(stats,'fretGap',fretGap);
      range(stats,'fret',tool.left);
      if (fretGap > .0025 || tool.left > .74) throw Error('Morga missed the fretboard at frame '+frame);

      if (tool.pick) {
        const { index,points } = mesh.userData.fingers[1].digits[0];
        const origin = offset/156*384;
        const locateFinger = (point,joint) => {
          const at=origin+(joint-11)*12;
          return new Vector3(...point).applyMatrix4(bone.set(...fingerPalette.subarray(at,at+12),0,0,0,1));
        };
        const tip = locateFinger(points[3],index+2);
        const target = new Vector3(...tool.pick).applyMatrix4(guitarMatrix);
        const pickGap=tip.distanceTo(target);
        range(stats,'pickGap',pickGap);
        if (pickGap < .025) stats.stringContacts++;
        stats.pickingFrames++;
        if (beat > 5.9 && beat < 10.1) stats.soloFrames++;
        const inv = guitarMatrix.clone().invert();
        const inward = new Vector3(0,0,-1).transformDirection(guitarMatrix);
        for(const digit of mesh.userData.fingers[1].digits){
          for(let j=1;j<4;j++){
            const point=locateFinger(digit.points[j],digit.index+Math.min(j,2));
            const front=point.clone().applyMatrix4(inv).setZ(.13).applyMatrix4(guitarMatrix);
            ray.set(front,inward);ray.far=.2;
            const hit=ray.intersectObject(guitar,false)[0];
            if(!hit)continue;
            const clearance=hit.point.sub(point).dot(inward);
            range(stats,'fingerFaceClearance',clearance);
            if(clearance<-.010)stats.fingerCrossings++;
          }
        }
      } else if (pose.hands[1].y > 1.71) {
        stats.saluteFrames++;
      }
      const crosses = (from,to) => {
        const segment = to.sub(from);
        ray.set(from,segment.clone().normalize());
        ray.far = segment.length();
        return ray.intersectObject(guitar,false).length > 0;
      };
      const wrist = locate(mesh.userData.fingers[1].wrist ?? [-.291,1.018,.016],6);
      const elbow = locate(rest.joints[6],6);
      if (crosses(elbow,wrist)) stats.forearmCrossings++;
      for (const joint of [7,9]) {
        const thigh = locate(rest.joints[joint].map((p,axis)=>p+(axis===2?.062:0)),joint);
        const knee = locate(rest.joints[joint+1].map((p,axis)=>p+(axis===2?.045:0)),joint+1);
        if (crosses(thigh,knee)) stats.thighCrossings++;
      }
    },
    complete() {
      if (!stats.vocalFrames || !stats.soloFrames || !stats.saluteFrames || stats.pickGapMax > .036 ||
          stats.stringContacts < .7*stats.pickingFrames ||
          stats.forearmCrossings || stats.thighCrossings || stats.fingerCrossings || stats.fretMax-stats.fretMin < .12) {
        throw Error('Morga performance contact audit failed '+JSON.stringify(stats));
      }
    },
  };
}

export async function prepareIronVesper(root,actors,program,contact) {
  if (program.act !== 'iron-vesper' || program.venue !== 'Premier Theater' || program.bpm !== 135) {
    throw Error('Capture needs the 135 BPM Iron Vesper bill at Premier Theater');
  }
  const reviews = {};
  for (const actor of actors) {
    const { name } = actor;
    if (name === 'mu-iron-morga') {
      reviews[name] = morgaReview(root,actor,contact[name]={});
    } else if (name === 'mu-iron-cairn') {
      const {prepareCairnReview} = await import('../mu-iron-cairn/stage-review.mjs');
      const review = prepareCairnReview(root,[actor],program,contact);
      reviews[name] = {verify: (...args)=>review.verify(actor,...args),complete: review.complete};
    } else if (name === 'mu-iron-ash') {
      const {prepareAshReview} = await import('../mu-iron-ash/stage-review.mjs');
      const review = prepareAshReview(root,[actor],program,contact);
      reviews[name] = {verify: (...args)=>review.verify(actor,...args),complete: review.complete};
    }
  }
  return {
    verify(actor,...args) { reviews[actor.name].verify(...args); },
    complete() { for (const review of Object.values(reviews)) review.complete(); },
  };
}
