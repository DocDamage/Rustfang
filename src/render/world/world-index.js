import {terrainCells} from './stream-cells.js';
import { indoorLight } from './exhibition-light.js';
import { indexPhotoRoofs } from './orthophoto.js';

// One spatial index per loaded map. Only the cameras and draw budget change between frames.
export function createWorldIndex(plan,quality,rooms){
  const CHUNK=plan.nyc?90:plan.rio?52:quality?.step===3&&(plan.sound||plan.vegas||plan.geo)?80:200;
  const groups=new Map();
  function groupAt(x,z){
    const i=Math.floor(x/CHUNK),j=Math.floor(z/CHUNK),key=i+','+j;
    if(!groups.has(key))groups.set(key,{key,x:i*CHUNK,z:j*CHUNK,w:CHUNK,l:CHUNK,
      structures:[],parts:[],trees:[],bridges:[],marks:[]});
    return groups.get(key);
  }
  const areas=[];
  rooms.length=0;
  if(plan.blocks){
    if(!plan.rio&&!plan.nyc)for(const [id,x,z] of plan.blocks.centers)(groupAt(x,z).indices??=[]).push(id);
  }
  if(!plan.blocks||plan.sound)for(const s of plan.structures){
    if(s.sound)continue;
    if(s.fuelRoof||s.unhSport)continue;
    if(s.venue)rooms.push(s.venue.light);
    if(s.unhRooms)for(const r of s.unhRooms)rooms.push(r.light);
    if(s.hospital)rooms.push(...s.hospital.lights);
    if(s.hall||s.church)rooms.push(indoorLight(s));
    const a=s.shapes[0];groupAt(a.cx,a.cz).structures.push(s);
  }
  for(const site of plan.upperPublic??[])(groupAt(site.x,site.z).upper??=[]).push(site);
  for(const a of plan.sports??[]){
    // The connected NYC child owns its field geometry in local metres.
    if(plan.nycPlan?.sports.some(b=>b.host&&b.host===a.host))continue;
    (groupAt(a.x,a.z).parks??=[]).push(a);
  }
  for(const a of plan.coast??[]){
    // The stands must stream with their seats and spectators, even on a short draw distance.
    const center=a.parkCenter??a;
    (groupAt(center.x,center.z).coast??=[]).push(a);
    if(a.kind==='pavilion'&&!a.ruin?.down){
      a.reviewLight={x0:a.x-a.w/2,x1:a.x+a.w/2,z0:a.z-a.d/2,z1:a.z+a.d/2,
        y0:a.y-.2,y1:a.y+5.5,yaw:a.yaw};
      rooms.push(a.reviewLight);
    }
  }
  for(const a of plan.whSigns??[])(groupAt(a.x,a.z).whSigns??=[]).push(a);
  for(const part of plan.parts)groupAt(part.piece.x,part.piece.z).parts.push(part);
  for(const t of plan.trees)groupAt(t.x,t.z).trees.push(t);
  for(const b of plan.bridgeWorks??[])groupAt(b.x,b.z).bridges.push(b);
  for(const m of plan.streetMarks??[])groupAt(m.x,m.z).marks.push(m);
  for(const p of plan.fairHaven?.poles??[])(groupAt(p.x,p.z).poles??=[]).push(p);
  for(const s of plan.fairHaven?.signs??[])(groupAt(s.x,s.z).signs??=[]).push(s);
  for(const o of plan.edgewood?.parts??[])(groupAt(o.x,o.z).edgewood??=[]).push(o);
  for(const s of plan.fuel??[])(groupAt(s.x,s.z).fuel??=[]).push(s);
  for(const s of plan.interstate?.signs??[])(groupAt(s.x,s.z).exits??=[]).push(s);
  if(plan.pearlHarbor)groupAt(plan.pearlHarbor.x,plan.pearlHarbor.z).qBridge=plan.pearlHarbor;
  for(const r of plan.crossings?.guards??[])(groupAt(r.x,r.z).guards??=[]).push(r);
  for(const s of plan.interstate?.sections??[])(groupAt(s.x,s.z).freeway??=[]).push(s);
  for(const s of plan.corridors?.spans??[])(groupAt(s.x,s.z).spans??=[]).push(s);
  for(const j of plan.corridors?.junctions??[])if(j.poles.length)(groupAt(j.x,j.z).junctions??=[]).push(j);
  for(const s of plan.guides??[])(groupAt(s.x,s.z).guides??=[]).push(s);
  if(plan.unhSports)groupAt(plan.unhSports.x,plan.unhSports.z).unhSports=plan.unhSports;
  if(plan.unhEntry)groupAt(plan.unhEntry.x,plan.unhEntry.z).unhEntry=plan.unhEntry;
  if(plan.flea)groupAt(plan.flea.x,plan.flea.z).flea=plan.flea;
  if(plan.sundial)groupAt(plan.sundial.x,plan.sundial.z).sundial=plan.sundial;
  if(plan.geo){
    if(plan.chapelPark)groupAt(plan.chapelPark.x,plan.chapelPark.z).chapelPark=plan.chapelPark;
    if(plan.riverPark)groupAt(plan.riverPark.x,plan.riverPark.z).riverPark=plan.riverPark;
    if(plan.green)groupAt(plan.green.x,plan.green.z).memorial=plan.green;
    const photos=new Map((plan.geo.ortho?.tiles??[]).map(t=>[t.x+','+t.z,t]));
    for(const {meta,bytes} of plan.geo.cover)areas.push({key:'t'+meta.x+','+meta.z,
      x:-3400+meta.x*800-(meta.x>=9?400:0),z:-2700+meta.z*800-(meta.z>=7?200:0),w:meta.width,l:meta.height,
      cover:{meta,bytes},
      photo:photos.get(meta.x+','+meta.z)});
    if(plan.northAreas)areas.push(...plan.northAreas);
    if(photos.size)indexPhotoRoofs(areas,plan.structures);
  }else{
    const b=plan.colliders.bounds;
    for(const w of plan.timberWorks??[])(groupAt(w.x,w.z).timberWorks??=[]).push(w);
    for(const {x,z,rx,rz} of plan.colliders.land.lakes??[]){
      for(let u=x-rx-12;u<x+rx+12+CHUNK;u+=CHUNK)
        for(let v=z-rz-12;v<z+rz+12+CHUNK;v+=CHUNK)groupAt(u,v);
    }
    if(!plan.renderChild&&!plan.streamTerrain)for(let x=b.minX;x<b.maxX;x+=250)for(let z=b.minZ;z<b.maxZ;z+=250)
      areas.push({key:'t'+x+','+z,x,z,w:Math.min(250,b.maxX-x),l:Math.min(250,b.maxZ-z)});
  }
  return {nearbyTerrain:terrainCells(areas),plan,groups,groupAt,CHUNK};
}

