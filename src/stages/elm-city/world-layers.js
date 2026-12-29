import {loadRegion} from '../crossroads/relief.js';
import { paintWestHavenBeaches } from './westhaven-shore.js';
import { loadWestHaven } from './westhaven.js';
import { loadSouth } from './south.js';
import { loadWest } from './west.js';
import { loadElmFile, loadElmBytes, openElmCity } from './load.js';

export async function readElmLayers(){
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
  return {regionalData:await regionalData,manifest,coverManifest,tiles,cover,dsm,osm,canopy,bridgeProfiles,
    architecture,ortho,west,south,campus,medical,east,heights,interstate,north,point,wh};
}
