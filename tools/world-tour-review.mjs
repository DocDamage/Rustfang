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
  chapel:[elmWorld,1001,4.9,710,988,5.5,733,56],
  'chapel-field':[elmWorld,945,5,666,1118,117,832,52],
  'chapel-diamond':[elmWorld,984,3.4,603,965,8.3,632,54],
  'chapel-river':[elmWorld,886,4.2,746,870,6.6,705,57],
  'chapel-memorial':[elmWorld,881,4.4,611.5,874.8,4.34,608.1,39],
  pepe:[elmWorld,-178.8,9.65,637,-190,7.89,646.8,44],
  zeneli:[elmWorld,-127.1,8.27,655.55,-120.65,7.47,646.8,36],
  sally:[elmWorld,-439.6,8.15,624.4,-432,7.6,631,40],
  spot:[elmWorld,-201.24,7.3,609,-194,7.2,619,44],
  toads:[elmWorld,-1234.8,18.5,-318.4,-1223.9,16.2,-306.7,52],
  'air-rights':[elmWorld,-1596.3,16.54,349.32,-1585,10.63,329.48,58],
  'garage-interior':[elmWorld,-1612,12.32,379.41,-1625,10.43,402.99,61],
  skywalk:[elmWorld,-1733,19,564,-1759,15.6,575,54],
  yorkside:[elmWorld,-1245.8,16.95,-299.7,-1236.33,15.75,-298.68,47],
  coogan:[elmWorld,-3503.7,6.4,-1648.9,-3498.7,4.4,-1628.7,47],
  edgewood:[elmWorld,-3488.5,4.5,-1625,-3463,7.8,-1602,56],
  courts:[elmWorld,-3627,4,-1733,-3581,28,-1704,54],
  gazebo:[elmWorld,-3652,5,-1822,-3639,5,-1815,54],
  hoops:[elmWorld,-3601,4.6,-1822,-3616,6.7,-1827,57],
  pitches:[elmWorld,-3573,3,-799,-3637,20,-809,53],
  pond:[elmWorld,-3342,3,-620,-3378,5,-662,57],
  footbridge:[elmWorld,-3532,1.8,-1301,-3535,4.35,-1286,56],
  sundial:[elmWorld,-3140.1,13.6,-591.8,-3128.4,13.6,-585.8,40],
  playground:[elmWorld,-3134.5,15,-665.6,-3121.5,15.3,-653,47],
  'edgewood-bridge':[elmWorld,-3505,4,-899,-3505,4.58,-935,54],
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
