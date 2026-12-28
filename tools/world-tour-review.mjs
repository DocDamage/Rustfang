import { vegasWorld as city } from '../src/stages/world/vegas.js';
import { loadVegas } from '../src/stages/vegas/map.js';
import { unhCameras } from './unh-cameras.mjs';
import { eastCameras } from './east-cameras.mjs';
import { yaleCameras } from './yale-cameras.mjs';
// Fixed camera positions for comparing the native streamed meshes and ink pass across revisions.
import { DefaultLoadingManager } from 'three';
import { createStage } from '../src/render/stage.js';
import { lightRooms } from '../src/render/ink/shared.js';
import { createWorldView } from '../src/render/world/world-view.js';
import { setWorldSky } from '../src/render/world/horizon.js';
import { loadElmWorld,elmWorld } from '../src/stages/elm-city/world-data.js';
import { timberWorld } from '../src/stages/world/timber-world.js';
import { gildedWorld } from '../src/stages/world/gilded-world.js';

// [eye across, eye height, eye depth, target across, height, depth, vertical field of view].
const inside={
  ...unhCameras,
  ...yaleCameras,
  'yale-upper-gallery':['yale-crossing',-11.0,6.4,18.7,-8,4.7,8,64],
  'unh-upper-gallery':['hazell',15.2,6.65,19,1.2,2,26,65],
  'toads-hall':['toads',.65,2.18,11.36,0,2.3,23,54],
  'yorkside-room':['yorkside',2.67,1.63,1.45,-.87,1.53,9.88,66],
  'sally-room':['sally',1.96,1.47,.74,1.95,1.36,6.6,65],
  'zeneli-room':['zeneli',1.5,1.59,1,1.95,1.48,7.37,68],
  'pepe-room':['pepe',1.98,1.58,.81,2.1,1.55,9.3,68],
  'spot-room':['spot',.23,1.57,.78,0,1.41,10.6,63],
};
import { neonCircuit as vegasWorld } from '../src/stages/world/neon-circuit.js';
const views={
  'vegas-boulevard':[city,-100,119,-130,-64,128,273,65],
  'vegas-downtown':[city,2440,76,-6468,2331,71,-6523,69],
  'vegas-palms':[city,4065,45,-2083,4108,57,-2040,58],
  'vegas-globe':[city,903,128,-961,895,118,-728,62],
  'vegas-arch':[city,-2171,116,-1456,-2173,115,-1492,55],
  'vegas-freeway':[vegasWorld,-780,10,1600,-779,6,2007,53],
  'vegas-strip':[vegasWorld,0,53,199,7,14,411,65],
  'vegas-lake':[vegasWorld,-120,28,200,-305,80,435,61],
  'vegas-pyramid':[vegasWorld,-125,48,2110,-4,20,2287,58],
  'vegas-fremont':[vegasWorld,-255,11,-7200,-112,4,-7201,70],
  'vegas-sphere':[vegasWorld,680,53,-949,553,23,-744,59],
  'vegas-wheel':[vegasWorld,414,75,-441,389,28,-241,59],
  'vegas-sign':[vegasWorld,-29,9,3500,-17,3,3532,48],
  'vegas-slots':[vegasWorld,174,5,-311,182,3,-277,68],
  'west-haven-beach':[elmWorld,-1780,3,5420,-1740,11,5340,56],
  'savin-rock':[elmWorld,-3477,6,5966,-3405,16,5890,54],
  'west-haven-park-street':[elmWorld,-2390,10,5273,-2260,16,5240,55],
  'west-shore-hills':[elmWorld,-5780,45,6510,-5818,51,6605,55],
  'west-haven-ocean-avenue':[elmWorld,-4675,5,7310,-4445,15,6985,55],
  'oyster-river-shore':[elmWorld,-5848,3,8087,-5922,27,7988,56],
  'boston-post-milford':[elmWorld,-8910,15,6370,-8840,24,6290,55],

  'newhallville':[elmWorld,-1701,18,-2800,-1699,27,-2730,55],
  'whalley':[elmWorld,-1970,14,-733,-2040,20,-760,55],
  'hillhouse':[elmWorld,-2072,27,-1464,-2145,32,-1395,55],
  'lighthouse-point':[elmWorld,940,12,6645,875,32,6538,55],
  'carousel-pavilion':[elmWorld,971,4.8,6681,976,4.3,6659,67],
  'fort-nathan-hale':[elmWorld,895,5,4400,1008,26,4315,54],
  'black-rock-fort':[elmWorld,757,5,4242,774,13,4262,52],
  'pardee-seawall':[elmWorld,1550,4,4990,1595,11,5040,58],

  "q-bridge":[elmWorld,848,23,1074,1035,104,886,52],
  "q-north":[elmWorld,880,30,1131,743,26.6,983,59],
  "mixmaster":[elmWorld,30,8,930,260,232,1150,62],
  "long-wharf-95":[elmWorld,-796,5,2168,-568,108,2386,58],
  "campbell-exit":[elmWorld,-3786,26,3190,-3963,31,3287,49],
  "i95-grasso":[elmWorld,-1960,13,2788,-2179,74,2928,55],
  "port-ramp":[elmWorld,1256,12,1872,1424,102,1699,53],
  ...eastCameras(elmWorld),
  'ynhh-main':[elmWorld,-1713,19,478,-1692.8,15,503,45],
  'ynhh-er':[elmWorld,-1769,18,543,-1779,15,569,50],
  'ynhh-kids':[elmWorld,-1833,20,485,-1858,15.6,495,56],
  'ynhh-smilow':[elmWorld,-1788,21,432,-1818,15.8,421,48],
  'ynhh-cedar':[elmWorld,-1650,15,552,-1637,13,582,53],
  'saint-raphael':[elmWorld,-2383.78,18.1,-240.89,-2371.29,16.34,-265.34,61],
  'raphael-er':[elmWorld,-2280.08,16.9,-137.02,-2248.89,16.35,-150.7,53],
  'adams':[elmWorld,-2482.56,32,-175.32,-2508.21,18,-127.65,58],
  'yale-health':[elmWorld,-1064.31,15.63,-758.3,-1055.12,13.42,-739.64,55],
  'howard':[elmWorld,-1778.32,16.42,693.8,-1763.72,14.17,687.65,54],
  'grimes':[elmWorld,-2153,18,-171,-2148,16.48,-199,44],
  'cmhc':[elmWorld,-1844,16.4,391,-1823,15.7,402,42],
  'temple-garage':[elmWorld,-1123,11,494,-1161,9,473,52],
  'unh-stadium':[elmWorld,-4400.3,43.5,1413.3,-4351,76,1354,66],
  'unh-north':[elmWorld,-4300,41,1350,-4310,218,1588,57],
  'unh-tennis':[elmWorld,-4113,43,1304,-4150,70,1295,58],
  'grasso-south':[elmWorld,-1691,5.5,2646,-1692,4.19,2619,46],
  'unh-gate':[elmWorld,-3957.91,35.54,1827.74,-3954.32,35.82,1820.72,42],
  'unh-drive':[elmWorld,-3949.38,35.22,1828.72,-3947.63,37.53,1807.38,52],
  'unh-maxcy':[elmWorld,-3901.65,37.75,1918.64,-3856.82,46.4,1921.55,61],
  'unh-zolad':[elmWorld,-4176.11,34.91,2050.53,-4213.85,104.76,1980.38,52],
  'temple-medical':[elmWorld,-1238.86,18.13,547.6,-1246.53,8.31,586.48,51],
  'liberty-hospital':[elmWorld,-1500.7,15.83,782.68,-1485.89,13.04,779.01,47],
  'long-wharf':[elmWorld,-1230.7,13.71,2105.9,-1194.41,6.79,2109.42,51],
  'sargent-primary':[elmWorld,-639.2,7.78,1748.64,-660.49,5.229,1742.74,50],
  'unh-aerial':[elmWorld,-3933,32,1927,-3822,151,1701,52],
  'campbell-dana':[elmWorld,-3561.8,17,2694,-3571,16.5,2663,54],
  'campbell-alling':[elmWorld,-3618.7,17.2,2490,-3626,17.3,2463,52],
  pharmacy:[elmWorld,-3418,12.63,3257.39,-3414,12.07,3243.1,46],
  'campbell-plaza':[elmWorld,-3391,11.7,3234.7,-3391.1,10.33,3220.2,47],
  allingtown:[elmWorld,-3678.5,11.76,1471.4,-3669.1,10.74,1480.49,60],
  'grasso-rail':[elmWorld,-2063,13.2,2162,-2029,15.2,2201,58],
  'exit-44':[elmWorld,-1656.6,5.55,2738,-1666,4.3,2699,56],
  'first-avenue':[elmWorld,-3250,8.65,2552,-3269,9,2537,54],
  'boston-post':[elmWorld,-3031,5,1256,-2981,5.4,1249,51],
  'flea-market':[elmWorld,-2542,4.26,1791.48,-2533.48,4.48,1779.6,49],
  'market-gate':[elmWorld,-2516.25,4.26,1737.25,-2503.51,5.14,1746.8,45],
  'grasso-fuel':[elmWorld,-2828,5.8,1325,-2817,7,1300,61],
  'kimberly-mobil':[elmWorld,-1823.5,6.5,2475,-1803,6.3,2498,52],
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
const storefronts={
  'stowes-seafood':"Stowe's Seafood",'turks-seafood':"Turk's Seafood Restaurant",
  'savin-rock-plaza':'Savin Rock Plaza','riva-shoreline':'Riva Bar & Restaurant',
  'oyster-river-businesses':'Dive Bar & Restaurant',
    'benham-hill-neighborhood':'West Shore Fire Department Benham Hill Station',
  'west-shore-neighborhood':'West Shore Fire Department Headquarters',
};
function storeCamera(plan,name){
  const s=plan.whSigns?.find(s=>s.names.includes(storefronts[name]));
  if(!s)throw Error('Mapped sign not available: '+name);
  const dx=Math.sin(s.yaw),dz=Math.cos(s.yaw),dist=Math.min(28,Math.max(14,s.width*3.4));
  const x=s.x+dx*dist+dz*dist*.22,z=s.z+dz*dist-dx*dist*.22;
  return [s.x,s.y,s.z,x,Math.max(s.y+1.1,plan.colliders.land.heightAt(x,z)+3.4),z,53];
}
const params=new URLSearchParams(location.search),name=params.get('view')??'green';
const status=document.querySelector('output');
async function inspect(){
  const room=inside[name];
  if(!room&&!Object.hasOwn(views,name)&&!Object.hasOwn(storefronts,name))throw new Error('Unknown review camera');
  const [factory,...viewpoint]=room||storefronts[name]?[elmWorld]:views[name],low=params.has('low');
  if(factory===elmWorld)await loadElmWorld();
  if(factory===city)await loadVegas();
  const plan=factory(),view=createWorldView(),stage=createStage(document.querySelector('canvas'));
  if(storefronts[name])viewpoint.push(...storeCamera(plan,name));
  if(room){
    const [id,a,b,c,i,j,k,angle]=room,r=plan.indoorRooms.find(r=>r.id===id);
    viewpoint.push(...r.point(i,j,k),...r.point(a,b,c),angle);
  }
  const [x,y,z,u,v,w,fov]=viewpoint;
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
  window.__worldTourReview={
    plan,stage,view,
    async move(name){
      const room=inside[name],spec=views[name];
      if(!room&&!storefronts[name]&&(!spec||spec[0]!==factory))throw Error('Camera on different map: '+name);
      const next=storefronts[name]?storeCamera(plan,name):room?(()=>{const [id,a,b,c,i,j,k,angle]=room,r=
        plan.indoorRooms.find(r=>r.id===id);return [...r.point(i,j,k),...r.point(a,b,c),angle];})():spec.slice(1);
      const [x,y,z,u,v,w,fov]=next;
      stage.camera.fov=fov;stage.camera.position.set(u,v,w);stage.camera.lookAt(x,y,z);
        stage.camera.updateProjectionMatrix();
      let pending=false;let done;const loaded=new Promise(resolve=>{done=resolve;DefaultLoadingManager.onStart=()=>
        {pending=true;};DefaultLoadingManager.onLoad=resolve;});
      view.update({x:u,y:v,z:w},[],0,0,-1,null,true);
      if(!pending)done();
      // TextureLoader queues synchronously, so wait for the manager if any texture was requested.
      await Promise.race([loaded,new Promise((_,reject)=>setTimeout(()=>reject(Error('Review textures timed out: '+
        name)),25000))]);
      stage.resize();stage.page.samples=0;stage.renderer.setPixelRatio(1);stage.renderer.setSize(innerWidth,
        innerHeight,false);
      lightRooms(view.rooms);stage.follow(x,y,z);stage.draw();
      document.title=plan.name+' · '+name;
    }
  };
}
inspect().catch(error=>{status.textContent=error.stack;console.error(error);});