// At street level only stream interiors within sight of a door or a breach.
function roomInRange(r,eye,other,s){
  if(s?.here?.room===r)return true;
  const near=e=>{
    if(!e)return false;
    const [u,v]=r.camera.local(e.x,e.z);
    return Math.abs(u)<r.club.W+7 && v>-12 && v<2*r.club.D+7;
  };
  return near(eye)||near(other);
}
const distance=(eye,item)=>Math.hypot(Math.max(item.x-eye.x,0,eye.x-item.x-item.w),
  Math.max(item.z-eye.z,0,eye.z-item.z-item.l));

export function visibleGroups(index,eye,otherEye,world,reach,low,field,visibleAreas,resident){
  const {plan,groups,groupAt,CHUNK}=index;
  const detailReach=plan.nyc?155:plan.rio?36:plan.extensionTiles?150:260;
  // Both split-screen passes share one scene. Keep a tile while either driver can see it.
  const nearest=otherEye ? area=>Math.min(distance(eye,area),distance(otherEye,area)) : area=>distance(eye,area);
  const desired=new Map();
  for(const area of visibleAreas)if(nearest(area)<reach)desired.set(area.key,{area,terrain:true});
  // Query only nearby cells in the municipal index, including both split-screen players.
  let candidates=groups;
  if(plan.nyc||plan.rio||plan.sound||groups.size>120){
    candidates=new Map();
    for(const e of [eye,otherEye])if(e)
      for(let i=Math.floor((e.x-reach)/CHUNK);i<=Math.floor((e.x+reach)/CHUNK);i++)
        for(let j=Math.floor((e.z-reach)/CHUNK);j<=Math.floor((e.z+reach)/CHUNK);j++){
          const key=i+','+j;
          if(plan.sound||(!plan.nyc&&!plan.rio)){if(groups.has(key))candidates.set(key,groups.get(key));continue;}
          // Reuse the map's spatial index instead of allocating 948k render entries at startup.
          const {xs,zs,index}=plan.nyc??plan.rio,x=i*CHUNK,z=j*CHUNK;
          const group=groupAt(x,z);
          if(!group.indices){
            group.indices=[];
            for(let u=Math.floor(x/100);u<=Math.floor((x+CHUNK)/100);u++)
              for(let v=Math.floor(z/100);v<=Math.floor((z+CHUNK)/100);v++)
                for(const id of index.tiles.get(u*1000+v)??[]){
                  const prop=plan.nyc&&id>=xs.length?plan.nyc.furniture[id-xs.length]:null;
                  const X=prop?prop[0]:xs[id]/4,Z=prop?prop[1]:zs[id]/4;
                  if(Math.floor(X/100)===u&&Math.floor(Z/100)===v&&
                    Math.floor(X/CHUNK)===i&&Math.floor(Z/CHUNK)===j)group.indices.push(id);
                }
          }
          candidates.set(key,group);
        }
  }
  for(const [key,group] of candidates){
    const d=nearest(group);
    if(d<reach)desired.set(key,{area:group,terrain:false,detail:!field&&d<(low?Math.min(58,detailReach):detailReach)});
  }
  if(plan.night&&typeof document!=='undefined')for(const r of plan.night.rooms){
    const key='night:'+r.club.title;
    const area={x:r.x-18,z:r.z-18,w:36,l:36};
    if(nearest(area)>(resident.has(key)?64:52))continue;
    const host=plan.blocks.get(r.index);
    if(low&&!host.ruin?.stage&&!host.detailCuts?.length&&!roomInRange(r,eye,otherEye,world?.clubs))continue;
    if(!host.ruin?.down)desired.set(key,{area,night:r});
  }
  return {desired,nearest};
}
