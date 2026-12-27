import { driverOf } from './roster.js';
import { GUNS } from '../config/weapons.js';
import { ACT } from '../core/input/actions.js';

const shared=['Yard Pistol','Breaker Rifle','Scrap Scatter','Pipe','Street Sign','Crowbar'];
const patterns=['twin','nailgun','shotgun','flamer'];
export function loadout(id,index,alt=false){
  const d=driverOf(id,alt), common=index>=3, slot=index%3, items=common?shared:d.items;
  const style=common?0:d.style, pace=common?1:d.pace;
  const type=patterns[common?slot:(slot+style)%4], base=GUNS[type];
  const rate=base.rate*(.87+.13*pace)*[1.3,1,.73][slot];
  const gun={...base,rate,damage:base.damage*base.rate/rate*(common?1:1.09),
    range:base.range*(.85+slot*.15),hot:base.hot*(1.15-.1*slot)};
  return {index,type,gun,gunName:items[slot],melee:items[slot+3],slot,
    reach:[.86,1.18,1.04][slot]*(common?1:d.width*.15+.85),power:[.95,1,1.17][slot],
    tempo:[.81,1,1.2][slot]/(.9+.1*pace),height:1.46+d.legs*.68};
}
export function changeKit(f,cmd,world){
  if(!f.driver||!(cmd.pressed&ACT.transform)||f.state!=='ok'||f.attack.move||f.tie.kind)return;
  f.driver=loadout(f.def.id,(f.driver.index+1)%6,Boolean(f.variant));
  world.events.emit('choose',f);
}
export function armedMove(move,k){
  if(!k||move.ownHits||move.endsOnLanding)return move;
  return {...move,reach:k.reach,radius:Math.min(move.radius,1.1),startup:move.startup*k.tempo,
    recovery:move.recovery*k.tempo,chain:move.chain*k.tempo,damage:move.damage*k.power};
}
