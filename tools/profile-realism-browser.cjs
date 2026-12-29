// Opt in with PROFILE_HARDWARE=1. Set CHROMIUM_PATH and THREE_DIR as for test-realism-browser.cjs.
// PROFILE_QUALITY, PROFILE_RESOLUTION, PROFILE_WIDTH, PROFILE_HEIGHT, PROFILE_WARMUP, PROFILE_FRAMES tune the run.
// PROFILE_SPLIT=1 draws two viewports. PROFILE_WET=1 runs the simulated wet weather. PROFILE_ARENA selects the venue.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {local}=require('./test-realism-browser.cjs');

async function profile(config){
  const g=window.__omGame.game,m=g.match,w=m.world,stage=g.stage,{renderer}=stage;
  const gl=renderer.getContext();
  const {hardwareTimer,animationFrame}=await import('/tools/profile-gpu.mjs');
  const timing=hardwareTimer(gl);
  const {createRng}=await import('/src/core/rng.js');
  const {atmosphere}=await import('/src/physics/atmosphere.js');
  const {rulesFor}=await import('/src/modes/catalog.js');
  const {Vector3}=await import('three');
  const dt=1/60,{arena,blur,frames,quality,resolution,seed,split,warmup,wet}=config;
  const options=g.input.options;
  g.loop.stop();
  m.skipWarmUp=true;
  Object.assign(options,{quality,resolution,blur,motion:'full',reducedMotion:false,comicPanels:false,localPlayers:1});
  stage.configure();
  const place=g.arenas.plan(arena);
  if(place.name!==arena)throw Error(`Expected venue ${arena}, got ${place.name}`);
  m.go(place);await m.choose('hellblock',false);
  w.tick=0;w.time=0;w.rng=createRng(seed);
  Object.assign(w.air,atmosphere(seed),{front:wet?.99:.25,water:wet?3.4:0});
  await m.fight(place,1,5,null,'hybrid',rulesFor('street-fight'));
  g.play();g.loop.stop();
  for(let i=0;i<180;i++)m.tick();
  m.draw(1,dt,dt,false);
  const eyes=[stage.camera.clone()];
  if(split)eyes.push(stage.camera.clone());
  const center=new Vector3(),delta=new Vector3();
  for(const {body:b} of w.fighters)center.add(delta.set(b.x,b.y+1,b.z));
  center.multiplyScalar(1/w.fighters.length);
  const span=Math.max(6,...w.fighters.map(({body:b})=>delta.set(b.x,b.y+1,b.z).distanceTo(center)));
  eyes.forEach((eye,i)=>{
    eye.aspect=stage.aspect/(split?2:1);eye.fov=52;eye.updateProjectionMatrix();
    eye.position.set((i?-1:1)*span*.62,span*.9,span*(split?2.55:1.8)).add(center);
    eye.lookAt(center);
  });
  const cast=()=>stage.page.machines.filter(v=>v.driverRig?.root.visible).map(v=>v.driverRig.root.userData.sculpt);
  const actors=cast();
  if(actors.length!==6||actors.some(id=>!id)||new Set(actors).size!==6){
    throw Error(`Expected six RF25 drivers: ${actors}`);
  }
  const inFrame=()=>eyes.map(eye=>stage.page.machines.filter(view=>{
    const root=view.driverRig?.root;
    if(!root?.visible)return false;
    delta.copy(root.position);delta.y+=1;delta.project(eye);
    return Math.abs(delta.x)<1&&Math.abs(delta.y)<1&&Math.abs(delta.z)<1;
  }).length);
  const snapshot=()=>w.fighters.map(f=>{
    const b=f.body;
    return [f.def.id,f.variant,f.form,f.alive,f.lives,f.state,f.driver?.index,f.armor,b.x,b.y,b.z,b.vx,b.vy,b.vz,f.yaw];
  });
  const trace=[],results=[];
  const reset=renderer.info.reset;
  let draws=0,triangles=0,collecting=false;
  renderer.info.reset=function(){
    if(collecting){draws+=this.render.calls;triangles+=this.render.triangles;}
    reset.call(this);
  };
  let stamp=0,missedQueries=0;
  const begin=snapshot();
  try{
    for(let frame=0;frame<warmup+frames;frame++){
      const now=await animationFrame();
      if(document.hidden)throw Error('Profiling tab was hidden. Keep the browser in the foreground.');
      const sample=frame>=warmup;
      if(results.length)results.at(-1).rafMs=now-stamp;
      const row={};
      stamp=now;
      if(sample)timing.poll();
      const start=performance.now();
      m.tick();
      const stepped=performance.now();
      m.aim(dt);m.draw(1,dt,dt,false);
      const posed=performance.now();
      renderer.info.reset();draws=0;triangles=0;collecting=true;
      const query=sample?timing.begin():null;
      try{
        for(const [i,eye] of eyes.entries()){
          stage.follow(center.x,center.y,center.z,eye);
          if(split)stage.drawHalf(eye,i);
          else stage.draw(null,eye);
        }
      }finally{
        timing.end(query,row);
      }
      renderer.info.reset();collecting=false;
      const submitted=performance.now();
      if(!sample)continue;
      if(!query)missedQueries++;
      Object.assign(row,{tickMs:stepped-start,viewMs:posed-stepped,submitMs:submitted-posed,cpuMs:submitted-start,
        draws,triangles,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries});
      results.push(row);
      trace.push({tick:w.tick,actors:cast(),fighters:snapshot(),inFrame:inFrame(),rain:w.air.rain,water:w.air.water});
    }
    results.at(-1).rafMs=(await animationFrame())-stamp;
    await timing.finish();
  }finally{
    renderer.info.reset=reset;
    timing.dispose();
  }
  return {gpu:timing.gpu,actors,begin,trace,results,missedQueries,actualBlur:stage.page.uniforms.uBlur.value>0,
    output:[gl.drawingBufferWidth,gl.drawingBufferHeight],rain:w.air.rain};
}

