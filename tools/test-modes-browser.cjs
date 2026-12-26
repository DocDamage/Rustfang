const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
const p=await b.newPage({viewport:{width:640,height:360},ignoreHTTPSErrors:true});
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
if(process.env.THREE_DIR)await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
await p.addInitScript(()=>localStorage.setItem("rustfang.admission.v1","true"));
await p.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
await p.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard',{waitUntil:'domcontentloaded',timeout:120000});
await p.waitForFunction(()=>window.__omGame?.game,{}, {timeout:120000});
await p.evaluate(()=>{const w=__omGame.game.match.world;w.rng.next=()=>0.999;});
await p.getByRole('button',{name:/Game Modes/i}).click();
await p.getByRole('button',{name:'Motor Mayhem',exact:true}).click();
await p.getByRole('button',{name:'Demolition Derby',exact:true}).click();
await p.waitForFunction(()=>__omGame.game.match.world.bout?.mode?.rules.id==='derby',{}, {timeout:180000});
console.log('PASS live title menu navigation');
const modes=await p.evaluate(async()=>{const g=__omGame.game;g.loop.stop();g.match.skipWarmUp=true;return (await import('/src/modes/catalog.js')).MODES.map(m=>m.id).concat('custom')});
for(const id of modes.filter(id=>!process.env.MODE_FILTER||process.env.MODE_FILTER.split(',').includes(id))){
 const result=await p.evaluate(async id=>{
 const g=__omGame.game,m=g.match,w=m.world;
 const {rulesFor}=await import('/src/modes/catalog.js');
 const r=rulesFor(id,id==='custom'?{objective:'race',form:'car',players:2,goal:1}:{});
 const arena=id==='death-race'?'Foundry Loop':id==='rally'?'Quarry Run':id==='vertical'?'Vertical Foundry':'Empty yard';
 await m.fight(g.arenas.plan(arena),1,5,null,'hybrid',r);
 g.play(); for(let i=0;i<175;i++)m.tick();
 m.draw(1,1/60,1/60,false);g.ui.update(m,false,false,g.stage.camera,1/60);g.stage.draw();
 const mode=w.bout.mode;
 return {id:mode.rules.id,phase:w.bout.phase,form:m.player.form,players:w.fighters.length,expected:r.players,finite:w.fighters.every(f=>Number.isFinite(f.body.x+f.body.z+f.armor)),calls:g.stage.renderer.info.render.calls,hud:document.querySelector('.mode-hud').textContent};
 },id);
 assert.equal(result.id,id);assert.equal(result.phase,'fight');assert.equal(result.players,result.expected);assert.ok(result.finite);assert.ok(result.calls>0);assert.ok(result.hud.length>0);
 console.log('PASS rendered',id,result.form,result.players,result.calls);
 if(id==='sandbox'){
  const ok=await p.evaluate(async()=>{const g=__omGame.game,m=g.match,w=m.world;
   const add=await m.spawnSandboxFighter('sawtooth');m.tick();m.draw(1,1/60,1/60,false);g.stage.draw();
   const rendered=m.cast.views.length===2&&w.targets.length===2;
   const item=w.props.sandboxPlace('bus',m.player.body.x+5,m.player.body.y,m.player.body.z+5,0);
   const solid=Boolean(item.shape);w.props.sandboxClear();const cleared=!item.shape;
   const remove=m.removeSandboxFighter();m.tick();m.draw(1,1/60,1/60,false);g.stage.draw();
   return add&&rendered&&solid&&cleared&&remove&&m.cast.views.length===1;
  });assert.ok(ok);console.log('PASS live sandbox roster, physical prop and removal');
 }
 if(id==='boss-rush'){
  const ok=await p.evaluate(()=>{const g=__omGame.game,m=g.match,w=m.world,b=w.bout.mode.boss;
   Object.assign(w.hero.body,{x:0,y:0,z:0});Object.assign(b.f.body,{x:0,y:0,z:8});
   b.until=w.time;m.tick();m.draw(1,1/60,1/60,false);g.stage.draw();
   const telegraph=b.state==='windup';
   b.until=w.time;m.tick();const recovery=b.state==='recover';
   const id=b.f.def.id;b.f.wreck(w.hero);for(let i=0;i<260;i++)m.tick();
   m.draw(1,1/60,1/60,false);g.stage.draw();
   return telegraph&&recovery&&w.bout.mode.wave===2&&w.fighters[1].def.id!==id&&m.cast.views.length===2;
  });assert.ok(ok);console.log('PASS rendered boss telegraph, recovery and next chassis');
 }
 if(id==='custom'){
  const ok=await p.evaluate(()=>{const g=__omGame.game,m=g.match,w=m.world,mode=w.bout.mode;
   for(const gate of mode.points){Object.assign(w.hero.body,gate,{vx:0,vy:0,vz:0});m.tick();}
   for(let i=0;i<150;i++)m.tick();return w.bout.winner===w.hero&&g.phase==='results';
  });assert.ok(ok);console.log('PASS custom race result screen');
 }
}
assert.deepEqual(errors,[]);console.log('RENDER MATRIX COMPLETE');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
