// Real Rustfang WebGL renderer; native input/simulation flips both directions for every appearance.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const out=process.env.MACHINE_CAPTURE||path.resolve('docs/images/vehicles/in-game');fs.mkdirSync(out,{recursive:true});
 const results=[];
 try{
 const page=await browser.newPage({viewport:{width:960,height:640},ignoreHTTPSErrors:true});
 page.on('console',msg=>{if(msg.type()==='error')console.log('ERROR',msg.text().slice(0,600))});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
 await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:path.join(process.env.THREE_DIR||path.resolve('node_modules/three'),r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
 await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
 await page.addInitScript(()=>{
  const ids=['hellblock','sawtooth','pallbearer','gallows','guttermaw','greasetrap','tombhaul','skidrift','skyreaver','blacktop','machwraith','warbringer','earthmover','railreaper','frostbite','backdraft','skyhook','undertow','lowblow','graveworm','iron-tithe','prismwrit','till','punchline','highwire'];
  localStorage.setItem('rustfang.admission.v1','true');
  localStorage.setItem('rustfang.scrapbook.v1',JSON.stringify({storyCleared:true,records:Object.fromEntries(ids.map(id=>[id,{wins:3,altOwned:true}]))}));
 });
 await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard',{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__omGame?.game?.match?.view,{}, {timeout:120000});
 const ids=await page.evaluate(async()=>{__omGame.game.play();__omGame.game.loop.stop();Object.assign(__omGame.game.input.options,{quality:'medium',resolution:1.35});__omGame.game.stage.configure();document.querySelector('#ui').style.display='none';
  return (await import('/src/config/fighters.js')).ALL_IDS;});
 const keyFilter=process.env.MACHINE_KEYS?.split(',');
 for(const id of ids)for(const alt of [false,true]){
  const key=id+(alt?'-alt':'');if(keyFilter&&!keyFilter.includes(key))continue;
  const init=await page.evaluate(async({id,alt})=>{
   const g=__omGame.game,m=g.match,w=m.world;const {forceForm}=await import('/src/modes/state.js');
   m.go(g.arenas.plan('Empty yard'));await m.choose(id,alt);w.calm=true;
   const h=w.hero;forceForm(h,'car');h.body.grounded=true;
   const v=m.cast.viewOf(h);
   return {shells:v.parts.filter(p=>p.role&&p.name.startsWith("folio")).length,variant:v.variant,parts:v.parts.length,detail:v.parts.filter(p=>p.shape.flat(4).some(s=>s.kind==='blenderMesh')).length,
    forged:v.parts.filter(p=>p.shape.flat(4).some(s=>s.kind==='forged')).length};
  },{id,alt});
  assert.equal(init.variant,alt?id:null);assert.ok(init.forged>20,key+' is not the forged model');
  const draw=async form=>page.evaluate(async({form,id})=>{
   const g=__omGame.game,m=g.match,h=m.world.hero,view=m.cast.viewOf(h);
   for(let i=0;i<7;i++)m.draw(1,1/60,1/60,false);
   const {camera}=g.stage;const b=h.body;
   const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
   view.group.traverse(obj=>{
    if(!obj.isSkinnedMesh)return;
    const {position,skinIndex}=obj.geometry.attributes;if(!position||!skinIndex)return;
    for(let i=0;i<position.count;i+=3){
     const e=obj.skeleton.bones[skinIndex.getX(i)]?.matrixWorld.elements;
     if(!e||Math.hypot(e[0],e[1],e[2])<.1)continue;
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
     const v=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
     for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}
    }
   });
   const center=lo.map((x,i)=>(x+hi[i])*.5);const span=hi.map((x,i)=>x-lo[i]);
   const chest=view.frameOf('chest',camera.matrixWorld.clone()).elements;
   const angle=form==='robot'?Math.atan2(chest[8],chest[10])+.22:h.yaw+.79;
   const dist=Math.max(4.8,span[1]*1.66,span[0]*1.07,span[2]*1.22)*(id==='greasetrap'?1.32:1);camera.fov=42;camera.updateProjectionMatrix();
   camera.position.set(center[0]+Math.sin(angle)*dist,center[1]+dist*(form==="robot"?.105:.27),center[2]+Math.cos(angle)*dist);
   camera.lookAt(...center);camera.updateMatrixWorld();g.stage.draw();
   return {form:h.form,p:h.flip.p,calls:g.stage.renderer.info.render.calls,triangles:g.stage.renderer.info.render.triangles,
    finite:view.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))};
  },{form,id});
  const a=await draw('car');assert.equal(a.form,'car');assert.ok(a.finite&&a.calls>0);
  await page.locator('#view').screenshot({path:path.join(out,key+'-car.jpg'),type:'jpeg',quality:88,timeout:120000});
  const motion=await page.evaluate(async()=>{
   const g=__omGame.game,m=g.match,w=m.world,h=w.hero;
   const {stepWorld}=await import('/src/core/sim.js');const {ACT,createCommand}=await import('/src/core/input/actions.js');
   const cmds=w.fighters.map(createCommand);const c=cmds[0];c.pressed=ACT.transform;c.held=ACT.transform;
   const history=[];
   for(let i=0;i<42;i++){stepWorld(w,cmds);c.pressed=0;c.held=0;if(i%4===0){m.draw(1,1/60,1/60,false);history.push(h.flip.p);}}
   const from=h.form;
   for(let i=0;i<22;i++)stepWorld(w,cmds);
   return {history,from};
  });
  assert.equal(motion.from,'robot');assert.ok(motion.history.some(x=>x>0&&x<1));
  const b=await draw('robot');assert.equal(b.form,'robot');assert.ok(b.finite&&b.calls>0);
  await page.locator('#view').screenshot({path:path.join(out,key+'-robot.jpg'),type:'jpeg',quality:88,timeout:120000});
  const back=await page.evaluate(async()=>{
   const g=__omGame.game,m=g.match,w=m.world,h=w.hero;
   const {stepWorld}=await import('/src/core/sim.js');const {ACT,createCommand}=await import('/src/core/input/actions.js');
   const cmds=w.fighters.map(createCommand);cmds[0].pressed=ACT.transform;cmds[0].held=ACT.transform;
   const history=[];
   for(let i=0;i<52;i++){stepWorld(w,cmds);cmds[0].pressed=0;cmds[0].held=0;if(i%5===0){m.draw(1,1/60,1/60,false);history.push(h.flip.p);}}
   return {form:h.form,history,finite:m.cast.viewOf(h).bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))};
  });
  assert.equal(back.form,'car');assert.ok(back.finite&&back.history.some(x=>x>0&&x<1));
  const weapons=await page.evaluate(async()=>{
   const g=__omGame.game,m=g.match,w=m.world,h=w.hero;
   const {stepWorld}=await import('/src/core/sim.js');const {ACT,createCommand}=await import('/src/core/input/actions.js');
   const {forceForm}=await import('/src/modes/state.js');const {SOCKETS,signOf}=await import('/src/config/signature.js');
   const cmds=w.fighters.map(createCommand),c=cmds[0];
   forceForm(h,'robot');for(let i=0;i<36;i++)stepWorld(w,cmds);
   c.pressed=ACT.light;c.held=ACT.light;stepWorld(w,cmds);c.pressed=0;c.held=0;for(let i=0;i<45;i++)stepWorld(w,cmds);
   const sockets=[];
   for(const s of SOCKETS)if(signOf(h.def.id,s)){
    h.signed=s;c.pressed=ACT.signature;c.held=ACT.signature;stepWorld(w,cmds);c.pressed=0;c.held=0;
    for(let i=0;i<10;i++){stepWorld(w,cmds);m.draw(1,1/60,1/60,false);}
    sockets.push({socket:s,finite:m.cast.viewOf(h).bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))});
    for(let i=0;i<180;i++)stepWorld(w,cmds);
   }
   return sockets;
  });
  assert.ok(weapons.every(x=>x.finite));
  results.push({key,...init,car:a,robot:b,motion,back,weapons});fs.writeFileSync(path.join(out,'test-results.json'),JSON.stringify(results,null,2));
  console.log('PASS actual renderer, forward/reverse transform, attack/signature input',key,a.calls,b.calls);
 }
 assert.deepEqual(errors,[]);console.log('PASSED',results.length,'appearances with 2 real WebGL captures each');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
