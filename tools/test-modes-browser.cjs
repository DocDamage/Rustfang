const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
const p=await b.newPage({viewport:{width:640,height:360},ignoreHTTPSErrors:true});
p.setDefaultTimeout(120000);
await p.addInitScript(()=>document.addEventListener('webglcontextlost',()=>{
  window.lostCanvas=true;
},true));
const errors=[];
p.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text())});
p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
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
if(process.env.BOSS_MODELS){
 const ids=process.env.BOSS_MODELS.split(',');
 for(const id of ids){
  const result=await p.evaluate(async id=>{
   const g=__omGame.game,m=g.match,w=m.world;g.loop.stop();m.skipWarmUp=true;
   const {rulesFor}=await import('/src/modes/catalog.js');
   const {forceForm}=await import('/src/modes/state.js');
   await m.fight(g.arenas.plan('Empty yard'),1,5,null,'hybrid',rulesFor('titan',{bossTarget:id}));
   g.play();m.draw(1,1/60,1/60,false);g.ui.update(m,false,false,g.stage.camera,1/60);g.stage.draw();
   const f=w.fighters[1],v=m.cast.viewOf(f),intro=w.bout.mode.boss.cinema.kind==='intro';
   const title=document.querySelector('.boss-title').textContent;
   const draws=g.stage.renderer.info.render.calls;
   for(let i=0;i<160;i++)m.tick();
   forceForm(f,'car');m.draw(1,1/60,1/60,false);g.stage.draw();
   const car=g.stage.renderer.info.render.calls;
   forceForm(f,'robot');m.draw(1,1/60,1/60,false);g.stage.draw();
   const robot=g.stage.renderer.info.render.calls;
   f.wreck(w.hero);for(let i=0;i<150;i++)m.tick();
   const owned=g.profile?.records?.[id]?.altOwned??JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records[id].altOwned;
   return {id:f.def.id,variant:v.variant,intro,title,draws,car,robot,owned,winner:w.bout.winner===w.hero};
  },id);
  assert.equal(result.id,id);assert.equal(result.variant,id);assert.ok(result.intro&&result.title);
  assert.ok(result.draws&&result.car&&result.robot&&result.owned&&result.winner);
  console.log('PASS boss model, car/robot rendering, title and unlock',result);
 }
 assert.deepEqual(errors,[]);return;
}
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
 const gl=g.stage.renderer.getContext();
 gl.finish();
 if(gl.isContextLost()||window.lostCanvas)throw new Error('Lost graphics context in '+id);
 if(r.foot&&(!w.hero.driver||m.view.group.visible))throw new Error('Missing on-foot hero in '+id);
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
 if(id==='patrol-endless'){
  const ok=await p.evaluate(async()=>{const g=__omGame.game,m=g.match,w=m.world,mode=w.bout.mode,p=mode.patrol;
   const types=new Set();
   for(let n=0;n<6;n++){
    const contract=p.contract;types.add(p.label);
    for(let step=0;step<8&&p.contract===contract;step++){
     if(p.kind==='intercept'){for(const f of w.fighters.slice(1)){if(f.alive)f.wreck(w.hero);}
      if(p.contract===contract&&p.kind==='intercept'){for(let i=0;i<250;i++)m.tick();}continue;}
     for(const f of w.fighters.slice(1))Object.assign(f.body,{x:120,y:0,z:120});
     const hold=p.stages[p.index].hold??0;
     for(let i=0;i<Math.ceil(hold*60)+2;i++){Object.assign(w.hero.body,p.target,{vx:0,vy:0,vz:0});m.tick();}
    }
    m.draw(1,1/60,1/60,false);g.ui.update(m,false,false,g.stage.camera,1/60);g.stage.draw();
   }
   const owned=JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records.graveworm.altOwned;
   return p.completed>=5&&types.size>=2&&owned&&w.bout.phase==='fight';
  });assert.ok(ok);console.log('PASS six procedural patrol contracts, rendering and persistent unlock');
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
