import {species} from './species.js';
// Skull aspect, jaw width, eye opening, slant, hair, highlights, iris, shoulder, waist, hip, arm, thigh.
const designs={
  hellblock:[1.08,.314,.061,.054,0x241a2b,0x92514a,0xdda441,.323,.202,.18,.118,.117],
  gallows:[.93,.252,.047,-.023,0x3c2827,0xb48d69,0x9abf85,.272,.224,.183,.089,.109],
  skidrift:[.94,.165,.114,.048,0x292043,0xf23959,0x3df4d5,.196,.113,.153,.061,.087],
  blacktop:[.89,.217,.057,.029,0x1b1627,0x80889b,0xf2bd55,.249,.133,.145,.071,.092],
  warbringer:[.97,.242,.061,.033,0xd6d4be,0xfff7e5,0x5ea4d6,.263,.172,.174,.085,.109],
  skyhook:[.9,.178,.089,-.008,0xa13b23,0xf99b36,0x79b49a,.211,.124,.143,.068,.087],
  lowblow:[1.02,.203,.092,.064,0x351636,0xb9476f,0xf7b653,.223,.153,.202,.076,.124],
};
export const humans=Object.keys(designs);
export function design(d){
  const raw=designs[d.id]??species[d.id];
  if(!raw)return null;
  const [aspect,jaw,eye,slant,hair,glint,iris,shoulder,waist,hip,arm,thigh,fabric,height]=raw;
  return {...d,height,aspect,jaw,eye,slant,hair,glint:d.alt?d.trim:glint,iris,shoulder,waist,hip,arm,thigh,
    jacket:d.alt?d.color:fabric??
      [0x9e3031,0x84512f,0xc62c4b,0x25213b,0x445941,0xe88825,0x84224b][humans.indexOf(d.id)]};
}
