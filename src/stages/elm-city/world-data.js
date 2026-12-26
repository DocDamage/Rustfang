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
  const west=await loadWest();
  cover.push(...west.tiles);
  ortho.tiles.push(...west.manifest.photos);
  architecture.push(...west.architecture);
  canopy.push(...west.canopy);
  setElmData({manifest,coverManifest,tiles,cover,dsm,osm,canopy,bridgeProfiles,architecture,ortho,west});
}
const atTile=(x,z)=>Math.max(data?.west?-1:0,Math.min(8,Math.floor((x+3400)/800)))+','+
  Math.max(0,Math.min(6,Math.floor((z+2700)/800)));
function sourceHeight(x,z){
  if(x< -3400&&data.west)return data.west.base(x,z);
  return terrainHeight(data.grids.get(atTile(x,z)),x,z);
}
function coverAt(x,z){
  const c=data.covers.get(atTile(x,z)),col=Math.floor(x+3400-c.meta.x*800),row=Math.floor(z+2700-c.meta.z*800);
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
export function elmWorld(entry){
  if(!data)throw new Error('New Haven source layers have not loaded');
  const visualHeightAt=(x,z)=>bridgeAt(data.bridges,x,z)?.deck?sourceHeight(x,z):roofGround(x,z);
  const land={heightAt:roofGround,visualHeightAt,sourceHeight,coverAt,waterAt:(x,z)=>sourceHeight(x,z)<-.3?0:-Infinity};
  const limits={minX:data.west?-4200:-3400,maxX:3400,minZ:-2700,maxZ:2700};
  const p=createWorldPlan('Elm City Armageddon','elm-city','elm',limits,land);
  p.geo=data;
  for(const {tile} of data.tiles)for(const b of tile.buildings){
    if(b[0]===BEINECKE_ID)addPublicHall(p,b);
    else if(b[0]===UNITED_ID)addUnitedChurch(p,b);
    else if(!addYorkPassage(p,b)&&!addYork(p,b)&&!addFairLibrary(p,b)&&!collegeStreet(p,b))addFootprint(p,b);
  }
  if(data.west)addWest(p,data.west);
  annotateElm(p,data.architecture,data.osm);
  mapWooster(p);
  addChurchCrowns(p);
  bridgeStructures(p);
  elmStreets(p);
  mapGreen(p);
  mapRiverPark(p);
  mapChapelPark(p);
  mapEdgewood(p);
  if(p.edgewood)mapSundial(p);
  mapFairHaven(p);
  const inRoad=clearStreets(p);
  const lamps=new Set(['938,586','1006,602','910,630','970,682','982,718']);
  for(const [x,z,h] of data.canopy){
    if(inRoad(x,z)||p.edgewood?.clear(x,z))continue;
    if(x>=910&&x<=1006&&lamps.has(x+','+z))continue;
    // One lidar canopy return is the WWI memorial itself.
    if(p.green&&Math.hypot(x-p.green.x,z-p.green.z)<5.5)continue;
    const y=sourceHeight(x,z);
    if(y<.1||bridgeAt(data.bridges,x,z))continue;
    p.trees.push({x,z,y,h,w:Math.min(5,h*.23),kind:'broadleaf'});
    addBlock(p.colliders,{x,z,y0:y,y1:y+Math.min(5,h),hx:.35,hz:.35});
  }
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
  return p;
}
