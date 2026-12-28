// Both atlases share a single match, collision hash and damage history. Preserve
// native coordinates in the NYC stream for facades, signal timing and trains.
import {elmWorld} from '../elm-city/world-data.js';
import {nycWorld,nycStarts} from '../nyc/world.js';
import {addBlock,addPrism,removeShape} from '../../physics/colliders.js';
import {DX,DZ} from './westchester.js';
const shift=o=>({...o,x:o.x+DX,z:o.z+DZ});
const rings=a=>a.map(r=>r.map(([x,z])=>[x+DX,z+DZ]));
const local=b=>({x:b.x-DX,z:b.z-DZ,y:b.y});
function sharedPhysics(p,c){
 const set=p.colliders,src=c.colliders;
 const group=g=>g<0?g:10000000+g;
 function copy(s){
  const out=s.rings?addPrism(set,rings(s.rings),s.minY,s.maxY,group(s.group)):
   addBlock(set,{x:s.cx+DX,z:s.cz+DZ,hx:s.hx,hz:s.hz,y0:s.minY,y1:s.maxY,
    yaw:Math.atan2(s.sin,s.cos),group:group(s.group)});
  for(const k of ['rise','slopeX','slopeZ','deckY','crossing','merge','easy','indestructible'])
   if(k in s)out[k]=s[k];
  return out;
 }
 // A few city bridge ways extend north of the borough mask (e.g. Wakefield
 // Avenue). Keep the county deck and its approaches wherever both exist.
 const duplicate=new Set();
 c.parts=c.parts.filter(part=>{
  if(part.kind!=='deck'||part.piece.z> -12000)return true;
  const x=part.piece.x+DX,z=part.piece.z+DZ;
  const overlap=p.interstate.query(x,z)?.some(s=>s.way.sound&&
   Math.abs((x-s.x)*s.v-(z-s.z)*s.u)<1.2&&
   Math.abs((x-s.x)*s.u+(z-s.z)*s.v)<s.len*.5+.5&&
   Math.abs(s.u*Math.sin(part.angle)+s.v*Math.cos(part.angle))>.985);
  if(overlap)duplicate.add(part.group);
  return !overlap;
 });
 const shapes=new Map(),groups=new Map();
 for(const s of src.list){
  if(duplicate.has(s.group))continue;
  const q=copy(s);shapes.set(s,q);
  if(s.group<0)continue;
  if(!groups.has(s.group))groups.set(s.group,[]);
  groups.get(s.group).push(q);
 }
 function bind(object,list,kind){
  if(!list?.length)return;
  p.destructibleFixtures.push({object,shapes:list,kind});
 }
 for(const o of c.coast)bind(o,o.collision?.map(s=>shapes.get(s)).filter(Boolean),'coast');
 for(const o of c.parts)bind(o,groups.get(o.group),'part');
 for(const o of c.trees)if(shapes.has(o.shape))bind(o,[shapes.get(o.shape)],'tree');
 const ensure=set.ensureArea,trim=p.blocks.trim;
 set.ensureArea=(x,z,X,Z)=>{
  ensure(x,z,X,Z);
  if(x<DX+26000&&Z>DZ-19000)src.ensureArea(x-DX,z-DZ,X-DX,Z-DZ);
 };
 p.blocks.trim=force=>{trim(force);c.blocks.trim(force);};
 function attach(s,vehicle=false){
  const list=vehicle?[copy(s.shape)]:s.shapes.map(copy);
  const proxy={...s,shapes:list,group:group(s.group??-1)};
  if(s.polygons)proxy.polygons=list.length===1&&list[0].rings?[list[0].rings]:s.polygons.map(rings);
  s.proxy=proxy;
  p.blocks.attach?.(proxy,vehicle?'vehicle':'building');
  s.ruin=proxy.ruin;
 }
 function detach(s){
  const proxy=s.proxy;
  if(!proxy)return;
  p.blocks.detach?.(proxy);
  for(const q of proxy.shapes)if(set.list[q.index]===q)removeShape(set,q);
  s.proxy=null;
 }
 c.blocks.attach=attach;c.blocks.detach=detach;
 c.fleet.attach=a=>attach(a,true);c.fleet.detach=detach;
 p.tickCity=(world,dt)=>{
  const body=local(world.hero.body);
  if(c.fleet.cars.length||body.z> -19500&&body.x<26500)c.fleet.tick({hero:{body}},dt);
 };
}
export function connectedWorld(name){
 const inCity=nycStarts.some(([n])=>n===name);
 const city=nycWorld(inCity?name:undefined,true);
 const p=elmWorld(inCity?undefined:name,city);
 p.nycPlan=city;
 Object.assign(city,{dx:DX,dz:DZ,local,streamTerrain:false,renderChild:true,ruinChanges:[]});
 sharedPhysics(p,city);
 p.districts.push(...city.districts.map(shift));
 p.sports.push(...city.sports.map(a=>({...shift(a),X:a.X+DX,Z:a.Z+DZ})));
 p.parkRoads.push(...city.parkRoads.map(r=>({...r,path:rings([r.path])[0]})));
 p.pickups.push(...city.pickups.map(([x,z])=>[x+DX,z+DZ]));
 p.boarding=city.boarding;p.metroRiders=city.metroRiders;
 if(inCity){
  const starts=city.plan.starts.map(([x,z,yaw])=>[x+DX,z+DZ,yaw]);
  p.name=name;p.spawn=shift(city.spawn);p.homes=city.homes.map(shift);
  p.plan={starts,startDistricts:[starts]};
 }
 return p;
}
