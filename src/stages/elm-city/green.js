// 2023 Connecticut 0.5 m/px ortho. Image coordinates relative to EN (289800,205350).
// The two halves of the Green are OSM relation 11597767. The lower walk network was
// digitised from the aerial, not extrapolated from the other half of the park.
import { addPrism } from '../../physics/colliders.js';
const toWorld=([u,v])=>[-1200+u*.5,-150+v*.5];
const lines=[
  [[620,300],[596,491],[586,575]],[[586,615],[555,793]],
  [[623,307],[641,463],[649,515],[661,658]],
  [[502,514],[604,473],[790,409]],[[585,575],[653,510],[788,395]],
  [[487,557],[566,592]],[[503,560],[548,806]],[[552,608],[399,735]],
  [[394,744],[524,694],[571,676],[659,645]],
  [[391,738],[606,357],[622,308]],[[619,304],[786,402],[551,828],[390,738]],
  [[114,575],[337,703]],[[137,569],[283,512],[444,548]],
  [[190,443],[264,401],[395,439]],[[411,183],[445,395],[380,429]],
  [[132,580],[278,301],[354,155]],[[145,563],[260,409],[413,240]],
  [[351,150],[580,279],[347,716],[114,584],[351,150]],
];
export const greenPaths=lines.map(line=>line.map(toWorld));
export const memorialCenter=toWorld([574,599]);
export function mapGreen(plan){
  const relation=plan.geo.osm.features.find(f=>f.id===11597767);
  if(!relation)return;
  const outer=relation.members.filter(m=>m.role==='outer').map(m=>m.geometry);
  const [x,z]=memorialCenter,y=plan.colliders.land.heightAt(x,z);
  plan.green={outer,x,z,y};
  // The circular granite approach is walkable. Each riser, plinth and shaft has a solid core.
  for(const [r,a,b] of [[4.7,-.4,.17],[4.3,.17,.34],[3.9,.34,.51],[3,.51,1.8],[1.6,1.8,5.3],[.18,5.3,37]]){
    const ring=Array.from({length:25},(_,i)=>[x+Math.cos(i*Math.PI/12)*r,z+Math.sin(i*Math.PI/12)*r]);
    ring[24]=ring[0];addPrism(plan.colliders,[ring],y+a,y+b,919001);
  }
}
