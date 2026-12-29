// Exercise the real game and the renderer, not just the map preview.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});
  const errors=[];
  page.on('console',m=>{
    if(/radius is NaN|Shader Error|GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,240));
  });
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CONSOLE',m.text().slice(0,400));});page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
  if(process.env.THREE_DIR)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',r=>r.fulfill({path:path.join(process.env.THREE_DIR,r.request().url().split('three@0.170.0/')[1]),contentType:'application/javascript'}));
  await page.route('http://127.0.0.1:8877/**',r=>{
    const file=path.resolve(root,'.'+new URL(r.request().url()).pathname.replace(/\/$/,'/index.html'));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){
      console.log('Missing',new URL(r.request().url()).pathname);
      return r.fulfill({status:404,body:''});
    }
    return r.fulfill({path:file,contentType:/\.(mjs|js)$/.test(file)?'application/javascript':undefined});
  });
  await page.goto('http://127.0.0.1:8877/?hook&mode=practice',{waitUntil:'domcontentloaded',timeout:120000});
  await page.getByRole('button',{name:'Skip to booth'}).click({timeout:150000});
  console.log('Admission skipped');
  try {await page.waitForFunction(()=>window.__omGame?.game?.arenas.names().includes('West Haven Beach'),{},{timeout:180000,polling:1000});}
  catch(e){console.log(await page.evaluate(()=>({state:document.querySelector('#ui')?.textContent?.slice(0,250),hook:!!window.__omGame,names:window.__omGame?.game?.arenas.names()})));throw e;}
  console.log('Game hook loaded');
  await page.evaluate(()=>{const g=__omGame.game;g.rounds.arena='West Haven Beach';g.stage.quality.step=3;g.stage.resize();return __omGame.start()});
  await page.waitForFunction(()=>__omGame.game.phase==='playing'&&__omGame.game.match.world.place.name==='West Haven Beach',{},{timeout:180000});
  console.log('PASS live West Haven practice');
  const before=await page.evaluate(()=>{const g=__omGame.game;g.loop.stop();return g.match.world.tick;});
  await page.evaluate(async()=>{
    const w=__omGame.game.match.world,{x,z}=w.hero.body;
    const o=w.ruin.owners.filter(o=>o.kind==='building'&&!o.down).reduce((a,b)=>Math.hypot(a.shapes[0].cx-x,a.shapes[0].cz-z)<Math.hypot(b.shapes[0].cx-x,b.shapes[0].cz-z)?a:b);
    const s=o.shapes[0],[X,Z]=s.rings[0][0];
    const {scar}=await import('/src/city/scars.js');
    scar(w,X,(s.minY+s.maxY)/2,Z,2,o.strength*2,w.hero);
    if(!o.down||o.shapes.some(s=>w.colliders.list[s.index]===s))throw Error('Destruction failed');
    window.__ruinTest=o;
  });
  const after=await page.evaluate(()=>{
    const g=__omGame.game,m=g.match;
    for(let i=0;i<90;i++)m.tick();
    // Real game match and streaming scenery, advanced deterministically under headless WebGL.
    for(let i=0;i<6;i++)m.draw(1,1/60,1/60,false);
    g.stage.draw();
    return {tick:m.world.tick,down:window.__ruinTest.down};
  });
  assert(after.tick>=before+90&&after.down);
  await page.screenshot({path:process.argv[2]??'world-ruin-live.png',timeout:120000});
  console.log('PASS live collision removal and subsequent render frames');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
