// Positions are aperture centers in the unposed gun mesh. Decorative rails and caps are independent of a bore.
import {signatures} from '../config/workshops.js';
import {kits} from './nightmare-arms/locker.js';

const shared=[[[0,.068,.217]],[[0,.077,.679]],[[-.018,.073,.491],[.018,.073,.491]]];
const midway={
  punchline:[[[0,.08,.5162]],[[0,.07,.58]],[[0,.08,.5608]]],
  highwire:[[[0,.06,.609]],[[0,.06,.59]],[[0,.05,.635]]],
};
const standard={
  skidrift:[[[0,.066,.222]],[[0,.081,.654]],[[0,.068,.465],[0,.024,.411]]],
  tombhaul:[[[0,.071,.343]],[[0,.047,.548],[0,.132,.548]],[[0,.09,.501]]],
};
const terminals={
  whistle:(z,s)=>z+s*1.3,daisy:(z,s)=>z+s*.52,anchor:(z,s)=>z+s*1.43,
  spool:(z,s)=>z+s*1.08,horn:(z,s)=>z+s*1.57,lamp:(z,s)=>z+s*1.06,
  comb:(z,s)=>z+s*.7,bat:(z,s)=>z+s,coil:(z,s)=>z+s*1.8,lens:(z,s)=>z+s*.47,
};

function nightmare(d,slot){
  if(d.id==='blue-note'&&d.alt&&slot===2)return [[0,.04,.697]];
  if(d.id==='baker-street'&&slot===1)return [[0,.045,.656]];
  const length=[.26,.44,.32][slot],z=.15+length,end=kits[d.id].end,scale=[.1,.085,.13][slot];
  // Some motif emitters cover both tubes. Use the visible front lens or core on those props.
  if(slot===2&&!['daisy','lens','lamp','coil','bat'].includes(end))return [[-.055,.06,z],[.055,.06,z]];
  return [[0,.06,terminals[end](z,scale)]];
}

function rifle(d,slot){
  const [style,,scale]=signatures[d.id],z=[.212,.672,.49][slot]*scale;
  const muffled=d.id!=='sawtooth'&&d.id!=='undertow'&&['gothic','horn','winch'].includes(style);
  if(slot===0)return [[0,.068,z+(muffled?.061:.005)]];
  if(slot===1)return [[0,.077,z+.007]];
  return [[-.018,.073,z+.001],[.018,.073,z+.001]];
}
function kite(alt,slot){
  if(slot===0)return [[0,.064,.38]];
  if(slot===1)return alt?[[0,.030,.55],[0,.123,.514]]:[[0,.05,.483],[0,.133,.483]];
  const x=alt?.059:.042;
  return [[-x,.056,.522],[0,.137,alt?.554:.452],[x,.056,.522]];
}
export function driverSocket(d,slot,authored){
  if(authored?.bores?.length&&authored.bores.every(p=>p.length===3&&p.every(Number.isFinite))&&
    (!authored.axis||authored.axis.length===3&&authored.axis.every(Number.isFinite)&&
      Math.hypot(...authored.axis)>.001)){
    return authored;
  }
  const bores=slot>=3?shared[slot%3]:midway[d.id]?.[slot]??standard[d.id]?.[slot]??
    (d.id==='skyreaver'?kite(d.alt,slot):kits[d.id]?nightmare(d,slot):rifle(d,slot));
  return {bores,axis:[0,0,1]};
}
