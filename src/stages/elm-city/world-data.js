import {installCoco} from '../coco/park.js';
import {replace} from './region/kit.js';
import {installValley} from '../valley/install.js';
import {installSchools} from '../schools/install.js';
import {installParks,sportStarts} from '../sports/map.js';
import {loadRegion} from '../crossroads/relief.js';
import {joinHighways} from '../crossroads/join.js';
import {northExtension} from './region/north.js';
import {regionalLandmarks,regionStarts} from './region/index.js';
import { paintWestHavenBeaches,mapWestHavenShore } from './westhaven-shore.js';
import { mapWestHavenPlaces } from './westhaven-places.js';
import { loadWestHaven,whTile,whHeight,addWestHaven,inMilford } from './westhaven.js';
import { mapUpperPublic } from './upper-public.js';
import { mapCoast,addOuterDistricts } from './coast.js';
import { mapYaleHalls } from './yale-halls.js';
import { mapYaleYork } from './yale-york.js';
import { mapMedical } from './medical.js';
import { mapSatellites } from './yale-satellites.js';
import { mapRaphael } from './yale-raphael.js';
import { mapUnhSports } from './unh-sports.js';
import { mapVenues } from './rooms/venues.js';
import { loadSouth,addSouth } from './south.js';
import { mapAllingtown } from './allingtown.js';
import { mapUnhEntry } from './unh-entry.js';
import { mapUnhCore } from './unh-core.js';
import { mapFuel } from './fuel.js';
import { mapCorridors } from './corridors.js';
import { mapFlea } from './flea.js';
import { addYorkPassage } from './york-passage.js';
import { mapSundial } from './sundial.js';
import { mapEdgewood } from './edgewood.js';
import { neighborhoodStarts,clearStreets } from './neighborhoods.js';
import { addWest,loadWest } from './west.js';
import { addYork } from './york.js';
import { mapWooster } from './wooster.js';
import { mapChapelPark } from './chapel-park.js';
import { addFairLibrary } from './fair-library.js';
import { mapFairHaven,fairStarts } from './fair-haven.js';
import { mapRiverPark } from './river-park.js';
import { collegeStreet } from './college-street.js';
// Loads authoritative New Haven layers once, then supplies fresh simulation plans without network fetches.
import { mapGreen } from './green.js';
import { decodeTerrain, loadElmFile, loadElmBytes, openElmCity, terrainHeight } from './load.js';
import { addFootprint, addSite, createWorldPlan, setCombatSites } from '../world/plan.js';
import { addBlock } from '../../physics/colliders.js';
import { bridgeAt, prepareBridges } from './bridges.js';
import { annotateElm } from './identity.js';
import { bridgeStructures } from './bridge-structures.js';
import { addPublicHall, BEINECKE_ID } from './public-hall.js';
import { elmStreets } from './streetscape.js';
import { addChurchCrowns } from './crown.js';
import { addUnitedChurch, UNITED_ID } from './united-church.js';

