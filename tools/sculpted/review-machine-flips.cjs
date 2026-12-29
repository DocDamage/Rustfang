// Real Rustfang WebGL renderer; native input/simulation flips to robot for every appearance.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu-watchdog','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const out=process.env.MACHINE_CAPTURE||path.resolve('tools/sculpted/review/detail/machines');fs.mkdirSync(out,{recursive:true});
 const results=[];
 try{
 const page=await browser.newPage({viewport:{width:512,height:384},ignoreHTTPSErrors:true});
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,600))});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',e.message)});
 await page.route('**/*',r=>{
 const url=new URL(r.request().url());
 let f=url.pathname.slice(1)||'index.html';
 if(url.hostname==='cdn.jsdelivr.net')f=f.replace('npm/three@0.170.0/','node_modules/three/');
 else if(url.hostname!=='localhost'||/assets\/(music|radio|sfx)\//.test(f))return r.abort();
 const loc=path.resolve(decodeURIComponent(f));
 if(!loc.startsWith(process.cwd()+path.sep)||!fs.existsSync(loc))return r.fulfill({status:404,body:''});
 return r.fulfill({path:loc,headers:{'Access-Control-Allow-Origin':'*'}})
 });
 const {ALL_IDS}=await import('../../src/config/fighters.js');
 await page.addInitScript(ids=>{
  localStorage.setItem('rustfang.admission.v1','true');
  localStorage.setItem('rustfang.scrapbook.v1',JSON.stringify({storyCleared:true,records:Object.fromEntries(ids.map(id=>[id,{wins:3,altOwned:true}]))}));
 },ALL_IDS);
 await page.goto((process.env.GAME_URL||'http://localhost')+'/?hook&smallArenaTest&arena=Empty%20yard',{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__omGame?.game?.match?.view,{}, {timeout:120000});
 const ids=await page.evaluate(async()=>{__omGame.game.play();__omGame.game.loop.stop();Object.assign(__omGame.game.input.options,{quality:'medium',resolution:1});__omGame.game.stage.configure();document.querySelector('#ui').style.display='none';
  return (await import('/src/config/fighters.js')).ALL_IDS;});
 const keyFilter=process.env.MACHINE_KEYS?.split(',');
 for(const id of ids)for(const alt of [false,true]){
  const key=id+(alt?'-alt':'');if(keyFilter&&!keyFilter.includes(key))continue;
  const init=await page.evaluate(async({id,alt})=>{
   const g=__omGame.game,m=g.match,w=m.world;const {forceForm}=await import('/src/modes/state.js');
   m.go(g.arenas.plan('Empty yard'));await m.choose(id,alt);w.calm=true;
   const h=w.hero;forceForm(h,'car');h.body.grounded=true;
   const v=m.cast.viewOf(h);
   return {relief:!!v.parts[0]?.sculptMaps,shells:v.parts.filter(p=>p.role&&p.name.startsWith("folio")).length,variant:v.variant,parts:v.parts.length,detail:v.parts.filter(p=>p.shape.flat(4).some(s=>s.kind==='blenderMesh')).length,
    forged:v.parts.filter(p=>p.shape.flat(4).some(s=>s.kind==='forged')).length};
  },{id,alt});
  assert.ok(init.relief,key+' sculpt maps missing');assert.equal(init.variant,alt?id:null);assert.ok(init.forged+init.detail>20,key+' is not the forged model');
  const poses=await page.evaluate(async()=>{
   const {stage,match:m}=__omGame.game,w=m.world,h=w.hero;
   if(stage.renderer.getPixelRatio()!==1)throw Error('Unexpected Medium resolution');
   const {stepWorld}=await import('/src/core/sim.js');
   const {ACT,createCommand}=await import('/src/core/input/actions.js');
   const cmds=w.fighters.map(createCommand), frames=[];
   for(let j=0;j<44;j++){
    if(j>0){
      cmds[0].pressed=cmds[0].held=j===1?ACT.transform:0;
      stepWorld(w,cmds);
    }
    if(j===0 || (frames.length===1&&h.flip.p>=.4) || j===43){
      m.draw(1,1/60,1/60,false);
      const gl=stage.renderer.getContext();
      if(gl.isContextLost()||gl.getError()||!m.cast.viewOf(h).bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))throw Error('Invalid draw '+h.def.id);
      frames.push(h.flip.p);
    }
   }
   return frames;
  });
  assert.ok(poses.length===3&&poses[0]===0&&poses[1]<1&&poses[2]===1,key+' '+poses);
  assert.deepEqual(errors,[]);
  results.push({key,poses,...init});fs.writeFileSync(path.join(out,'review.json'),JSON.stringify(results,null,2));
  console.log('pass',key,poses);
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
