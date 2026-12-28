// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const film=process.argv.includes('--film');
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=3750',...(process.argv.includes('--software')?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:[]),'--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.TRIP_CAPTURE||path.resolve('/tmp/road-live');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:960,height:540}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message)&&console.error(e.message));
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|CONTEXT_LOST|WebGL: context lost/i.test(msg.text())){console.error(msg.text().slice(0,1000));errors.push(msg.text());}
    });
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',route=>{
      const file=route.request().url().split('three@0.170.0/')[1];
      return route.fulfill({path:path.resolve(process.env.THREE_DIR||'node_modules/three',file),
        contentType:'application/javascript'});
    });
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    await page.addInitScript(require("./club-sound.cjs").tap);
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1});
      game.stage.configure();
      game.ui.setPhase("playing",false);
    },process.env.TRIP_QUALITY||'low');
    page.on('console',m=>{if(m.text().startsWith('ROAD'))console.log(m.text())});
    await page.evaluate(async ({east,city})=>{
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const {loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {loadVegas}=await import('/src/stages/vegas/map.js');
      const {vegasWorld}=await import('/src/stages/world/vegas.js');
      const g=window.__omGame.game,m=g.match;
      registerWorldLoaders(loadElmWorld);
      const name=city?'New York City · Times Square':'Downtown New Haven';
      if(east)await coldWorld(name)();else await loadVegas();
      m.go(east?worldByName(name)():vegasWorld('Vegas • Red Light District'));
      await m.choose('hellblock',false);
      const w=m.world,p=w.place,h=w.hero;
      const {forceForm}=await import('/src/modes/state.js');
      forceForm(h,'car');
      Object.assign(w.air,{front:.1,water:0,minutes:840});
      const {renderer:r,camera:c,scene}=g.stage;
      g.input.options.volume=.9;
      g.audio.mixer.wake();await g.audio.mixer.ctx.resume();
      if(!g.audio.bank.ready)await g.audio.bank.load();
      window.road={g,m,w,p,h,r,c,scene};
      console.log('ROAD '+JSON.stringify([p.name,h.body.x,h.body.z,h.yaw,p.spawn,h.form,r.domElement.width,g.stage.quality]));
      for(let i=0;i<25;i++){m.tick();m.draw(1,.016,.016,false);if(i%6===0)g.stage.draw();}
    },{east:process.argv.includes('--east')||process.argv.includes('--nyc'),city:process.argv.includes('--nyc')});
    // Flush initial world uploads before starting the timed capture.
    await page.screenshot({path:out+"/ready.jpg",timeout:120000});
    const cdp=await page.context().newCDPSession(page),times=[];
    if(film){
      cdp.on('Page.screencastFrame',({data,metadata,sessionId})=>{
        cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
        fs.writeFileSync(out+'/'+times.length+'.jpg',Buffer.from(data,'base64'));
        times.push(metadata.timestamp);
      });
      await cdp.send('Page.startScreencast',{format:'jpeg',quality:88,everyNthFrame:1});
    }
    const {data,...stats}=await page.evaluate(async({film,seconds,drive})=>{
      const {g,w,p,h,r}=window.road;
      const {scar}=await import('/src/city/scars.js');
      const {ACT}=await import('/src/core/input/actions.js');
      const city=p.name==='New York City · Times Square'?p.nycPlan:null;
      const fleet=city?.fleet??p.fleet??p.transit;
      const gl=r.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
      const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
      const rec=film&&new MediaRecorder(window.tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});
      const chunks=[];
      const done=rec&&new Promise(resolve=>{rec.onstop=resolve;rec.ondataavailable=e=>chunks.push(e.data)});
      // Choose a real facade along the road. Use the game's scar handler
      // so removal, collision, debris and rebuilding run in the measured loop.
      const sx=Math.sin(h.yaw),sz=Math.cos(h.yaw);
      let target,best=Infinity;
      if(!drive)for(const owner of w.ruin.owners){
        if(owner.kind!=='building'||owner.down)continue;
        const shape=owner.shapes?.[0];
        if(!shape?.rings?.[0])continue;
        for(const [x,z] of shape.rings[0]){
          const dx=x-h.body.x,dz=z-h.body.z;
          const score=Math.abs(dx*sx+dz*sz-45)+1.8*Math.abs(dx*sz-dz*sx);
          if(score<best){best=score;target={x,z,y:Math.min(shape.minY+3,(shape.minY+shape.maxY)/2),owner};}
        }
      }
      const begin=g.input.beginTick,draw=g.stage.draw;
      const startTick=w.tick,x0=h.body.x,z0=h.body.z;
      let hit=false,peak=0,local=0,crash=0,last=0,frames=0,triangles=0,calls=0;
      const intervals=[],log=[];
      const t0=Date.now()/1000,start=performance.now();
      g.input.beginTick=()=>{
        const cmd=begin(),t=(performance.now()-start)*.001;
        cmd.throttle=.42;
        if(!drive&&t>1&&t<seconds*.62){cmd.held|=ACT.gun;cmd.aimYaw=h.yaw;}
        if(target&&!hit&&t>=seconds*.35){
          const {x,y,z,owner}=target;
          scar(w,x,y,z,2.5,owner.strength*2,h);
          hit=owner.down;
          log.push([t,'Facade',Math.round(Math.hypot(x-h.body.x,z-h.body.z))]);
          target=null;
        }
        return cmd;
      };
      g.stage.draw=(...args)=>{
        draw(...args);
        const now=(performance.now()-start)*.001;
        intervals.push((now-last)*1000);last=now;frames++;
        peak=Math.max(peak,w.debris?.pieces.length??0);
        triangles+=r.info.render.triangles;calls+=r.info.render.calls;
        let near=0,down=0;
        for(const a of fleet.buffer??fleet.cars)if((a.x+(city?.dx??0)-h.body.x)**2+(a.z+(city?.dz??0)-h.body.z)**2<350**2){
          near++;if(a.crash)down++;
        }
        local=Math.max(local,near);crash=Math.max(crash,down);
      };
      if(rec)rec.start();
      g.loop.start();
      await new Promise(resolve=>setTimeout(resolve,seconds*1000));
      g.loop.stop();
      const elapsed=(performance.now()-start)*.001;
      g.input.beginTick=begin;g.stage.draw=draw;
      let data;
      if(rec){
        rec.stop();await done;
        const reader=new FileReader();
        data=await new Promise(resolve=>{
          reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks));
        });
      }
      intervals.sort((a,b)=>a-b);
      return {data,t0,last:elapsed,log,road:p.name,gpu,width:r.domElement.width,height:r.domElement.height,
        frames,fps:frames/elapsed,p95:intervals[Math.floor(intervals.length*.95)],ticks:w.tick-startTick,
        distance:Math.hypot(x0-h.body.x,z0-h.body.z),traffic:fleet.cars.length,local,crash,hit,peak,
        draws:Math.round(calls/frames),triangles:Math.round(triangles/frames),gl:gl.getError()};
    },{film,seconds:Number(process.env.TRIP_SECONDS||14),drive:process.argv.includes('--drive')});
    if(film){
      await cdp.send('Page.stopScreencast');
      fs.writeFileSync(out+'/audio.webm',Buffer.from(data,'base64'));
    }
    fs.writeFileSync(out+'/capture.json',JSON.stringify({times,...stats}));
    console.log(stats,times.length);
    await page.screenshot({path:out+'/check.jpg'});
    assert.ok(stats.distance>1&&stats.traffic>0&&stats.frames>0);
    if(!process.argv.includes('--drive'))assert.ok(stats.hit,'No facade collapsed');
    assert.equal(stats.gl,0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
