import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { during } from '../../../src/render/crowd/stage/common.js';

function extrema(stats, name, value) {
  if (!Number.isFinite(value)) throw Error('Invalid Indigo Quill measure '+name);
  stats[name+'Min'] = Math.min(stats[name+'Min'] ?? Infinity, value);
  stats[name+'Max'] = Math.max(stats[name+'Max'] ?? -Infinity, value);
}

export function prepareShowcase(root, actors, program, contact) {
  if (actors.length !== 1 || program.act !== 'indigo-quill' || program.venue !== 'Hartford Stage' || program.bpm !== 140) {
    throw Error('Indigo Quill requires the Hartford Stage bill at 140 BPM');
  }
  const [{ name, mesh }] = actors;
  const { arms } = restOf(mesh.userData.rest);
  const { coatHem, flareHem } = mesh.userData.rest;
  if (!coatHem?.length || !flareHem?.length) throw Error('Missing the velvet hem samples');
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const stats = contact[name] = { readFrames:0, reciteFrames:0, nearGrilleFrames:0,
    penFrames:0, flourishFrames:0, garmentFrames:0, coatSamples:coatHem.length, flareSamples:flareHem.length };
  const stand = new Matrix4(), book = new Matrix4(), pen = new Matrix4(), inverse = new Matrix4();
  const bones = Array.from({length:45}, () => new Matrix4());
  const firstStand = new Vector3(), source = new Vector3(), probe = new Vector3(), vertex = new Vector3();
  const point = (matrix, x=0, y=0, z=0) => new Vector3(x,y,z).applyMatrix4(matrix);

  function prop(name, matrix, frame) {
    const item = root.getObjectByName('prop-'+name);
    if (!item?.visible || item.count!==1) throw Error(name+' missing at frame '+frame);
    item.getMatrixAt(0,matrix);
  }

  function hemHeight(ids, floor) {
    let low = Infinity;
    for (const id of ids) {
      source.fromBufferAttribute(position,id);
      vertex.set(0,0,0);
      for (let influence = 0; influence < 4; influence++) {
        const at = id*4+influence;
        const weight = skinWeight.array[at]/255;
        if (weight) vertex.addScaledVector(probe.copy(source).applyMatrix4(bones[skinIndex.array[at]]),weight);
      }
      low = Math.min(low,vertex.y-floor);
    }
    return low;
  }

  return {
    verify(actor,palette,offset,frame,beat,fingers,floor) {
      for (let joint=0; joint<45; joint++) {
        const body = joint<11 || joint>=43;
        const start = body ? offset+(joint<11?joint:joint-32)*12 : offset/156*384+(joint-11)*12;
        bones[joint].set(...(body?palette:fingers).subarray(start,start+12),0,0,0,1);
      }
      prop('quill-stand',stand,frame);
      prop('quill-pen',pen,frame);
      const base = point(stand);
      if (!frame) firstStand.copy(base);
      extrema(stats,'standDrift',base.distanceTo(firstStand));
      extrema(stats,'standFloor',Math.abs(base.y-floor));
      const mouth = point(bones[2],0,1.661,.075);
      const grille = mouth.distanceTo(point(stand,0,1.47,-.029));
      extrema(stats,'mouthToGrille',grille);
      if (grille<.32) stats.nearGrilleFrames++;
      const right = point(bones[6],...arms[1].palm);
      extrema(stats,'penGrip',right.distanceTo(point(pen)));
      inverse.copy(pen).invert();
      const index = mesh.userData.fingers[1].digits[0];
      const finger = point(bones[index.index+2],...index.points[3]).applyMatrix4(inverse);
      extrema(stats,'penIndexRadius',Math.hypot(finger.x,finger.z));
      stats.penFrames++;
      if (during({beat},0,8.1)>.4) {
        prop('quill-book',book,frame);
        const support = point(bones[4],...arms[0].palm).applyMatrix4(inverse.copy(book).invert());
        extrema(stats,'palmToBook',Math.abs(support.y-.005));
        extrema(stats,'bookPalmAcross',Math.abs(support.x));
        extrema(stats,'bookPalmAlong',Math.abs(support.z));
        stats.readFrames++;
      } else {
        if (root.getObjectByName('prop-quill-book')?.count) throw Error('Book remained visible during recitation');
        stats.reciteFrames++;
      }
      if (during({beat},11.75,16)>.9 && right.y-floor>1.47) stats.flourishFrames++;
      extrema(stats,'coatHemHeight',hemHeight(coatHem,floor));
      extrema(stats,'flareHemHeight',hemHeight(flareHem,floor));
      stats.garmentFrames++;
    },
    complete() {
      if (stats.readFrames<85 || stats.reciteFrames<80 || stats.flourishFrames<27 ||
          stats.garmentFrames!==stats.penFrames || stats.penGripMax>.004 || stats.penIndexRadiusMax>.060 ||
          stats.nearGrilleFrames<stats.penFrames*.85 || stats.standDriftMax>.015 || stats.standFloorMax>.005 ||
          stats.palmToBookMax>.075 || stats.bookPalmAcrossMax>.11 || stats.bookPalmAlongMax>.11 ||
          stats.coatHemHeightMin<.37 || stats.flareHemHeightMin<-.026) {
        throw Error('Indigo Quill stage contact failed '+JSON.stringify(stats));
      }
    },
  };
}
