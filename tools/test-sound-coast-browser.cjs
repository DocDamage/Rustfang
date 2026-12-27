// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--js-flags=--max-old-space-size=3750','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.COAST_CAPTURE||path.resolve('docs/images/sound-coast');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|CONTEXT_LOST|WebGL: context lost/i.test(msg.text()))errors.push(msg.text());
    });
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',route=>{
      const file=route.request().url().split('three@0.170.0/')[1];
      return route.fulfill({path:path.resolve(process.env.THREE_DIR||'node_modules/three',file),
        contentType:'application/javascript'});
    });
    await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1.25});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    },process.env.COAST_QUALITY||'low');
    await page.evaluate(async()=>{
      const {loadElmWorld,elmWorld}=await import('/src/stages/elm-city/world-data.js');
      await loadElmWorld();
      const m=window.__omGame.game.match;
      m.go(elmWorld('Bridgeport • Downtown'));
      await m.choose('hellblock',false);
    });
    const towns=process.env.SOUND_WEST?['STAMFORD','NORWALK','DARIEN','GREENWICH','BYRAM','NEW_CANAAN','BROAD_STREET','SONO','GREENWICH_AVE','HARBOR_POINT']:['BRIDGEPORT','STRATFORD','FAIRFIELD','WESTPORT'];
    for(const town of towns){
      const result=await page.evaluate(async town=>{
        const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,h=w.hero;
        const route=town==='BYRAM'?'95-S':town==='NEW_CANAAN'?'15-N':'95-N';
        const line=p.soundLines.find(a=>a.name===route&&a.way.town===(town==='BYRAM'?'GREENWICH':town.replace('_',' ')));
        const {sample}=await import('/src/stages/crossroads/routes.js');
        const {westStarts}=await import('/src/stages/crossroads/sound-roads.js');
        const street={BROAD_STREET:'Stamford • Broad Street',SONO:'South Norwalk • Washington Street',
          GREENWICH_AVE:'Greenwich • Greenwich Avenue',HARBOR_POINT:'Stamford • Harbor Point'}[town];
        let q;
        if(street){
          const [,x,z,yaw]=westStarts.find(a=>a[0]===street);
          q={x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw)};
        }else q=sample(line,town==='BYRAM'?66:line.len*.5);
        if(town==='BYRAM'){q.yaw+=Math.PI;q.dx*=-1;q.dz*=-1;}
        const {deckAt}=await import('/src/stages/crossroads/deck.js');
        const deck=deckAt(p,q.x,q.z,q.dx,q.dz);
        const {placeFighter,stepWorld}=await import('/src/core/sim.js');
        const {createCommand}=await import('/src/core/input/actions.js');
        const {forceForm}=await import('/src/modes/state.js');
        forceForm(h,'car');
        const y=Math.max(p.colliders.land.heightAt(q.x,q.z),deck?.y??-Infinity);
        placeFighter(w,h,q.x,y,q.z,q.yaw);
        Object.assign(w.air,{front:.1,water:0,minutes:840});
        const commands=w.fighters.map(()=>createCommand());commands[0].throttle=1;
        for(let i=0;i<40;i++)stepWorld(w,commands);
        m.rig.snap(h.body);
        for(let i=0;i<22;i++)m.draw(1,1/60,1/60,false);
        await new Promise(resolve=>setTimeout(resolve,1900));
        m.draw(1,.05,.05,false);
        const b=h.body,c=g.stage.camera;
        function capture(back,up,side){
          c.position.set(b.x-back*q.dx+side*q.dz,b.y+up,b.z-back*q.dz-side*q.dx);
          c.lookAt(b.x+q.dx*back*.45,b.y+1,b.z+q.dz*back*.45);
          c.updateMatrixWorld();g.stage.draw();
          return g.stage.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
        }
        return {drive:capture(8,3,2),aerial:capture(49,80,39),distance:Math.hypot(b.x-q.x,b.z-q.z)};
      },town);
      for(const name of ['drive','aerial']){
        const frame=Buffer.from(result[name],'base64');
        assert(frame.length>10000,town+' '+name+' '+frame.length+' bytes '+errors.join(' '));
        fs.writeFileSync(path.join(out,'Rustfang_'+town+'_'+name+'.jpg'),frame);
      }
      console.log(town,result.distance);
      assert(result.distance>1);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