function integer(name,fallback,min,max){
  const n=Number(process.env[name]??fallback);
  assert(Number.isInteger(n)&&n>=min&&n<=max,`${name} must be an integer from ${min} to ${max}`);
  return n;
}

function summary(values){
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  assert(sorted.length,'No completed samples');
  const pick=p=>Number(sorted[Math.ceil(p*sorted.length)-1].toFixed(3));
  return {median:pick(.5),p95:pick(.95),max:pick(1)};
}

function report(run){
  const metrics={};
  for(const key of ['rafMs','tickMs','viewMs','submitMs','cpuMs','gpuMs','draws','triangles','textures','geometries']){
    metrics[key]=summary(run.results.map(row=>row[key]));
  }
  const budget=1000/60;
  const gpu=run.results.filter(row=>Number.isFinite(row.gpuMs));
  assert(gpu.length>=run.results.length*.8,`Only ${gpu.length} usable GPU samples`);
  return {metrics,actualBlur:run.actualBlur,frames:run.results.length,gpuSamples:gpu.length,
    missedQueries:run.missedQueries,rain:run.rain,overBudget:{
      callbacks:run.results.filter(row=>row.rafMs>budget+.5).length,
      cpu:run.results.filter(row=>row.cpuMs>budget).length,
      gpu:gpu.filter(row=>row.gpuMs>budget).length,
    }};
}

async function run(){
  if(process.env.PROFILE_HARDWARE!=='1')throw Error('Set PROFILE_HARDWARE=1 to run the hardware profile');
  const quality=process.env.PROFILE_QUALITY||'high',resolution=Number(process.env.PROFILE_RESOLUTION??1);
  assert(['low','medium','high','ultra'].includes(quality),'PROFILE_QUALITY must select a fixed quality tier');
  assert(resolution>=.5&&resolution<=1.5,'PROFILE_RESOLUTION must be between 0.5 and 1.5');
  const viewport={width:integer('PROFILE_WIDTH',1280,320,3840),height:integer('PROFILE_HEIGHT',720,240,2160)};
  const config={quality,resolution,arena:process.env.PROFILE_ARENA||'Empty yard',
    seed:integer('PROFILE_SEED',1337,0,2**32-1),
    split:process.env.PROFILE_SPLIT==='1',wet:process.env.PROFILE_WET==='1',warmup:integer('PROFILE_WARMUP',60,10,600),
    frames:integer('PROFILE_FRAMES',120,20,1200)};
  const angle=process.env.PROFILE_ANGLE||(process.platform==='win32'?'d3d11':null);
  const args=['--enable-gpu','--force_high_performance_gpu','--disable-gpu-watchdog'];
  if(angle)args.push(`--use-angle=${angle}`);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args});
  async function measure(blur){
    const page=await browser.newPage({viewport,deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS/.test(m.text()))errors.push(m.text());
    });
    try{
      await local(page);
      await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
      await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
      const result=await page.evaluate(profile,{...config,blur});
      assert.deepEqual(errors,[]);
      return result;
    }finally{await page.close();}
  }
  try{
    const off=await measure(false),on=await measure(true);
    assert.equal(off.gpu,on.gpu);
    assert.deepEqual(off.output,on.output);
    assert.deepEqual(off.actors,on.actors,'Profile rosters diverged');
    assert.deepEqual(off.begin,on.begin,'Profile starting states diverged');
    assert.deepEqual(off.trace,on.trace,'Profile replays diverged');
    assert.equal(off.actualBlur,false);
    assert.equal(on.actualBlur,quality!=='low');
    const torsoCounts=off.trace[0].inFrame.map((_,i)=>Math.min(...off.trace.map(row=>row.inFrame[i])));
    console.log(JSON.stringify({scene:'Street Fight',...config,viewport,camera:'fixed',gpu:off.gpu,
      minimumTorsoCentersInFrustum:torsoCounts,
      output:off.output,drivers:off.actors,matchedReplay:true,budgetMs:16.667,
      sampling:'One fixed 60 Hz simulation tick per animation callback. Cadence does not measure display presentation.',
      timing:'CPU timing and async GPU elapsed timing overlap. GPU samples include every stage draw for a frame.',
      blurOff:report(off),blurOn:report(on)},null,2));
  }finally{await browser.close();}
}

run().catch(error=>{console.error(error);process.exitCode=1;});
