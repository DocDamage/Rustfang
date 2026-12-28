// Start a local server in the repo on port 8779. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--disable-accelerated-2d-canvas','--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=4050','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.TEAM_CAPTURE||'/tmp/team-game';
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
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
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8779')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:45000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1.25});
      game.stage.configure();
      document.querySelector('#ui').style.display='block';
    },process.env.NY_QUALITY||'low');
    await page.evaluate(async()=>{
      const {loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const name='Harlem · Holcombe Rucker Park';
      registerWorldLoaders(loadElmWorld); await coldWorld(name)();
      const m=window.__omGame.game.match;m.go(worldByName(name)());await m.choose('hellblock',false);
    });
    await page.evaluate(async()=>{
      const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,f=w.hero;
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {createCommand,ACT}=await import('/src/core/input/actions.js');
      const {sportStarts}=await import('/src/stages/sports/map.js');
      const {at}=await import('/src/stages/sports/grounds.js');
      const {nearestOpen}=await import('/src/stages/world/plan.js');
      const {controller}=await import('/tools/team-controls.mjs');
      const canvas=document.querySelector('.sports-broadcast');
      function enter(a){
        const s=w.sports;
        if(s.match)stepWorld(w,[{...createCommand(),pressed:ACT.jump}]);
        let point;
        if(a.name){sportStarts(p,a.name);point=[p.spawn.x,p.spawn.z];}
        else point=nearestOpen(p,...at(a,0,a.sport==='pickleball'?3:5),1.5,14);
        const [x,z]=point;
        placeFighter(w,f,x,p.colliders.land.heightAt(x,z),z,a.yaw);
        stepWorld(w,[createCommand()]);
        stepWorld(w,[{...createCommand(),pressed:ACT.taunt}]);
        if(s.here!==a||!s.match)throw Error('Failed at '+a.title);
        return s.match;
      }
      window.testSports={p,w,m,g,enter,canvas,controller,stepWorld,ACT,createCommand};
    });
    const results=await page.evaluate(()=>{
      const {p,w,m,g,enter,controller,stepWorld,canvas}=window.testSports,rows=[];
      for(const a of p.sports){
        const game=enter(a);let t=0;
        for(;t<600000&&!game.final;t++){
          stepWorld(w,[controller(game,t)]);
          if(t===60)g.ui.update(m,false,false,g.stage.camera,1/60);
        }
        g.ui.update(m,false,false,g.stage.camera,1/60);
        if(canvas.hidden||!game.final||game.score[game.winner]<=game.score[1-game.winner])throw Error(a.title);
        rows.push([a.title,a.sport,game.score,t]);
      }
      return rows;
    });
    assert.equal(results.length,42);
    console.log('Completed',results.length,'in-game matches');
    fs.writeFileSync(out+'/matches.json',JSON.stringify(results));
    const games=['Rucker','Yankee','Seaside','Wilbur','Ashe','De Gale','Court 7'];
    for(const title of games){
      await page.evaluate(title=>{
        const {p,enter,g,controller,stepWorld,w,m}=window.testSports;
        const game=enter(p.sports.find(a=>a.title.includes(title)));
        for(let t=0;t<93;t++)stepWorld(w,[controller(game,t)]);
        g.ui.update(m,false,false,g.stage.camera,1/60);
      },title);
      await page.screenshot({path:out+'/'+title+'.jpg',quality:92});
      console.log('Rendered',title);
    }
    if(process.env.RECORD){
      await page.exposeFunction('storeClip',(name,data)=>fs.appendFileSync(out+'/'+name+'.webm',Buffer.from(data,'base64')));
      for(const title of games){
        if(process.env.CLIPS&&!process.env.CLIPS.split(",").includes(title))continue;
        fs.writeFileSync(out+'/'+title+'.webm','');
        const info=await page.evaluate(async title=>{
          const {p,enter,g,controller,w,canvas}=window.testSports;
          const game=enter(p.sports.find(a=>a.title.includes(title)));
          const begin=g.input.beginTick;let ticks=0;
          g.input.beginTick=()=>{begin();return Object.assign(g.input.command,controller(game,ticks++));};
          g.audio.mixer.wake();
          g.loop.cap=30;
          g.loop.start();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const stream=canvas.captureStream(30);
          const audio=g.audio.mixer.ctx.createMediaStreamDestination();
          g.audio.sports.output.connect(audio);
          stream.addTrack(audio.stream.getAudioTracks()[0]);
          const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:5100000});
          let queue=Promise.resolve();
          recorder.ondataavailable=e=>{queue=queue.then(async()=>{
            const bytes=new Uint8Array(await e.data.arrayBuffer());
            for(let j=0;j<bytes.length;j+=32768)await window.storeClip(title,btoa(String.fromCharCode(...bytes.subarray(j,j+32768))));
          });};
          const done=new Promise(resolve=>recorder.onstop=resolve);
          const start=performance.now(),sim=game.time;
          recorder.start(1500);
          await new Promise(resolve=>setTimeout(resolve,10500));
          const real=(performance.now()-start)/1000;
          recorder.stop();g.loop.stop();g.input.beginTick=begin;
          await done;await queue;g.audio.sports.output.disconnect(audio);stream.getTracks().forEach(a=>a.stop());
          return {real,elapsed:game.time-sim,fps:g.loop.fps,phase:g.phase};
        },title);
        console.log('Live',title,info);
        assert(info.phase==='playing'&&info.elapsed>info.real*.93);
      }
    }
    // Send real keyboard events to the normal input mapper with no test controller.
    await page.evaluate(()=>{
      const {p,enter,g,w,m,stepWorld,createCommand,ACT}=window.testSports;
      enter(p.sports.find(a=>a.title.includes('Rucker')));
      stepWorld(w,[{...createCommand(),pressed:ACT.jump}]);
      g.input.poll(m.player,1/60,'playing');g.input.flush();
    });
    for(const key of ['j','w','Space','r']){
      await page.keyboard.down(key);
      const result=await page.evaluate(()=>{
        const {g,w,m}=window.testSports;
        g.input.poll(m.player,1/60,'playing');m.tick();
        const s=w.sports.match;
        return s?[s.kind,s.user.y,s.shots]:null;
      });
      await page.keyboard.up(key);
      if(key==='r')assert.equal(result,null);
      else if(key==='w')assert(result[1]<0);
      else if(key==='Space')assert.equal(result[2],1);
      else assert.equal(result[0],'basketball');
    }
    console.log('Keyboard entry, movement, shot and exit OK');
    assert.deepEqual(errors,[]);
   }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1});
