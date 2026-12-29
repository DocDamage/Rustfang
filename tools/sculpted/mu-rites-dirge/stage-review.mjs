import { Matrix4, Vector3 } from 'three';
import { restOf } from '/src/render/crowd/folk-pose.js';
import { during } from '/src/render/crowd/stage/common.js';

/** Audit world-space contacts on the same instances that the HDR pass draws. */
export function prepareLastRites(root, actors, plan, contact) {
  if (plan.act !== 'last-rites-fm' || plan.venue !== 'The Bushnell' || plan.bpm !== 138) {
    throw Error('Capture needs the 138 BPM Last Rites FM bill at The Bushnell');
  }
  const bone = new Matrix4(), matrix = new Matrix4();
  for (const actor of actors) {
    actor.rest = restOf(actor.mesh.userData.rest);
    contact[actor.name] = {};
  }
  function extrema(stats, key, value) {
    stats[key+'Min'] = Math.min(stats[key+'Min'] ?? Infinity, value);
    stats[key+'Max'] = Math.max(stats[key+'Max'] ?? -Infinity, value);
  }
  function increment(stats, key) {
    stats[key] = (stats[key] ?? 0) + 1;
  }
  function prop(name, frame) {
    const mesh = root.getObjectByName('prop-'+name);
    if (!mesh?.visible || mesh.count !== 1) throw Error(name+' missing or duplicated at frame '+frame);
    mesh.getMatrixAt(0, matrix);
    return matrix.clone();
  }

  function verify(actor, palette, offset, frame, beat, fingers, floor) {
    const { name, rest, pose } = actor;
    const stats = contact[name];
    const locate = (point, joint) => new Vector3(...point)
      .applyMatrix4(bone.set(...palette.subarray(offset+joint*12,offset+joint*12+12),0,0,0,1));
    const palm = side => locate(rest.arms[side].palm, 4+side*2);
    const on = (m, x, y, z) => new Vector3(x,y,z).applyMatrix4(m);
    const fingertip = (side, index, inverse) => {
      const { points, index: joint } = actor.mesh.userData.fingers[side].digits[index];
      const at = offset/156*384+(joint+2-11)*12;
      return new Vector3(...points[3]).applyMatrix4(bone.set(...fingers.subarray(at,at+12),0,0,0,1))
        .applyMatrix4(inverse);
    };
    if (name === 'mu-rites-dirge') {
      const stand = prop('rites-stand',frame);
      const inverse = stand.clone().invert();
      const standAt = pose.tools.slice(0,pose.count).find(tool=>tool.name==='rites-stand');
      const doom = during({beat}, 11, 16), beckon = during({beat}, 4, 9);
      for (const [side,key] of [[0,'left'],[1,'right']]) {
        if (standAt[key] <= 0) continue;
        const gap = palm(side).distanceTo(on(stand,0,standAt[key],0));
        extrema(stats,key+'StandGap',gap);
        if (gap > .003) throw Error('Dirge lost '+key+' stand contact at frame '+frame+' by '+gap+'m');
        const tips = [0,1,2,3].map(i=>fingertip(side,i,inverse));
        const radius = Math.min(...tips.map(tip=>Math.hypot(tip.x,tip.z)));
        extrema(stats,key+'StandTipRadius',radius);
        if (radius > .071) throw Error('Dirge failed to close his '+key+' grip at '+frame);
      }
      if (beckon > .96 && !doom) {
        const gap = palm(0).distanceTo(on(stand,0,1.08,0));
        extrema(stats,'beckonDistance',gap);
        increment(stats,'beckonFrames');
        if (gap < .25 || !standAt.right || standAt.left) throw Error('Dirge missed the beckon at '+frame);
      }
      if (doom > .96) {
        const hands = [palm(0),palm(1)];
        const separation = hands[0].distanceTo(hands[1]);
        extrema(stats,'releaseSeparation',separation);
        const raised = Math.min(...hands.map(hand=>hand.y))-floor;
        extrema(stats,'releaseHeight',raised);
        increment(stats,'releaseFrames');
        if (separation < .77 || raised < 1.61 || standAt.right || standAt.left)
          throw Error('Dirge missed the two-arm release at '+frame);
      } else if (!beckon && !doom) {
        increment(stats,'twoHandFrames');
        const mouthGap = locate([0,1.82,.116],2).distanceTo(on(stand,0,1.46,0));
        extrema(stats,'standMicGap',mouthGap);
      }
    } else if (name === 'mu-rites-static') {
      const mic = prop('rites-spine-mic',frame), recorder = prop('rites-recorder',frame), cable = prop('rites-cord',frame);
      const grip = palm(1).distanceTo(on(mic,0,0,0));
      const socket = on(cable,0,1,0).distanceTo(on(recorder,-.147,.11,.045));
      const tail = on(cable,0,0,0).distanceTo(on(mic,0,-.1,0));
      extrema(stats,'micGripGap',grip);
      extrema(stats,'recorderSocketGap',socket);
      extrema(stats,'micSocketGap',tail);
      extrema(stats,'cableLength',new Vector3().setFromMatrixColumn(cable,1).length());
      if (grip > .003 || tail > .003 || socket > .003) {
        throw Error('Static lost the wired mic connection at '+frame+' '+JSON.stringify(stats));
      }
      if (pose.rise > .07) {
        extrema(stats,'jumpRise',pose.rise);
        increment(stats,'jumpFrames');
      }
      if (during({beat},12,16) > .96) increment(stats,'screamFrames');
    } else {
      const decks = prop('rites-decks',frame);
      const inverse = decks.clone().invert();
      const call = during({beat},2,8), release = during({beat},13,16), mixControl = during({beat},8,12);
      const controlTip = (side,index)=>fingertip(side,index,inverse);
      if (!call && !release) {
        for (const [side, x] of [[0,.42],[1,-.42]]) {
          if (side && mixControl) continue;
          const tips = [0,1,2,3].map(index=>controlTip(side,index));
          const lowest = Math.min(...tips.filter(p=>Math.hypot(p.x-x,p.z)<.165).map(p=>p.y-1.043));
          extrema(stats,'platterTipHeight',lowest);
          if (lowest<-.009 || lowest>.021) throw Error('Séance missed the record surface at '+frame+' by '+lowest+'m');
        }
        if (!mixControl) increment(stats,'scratchFrames');
      }
      if (mixControl > .96) {
        const gap = controlTip(1,0).distanceTo(new Vector3(-.07,1.046,-.06));
        extrema(stats,'mixerGap',gap);
        increment(stats,'mixerFrames');
        if (gap > .024) throw Error('Séance missed the mixer at '+frame+' by '+gap+'m');
      }
      if (call > .96) {
        const height = Math.min(controlTip(0,0).y,controlTip(1,0).y)-1.043;
        extrema(stats,'circlingHeight',height);
        if (height<.12) throw Error('Séance touched a deck during the hovering phrase at '+frame);
        increment(stats,'circlingFrames');
      }
      if (release > .96) {
        const height = Math.min(controlTip(0,0).y,controlTip(1,0).y)-1.043;
        extrema(stats,'releaseHeight',height);
        if (height<.54) throw Error('Séance missed the raised hand phrase at '+frame);
        increment(stats,'releaseFrames');
      }
    }
  }
  function complete() {
    for (const [name,stats] of Object.entries(contact)) {
      if (name==='mu-rites-dirge' && (!stats.twoHandFrames || !stats.beckonFrames || !stats.releaseFrames ||
          stats.standMicGapMin > .23)) throw Error('Dirge stage phrases incomplete '+JSON.stringify(stats));
      if (name==='mu-rites-static' && (!stats.jumpFrames || !stats.screamFrames)) {
        throw Error('Static stage phrases incomplete '+JSON.stringify(stats));
      }
      if (name==='mu-rites-seance' && (!stats.scratchFrames || !stats.mixerFrames ||
          !stats.circlingFrames || !stats.releaseFrames)) throw Error('Séance stage phrases incomplete '+JSON.stringify(stats));
    }
  }
  return { verify, complete };
}
