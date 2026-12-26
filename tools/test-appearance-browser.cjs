const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 try{
 const errors=[];
 if(!process.env.SHOWROOM_ONLY){
 const page=await b.newPage({viewport:{width:1280,height:720}});
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({
  path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
 await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
 await page.addInitScript(()=>{
  localStorage.setItem('rustfang.admission.v1','true');
  if(!localStorage.getItem('rustfang.scrapbook.v1'))localStorage.setItem('rustfang.scrapbook.v1',
   JSON.stringify({storyCleared:true,records:{hellblock:{wins:3},warbringer:{altOwned:true}}}));
 });
 await page.goto(process.env.GAME_URL+'/?hook&smallArenaTest&arena=Empty%20yard',{timeout:120000});
 await page.waitForFunction(()=>window.__omGame?.game,{},{timeout:120000});
 await page.getByRole('button',{name:/Quick Match/i}).click({timeout:120000});
 const alt=page.locator('.cover[data-appearance="hellblock-alt"]');
 await alt.hover();
 await page.waitForFunction(()=>__omGame.game.match.player.variant==='hellblock'&&
  __omGame.game.match.view?.variant==='hellblock',{},{timeout:120000});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records.hellblock.alt),undefined);
 await page.screenshot({path:path.join(process.env.CAPTURE,'character-select.jpg'),type:'jpeg',quality:88,timeout:120000});
 const locked=page.locator('.cover[data-appearance="sawtooth-alt"]');
 await locked.hover();assert.equal(await page.locator('.accept').isDisabled(),true);
 await locked.click();
 await page.waitForFunction(()=>__omGame.game.match.player.def.id==='sawtooth'&&!__omGame.game.match.player.variant);
 assert.equal(await page.locator('.title').evaluate(e=>e.classList.contains('picking')),true);
 await page.screenshot({path:path.join(process.env.CAPTURE,'locked-alternate.jpg'),type:'jpeg',quality:88,timeout:120000});
 await alt.click();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('rustfang.scrapbook.v1')).records.hellblock.alt===true);
 assert.ok(await page.locator('.title').evaluate(e=>e.classList.contains('under')));
 assert.deepEqual(errors,[]);console.log('PASS game preview, lock, selection, save and screenshots');
 await page.close();
 }
 if(process.env.GAME_ONLY)return;
 const s=await b.newPage({viewport:{width:1280,height:720}});
 s.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await s.route(/^https?:/,r=>r.abort());
 await s.goto('file://'+process.env.SHOWROOM+'/index.html#hellblock/robot?alt=1',{timeout:120000});
 await s.waitForFunction(()=>document.querySelector('#loading').hidden,{},{timeout:120000});
 assert.equal(await s.locator('#roster button').count(),46);
 assert.equal(await s.locator('#roster .alternate').count(),23);
 assert.equal(await s.locator('#roster [aria-pressed="true"]').getAttribute('data-appearance'),'hellblock-alt');
 await s.screenshot({path:path.join(process.env.CAPTURE,'showroom-robot.jpg'),type:'jpeg',quality:88,timeout:120000});
 await s.locator('#flip').click();
 await s.waitForFunction(()=>location.hash.includes('/car')&&location.hash.includes('alt=1'));
 await s.waitForTimeout(2500);
 await s.screenshot({path:path.join(process.env.CAPTURE,'showroom-vehicle.jpg'),type:'jpeg',quality:88,timeout:120000});
 await s.locator('#moves button').first().click();
 assert.notEqual(await s.locator('#current').textContent(),'Idle');
 await s.locator('#next').click();
 await s.waitForFunction(()=>document.querySelector('#loading').hidden&&
  document.querySelector('#roster [aria-pressed="true"]').dataset.appearance==='sawtooth');
 await s.locator('#next').click();
 await s.waitForFunction(()=>document.querySelector('#loading').hidden&&
  document.querySelector('#roster [aria-pressed="true"]').dataset.appearance==='sawtooth-alt');
 assert.deepEqual(errors,[]);console.log('PASS offline showroom, 46 appearances, transform, move demo, navigation, screenshots');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
