import { Matrix4, Vector3 } from 'three';
import { restOf } from '../../../src/render/crowd/folk-pose.js';
import { during } from '../../../src/render/crowd/stage/common.js';

const cellSize = .035;
const cell = value => Math.floor(value/cellSize);
const key = (x,y,z) => `${x},${y},${z}`;

function extrema(stats, name, number) {
  stats[name+'Min'] = Math.min(stats[name+'Min'] ?? Infinity, number);
  stats[name+'Max'] = Math.max(stats[name+'Max'] ?? -Infinity, number);
}

/** Sample the actual drawn mesh and tool transforms throughout the Infinity Music Hall phrase. */
export function prepareShowcase(root, actors, program, contact) {
  if (program.act !== 'cherry-toll' || program.venue !== 'Infinity Music Hall' || program.bpm !== 126) {
    throw Error('Cherry Toll requires her 126 BPM Infinity Music Hall bill');
  }
  const { name, mesh } = actors.find(actor => actor.name === 'mu-cherry-toll');
  const rest = restOf(mesh.userData.rest);
  const { braidSamples, backSamples } = mesh.userData.rest;
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  if (!braidSamples?.length || !backSamples?.length) throw Error('Missing Cherry’s braid or wardrobe surface samples');
  const stats = contact[name] = { micFrames:0, timerFrames:0, timerRaisedFrames:0,
    braidChecks:0, braidContacts:0, braidVertices:braidSamples.length, wardrobeVertices:backSamples.length };
  const micMatrix = new Matrix4(), watchMatrix = new Matrix4(), inverse = new Matrix4();
  const source = new Vector3(), posed = new Vector3(), probe = new Vector3();
  const matrices = Array.from({ length:45 }, () => new Matrix4());

  function skinned(id, target) {
    source.fromBufferAttribute(position,id);
    target.set(0,0,0);
    for (let k=0;k<4;k++) {
      const weight = skinWeight.array[4*id+k]/255;
      if (!weight) continue;
      target.addScaledVector(probe.copy(source).applyMatrix4(matrices[skinIndex.array[id*4+k]]),weight);
    }
    return target;
  }

  function clearance() {
    const cells = new Map();
    for (const id of backSamples) {
      skinned(id,posed);
      const address = key(cell(posed.x),cell(posed.y),cell(posed.z));
      if (!cells.has(address)) cells.set(address,[]);
      cells.get(address).push(posed.clone());
    }
    let min = cellSize*2;
    for (const id of braidSamples) {
      skinned(id,posed);
      const x=cell(posed.x), y=cell(posed.y), z=cell(posed.z);
      for (let dx=-1;dx<=1;dx++) for (let dy=-1;dy<=1;dy++) for (let dz=-1;dz<=1;dz++) {
        for (const jacket of cells.get(key(x+dx,y+dy,z+dz)) ?? []) min=Math.min(min,posed.distanceTo(jacket));
      }
    }
    return min;
  }

  function prop(name, matrix, frame) {
    const item = root.getObjectByName('prop-'+name);
    if (!item?.visible || item.count !== 1) throw Error(name+' missing or duplicated at frame '+frame);
    item.getMatrixAt(0,matrix);
  }

  function verify(actor,palette,offset,frame,beat,fingers,floor) {
    if (actor.name!==name) return;
    for (let joint=0;joint<45;joint++) {
      const inBody = joint<11 || joint>=43;
      const start = inBody ? offset+(joint<11?joint:joint-32)*12 : offset/156*384+(joint-11)*12;
      matrices[joint].set(...(inBody?palette:fingers).subarray(start,start+12),0,0,0,1);
    }
    const palm = side => new Vector3(...rest.arms[side].palm).applyMatrix4(matrices[4+2*side]);
    const on = (matrix,x=0,y=0,z=0) => new Vector3(x,y,z).applyMatrix4(matrix);
    const active = actor.pose.tools.slice(0,actor.pose.count);
    prop('cherry-mic',micMatrix,frame);
    const mouth = on(matrices[2],.001,1.602,.089);
    const mouthGap = mouth.distanceTo(on(micMatrix,0,.13,0));
    const micGrip = palm(1).distanceTo(on(micMatrix));
    extrema(stats,'mouthToGrille',mouthGap);
    extrema(stats,'micGripGap',micGrip);
    inverse.copy(micMatrix).invert();
    const hand = mesh.userData.fingers[1];
    const wrap = hand.digits.slice(0,4).map(digit=>on(matrices[digit.index+2],...digit.points[3]).applyMatrix4(inverse));
    extrema(stats,'micCurlRadius',Math.min(...wrap.map(v=>Math.hypot(v.x,v.z))));
    stats.micFrames++;

    const timer = active.find(item=>item.name==='cherry-watch');
    const interval = during({ beat },12,16);
    if (timer) {
      prop('cherry-watch',watchMatrix,frame);
      const left = palm(0);
      extrema(stats,'timerGripGap',left.distanceTo(on(watchMatrix)));
      extrema(stats,'timerHeight',on(watchMatrix,0,-.13,0).y-floor);
      extrema(stats,'timerFaceFront',new Vector3(0,0,1).transformDirection(watchMatrix).z);
      stats.timerFrames++;
      if (interval>.95 && left.y-floor>1.48) stats.timerRaisedFrames++;
    } else if (interval>.95) {
      throw Error('Missing held stopwatch at frame '+frame);
    }
    const braidGap = clearance();
    extrema(stats,'braidSurfaceGap',braidGap);
    if (braidGap<.007) stats.braidContacts++;
    stats.braidChecks++;
  }

  function complete() {
    if (stats.micFrames<210 || stats.micGripGapMax>.003 || stats.mouthToGrilleMax>.11 ||
        stats.micCurlRadiusMax>.042 || stats.timerFrames<40 || stats.timerRaisedFrames<28 ||
        stats.timerGripGapMax>.003 || stats.timerFaceFrontMin<.75 || stats.braidContacts ||
        stats.braidSurfaceGapMin<.02) {
      throw Error('Cherry Toll contact audit failed '+JSON.stringify(stats));
    }
  }
  return { verify,complete };
}
