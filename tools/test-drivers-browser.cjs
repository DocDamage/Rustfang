const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--no-sandbox','--disable-gpu-watchdog','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:process.env.SHOWROOM?960:640,height:process.env.SHOWROOM?600:360}});
  page.setDefaultTimeout(180000);
  const errors=[];
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))console.log(m.text().slice(0,400))});
  page.on('console',m=>{if(m.text().includes('Shader Error'))errors.push(m.text())});
  const capture=async name=>page.screenshot({path:path.join(process.env.CAPTURE,name+'.jpg'),quality:91});
  if(process.env.SHOWROOM){
   await page.goto('file://'+process.env.SHOWROOM+'/index.html#sawtooth/driver?alt=1');
   await page.waitForFunction(()=>document.querySelector('#loading').hidden);
   assert.equal(await page.locator('h1').textContent(),'Vivi Gnash');
   await page.waitForFunction(()=>document.querySelectorAll('button[data-appearance] img[src^="data:"]').length===46);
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
   console.log('PASS packaged driver viewer');return;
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
