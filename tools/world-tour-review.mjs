// Fixed camera positions for comparing the native streamed meshes and ink pass across revisions.
import { DefaultLoadingManager } from 'three';
import { createStage } from '../src/render/stage.js';
import { lightRooms } from '../src/render/ink/shared.js';
import { createWorldView } from '../src/render/world/world-view.js';
import { setWorldSky } from '../src/render/world/horizon.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { timberWorld } from '../src/stages/world/timber-world.js';
import { gildedWorld } from '../src/stages/world/gilded-world.js';

const views={
  poplar:[elmWorld,1479.45,11.41,-33,1487.6,9.27,-24.8,56],
  'poplar-north':[elmWorld,1383,15.4,-633,1368,14.3,-622,57],
  'river-park':[elmWorld,2119.5,3.85,116,2103.2,3.39,150,52],
  'grand-bridge':[elmWorld,2255,6.7,-30,2213,7.5,-51,54],
  'fair-library':[elmWorld,1723,14.3,-19,1738,13,-38,45],
  green:[elmWorld,-1000,18,92,-854,64,167,52],
  trinity:[elmWorld,-1033,25.5,183,-1001,20,212,60],
  harkness:[elmWorld,-1228,54,-87,-1175,42,-29,45],
  phelps:[elmWorld,-1109,25,26,-1072,15,32,55],
  sanctuary:[elmWorld,-952,13,-8.7,-931,11,4,63],
  beinecke:[elmWorld,-1045.9,19,-329.63,-1017,15.5,-277,35],
  books:[elmWorld,-1045,20,-325,-1029.7,16.5,-341,59],
  timberfall:[timberWorld,20,8,350,101,32,414,55],
  mill:[timberWorld,0,9,0,138,56,138,55],
  gilded:[gildedWorld,-410,155,-410,-475,160,-49,55],
};
const params=new URLSearchParams(location.search),name=params.get('view')??'green';
const status=document.querySelector('output');
async function inspect(){
  if(!Object.hasOwn(views,name))throw new Error('Pick a view from '+Object.keys(views).join(', '));
  const [factory,x,y,z,u,v,w,fov]=views[name],low=params.has('low');
  if(factory===elmWorld)await loadElmWorld();
  const plan=factory(),view=createWorldView(),stage=createStage(document.querySelector('canvas'));
  plan.spawn={...plan.spawn,x,z};
  const ready=new Promise((resolve,reject)=>{
    DefaultLoadingManager.onLoad=resolve;
    DefaultLoadingManager.onError=url=>reject(new Error('Could not load '+url));
    if(!plan.geo?.ortho)resolve();
  });
  view.show(plan);stage.scene.add(view.root);
  setWorldSky(stage.scene,plan.stage.theme);lightRooms(view.rooms);
  stage.quality.step=low?3:1;stage.renderer.shadowMap.enabled=!low;
  stage.renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    throw new Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join('\n'));
  };
  stage.camera.fov=fov;
  stage.camera.position.set(u,v,w);stage.camera.lookAt(x,y,z);
  function draw(){
    stage.resize();stage.page.samples=0;
    stage.renderer.setPixelRatio(1);stage.renderer.setSize(innerWidth,innerHeight,false);
    stage.follow(x,y,z);stage.draw();
  }
  await ready;
  draw();addEventListener('resize',draw);
  document.title=plan.name+' · '+name;
  status.remove();document.documentElement.dataset.ready='true';
}
inspect().catch(error=>{status.textContent=error.stack;console.error(error);});
