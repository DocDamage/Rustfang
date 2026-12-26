// A cosmetic appearance never becomes a second combatant ID or a second garage inventory.
import { FIGHTERS } from '../config/fighters.js';
import { variantOf } from './variants.js';

export function appearances(ids, profile) {
  return ids.flatMap(id=>{
    const v=variantOf(id), base={id,alt:false,key:id,name:FIGHTERS[id].name,locked:false};
    if(!v)return [base];
    return [base,{id,alt:true,key:id+'-alt',name:v.name,edge:v.edge,
      locked:Boolean(profile&&!profile.records[id]?.altOwned),detail:v.detail??v.caption,
      unlock:v.wins?v.route+' with '+FIGHTERS[id].name+' or win three matches with this chassis.'
        :v.route+' or defeat this boss in battle.'}];
  });
}
export const appearanceKey=(id,alt)=>alt?id+'-alt':id;
