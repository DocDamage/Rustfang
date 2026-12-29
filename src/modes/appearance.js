// A cosmetic appearance never becomes a second combatant ID or a second garage inventory.
import { FIGHTERS } from '../config/fighters.js';
import { variantOf } from './variants.js';

/** Everybody's own look and their alternate one. Both can always be chosen; `won` says whose award has been earned. */
export function appearances(ids, profile) {
  return ids.flatMap(id=>{
    const v=variantOf(id), base={id,alt:false,key:id,name:FIGHTERS[id].name};
    if(!v)return [base];
    return [base,{id,alt:true,key:id+'-alt',name:v.name,edge:v.edge,
      won:Boolean(profile?.records[id]?.altOwned),detail:v.detail??v.caption}];
  });
}
export const appearanceKey=(id,alt)=>alt?id+'-alt':id;