let data=null;
export const elmReady=()=>Boolean(data);
export function setElmData(value) {
  const grids=new Map();
  for(const {meta,tile} of value.tiles)grids.set(meta.x+','+meta.z,decodeTerrain(tile.terrain));
  const covers=new Map();
  for(const c of value.cover)covers.set(c.meta.x+','+c.meta.z,c);
  const bridges=prepareBridges(value.bridgeProfiles);
  // Paint the supplemental, mapped bridge outlines into the runtime surface textures.
  for(const b of bridges)for(let z=Math.floor(b.minZ);z<b.maxZ;z++)for(let x=Math.floor(b.minX);x<b.maxX;x++){
    if(!bridgeAt([b],x+.5,z+.5)?.deck)continue;
    const c=covers.get(atTile(x,z)),col=Math.floor(x+3400-c.meta.x*800),row=Math.floor(z+2700-c.meta.z*800);
    if(col>=0&&row>=0&&col<c.meta.width&&row<c.meta.height)c.bytes[row*c.meta.width+col]=10;
  }
  data={...value,grids,covers,bridges};
}
export async function loadElmWorld(){
  const regionalData=loadRegion();
  const manifest=await openElmCity();
  const coverManifest=await loadElmFile('cover-manifest.json');
  const tiles=[],cover=[];
  for(let i=0;i<manifest.tiles.length;i+=8){
    tiles.push(...await Promise.all(manifest.tiles.slice(i,i+8).map(async meta=>
      ({meta,tile:await loadElmFile(meta.file)}))));
  }
  for(let i=0;i<coverManifest.tiles.length;i+=8){
    cover.push(...await Promise.all(coverManifest.tiles.slice(i,i+8).map(async meta=>
      ({meta,bytes:await loadElmBytes(meta.file)}))));
  }
  const dsm=await loadElmBytes(coverManifest.surfaceFile);
  const osm=await loadElmFile(manifest.osm.file);
  const canopy=await loadElmFile(coverManifest.canopy.file);
  const bridgeProfiles=await loadElmFile('bridge-profiles.json');
  const architecture=await loadElmFile('architecture.json.gz');
  const ortho=await loadElmFile('ortho-manifest.json');
  const [west,south,campus,medical]=await Promise.all([
    loadWest(),loadSouth(),loadSouth(true),loadElmFile('hospital-streets.json.gz')]);
  const [east,heights,interstate,north,point,wh]=await Promise.all([
    loadSouth(false,'shore'),loadSouth(false,'heights'),loadElmFile('interstate.json.gz'),
    loadSouth(false,'north'),loadSouth(false,'point'),loadWestHaven()]);
  paintWestHavenBeaches(wh);
  for(const part of [campus,south,west,east,heights,north,point,...wh.parts]){
    cover.push(...part.tiles);
    ortho.tiles.push(...part.manifest.photos);
    architecture.push(...part.architecture);
    canopy.push(...part.canopy);
  }
  setElmData({regionalData:await regionalData,manifest,coverManifest,tiles,cover,dsm,osm,canopy,bridgeProfiles,
    architecture,ortho,west,south,campus,medical,east,heights,interstate,north,point,wh});
}
function atTile(x,z){
  const wh=whTile(data?.wh,x,z);if(wh)return wh.meta.x+','+wh.meta.z;
  if(data?.north&&z< -2700&&x>=-2600&&x<600)return Math.floor((x+3400)/800)+',-1';
  if(data?.point&&z>6700&&x>=-200&&x<2200)return Math.floor((x+3400)/800)+',12';
  const left=data?.campus&&z>=500&&z<3500?-3:data?.west?-1:0;
  const u=x>3400&&data?.heights&&z<=2700?Math.min(10,9+Math.floor((x-3400)/800)):
    Math.max(left,Math.min(8,Math.floor((x+3400)/800)));
  const last=data?.east&&x>=-1000?11:data?.south&&x< -1000?9:6;
  const v=z>2700?Math.min(last,7+Math.floor((z-2700)/800)):Math.max(0,Math.min(6,Math.floor((z+2700)/800)));
  return u+','+v;
}
function legacyCovered(x,z){
  const col=x>=3400?9+Math.floor((x-3400)/800):Math.floor((x+3400)/800);
  const row=z>=2700?7+Math.floor((z-2700)/800):Math.floor((z+2700)/800);
  const t=data.covers.get(col+','+row)?.meta;
  if(!t)return false;
  const X=-3400+t.x*800-(t.x>=9?400:0),Z=-2700+t.z*800-(t.z>=7?200:0);
  return x>=X&&z>=Z&&x<=X+t.width&&z<=Z+t.height;
}
function sourceHeight(x,z){return whHeight(data.wh,x,z,legacyHeight,legacyCovered)??legacyHeight(x,z);}
function legacyHeight(x,z){
  if(data.north&&z< -2700&&x>=-2600&&x<=600){
    const t=Math.min(1,(-2700-z)/2);return data.north.base(x,z)*t+sourceHeight(x,-2700)*(1-t);
  }
  if(data.point&&z>6700&&x>=-200&&x<=2200){
    const t=Math.min(1,(z-6700)/2);return data.point.base(x,z)*t+sourceHeight(x,6700)*(1-t);
  }
  if(x>3400&&data.heights&&z<=2700){
    const y=data.heights.base(x,z);
    return x>=3402?y:y*(x-3400)*.5+sourceHeight(3400,z)*(3402-x)*.5;
  }
  if(z>2700&&(x> -1000||x===-1000&&z>5100)&&data.east){
    let y=data.east.base(x,z);
    if(x< -998&&z<=5100)y=y*(x+1000)*.5+data.south.base(-1000,z)*(-998-x)*.5;
    return z>=2702?y:y*(z-2700)*.5+sourceHeight(x,2700)*(2702-z)*.5;
  }
  if(x< -4200&&data.campus){
    const y=data.campus.base(x,z);
    if(x<=-4202)return y;
    const t=(x+4202)*.5;
    return y*(1-t)+sourceHeight(-4200,z)*t;
  }
  if(z>2700&&x<=-1000&&data.south){
    const y=data.south.base(x,z);
    if(z>=2702)return y;
    const t=(z-2700)*.5;
    return y*t+sourceHeight(x,2700)*(1-t);
  }
  if(x< -3400&&data.west)return data.west.base(x,z);
  const grid=data.grids.get(atTile(x,z));
  return grid?terrainHeight(grid,x,z):terrainHeight(data.grids.get(atTile(Math.min(3399,Math.max(-3399,x)),
    Math.min(2699,Math.max(-2699,z)))),x,z);
}
function coverAt(x,z){
  const c=data.covers.get(atTile(x,z));if(!c)return 0;
  const col=Math.floor(x+3400-c.meta.x*800+(c.meta.x>=9?400:0)),
    row=Math.floor(z+2700-c.meta.z*800+(c.meta.z>=7?200:0));
  return col>=0&&row>=0&&col<c.meta.width&&row<c.meta.height?c.bytes[row*c.meta.width+col]:0;
}
function bridgeHeight(x,z){
  const col=Math.max(0,Math.min(1699,Math.floor((x+3400)/4)));
  const row=Math.max(0,Math.min(1349,Math.floor((z+2700)/4)));
  const i=(row*1700+col)*2;
  const v=data.dsm[i]+256*data.dsm[i+1];
  return (v>32767?v-65536:v)/100;
}
function roofGround(x,z){
  if(whTile(data.wh,x,z))return sourceHeight(x,z);
  if(data.north&&z< -2700&&x>=-2600&&x<=600)return sourceHeight(x,z);
  if(z>2700&&data.south||x< -4200&&data.campus||x>3400&&data.heights)return sourceHeight(x,z);
  if(x< -3400&&data.west)return data.west.ground(x,z);
  const base=sourceHeight(x,z);
  const deck=bridgeAt(data.bridges,x,z);
  if(deck)return Math.max(base,deck.height);
  if(coverAt(x,z)!==10)return base;
  // The coarse DSM picks up steelwork just outside the surveyed deck and can raise the river into spikes.
  if(base<-.3&&data.bridges.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ))return base;
  return Math.max(base,bridgeHeight(x,z));
}
function center(feature){
  if(feature.position)return feature.position;
  const p=(feature.geometry??feature.members?.flatMap(m=>m.geometry)??[]).filter(Boolean);
  if(!p.length)return null;
  return p.reduce(([x,z],q)=>[x+q[0]/p.length,z+q[1]/p.length],[0,0]);
}
export function elmWorld(entry,city){
  if(!data)throw new Error('New Haven source layers have not loaded');
  const visualHeightAt=(x,z)=>bridgeAt(data.bridges,x,z)?.deck?sourceHeight(x,z):roofGround(x,z);
  const land={heightAt:roofGround,visualHeightAt,sourceHeight,coverAt,waterAt:(x,z)=>sourceHeight(x,z)<-.3?0:-Infinity};
  const limits={minX:data.wh?-9800:data.campus?-5800:data.west?-4200:-3400,maxX:data.heights?5000:3400,
    minZ:data.north?-3500:-2700,maxZ:data.wh?8300:data.point?7500:data.east?6700:data.south?5100:2700};
  const p=createWorldPlan('Elm City Armageddon','elm-city','elm',limits,land);
  p.geo=data;
  p.destructibleFixtures=[];
  const fixture=(build,get)=>{const before=new Set(p.colliders.list);build(p);const o=get(p);if(o){
    const shapes=p.colliders.list.filter(s=>!before.has(s));if(shapes.length)p.destructibleFixtures.push({object:o,
      shapes});
  }};
  for(const {tile} of data.tiles)for(const b of tile.buildings){
    if(b[0]===BEINECKE_ID)addPublicHall(p,b);
    else if(b[0]===UNITED_ID)addUnitedChurch(p,b);
    else if(!addYorkPassage(p,b)&&!addYork(p,b)&&!addFairLibrary(p,b)&&!collegeStreet(p,b))addFootprint(p,b);
  }
  if(data.west)addWest(p,data.west);
  if(data.south)addSouth(p,data.south);
  addOuterDistricts(p);
  if(data.wh&&data.north)northExtension(p);
  addWestHaven(p);
  annotateElm(p,data.architecture,data.osm);
  if(data.south){
    if(data.medical){
      mapMedical(p);
      mapYaleYork(p);
      mapSatellites(p);
      mapRaphael(p);
    }
    mapAllingtown(p);
    mapFuel(p);
    if(data.campus){
      fixture(mapUnhEntry,p=>p.unhEntry);
      mapUnhCore(p);
      fixture(mapUnhSports,p=>p.unhSports);
    }
    mapCorridors(p);
  }
  mapWooster(p);
  mapVenues(p);
  if(data.medical)mapYaleHalls(p);
  p.indoorRooms=[...p.venues,...(p.hospitalRooms??[]),...(p.unhRooms??[])];
  p.colliders.indoorRooms=p.indoorRooms;
  mapUpperPublic(p);
  addChurchCrowns(p);
  bridgeStructures(p);
  elmStreets(p);
  fixture(mapGreen,p=>p.green);
  fixture(mapRiverPark,p=>p.riverPark);
  fixture(mapChapelPark,p=>p.chapelPark);
  mapEdgewood(p);
  if(p.edgewood)fixture(mapSundial,p=>p.sundial);
  mapFairHaven(p);
  if(data.point)mapCoast(p);
  if(p.northAreas&&p.coast)regionalLandmarks(p);
  mapWestHavenShore(p);
  mapWestHavenPlaces(p);
  const inRoad=clearStreets(p);
  const lamps=new Set(['938,586','1006,602','910,630','970,682','982,718']);
  for(const [x,z,h] of data.canopy){
    if(p.regionClear?.(x,z))continue;
    if(data.wh&&whTile(data.wh,x,z)&&inMilford(data.wh,x,z))continue;
    if(p.indoorRooms.some(r=>{
      const range=Math.max(35,r.D+3,Math.abs(r.L),Math.abs(r.R))*1.5;
      if(Math.abs(x-r.x)>range||Math.abs(z-r.z)>range)return false;
      const [u,v]=r.local(x,z);
      if(r.occupies&&v>=0&&!r.occupies(u,v))return false;
      return u>=r.L&&u<=r.R&&v>-2&&v<r.D;
    }))continue;
    if(x< -3300&&(Math.hypot(x+3416,z-3257)<24||Math.hypot(x+3680.3,z-1468.5)<18))continue;
    if(data.campus&&x>=-3898&&x<=-3852&&z>=1873&&z<=1974)continue;
    if(p.unhSports?.clear(x,z)||p.raphael?.clear(x,z))continue;
    if(data.medical&&Math.hypot(x+1064.31,z+758.3)<9.2)continue;
    if(data.medical&&(x>=-1722&&x<=-1704&&z>467&&z<490||x>=-1802&&x<=-1752&&z>537&&z<565||
      x>=-1840&&x<=-1810&&z>468&&z<510))continue;
    if(p.interstate?.clear(x,z,Math.min(7.6,h*.35)))continue;
    if(p.corridors?.inRoad(x,z)||p.fuel?.some(s=>s.clear(x,z)))continue;
    if(inRoad(x,z)||p.edgewood?.clear(x,z))continue;
    if(x>=910&&x<=1006&&lamps.has(x+','+z))continue;
    // One lidar canopy return is the WWI memorial itself.
    if(p.green&&Math.hypot(x-p.green.x,z-p.green.z)<5.5)continue;
    const y=sourceHeight(x,z);
    if(y<.1||bridgeAt(data.bridges,x,z))continue;
    const shape=addBlock(p.colliders,{x,z,y0:y,y1:y+Math.min(5,h),hx:.35,hz:.35});
    p.trees.push({x,z,y,h,w:Math.min(5,h*.23),kind:'broadleaf',shape});
  }
  for(const a of p.regional??[])if(a.room)p.indoorRooms.push(a.room);
  if(data.south)fixture(mapFlea,p=>p.flea);
  const names=['New Haven Green','Cross Campus','Old Campus','Whalley Avenue','Dixwell Avenue',
    'Grand Avenue','Grand Avenue Bridge','Tomlinson Bridge','New Haven Union Station','Wooster Square'];
  for(const name of names){
    const features=data.osm.features.filter(f=>f.tags.name===name).map(center).filter(Boolean);
    if(!features.length)continue;
    const [x,z]=features.reduce(([a,b],q)=>[a+q[0]/features.length,b+q[1]/features.length],[0,0]);
    p.districts.push({name,x,z});
  }
  // Resources are placed at open public outdoor surfaces; no changes to the measured footprint locations.
  for(const d of p.districts)for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    addSite(p,d.x+Math.sin(a)*125,d.z+Math.cos(a)*125,i%3?'lamp':'bench');
  }
  setCombatSites(p,p.districts.map(d=>[d.x,d.z]));
  fairStarts(p,entry);
  neighborhoodStarts(p,entry);
  if(p.regional)regionStarts(p,entry);
  if(data.regionalData){
    // Replace the old Hillhouse footprint before the stream takes ownership of the structures array.
    replace(p,1215270);
    joinHighways(p,data.regionalData,entry,city);
    installParks(p,false);
    installSchools(p,entry);
    installValley(p,entry);
    installCoco(p,entry);
    sportStarts(p,entry);
  }
  return p;
}
