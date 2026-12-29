// Opt in with PROFILE_HARDWARE=1. Use the same CHROMIUM_PATH and THREE_DIR as the six-driver profile.
// PROFILE_QUALITY, PROFILE_RESOLUTION, PROFILE_WIDTH, PROFILE_HEIGHT and PROFILE_FRAMES tune the run.
// PROFILE_CHECK_ROOFS=1 verifies roof removal, neighbor preservation, and restoration outside the timed windows.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function profile({quality,resolution,frames,checkRoofs}){
  const game=window.__omGame.game,match=game.match,world=match.world,stage=game.stage,{renderer}=stage;
  const gl=renderer.getContext();
  const {animationFrame,hardwareTimer}=await import('/tools/profile-gpu.mjs');
  const timer=hardwareTimer(gl);
  const {elmWorld,loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
  const {createRng}=await import('/src/core/rng.js');
  const {atmosphere}=await import('/src/physics/atmosphere.js');
  const {placeFighter,stepWorld}=await import('/src/core/sim.js');
  const {forceForm}=await import('/src/modes/state.js');
  const {createCommand}=await import('/src/core/input/actions.js');
  const {firstHit,spawnHeight}=await import('/src/physics/queries.js');
  const {scar}=await import('/src/city/scars.js');
  const {Camera,Mesh,PlaneGeometry,Raycaster,ShaderMaterial,Vector2,Vector3,WebGLRenderTarget}=await import('three');
  const seed=1337,dt=1/60,name='West Haven Beach';
  game.loop.stop();
  Object.assign(game.input.options,{quality,resolution,blur:false,motion:'full',comicPanels:false,localPlayers:1});
  stage.configure();
  await loadElmWorld();
  match.go(elmWorld(name));await match.choose('hellblock',false);
  game.play();game.loop.stop();
  world.time=0;world.tick=0;world.rng=createRng(seed);
  Object.assign(world.air,atmosphere(seed),{front:.99,water:3.4,minutes:850,soil:.8,temperature:15});

  // The seaward wall of this surveyed footprint has a clear, short approach from the street.
  const id=1197350,x=-1468.8915,z=4892.5895,nx=.641499837,nz=.767123171,launchSpeed=42;
  const owner=world.ruin.owners.find(o=>o.kind==='building'&&o.object.id===id);
  if(!owner||owner.down)throw Error(`West Haven footprint ${id} is unavailable`);
  const original=[...owner.shapes],set=world.colliders,hero=world.hero,b=hero.body;
  const startX=x+nx*6,startZ=z+nz*6,y=spawnHeight(set,x+nx*8,z+nz*8);
  const faceY=owner.box.y0+(owner.box.y1-owner.box.y0)*.76;
  forceForm(hero,'car');
  placeFighter(world,hero,startX,y,startZ,Math.atan2(-nx,-nz));
  match.rig.snap(b);
  const command=createCommand();
  const camera=stage.camera.clone(),aim=new Vector3(x,faceY-.9,z);
  camera.fov=49;camera.updateProjectionMatrix();
  camera.position.set(x+14*nx+6*nz,y+5.4,z+14*nz-6*nx);
  camera.lookAt(aim);camera.updateMatrixWorld();
  const from=camera.position.clone(),wall=new Vector3(x,faceY,z);
  const through=from.clone().lerp(wall,1.45),hit={};
  firstHit(set,from,through,hit);
  if(hit.group!==original[0].group)throw Error('The facade probe must hit the target before impact');
  const intactHit=hit.t;
  const expectedDepth=-wall.clone().applyMatrix4(camera.matrixWorldInverse).z;

  // Read a small patch of the depth buffer produced by the real stage draw, outside the timed window.
  const patch=9,probeTarget=new WebGLRenderTarget(patch,patch,{depthBuffer:false});
  const probeGeometry=new PlaneGeometry(2,2);
  const projected=wall.clone().project(camera);
  const probeMaterial=new ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{depthMap:{value:null},centerUv:{value:new Vector2(projected.x*.5+.5,projected.y*.5+.5)},
      clip:{value:new Vector2(camera.near,camera.far)},pixel:{value:new Vector2()}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D depthMap;uniform vec2 centerUv,clip,pixel;
      void main(){
        float d=texture2D(depthMap,centerUv+(gl_FragCoord.xy-${patch/2})*pixel).x;
        float meters=clip.x*clip.y/(clip.y-(clip.y-clip.x)*d);
        float value=floor(meters*10.);
        gl_FragColor=vec4(floor(value/256.)/255.,mod(value,256.)/255.,0.,1.);
      }`});
  const probe=new Mesh(probeGeometry,probeMaterial),flat=new Camera();
  probe.frustumCulled=false;
  function depthPatch(){
    const target=stage.page.target;
    probeMaterial.uniforms.depthMap.value=target.depthTexture;
    probeMaterial.uniforms.pixel.value.set(3/target.width,3/target.height);
    renderer.setRenderTarget(probeTarget);
    renderer.render(probe,flat);
    const bytes=new Uint8Array(patch*patch*4),depth=[];
    renderer.readRenderTargetPixels(probeTarget,0,0,patch,patch,bytes);
    renderer.setRenderTarget(null);
    for(let i=0;i<bytes.length;i+=4)depth.push((bytes[i]*256+bytes[i+1])*.1);
    return depth;
  }

  function photoRoof(building,only){
    const {cx,cz}=building.shapes[0],height=building.object.roof;
    const ray=new Raycaster(new Vector3(cx,height+4,cz),new Vector3(0,-1,0),0,5);
    const roofs=[];
    if(only)roofs.push(only);
    else stage.scene.traverseVisible(o=>{if(o.isMesh&&o.parent?.userData.refreshPhotoRoof)roofs.push(o);});
    return ray.intersectObjects(roofs,false).find(h=>Math.abs(h.point.y-height)<.4)?.object;
  }
  function startRoofCheck(){
    const roof=photoRoof(owner),terrain=roof?.parent,geo=roof?.geometry,texture=roof?.material.map;
    if(!roof)throw Error('Expected the intact orthophoto roof');
    const near=world.ruin.owners.find(o=>o!==owner&&o.kind==='building'&&o.object.roof&&
      Math.hypot(o.shapes[0].cx-x,o.shapes[0].cz-z)<60&&photoRoof(o,roof));
    if(!near)throw Error('Expected a living neighbor in the same roof batch');
    const counts={geometry:0,texture:0};
    geo.addEventListener('dispose',()=>counts.geometry++);
    texture.addEventListener('dispose',()=>counts.texture++);
    return {roof,near,geo,texture,terrainGeometry:terrain.geometry,counts};
  }

  let contact=null,first,start;
  const ruin=world.ruin,ram=ruin.ram;
  ruin.ram=function(fighter,wall,vx,vz){
    const target=ruin.byShape.get(wall.shape)===owner;
    const destroyed=ram(fighter,wall,vx,vz);
    if(target&&destroyed&&fighter===hero){
      contact={tick:world.tick,speed:wall.speed,removed:original.filter(shape=>set.list[shape.index]!==shape).length};
      first=world.debris.pieces[0];start=first?.body.position.clone();
    }
    return destroyed;
  };
  const before=[],active=[];
  let previous=0,lastRow;
  const center=new Vector3();
  async function frame(phase){
    const stamp=await animationFrame();
    if(document.hidden)throw Error('Profiling tab was hidden');
    if(lastRow)lastRow.rafMs=stamp-previous;
    const row={};
    lastRow=phase?row:null;
    previous=stamp;
    if(phase)timer.poll();
    const programs=renderer.info.programs.length;
    const start=performance.now();
    stepWorld(world,[command]);
    const ticked=performance.now();
    match.draw(1,dt,dt,false);
    const posed=performance.now();
    const query=phase?timer.begin():null;
    try{
      stage.follow(x,y,z,camera);stage.draw(null,camera);
    }finally{timer.end(query,row);}
    const end=performance.now(),pieces=world.debris.pieces;
    Object.assign(row,{tickMs:ticked-start,viewMs:posed-ticked,submitMs:end-posed,cpuMs:end-start,
      awake:pieces.filter(p=>p.body.sleepState!==2).length,rain:world.air.rain,
      programsAdded:renderer.info.programs.length-programs});
    center.set(b.x,b.y+1,b.z).project(camera);
    row.actorInFrame=match.view.group.visible&&Math.abs(center.x)<1&&Math.abs(center.y)<1&&Math.abs(center.z)<1;
    if(phase==='intact')before.push(row);
    if(phase==='burst'&&owner.down)active.push(row);
  }
  async function closeWindow(){
    const stamp=await animationFrame();
    lastRow.rafMs=stamp-previous;
    lastRow=null;
  }
  try{
    const warmup=45;
    for(let i=0;i<warmup;i++)await frame();
    for(let i=0;i<frames;i++)await frame('intact');
    if(owner.down||before.some(row=>row.awake)||!match.view.group.visible)throw Error('Invalid intact baseline');
    await closeWindow();
    const intact=depthPatch(),roofCheck=checkRoofs?startRoofCheck():null;
    b.vx=-nx*launchSpeed;b.vz=-nz*launchSpeed;command.throttle=1;
    for(let i=0;i<24&&!contact;i++)await frame('burst');
    if(!owner.down||!contact||contact.removed!==original.length)throw Error('Ram did not remove the original collider');
    // The burst window starts with the actual impact tick and the first collapsed render.
    command.throttle=0;command.brake=1;
    if(!start)throw Error('Collapse did not spawn physical debris');
    while(active.length<frames)await frame('burst');
    await closeWindow();
    const debrisTravel=first.body.position.distanceTo(start);
    const debris=stage.scene.children.find(o=>o.userData.physicalShards!==undefined);
    const debrisInstances=debris?.userData.physicalShards;
    if(!debris?.visible||!debrisInstances)throw Error('Physical debris did not reach the render scene');
    const burstDepth=depthPatch();
    await timer.finish();
    // Falling fragments can cross the probe during the timed burst. Check the vacated facade after they settle.
    for(let i=0;i<150;i++)stepWorld(world,[command]);
    await frame();
    const opened=depthPatch();
    firstHit(set,from,through,hit);
    const depthChanged=intact.filter((depth,i)=>Math.abs(depth-expectedDepth)<1.7&&opened[i]>depth+2).length;
    const error=gl.getError();
    if(error||gl.isContextLost())throw Error(`Depth probe failed (WebGL error ${error})`);
    const depthRange=depth=>[Math.min(...depth),depth.slice().sort((a,b)=>a-b)[depth.length>>1],Math.max(...depth)];
    let roofs;
    if(roofCheck){
      const {roof,near,geo,texture,terrainGeometry,counts}=roofCheck;
      const removed=!photoRoof(owner),neighborKept=!!photoRoof(near,roof),refreshed=roof.geometry!==geo;
      const reused=roof.parent.geometry===terrainGeometry&&roof.material.map===texture;
      const disposed=counts.geometry===1&&counts.texture===0;
      const roofGeometry=roof.geometry,shape=near.shapes[0];
      scar(world,shape.cx,(shape.minY+shape.maxY)*.5,shape.cz,.18,near.strength*.32,hero);
      for(let i=0;i<5;i++)await frame();
      const keptAfterScar=near.stage>0&&!near.down&&roof.geometry===roofGeometry&&!!photoRoof(near,roof);
      match.go(elmWorld(name));
      const restored=world.ruin.owners.find(o=>o.object.id===id&&o.kind==='building');
      placeFighter(world,hero,startX,y,startZ,Math.atan2(-nx,-nz));
      match.rig.snap(b);
      for(let i=0;i<80&&!photoRoof(restored);i++)await frame();
      const reloaded=!restored.down&&!!photoRoof(restored)&&
        restored.shapes.every(shape=>world.colliders.list[shape.index]===shape);
      roofs={removed,neighborKept,refreshed,reused,disposed,keptAfterScar,reloaded};
      if(Object.values(roofs).some(ok=>!ok))throw Error(JSON.stringify(roofs));
    }
    return {roofs,gpu:timer.gpu,name,id,seed,warmup,expectedDepth,depthChanged,depthSamples:intact.length,
      intactDepth:depthRange(intact),burstDepth:depthRange(burstDepth),openedDepth:depthRange(opened),
      intactHit,openedHit:hit.t,contact,debrisTravel,debrisInstances,rubble:owner.debris.length,
      output:[gl.drawingBufferWidth,gl.drawingBufferHeight],before,active};
  }finally{
    ruin.ram=ram;
    timer.dispose();probeTarget.dispose();probeGeometry.dispose();probeMaterial.dispose();
  }
}

function report(rows){
  const metrics={};
  for(const key of ['rafMs','tickMs','viewMs','submitMs','cpuMs','gpuMs']){
    const values=rows.map(row=>row[key]).filter(Number.isFinite).sort((a,b)=>a-b);
    assert.equal(values.length,rows.length,'All GPU timestamps must complete');
    const pick=p=>Number(values[Math.ceil(p*values.length)-1].toFixed(3));
    metrics[key]={median:pick(.5),p95:pick(.95),max:pick(1)};
  }
  return {frames:rows.length,metrics,gpuAboveBudget:rows.filter(row=>row.gpuMs>1000/60).length,
    actorInFrame:rows.filter(row=>row.actorInFrame).length,
    rainMin:Math.min(...rows.map(row=>row.rain)),awakeMin:Math.min(...rows.map(row=>row.awake)),
    awakeMax:Math.max(...rows.map(row=>row.awake))};
}

async function run(){
  if(process.env.PROFILE_HARDWARE!=='1')throw Error('Set PROFILE_HARDWARE=1 to run the hardware profile');
  const quality=process.env.PROFILE_QUALITY||'high',resolution=Number(process.env.PROFILE_RESOLUTION??1);
  const width=Number(process.env.PROFILE_WIDTH??960),height=Number(process.env.PROFILE_HEIGHT??540);
  const frames=Number(process.env.PROFILE_FRAMES??30);
  assert(['low','medium','high','ultra'].includes(quality),'Select a fixed quality tier');
  assert(resolution>=.5&&resolution<=1.5,'PROFILE_RESOLUTION must be from 0.5 to 1.5');
  assert(Number.isInteger(frames)&&frames>=12&&frames<=45,'PROFILE_FRAMES must be an integer from 12 to 45');
  assert(Number.isInteger(width)&&width>=320&&width<=3840&&Number.isInteger(height)&&height>=240&&height<=2160,
    'Profile viewport must be from 320 × 240 to 3840 × 2160');
  const angle=process.env.PROFILE_ANGLE||(process.platform==='win32'?'d3d11':null);
  const args=['--enable-gpu','--force_high_performance_gpu','--disable-gpu-watchdog'];
  if(angle)args.push(`--use-angle=${angle}`);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args});
  try{
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS|context lost|radius is NaN/i.test(msg.text())){
        errors.push(msg.text());
      }
    });
    await page.route('**/*',route=>route.abort());
    await local(page);
    await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    const checkRoofs=process.env.PROFILE_CHECK_ROOFS==='1';
    const {before,active,...result}=await page.evaluate(profile,{quality,resolution,frames,checkRoofs});
    assert.deepEqual(errors,[]);
    const {openedHit,intactHit,depthChanged,intactDepth,openedDepth,expectedDepth}=result;
    assert(openedHit>intactHit&&depthChanged>=35,JSON.stringify({
      openedHit,intactHit,depthChanged,intactDepth,openedDepth,expectedDepth,
    }));
    assert(result.debrisTravel>.1&&result.rubble>0,'Expected moving debris and persistent rubble');
    assert.equal(before.length,frames);assert.equal(active.length,frames);
    const intact=report(before),burst=report(active);
    assert(intact.actorInFrame===frames&&burst.actorInFrame===frames,'The actor must stay in the fixed camera');
    assert(intact.rainMin>.5&&burst.rainMin>.5&&burst.awakeMin>0,
      'Expected rain and active debris throughout the burst');
    console.log(JSON.stringify({...result,quality,resolution,blur:false,budgetMs:16.667,
      timing:'One fixed tick per callback. GPU timing encloses stage draws. Callback cadence is headless.',
      impact:active[0],intact,burst},null,2));
  }finally{await browser.close();}
}

run().catch(error=>{console.error(error);process.exitCode=1;});
