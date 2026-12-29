const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--no-sandbox','--disable-gpu-watchdog','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:process.env.SHOWROOM?960:640,height:process.env.SHOWROOM?600:360}});
  if(process.env.SCULPT_PHOTOS)await page.setViewportSize({width:768,height:768});
  if(process.env.CLIP_ID){
    await page.setViewportSize({width:448,height:448});
    await page.exposeFunction('saveMotionFrame',(n,data)=>{
      const filename=process.env.CLIP_ID+'-frame'+String(n).padStart(3,'0')+'.jpg';
      require('node:fs').writeFileSync(path.join(process.env.CAPTURE,filename),Buffer.from(data,'base64'));
    });
  }
  page.setDefaultTimeout(180000);
  const errors=[];
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.log(m.text().slice(0,400))});
  page.on('console',m=>{if(/Shader Error|Driver unavailable|Driver sculpt fallback/.test(m.text()))errors.push(m.text())});
  const capture=async name=>page.screenshot({path:path.join(process.env.CAPTURE,name+'.jpg'),quality:91});
  if(process.env.SHOWROOM){
   await page.goto('file://'+process.env.SHOWROOM+'/index.html#sawtooth/driver?alt=1');
   await page.waitForFunction(()=>document.querySelector('#loading').hidden);
   assert.equal(await page.locator('h1').textContent(),'Vivi Gnash');
   await page.waitForFunction(()=>document.querySelectorAll('button[data-appearance] img[src^="data:"]').length===50);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
   const live=()=>page.evaluate(()=>!document.querySelector('#machine').getContext('webgl2').isContextLost());
   assert.ok(await live());
   await capture('driver-showroom');
   await page.getByRole('button',{name:/Reef breach/i}).first().click();
   await page.waitForFunction(()=>document.querySelector('#current').textContent==='Reef breach');
   for(let i=1;i<=6;i++){await page.keyboard.press('t');assert.equal(await page.locator('#flip span').textContent(),(i%6+1)+' / 6')}
   assert.deepEqual(errors,[]);
   await page.click('#driver');
   await page.waitForFunction(()=>document.querySelector('h1').textContent==='Reef Ripper');
   assert.ok(await live());assert.deepEqual(errors,[]);
   await page.click('#driver');
   await page.waitForFunction(()=>document.querySelector('h1').textContent==='Vivi Gnash');
   const entries=await page.locator('button[data-appearance]').evaluateAll(nodes=>
     nodes.map(n=>[n.dataset.appearance,n.title.split(' / ')[0]]));
   assert.equal(entries.length,50);
   for(const [key,name] of entries){
     await page.click('[data-appearance="'+key+'"]');
     await page.waitForFunction(name=>document.querySelector('#loading').hidden&&
       document.querySelector('h1').textContent===name,name);
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
     assert.ok(await live());assert.deepEqual(errors,[]);
     if(key==='skidrift'||key==='sawtooth')await capture(key+'-showroom');
     console.log('PASS viewer',key);
   }
   console.log('PASS packaged driver viewer including all 50 driver appearances');return;
  }
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({
   path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
  await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
  await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
  await page.goto(process.env.GAME_URL+'/?hook&smallArenaTest&arena=Empty%20yard',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__omGame?.game);
  const modes=await page.evaluate(async()=>{
   const g=__omGame.game;g.loop.stop();g.match.skipWarmUp=true;g.match.world.rng.next=()=>.999;
   return (await import('/src/modes/catalog.js')).MODES.filter(r=>r.foot).map(r=>r.id);
  });
  if(process.env.DRIVER_MATRIX){
   const ids=await page.evaluate(async()=>(await import('/src/config/fighters.js')).ALL_IDS);
   const roster=await page.evaluate(async()=>Object.keys((await import('/src/drivers/roster.js')).DRIVERS));
   assert.deepEqual([...ids].sort(),roster.sort());
   for(const id of ids)for(const alt of [false,true]){
    if(process.env.CLIP_ID&&process.env.CLIP_ID!==id+(alt?'-alt':''))continue;
    if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue;
    const state=await page.evaluate(async({id,alt})=>{
     const g=__omGame.game,m=g.match,w=m.world,place=g.arenas.plan('Empty yard');
     const {rulesFor}=await import('/src/modes/catalog.js');
     const {driverOf}=await import('/src/drivers/roster.js');
     m.go(place);await m.choose(id,false);
     // Grant this session's test fighter the reward without writing to the save.
     m.wear(id,{badges:{...m.player.badges,altOwned:true}},alt);
     await m.fight(place,1,0,null,'hybrid',rulesFor('foot-roam'));g.play();
     for(let i=0;i<210;i++)m.tick();
     for(let j=0;j<12;j++)m.draw(1,.065,.065,false);
     g.stage.page.samples=0;g.stage.draw();
     const gl=g.stage.renderer.getContext();gl.finish();
     const model=g.stage.scene.getObjectsByProperty('name',driverOf(id,alt).name).find(o=>o.visible);
     if(model?.userData.sculpt!==id+(alt?'-alt':''))throw Error('Missing Blender model '+id);
     return [w.hero.def.id,!!w.hero.variant,!!w.hero.driver,!m.view.group.visible,!!model,!gl.isContextLost()];
    },{id,alt});
    console.log('Game',id,alt,state);
    const label=id+(alt?'-alt':'');
    const clip=label===process.env.CLIP_ID;
    const record=clip||!!process.env.RECORD_IDS?.split(',').includes(label);
    let frames;
    if(process.env.MOTION_MATRIX){
     frames=await page.evaluate(require('./sculpt/exercise.cjs'),{id,alt,record,clip});
     for(const [name,data] of Object.entries(frames)){
      const file=path.join(process.env.CAPTURE,label+'-'+name+'.jpg');
      require('node:fs').writeFileSync(file,Buffer.from(data,'base64'));
     }
     console.log('PASS skinned motion',label);
    }
    if(process.env.SCULPT_PHOTOS){
     for(const close of [true,false]){
      const snap=await page.evaluate(({label,close})=>{
       const {stage}=__omGame.game;
       if(stage.renderer.getPixelRatio()!==1)stage.renderer.setPixelRatio(1);
       const actor=stage.scene.children.find(o=>o.visible&&o.userData.sculpt===label);
       const face=actor.children[0].children[0].children[0];
       const eye=stage.camera.clone();
       const target=actor.position.clone();
       if(close){
        face.getWorldPosition(target);
        target.y+=.105;
       }else target.y+=1.04;
       eye.fov=33;eye.near=.032;eye.updateProjectionMatrix();
       const side=close&&label.startsWith("prismwrit")?-.62:.294;
       eye.position.set(side,.075,1).applyQuaternion(actor.quaternion);
       eye.position.multiplyScalar(close?1.46:4.43).add(target);
       eye.lookAt(target);stage.draw(null,eye);
       return stage.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
      },{label,close});
      const file=path.join(process.env.SCULPT_PHOTOS,label+(close?'-detail':'')+'.jpg');
      require('node:fs').writeFileSync(file,Buffer.from(snap,'base64'));
     }
    }
    // Give the real blink another chance without advancing the matched portraits or clip.
    if(frames&&record&&!frames.blink){
     const blink=await page.evaluate(require('./sculpt/exercise.cjs'),{id,alt,record:true,blinkOnly:true});
     require('node:fs').writeFileSync(path.join(process.env.CAPTURE,label+'-blink.jpg'),
       Buffer.from(blink.blink,'base64'));
    }
    assert.deepEqual(state,[id,alt,true,true,true,true]);assert.deepEqual(errors,[]);
   }
   console.log('PASS in-game driver matrix');return;
  }
  for(const id of modes.slice(Number(process.env.START||0),Number(process.env.END)||undefined)){
   const result=await page.evaluate(async id=>{
    const g=__omGame.game,m=g.match,w=m.world,place=g.arenas.plan('Empty yard');
    const {rulesFor}=await import('/src/modes/catalog.js');
    m.go(place);await m.choose('hellblock');await m.fight(place,1,5,null,'hybrid',rulesFor(id));g.play();
    for(let i=0;i<180;i++)m.tick();
    m.draw(1,1/60,1/60,false);g.stage.draw();
    return [w.hero.driver?.gunName,m.view.group.visible,g.stage.renderer.info.render.calls,w.fighters.length];
   },id);
   console.log(id,result);assert.equal(result[0],'Bell Ringer');assert.equal(result[1],false);assert.ok(result[2]>0);
   if(['kaijus','street-fight'].includes(id))await capture(id);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
