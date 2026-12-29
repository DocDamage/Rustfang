// Families specify construction. Each fitting has its own silhouette, hardware or layered trim.
export const hats = [
  'Baseball cap','Backwards cap','Bucket hat','Trail hat','Beret','Watch cap','Slouch knit',
  'Pork pie','Newsboy','Cloche','Western','Boater','Cadet','Trucker',
];
export const bags = [
  'Daypack','Trekking pack','Skate pack','Courier bag','Camera bag','Roll top','Frame pack',
  'Satchel','Sling bag','Climbing pack',
];
export const hatDetails = [
  'Rope band','Twin pins','Goggles','Ear flaps','Striped cuff','Plume','Flower','Folded bow','Studs','Braided cords',
];
export const bagDetails = [
  'Bottle cage','Field pouches','Crisscross bungee','Blanket roll','Twin buckles','Utility loops',
  'Side flask','Cargo net','Trail canister','Rain flap',
];
export const gearList=[];
for (const [family,name] of [...hats,...bags].entries()) {
  const back=family>=hats.length;
  const model=family-(back?hats.length:0);
  const parts=back?bagDetails:hatDetails;
  for (const [detail,label] of parts.entries()) {
    gearList.push({key:'g'+(100+gearList.length),name:name+' · '+label,category:name,model,back,detail});
  }
}

const originals=['cap','reverse','bucket','brim','beret','beanie'];
const legacyBags=['pack','hike','skate'];
export function gearSpec(key) {
  if (key.startsWith('g')) return gearList[Number(key.slice(1))-100];
  const back=legacyBags.includes(key);
  return {back,model:(back?legacyBags:originals).indexOf(key),detail:-1};
}
