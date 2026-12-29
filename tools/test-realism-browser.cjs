// Run from the project root with Playwright, CHROMIUM_PATH and THREE_DIR pointing to Three r170.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

async function local(page){
  const root=path.resolve('.');
  await page.route('http://127.0.0.1:8783/**',route=>{
    const name=decodeURIComponent(new URL(route.request().url()).pathname);
    const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
    if(file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()){
      return route.fulfill({path:file});
    }
    return route.fulfill({status:404,body:'Missing'});
  });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',route=>{
    const file=route.request().url().split('three@0.170.0/')[1];
    return route.fulfill({path:path.resolve(process.env.THREE_DIR||'node_modules/three',file),
      contentType:'application/javascript'});
  });
  await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
}

async function scenes(){
  const g=window.__omGame.game,m=g.match,w=m.world;
  const {camera,renderer,page,scene}=g.stage;
  const {createCommand}=await import('/src/core/input/actions.js');
  const {stepWorld}=await import('/src/core/sim.js');
  const {forceForm}=await import('/src/modes/state.js');
  const {venue,GRAND_PRIX}=await import('/src/arena/venues.js');
  const {SHARED}=await import('/src/render/ink/shared.js');
  const {createWater}=await import('/src/render/city/water.js');
  const {treeMesh}=await import('/src/render/world/dressing.js');
  const {foliage,leafDepth}=await import('/src/render/world/foliage.js');
  const {Mesh}=await import('three');
  const options=g.input.options;
  const photos={};
  const photo=name=>{photos[name]=renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];};
  const quality=quality=>{
    Object.assign(options,{quality,resolution:1,blur:true,motion:'full',reducedMotion:false,flashes:true});
    g.stage.configure();
  };
  g.play();g.loop.stop();
  document.querySelector('#ui').style.display='none';
  quality('medium');
  m.go(venue(GRAND_PRIX,'Time trial'));
  await m.choose('hellblock',false);
  const hero=w.hero,b=hero.body,cmds=w.fighters.map(()=>createCommand());
  forceForm(hero,'car');
  Object.assign(b,{x:-153,y:0,z:199,vx:19,vy:0,vz:0,grounded:true,afloat:false});
  hero.yaw=Math.PI/2;
  Object.assign(w.air,{minutes:816,front:.21,water:0,soil:0});
  cmds[0].throttle=1;
  function advance(n=1){
    for(let i=0;i<n;i++)stepWorld(w,cmds);
    m.draw(1,n/60,n/60,false);
  }
  function aim(sign=1){
    camera.position.set(b.x-6.5*sign,b.y+2.35,b.z+3.3);
    camera.lookAt(b.x,b.y+.75,b.z);
    camera.updateMatrixWorld();
  }
  const gl=renderer.getContext();
  function vectors(){
    const target=page.target,{width,height}=target;
    renderer.setRenderTarget(target);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    const data=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    renderer.setRenderTarget(null);
    let moving=0,body=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i]!==200)continue;
      body++;
      if(Math.abs(data[i+2]-128)>2||Math.abs(data[i+3]-128)>2)moving++;
    }
    return {moving,body};
  }
  advance(12);advance(4);
  aim();g.stage.draw();
  camera.position.z+=.18;
  g.stage.draw();
  const pan=vectors();
  aim(-1);g.stage.draw();
  const cut=vectors();
  options.motion='reduced';
  camera.position.z+=.26;
  g.stage.draw();
  const calm=vectors();
  const blur=page.uniforms.uBlur.value;
  quality('ultra');
  aim();
  for(let i=0;i<7;i++)g.stage.draw();
  const probe=SHARED.probeStrength.value;
  const shadows=scene.children.filter(o=>o.isDirectionalLight&&o.castShadow).length;
  photo('day');
  const air=w.air,time=w.time,rain=air.rain;
  const induction=page.machines[0].road.body.material.userData.induction.value;
  air.rain=1;
  w.time=Math.PI/6.2;
  g.stage.atmosphere(w);
  const sweep=SHARED.bladeSweep.value;
  options.motion='reduced';
  g.stage.atmosphere(w);
  const parked=SHARED.bladeSweep.value;
  options.motion='full';
  air.rain=rain;
  w.time=time;
  g.stage.atmosphere(w);
  Object.assign(w.air,{minutes:92,water:3.5,front:.77});
  advance(2);aim();g.stage.draw();
  const headlights=SHARED.lampCount.value;
  photo('night');
  w.events.emit('blast',{x:b.x+1,y:b.y+1,z:b.z+2.6,size:4,id:'rocket',by:hero});
  advance(2);aim();g.stage.draw();
  const lights=SHARED.lampCount.value;
  photo('blast');
  forceForm(hero,'bot');
  for(let i=0;i<8;i++)advance(7);
  aim();camera.position.y+=1.6;camera.lookAt(b.x,b.y+1.8,b.z);g.stage.draw();
  photo('robot');
  const folded=page.machines[0].road.body.material.userData.induction.value;
  const oak={kind:'broadleaf',x:b.x+3,y:b.y,z:b.z+3,w:1.5,h:5};
  const tree=new Mesh(treeMesh([oak]),foliage);
  tree.castShadow=tree.receiveShadow=true;
  tree.customDepthMaterial=leafDepth;
  const water=createWater();
  water.position.set(b.x,b.y+.39,b.z);
  scene.add(water,tree);
  (w.rings??=[]).push({x:b.x,z:b.z,time:w.time-.46,strength:1});
  Object.assign(w.air,{minutes:890,water:1,front:.1});
  advance(2);
  const land=w.colliders.land;
  w.colliders.land={heightAt:()=>b.y,waterAt:()=>water.position.y};
  g.stage.atmosphere(w);
  aim();g.stage.draw();g.stage.draw();
  photo('water');
  camera.position.y=water.position.y-.24;
  g.stage.draw();
  const submerged=page.uniforms.uSubmerged.value;
  photo('submerged');
  w.colliders.land=land;
  g.stage.atmosphere(w);aim();
  scene.remove(water,tree);
  quality('low');
  const left=camera.clone(),right=camera.clone();
  for(const cam of [left,right]){cam.aspect*=.5;cam.updateProjectionMatrix();}
  right.position.set(b.x+4,b.y+2,b.z-4);
  right.lookAt(b.x,b.y+1,b.z);
  function half(){
    const w=gl.drawingBufferWidth>>1,h=gl.drawingBufferHeight;
    const a=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);
    return a;
  }
  g.stage.drawHalf(left,0);
  const first=half();
  g.stage.drawHalf(right,1);
  const second=half();
  const split=first.every((v,i)=>second[i]===v);
  photo('split');
  return {photos,pan,cut,calm,submerged,blur,probe,shadows,headlights,lights,split,
    induction,folded,sweep,parked,hdr:page.hdr,error:gl.getError()};
}

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-watchdog']});
  try{
    const page=await browser.newPage({viewport:{width:864,height:540}});
    const errors=[];
    const fail=s=>{if(errors.length<4){console.error(s.slice(0,1800));errors.push(s.slice(0,160));}};
    page.on('pageerror',e=>fail(e.message));
    page.on('console',m=>{if(/Shader Error|GL_INVALID|GL_FRAMEBUFFER|VALIDATE_STATUS/.test(m.text()))fail(m.text());});
    await local(page);
    await page.goto('http://127.0.0.1:8783/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    const {photos,...result}=await page.evaluate(scenes);
    console.log(result);
    for(const [name,picture] of Object.entries(photos)){
      const jpg=Buffer.from(picture,'base64');
      assert(jpg.length>3400,name);
      if(process.env.REALISM_CAPTURE){
        fs.mkdirSync(process.env.REALISM_CAPTURE,{recursive:true});
        fs.writeFileSync(path.join(process.env.REALISM_CAPTURE,name+'.jpg'),jpg);
      }
    }
    assert.deepEqual(errors,[]);
    assert.equal(result.error,0);
    assert(result.induction>0&&result.folded===0&&result.sweep>.99&&result.parked===0);
    assert(result.pan.moving>60&&result.cut.body>500&&result.calm.body>500);
    assert(!result.cut.moving&&!result.calm.moving&&!result.blur);
    assert(result.probe&&result.shadows===3&&result.headlights>=2&&result.lights>result.headlights);
    assert(result.split&&result.submerged>.2);
  }finally{await browser.close();}
}
module.exports={local};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
