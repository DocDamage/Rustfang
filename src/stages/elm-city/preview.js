// Read-only visual verification of the real geographic master, independent of the small arena simulation.
import {
  AmbientLight, Color, DirectionalLight, DoubleSide, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshLambertMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildElmTile } from './geometry.js';
import { makeContext } from './context.js';
import { decodeTerrain, loadElmFile, openElmCity, terrainHeight } from './load.js';

const status=document.querySelector('#status');
const scene=new Scene();
scene.background=new Color(0x293c46);
const renderer=new WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
document.body.append(renderer.domElement);
const camera=new PerspectiveCamera(55,innerWidth/innerHeight,2,24000);
camera.position.set(-1150,2800,2300);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(0,0,0);
controls.maxDistance=12000;
controls.minDistance=25;
controls.maxPolarAngle=Math.PI*.49;
controls.update();
const light=new DirectionalLight(0xffe9c6,2.5);
light.position.set(-4000,6000,-3000);
scene.add(light,new AmbientLight(0xbcd6e4,1.6));
const root=new Group();
scene.add(root);
const terrainMat=new MeshLambertMaterial({color:0x73877c});
const buildings=new MeshLambertMaterial({color:0xcac0a9,side:DoubleSide});
const roads=new LineBasicMaterial({color:0x373f43});
const missed=new LineBasicMaterial({color:0x7f5360});

function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
}
resize();
addEventListener('resize',resize);
renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);});

async function load(){
  const manifest=await openElmCity();
  const grids=new Map(), tiles=[];
  for(let i=0;i<manifest.tiles.length;i+=8){
    const batch=await Promise.all(manifest.tiles.slice(i,i+8).map(async meta=>{
      const tile=await loadElmFile(meta.file);
      const grid=decodeTerrain(tile.terrain);
      grids.set(meta.x+','+meta.z,grid);
      return {meta,tile,grid};
    }));
    tiles.push(...batch);
    status.textContent='Loaded '+tiles.length+' / '+manifest.tiles.length+' geographic tiles';
  }
  const heightAt=(x,z)=>{
    const c=Math.max(0,Math.min(8,Math.floor((x+3400)/800)));
    const r=Math.max(0,Math.min(6,Math.floor((z+2700)/800)));
    return terrainHeight(grids.get(c+','+r),x,z);
  };
  for(const {tile,grid} of tiles){
    const g=buildElmTile(tile,grid,2,heightAt);
    root.add(new Mesh(g.terrain,terrainMat),new Mesh(g.buildings,buildings),
      new LineSegments(g.roads,roads),new LineSegments(g.unmeasured,missed));
  }
  const context=await loadElmFile(manifest.osm.file);
  root.add(makeContext(context,heightAt,manifest.osm.requiredNames));
  status.textContent=manifest.buildingCount.toLocaleString()+' footprints · '+
    manifest.measuredRoofCount.toLocaleString()+' measured roof estimates · '+
    manifest.roadCount.toLocaleString()+' official road features. Not a finished combat map.';
}
load().catch(error=>{status.textContent=error.message;console.error(error);});
