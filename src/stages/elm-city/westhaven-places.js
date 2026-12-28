import {connecticut,local} from '../sports/grounds.js';
import {addBlock} from '../../physics/colliders.js';
// Public POIs from mapped data. Match names to measured exterior footprints; never add entrances.
import { openGround } from '../world/plan.js';
import { whTile,inMilford } from './westhaven.js';
const park=new Set(['park','nature_reserve','pitch','playground','dog_park','garden','beach','information',
  'memorial','yes','historic','picnic_site','marina']);
const institutional=new Set(['school','college','university','fire_station','police','library','hospital','clinic',
  'place_of_worship','community_centre','social_facility']);
const commercial=new Set(['restaurant','fast_food','cafe','ice_cream','bar','pub','fuel','bank','pharmacy',
  'marketplace','food_court','cinema','car_wash','dentist','doctors','veterinary','hotel','motel']);
const cell=(x,z)=>Math.floor(x/64)+','+Math.floor(z/64);
function contains(r,x,z){
  let yes=false;
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
  }
  return yes;
}
function edgeNear(s,x,z){
  let best=null;
  for(const poly of s.polygons){
    const r=poly[0];
    for(let i=1;i<r.length;i++){
      const [a,b]=r[i-1],[c,d]=r[i],dx=c-a,dz=d-b,l=Math.hypot(dx,dz);
      if(l<.4)continue;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(l*l))),u=a+t*dx,v=b+t*dz,dist=Math.hypot(x-u,z-v);
      if(!best||dist<best.dist)best={a,b,c,d,dx,dz,l,dist,u,v};
    }
  }
  return best;
}
function nearestRoad(plan,x,z){
  let best=null;
  for(const r of plan.corridors.roads){
    if(r.minor||r.fast||r.t.highway==='service'||x<r.x0-120||x>r.x1+120||z<r.z0-120||z>r.z1+120)continue;
    for(let i=1;i<r.g.length;i++){
      const [a,b]=r.g[i-1],[c,d]=r.g[i],dx=c-a,dz=d-b,l=dx*dx+dz*dz;
      if(l<.01)continue;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/l)),u=a+t*dx,v=b+t*dz,dist=Math.hypot(x-u,z-v);
      if(!best||dist<best.dist)best={x:u,z:v,dist,width:r.width};
    }
  }
  return best;
}
export function mapWestHavenPlaces(plan){
  const wh=plan.geo.wh;if(!wh)return;
  // The mapped stadium POI can be on the fifty-yard line. Keep its record there
  // and place the free-standing sign and collider outside the playing area.
  const west=connecticut.filter(a=>a.name.startsWith('West Haven'));
  function onField(x,z){
    if(plan.unhSports?.clear(x,z))return true;
    if(plan.zolad){
      const [u,v]=local(plan.zolad,x,z);
      if(Math.abs(u)<56&&Math.abs(v)<32)return true;
    }
    return west.some(a=>{
      const [u,v]=local(a,x,z);
      return Math.abs(u)<a.w+5&&Math.abs(v)<a.d+5;
    });
  }
  const grid=new Map(),attached=new Map(),out=[],records=[],byId=new Map(plan.structures.map(s=>[s.id,s]));
  for(const s of plan.structures){
    for(const shape of s.shapes){
      if(shape.maxX< -9810||shape.minX> -980||shape.maxZ<490||shape.minZ>8310)continue;
      for(let x=Math.floor(shape.minX/64);x<=Math.floor(shape.maxX/64);x++)for(let z=Math.floor(shape.minZ/64);z<=
        Math.floor(shape.maxZ/64);z++){
        const k=x+','+z;if(!grid.has(k))grid.set(k,new Set());grid.get(k).add(s);
      }
    }
  }
  for(const [id,name,type,kind,x,z,building] of wh.places){
    const outdoor=park.has(kind)||type==='historic'||type==='leisure'&&kind!=='fitness_centre';
    let match=building?byId.get(building):null,best=match?0:Infinity;
    if(!outdoor&&!match)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const s of grid.get(cell(x+i*64,z+j*64))??[]){
      const inside=s.polygons.some(p=>contains(p[0],x,z)&&!p.slice(1).some(r=>contains(r,x,z)));
      const dist=inside?0:edgeNear(s,x,z)?.dist??Infinity;
      if(dist<best){best=dist;match=s;}
    }
    const item={id,name,type,kind,x,z};
    records.push(item);
    if(match&&best<=22){
      item.structure=match.id;
      if(!attached.has(match))attached.set(match,[]);
      attached.get(match).push(item);
      continue;
    }
    // Public park signs and unmatched storefront listings stay at/near their mapped POI.
    // Do not attribute a tenant to an unverified neighbouring footprint.
    const r=nearestRoad(plan,x,z);
    let placed=false;
    const attempts=onField(x,z)?177:57;
    for(let n=0;n<attempts&&!placed;n++){
      const angle=n*Math.PI/4,dist=n?Math.ceil(n/8)*3.8:0,u=x+Math.sin(angle)*dist,v=z+Math.cos(angle)*dist;
      if(onField(u,v)||inMilford(wh,u,v)||plan.corridors.inRoad(u,v)||!openGround(plan,u,v,.45))continue;
      const y=plan.colliders.land.heightAt(u,v);
      out.push({x:u,z:v,y:y+1.8,yaw:r?Math.atan2(r.x-u,r.z-v):0,width:Math.min(6,Math.max(2.8,name.length*.18)),
        height:1.05,names:[name],kind,outdoor:true});
      placed=true;
    }
  }
  for(const [s,items] of attached){
    const first=items[0],r=nearestRoad(plan,first.x,first.z);
    const edge=edgeNear(s,r?.x??first.x,r?.z??first.z);if(!edge)continue;
    const {a,b,c,d,dx,dz,l}=edge,cx=(a+c)/2,cz=(b+d)/2;
    let nx=dz/l,nz=-dx/l;
    if(s.polygons.some(p=>contains(p[0],cx+nx*.3,cz+nz*.3))){nx=-nx;nz=-nz;}
    const h=Math.min(1.35,Math.max(.6,(s.roof-s.base)*.22));
    const y=Math.min(s.roof-h*.6-.15,Math.max(s.base+1.9,Math.min(s.base+3.8,s.roof-h)));
    const names=[...new Set(items.map(p=>p.name))],kind=first.kind;
    // A tenant strip for shared plazas retains every documented name.
    const count=Math.ceil(names.length/3),slots=Math.min(count,Math.max(1,Math.floor(l/2.7)));
    for(let i=0;i<slots;i++){
      const list=names.slice(Math.floor(i*names.length/slots),Math.floor((i+1)*names.length/slots));
      const t=(i+.5)/slots,px=a+dx*t+nx*.13,pz=b+dz*t+nz*.13;
      const width=Math.max(.75,Math.min(l/slots-.26,Math.max(2.8,...list.map(n=>n.length*.17))));
      out.push({x:px,z:pz,y,yaw:Math.atan2(nx,nz),width,height:Math.min(h*1.8,h*Math.max(1,list.length*.6)),
        names:list,kind,host:s});
    }
    if(!s.arch.name)s.arch.name=names[0];s.whPlaces=items;
    if(!s.hospital&&!s.venue&&!s.unhRooms&&s.arch.family!=='industrial'){
      if(items.some(p=>p.kind==='school'))s.arch.family='school';
      else if(items.some(p=>p.type==='shop'||p.type==='office'||p.type==='craft'||
        commercial.has(p.kind)))s.arch.family='retail';
      else if(items.some(p=>institutional.has(p.kind)))s.arch.family='urban';
    }
  }
  plan.whPlaces=records;plan.whSigns=out;
  plan.destructibleFixtures??=[];
  for(const sign of out.filter(s=>s.outdoor)){
    const shape=addBlock(plan.colliders,{x:sign.x,z:sign.z,y0:sign.y-1.8,y1:sign.y+sign.height*.5,hx:sign.width*.5,
      hz:.12,yaw:sign.yaw});
    plan.destructibleFixtures.push({object:sign,shapes:[shape]});
  }
}
