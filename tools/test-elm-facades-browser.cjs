/* Local browser regression for Elm’s street massing, entry geometry, and shared material. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function test(){
  const {game}=window.__omGame,{match,stage}=game;
  const {elmWorld,loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
  const {buildingMesh}=await import('/src/render/world/architecture.js');
  const {streetFront,STREET}=await import('/src/render/world/street-facades.js');
  const {venue:arena}=await import('/src/arena/venues.js');
  const {Mesh,MeshLambertMaterial,DoubleSide,Raycaster,Vector3}=await import('three');
  game.loop.stop();
  await loadElmWorld();
  const elm=elmWorld('West Haven Beach');
  const {world}=match;
  const {placeFighter}=await import('/src/core/sim.js');
  const {spawnHeight}=await import('/src/physics/queries.js');
  async function enter(place,x,z){
    match.go(place);await match.choose('hellblock',false);
    game.play();game.loop.stop();
    if(x!==undefined){
      placeFighter(world,world.hero,x,spawnHeight(world.colliders,x,z),z,0);
      match.rig.snap(world.hero.body);
    }
    for(let i=0;i<36;i++)match.draw(1,1/60,1/60,false);
    stage.draw();
  }
  await enter(elm,-1462,4898);
  const hut=world.ruin.owners.find(o=>o.object.id===1197350)?.object;
  const named=world.place.structures.find(o=>o.venue||o.church||o.carillon);
  function geometry(object,street,compact=false){
    return buildingMesh([object],true,{street,compact});
  }
  function attributes(g){return [g.index,...Object.values(g.attributes)].map(a=>a.array);}
  function equal(g,h){
    const a=attributes(g),b=attributes(h);
    return a.every((v,i)=>v.length===b[i].length&&v.every((n,j)=>n===b[i][j]));
  }
  function coded(g,type){
    const uv=g.attributes.uv.array;
    let count=0;
    for(let i=1;i<uv.length;i+=2){
      const lane=Math.floor(uv[i]/STREET.lane);
      if(type===undefined?lane>=1:lane===type)count++;
    }
    return count;
  }
  if(!hut||!named)throw Error('Missing the street or authored Elm fixture');
  const source=geometry(hut,false),detail=geometry(hut,true),compact=geometry(hut,true,true);
  const again=geometry(hut,true),venue=geometry(named,true),oldVenue=geometry(named,false);
  const ring=hut.polygons[0][0],a=streetFront(hut),b=ring[ring.indexOf(a)+1];
  const d=new Vector3(b[1]-a[1],0,a[0]-b[0]).normalize();
  if(ring.slice(1).reduce((v,b,i)=>v+ring[i][0]*b[1]-b[0]*ring[i][1],0)<0)d.negate();
  const mat=new MeshLambertMaterial({side:DoubleSide});
  function entryClearance(g){
    const mesh=new Mesh(g,mat),p=g.attributes.position,uv=g.attributes.uv;
    const door=[];
    for(let i=0;i<p.count;i++){
      if(Math.floor(uv.getY(i)/STREET.lane)===STREET.door){
        door.push(new Vector3(p.getX(i),p.getY(i),p.getZ(i)));
      }
    }
    if(door.length!==4)return false;
    const target=door[0].clone().lerp(door[1],.5);target.y+=.11;
    const ray=new Raycaster(target.clone().addScaledVector(d,2),d.clone().negate());
    const [hit]=ray.intersectObject(mesh);
    return hit?Number((hit.distance-2).toFixed(5)):null;
  }
  const tall={...hut,roof:hut.base+10,shapes:hut.shapes.map(shape=>({...shape,roofProfile:null}))};
  tall.arch={...tall.arch,tags:{...tall.arch?.tags,'building:levels':2.5}};
  const fractional=geometry(tall,true);
  tall.arch.tags['building:levels']=3;
  const rounded=geometry(tall,true);
  const checks={authored:equal(venue,oldVenue),deterministic:equal(detail,again),
    roundedLevels:equal(fractional,rounded),
    triangles:[source,detail,compact].map(g=>g.index.count/3),lanes:[source,detail,compact].map(g=>coded(g)),
    doorDepth:[detail,compact].map(entryClearance)};
  for(const g of [source,detail,compact,again,venue,oldVenue,fractional,rounded])g.dispose();
  mat.dispose();
  function bundles(){
    const meshes=[];
    stage.scene.traverse(o=>{if(o.isMesh&&o.material?.userData?.worldStreet)meshes.push(o);});
    return meshes;
  }
  const coast=bundles(),material=coast[0]?.material;
  if(!material)throw Error('No Elm street material reached the scene');
  let disposed=0,culled=0;
  material.addEventListener('dispose',()=>disposed++);
  const map=material.map;
  map.addEventListener('dispose',()=>disposed++);
  for(const m of coast)m.geometry.addEventListener('dispose',()=>culled++);
  await enter(arena('Empty yard'));
  const archived=bundles().length===0;
  await enter(elm,-249,639);
  const downtown=bundles();
  return {...checks,oneMaterial:downtown.length>0&&downtown.every(m=>m.material===material),
    atlas:material.vertexColors&&map===material.map&&map.image.width>1&&material.side===DoubleSide,
    archived,disposed,culled,glError:stage.renderer.getContext().getError()};
}

(async()=>{
  const args=process.env.ELM_HARDWARE==='1'?['--enable-gpu','--force_high_performance_gpu']:[];
  if(args.length&&process.platform==='win32')args.push('--use-angle=d3d11');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args});
  try{
    const page=await browser.newPage({viewport:{width:800,height:450}});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{
      if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|context lost/i.test(m.text()))errors.push(m.text());
    });
    await page.route('**/*',r=>r.abort());
    await local(page);
    await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    const result=await page.evaluate(test);
    console.log(JSON.stringify(result,null,2));
    assert.deepEqual(errors,[]);
    assert(result.authored&&result.deterministic&&result.roundedLevels&&result.atlas);
    assert(result.lanes[0]===0&&result.lanes[1]>result.lanes[2]&&result.lanes[2]>0);
    assert(result.triangles[1]>result.triangles[2]);
    assert(result.doorDepth.every(d=>Number.isFinite(d)&&Math.abs(d)<.004),'No plinth may cover the doorway');
    assert(result.archived&&result.oneMaterial&&result.culled>0);
    assert.equal(result.disposed,0);
    assert.equal(result.glError,0);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
