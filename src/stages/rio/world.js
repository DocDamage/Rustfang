import {tunnels,verge,viaducts} from './tunnels.js';
import {terminals,transit} from './transit.js';
import {courts} from './courts.js';
import {feira} from './feira.js';
import {hillsideStarts,streetGrid,alleys} from './communities.js';
import {summit,corcovado,crest,summitGrid} from './corcovado.js';
import {decks} from '../vegas/decks.js';
import {landmarks,waterfront} from './landmarks.js';
import {rioData,streamRio} from './atlas.js';
import {createWorldPlan,setCombatSites} from '../world/plan.js';

export const rioStarts=[
  ['Rio de Janeiro',27687,5346],
  ['Rio · Lapa',27698,-749],
  ['Rio · Maracanã',22548,-846],
  ['Rio · Praia Vermelha',29228,3904],
  ['Rio · Ipanema',25120,7329],
  ['Rio · Leblon',23275,7105],
  ['Rio · Barra da Tijuca',8714,9083],
  ['Rio · Recreio',-1537,11406],
  ['Rio · Santa Cruz',-24004,-91],
  ['Rio · Campo Grande',-11387,-1656],
  ['Rio · Galeão',20943,-11945],
  ['Rio · Madureira',11185,-5200],
  ['Rio · Tijuca',22259,570],
  ['Rio · Botafogo',27178,3125],
  ['Rio · São Cristóvão',23187,-2418],
  ['Rio · Porto Maravilha',27582,-2493],
  [summit,24567,3555],...hillsideStarts,...terminals
];
function ground({heights:h,water,limits,mask,courts}){
  function bit(a,x,z){
    if(Math.abs(x)>37000||Math.abs(z)>21000)return false;
    const k=Math.round((x+37000)*.1)+7401*Math.round((z+21000)*.1);
    return !!(a[k>>3]&(128>>(k&7)));
  }
  function baseHeight(x,z){
    if(((x-22548)/115)**2+((z+846)/102)**2<1)return 7.5;
    const a=Math.min(2959.999,Math.max(0,1480+x*.04)),b=Math.min(1679.999,Math.max(0,840+z*.04));
    const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=i+j*2961;
    const raw=((1-v)*(h[k]*(1-u)+h[k+1]*u)+v*(h[k+2961]*(1-u)+h[k+2962]*u))*.25;
    return Math.abs(x-24567)<116?crest(x,z,raw):raw;
  }
  const level=(x,z)=>courts.level(x,z,baseHeight);
  const surface=(x,z)=>bit(limits,x,z)?Math.max(0,level(x,z)-1):0;
  return {inside:(x,z)=>bit(limits,x,z),heightAt:(x,z)=>bit(water,x,z)?surface(x,z)-3:level(x,z),
    waterAt:(x,z)=>bit(water,x,z)?surface(x,z):-Infinity,
    tint(x,z,y){
      if(bit(mask,x,z))return y>160?0x928976:0xb7a58d;
      if(y<8&&z>3400&&(bit(water,x,z+42)||bit(water,x+32,z)||bit(water,x-32,z)))return 0xead093;
      return y>500?0x596354:y>105?0x406842:y>36?0x54824b:0x90a66c;
    }};
}
export function rioWorld(name=rioStarts[0][0]){
  const rio=rioData(),land=ground(rio);
  const p=createWorldPlan(name,'rio','rio',{minX:-37000,maxX:37000,minZ:-21000,maxZ:21000},land);
  p.rio=rio;p.streamTerrain=true;p.coast=[];p.roads=rio.roads;
  tunnels(p);
  streamRio(p);
  landmarks(p);waterfront(p);corcovado(p);alleys(p);courts(p);feira(p,hillsideStarts);
  transit(p);
  verge(p);
  decks(p,p.roads.filter(r=>r.flag===1).map(r=>({...r,layer:Math.max(1,r.layer||1)})));
  viaducts(p);
  p.districts=rioStarts.map(([name,x,z])=>({name,x,z}));
  const ordered=p.districts.slice().sort((a,b)=>Number(b.name===name)-Number(a.name===name));
  setCombatSites(p,ordered.map(d=>[d.x,d.z,d.name===summit?summitGrid():hillsideStarts.some(([n])=>n===d.name)?
    streetGrid(p,d.x,d.z):null]));
  const stop=terminals.findIndex(t=>t[0]===name);
  if(stop>=0){
    const {x,z}=p.services[stop].stops[0];
    p.plan.starts[0]=[x,z,0];
    Object.assign(p.spawn,{x,z,y:land.heightAt(x,z),yaw:0});
  }
  // Named districts stay selected when startBout chooses from the available grids.
  if(name!==rioStarts[0][0])p.plan.startDistricts=[p.plan.starts];
  p.blocks.trim(true);
  return p;
}
