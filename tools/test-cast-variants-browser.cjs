const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({viewport:{width:640,height:360},ignoreHTTPSErrors:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
 if(process.env.THREE_DIR)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({
  path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),
  contentType:'application/javascript'}));
 await page.addInitScript(renderOnly=>{
  localStorage.setItem('rustfang.admission.v1','true');
  // Story-gated Till has already been earned in this fixture; variants are initially locked.
  const ids=['hellblock','sawtooth','pallbearer','gallows','guttermaw','greasetrap','skidrift','skyreaver',
   'blacktop','machwraith','railreaper','frostbite','backdraft','skyhook','undertow','lowblow','till'];
  const records=renderOnly?Object.fromEntries(ids.map(id=>[id,{wins:3}])):{};
  localStorage.setItem('rustfang.scrapbook.v1',JSON.stringify({storyCleared:true,records}));
 },Boolean(process.env.CAST_RENDER_ONLY));
 await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
 await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard',
  {waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__omGame?.game,{}, {timeout:120000});
 if(process.env.CAST_CHECK_MENU){
  await page.getByRole('button',{name:/Game Modes/i}).click();
  await page.getByRole('button',{name:'Cast alternates',exact:true}).click();
  await page.getByRole('button',{name:'Scrapyard originals',exact:true}).click();
  await page.getByRole('button',{name:'Ash Marauder / HELLBLOCK',exact:true}).click();
  assert.ok(await page.locator('.menu-alert').textContent().then(s=>s.includes('equipped')));
  console.log('PASS live title, roster pages and mouse selection');return;
 }
 const specs=await page.evaluate(async()=>{
  const g=__omGame.game;g.loop.stop();g.match.skipWarmUp=true;g.match.world.rng.next=()=>0.999;
  const {CAST_VARIANT_GROUPS}=await import('/src/modes/cast-variants.js');
  const {FIGHTERS}=await import('/src/config/fighters.js');
  return CAST_VARIANT_GROUPS.flatMap(group=>group.members.map(v=>({...v,group:group.name,
   label:v.name+' / '+FIGHTERS[v.id].name})));
 });
 for(const v of specs.filter(v=>!process.env.CAST_MODELS||process.env.CAST_MODELS.split(',').includes(v.id))){
  if(!process.env.CAST_RENDER_ONLY){
  const result=await page.evaluate(async v=>{
   const g=__omGame.game,m=g.match,w=m.world,place=g.arenas.plan('Empty yard');
   const {rulesFor}=await import('/src/modes/catalog.js');
   const {finishMode}=await import('/src/core/bout.js');
   m.go(place);await m.choose(v.id);
   await m.fight(place,1,5,null,'hybrid',rulesFor(v.events[0],{players:2}));g.play();
   for(let i=0;i<160;i++)m.tick();
   finishMode(w,w.hero,'Automated variant challenge victory');
   for(let i=0;i<150;i++)m.tick();
   const saved=JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records[v.id];
   g.ui.pause.show('','castVariants');
   return {owned:saved.altOwned,equipped:saved.alt,phase:g.phase};
  },v);
  assert.ok(result.owned&&!result.equipped);assert.equal(result.phase,'results');
  console.log('PASS live victory and saved alternate',v.id);
  }else await page.evaluate(()=>__omGame.game.ui.pause.show('','castVariants'));
  await page.getByRole('button',{name:v.group,exact:true}).evaluate(el=>el.click());
  await page.getByRole('button',{name:v.label,exact:true}).evaluate(el=>el.click());
  const rendered=await page.evaluate(async id=>{
   const g=__omGame.game,m=g.match,w=m.world,place=g.arenas.plan('Empty yard');
   const {forceForm}=await import('/src/modes/state.js');
   if(w.bout)m.go(place);await m.choose(id);
   const hero=w.hero,view=m.cast.viewOf(hero),calls=[];
   for(const form of ['car','robot']){
    forceForm(hero,form);m.draw(1,1/60,1/60,false);g.stage.draw();
    calls.push(g.stage.renderer.info.render.calls);
   }
   const saved=JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records[id];
   return {variant:view.variant,id:hero.def.id,calls,equipped:saved.alt,form:hero.form};
  },v.id);
  assert.equal(rendered.id,v.id);assert.equal(rendered.variant,v.id);
  assert.ok(rendered.equipped&&rendered.calls.every(n=>n>0));assert.equal(rendered.form,'robot');
  if(process.env.CAST_CAPTURE)await page.screenshot({path:path.join(process.env.CAST_CAPTURE,v.id+'-alt.png')});
  await page.evaluate(()=>__omGame.game.ui.pause.show('','castVariants'));
  await page.getByRole('button',{name:v.group,exact:true}).evaluate(el=>el.click());
  await page.getByRole('button',{name:v.label,exact:true}).evaluate(el=>el.click());
  const original=await page.evaluate(async id=>{
   const g=__omGame.game,m=g.match;await m.choose(id);
   m.draw(1,1/60,1/60,false);g.stage.draw();
   return m.cast.viewOf(m.player).variant;
  },v.id);
  assert.equal(original,null);
  console.log('PASS menu selection, car/robot render and original restore',v.id,rendered.calls);
 }
 assert.deepEqual(errors,[]);console.log('CAST VARIANT RENDER COMPLETE');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
