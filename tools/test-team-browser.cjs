// Start a local server in the repo on port 8779. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--disable-accelerated-2d-canvas','--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=3000 --expose-gc --memory-reducer','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.TEAM_CAPTURE||'/tmp/team-game';
  const city=process.env.CITY||'both';
  assert(['ct','ny','both'].includes(city));
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:960,height:540}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    page.on('console',msg=>{
      if(/Facility|Error|INVALID|fallback|context lost/i.test(msg.text()))console.log(msg.text().slice(0,350));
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
      Object.assign(game.input.options,{quality,resolution:1.32});
      game.stage.configure();
      document.querySelector('#ui').style.display='block';
    },process.env.NY_QUALITY||'low');
    await page.evaluate(async city=>{
      const {loadElmWorld,elmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const name='Harlem · Holcombe Rucker Park';
      const m=window.__omGame.game.match;
      if(city==='ct'){
        await loadElmWorld();m.go(elmWorld('New Haven · Scantlebury Park'));
      }else if(city==='ny'){
        const {loadNYC}=await import('/src/stages/nyc/atlas.js');
        const {nycWorld}=await import('/src/stages/nyc/world.js');
        await loadNYC();m.go(nycWorld(name));
      }else{
        registerWorldLoaders(loadElmWorld);await coldWorld(name)();m.go(worldByName(name)());
      }
      await m.choose('hellblock',false);
    },city);
    await page.evaluate(async()=>{
      const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,f=w.hero;
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {createCommand,ACT}=await import('/src/core/input/actions.js');
      const {sportStarts}=await import('/src/stages/sports/map.js');
      const {at}=await import('/src/stages/sports/grounds.js');
      const {nearestOpen}=await import('/src/stages/world/plan.js');
      const {controller}=await import('/tools/team-controls.mjs');
      const canvas=document.querySelector('.sports-score');
      async function enter(a){
        const s=w.sports;
        m.teamView.clear();window.gc?.();
        if(s.match)stepWorld(w,[{...createCommand(),pressed:ACT.jump}]);
        let point;
        if(a.name){sportStarts(p,a.name);point=[p.spawn.x,p.spawn.z];}
        else point=nearestOpen(p,...at(a,0,a.sport==='pickleball'?3:5),1.5,14);
        const [x,z]=point;
        placeFighter(w,f,x,p.colliders.land.heightAt(x,z),z,a.yaw);
        stepWorld(w,[createCommand()]);
        stepWorld(w,[{...createCommand(),pressed:ACT.taunt}]);
        if(s.here!==a||!s.match)throw Error('Failed at '+a.title);
        const game=s.match;
        m.draw(1,0,1/60,false);
        await game.ready;
        if(game.loading||s.match!==game)throw Error('Driver loading at '+a.title);

        for(let j=0;j<18;j++)m.draw(1,0,1/60,false);
        return game;
      }
      function render(game){
        m.draw(1,1/60,1/60,false);
        g.ui.update(m,false,false,g.stage.camera,1/60);
        g.stage.draw();
        const venue=game.site.sport+' • '+game.site.title;
        const park=g.stage.scene.getObjectByName('Park detail • '+venue);
        const floor=g.stage.scene.getObjectByName('Playing surface • '+venue);
        const batches=park?.children.filter(o=>o.isInstancedMesh);
        if(!floor?.material.map?.isCanvasTexture||!batches?.length||
          batches.some(o=>!o.count||!o.instanceMatrix.array.every(Number.isFinite)))throw Error('Missing or invalid park geometry '+venue);
        const {root,rigs}=m.teamView;
        if(root.parent!==g.stage.scene||!root.visible||rigs.length!==game.players.length)throw Error('Missing team');
        for(const [i,r] of rigs.entries()){
          const a=game.players[i],pt=r.root.getWorldPosition(r.root.position.clone());
          if(!a.visible){if(r.root.visible)throw Error("Bench visible");continue;}
          const [x,z]=at(game.site,a.x,a.y+(game.bags?game.site.plate??0:0));
          if(!r.expression.isSkinnedMesh||!r.root.userData.sculpt||!r.expression.material.map||
            !r.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))||
            // A dive or a slide ends a few steps from where the rules leave a player.
            Math.hypot(pt.x-x,pt.z-z)>4||Math.abs(pt.y-game.ground(a.x,a.y))>.5)
            throw Error('Bad placement or model '+a.driver.name+' at '+game.site.title);
        }
        return g.stage.renderer.domElement.toDataURL('image/jpeg',.86);
      }
      window.testSports={render,p,w,m,g,enter,canvas,controller,stepWorld,ACT,createCommand};
    });
    // Exercise the normal moving perspective camera for every site as well
    // as the software renderer path used during live captures.
    if(!process.env.SMOKE){
      if(!process.env.RESUME)fs.writeFileSync(out+'/completed.jsonl','');
      await page.exposeFunction('saveFrame',(index,frame,row)=>{
        fs.writeFileSync(out+'/field-'+index+'.jpg',Buffer.from(frame.split(',')[1],'base64'));
        fs.appendFileSync(out+'/completed.jsonl',JSON.stringify(row)+'\n');
      });
      const results=await page.evaluate(async start=>{
        const {p,w,m,g,enter,controller,stepWorld,canvas}=window.testSports,rows=[];
        for(const a of p.sports.slice(start)){
          const game=await enter(a);let t=0,frame;
          for(;t<600000&&!game.final;t++){
            stepWorld(w,[controller(game,t)]);
            if(t===60)frame=window.testSports.render(game);
            if(t===125&&g.stage.software){
              g.stage.software=false;g.stage.fixedTeam=null;
              try{window.testSports.render(game);}finally{g.stage.software=true;}
            }
          }
          g.ui.update(m,false,false,g.stage.camera,1/60);
          if(canvas.hidden||!game.final||game.score[game.winner]<=game.score[1-game.winner])throw Error(a.title);
          rows.push([a.title,a.sport,game.score,t]);
          await window.saveFrame(rows.length+start,frame,rows.at(-1));
          console.log('Facility',a.title);
        }
        return rows;
      },Number(process.env.RESUME||0));
      if(process.env.RESUME)results.unshift(...fs.readFileSync(out+'/completed.jsonl','utf8').trim().split('\n').slice(0,Number(process.env.RESUME)).map(JSON.parse));
      assert.equal(results.length,city==='ct'?35:city==='ny'?7:42);
      console.log('Completed',results.length,'in-game matches');
      fs.writeFileSync(out+'/matches.json',JSON.stringify(results));
    }
    const games=process.env.CHECK_ONLY?[]:[
      ...city==='ct'?[]:['Rucker','Yankee','Ashe'],
      ...city==='ny'?[]:['Seaside','Wilbur','De Gale','Court 7']
    ];
    for(const title of games){
      if(process.env.CLIPS&&!process.env.CLIPS.split(",").includes(title))continue;
      await page.evaluate(async title=>{
        const {p,enter,g,controller,stepWorld,w,m}=window.testSports;
        const game=await enter(p.sports.find(a=>a.title.includes(title)));
        for(let t=0;t<93;t++)stepWorld(w,[controller(game,t)]);
        window.testSports.render(game);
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
          const game=await enter(p.sports.find(a=>a.title.includes(title)));
          window.testSports.render(game);
          const video=document.createElement('canvas');
          video.width=960;video.height=540;
          const ctx=video.getContext('2d'),draw=g.stage.draw;
          let frames=0;
          g.stage.draw=(...args)=>{
            draw.apply(g.stage,args);frames++;
            ctx.drawImage(g.stage.renderer.domElement,0,0,960,540);
            ctx.drawImage(canvas,0,0,960,540);
          };
          const begin=g.input.beginTick;let ticks=0;
          g.input.beginTick=()=>{begin();return Object.assign(g.input.command,controller(game,ticks++));};
          g.audio.mixer.wake();
          g.loop.cap=30;
          g.loop.start();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const stream=video.captureStream(30);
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
          const start=performance.now(),sim=game.time;frames=0;
          recorder.start(1500);
          await new Promise(resolve=>setTimeout(resolve,10500));
          const real=(performance.now()-start)/1000;
          recorder.stop();g.loop.stop();g.input.beginTick=begin;g.stage.draw=draw;
          await done;await queue;g.audio.sports.output.disconnect(audio);stream.getTracks().forEach(a=>a.stop());
          return {real,frames,elapsed:game.time-sim,fps:g.loop.fps,phase:g.phase};
        },title);
        console.log('Live',title,info);
        assert(info.phase==='playing'&&info.elapsed>info.real*.93);
      }
    }
    // Alternate views for visual inspection of gates, stands, sidelines and playing surfaces.
    if(process.env.PARK_VIEWS){
      const views=[
        ['Rucker','Harlem',-8,5,12,1,1,-5],
        ['Rucker','Frederick Douglass Boulevard',-28,3,2,-10,4,0],
        ['Yankee','Bronx',-23,14,52,5,4,-21],
        ['Citi Field','Seaver Way',125,4,2,105,4,0],
        ['Citi Field','Queens',-38,16,31,4,4,-37],
        ['Arthur Ashe','Flushing Meadows',9,7.5,16,-2,3,-4],
        ['West Fourth','The Cage',-6,4,12,2,1,-6],
        ['Wilbur Cross','Mitchell Drive',-23,9,29,9,1,-13],
        ['Hubbard','Hubbard',6,6,14,-3,1,-4],
        ['Yale Bowl','Yale',22,12,43,-20,4,-23],
        ['Seaside','Bridgeport',27,8,29,-5,1,-18],
        ['Edgewood Park • Court 7','Edgewood',7,5,7,-3,1,-5],
        ['DellaCamera','West Haven',18,10,29,-22,4,-10]
      ];
      for(const [match,label,...pose] of views){
        if(process.env.CLIPS&&!process.env.CLIPS.split(',').includes(match))continue;
        const shot=await page.evaluate(async([match,pose])=>{
          const {p,enter,g,controller,w,stepWorld}=window.testSports;
          const {at}=await import('/src/stages/sports/grounds.js');
          const a=p.sports.find(s=>s.title.includes(match));
          if(!a)return;
          const game=await enter(a);
          for(let t=0;t<83;t++)stepWorld(w,[controller(game,t)]);
          window.testSports.render(game);
          const stage=g.stage,cam=stage.camera,r=stage.renderer,ratio=r.getPixelRatio();
          const point=(u,h,v)=>{
            const [x,z]=at(a,u,v);
            return [x,p.colliders.land.heightAt(a.x,a.z)+h,z];
          };
          cam.position.set(...point(...pose.slice(0,3)));cam.lookAt(...point(...pose.slice(3)));
          cam.near=.3;cam.fov=57;cam.updateProjectionMatrix();cam.updateMatrixWorld();
          stage.fixedTeam=null;r.setPixelRatio(1.5);stage.draw();
          const data=r.domElement.toDataURL('image/jpeg',.92);
          r.setPixelRatio(ratio);return data;
        },[match,pose]);
        if(shot)fs.writeFileSync(out+'/'+label+'.jpg',Buffer.from(shot.split(',')[1],'base64'));
      }
    }
    // Send real keyboard events to the normal input mapper with no test controller.
    await page.evaluate(async()=>{
      const {p,enter,g,w,m,stepWorld,createCommand,ACT}=window.testSports;
      await enter(p.sports.find(a=>a.sport==='basketball'));
      stepWorld(w,[{...createCommand(),pressed:ACT.jump}]);
      g.input.poll(m.player,1/60,'playing');g.input.flush();
    });
    for(const key of ['j','w','Space','r']){
      await page.keyboard.down(key);
      const result=await page.evaluate(async()=>{
        const {g,w,m}=window.testSports;
        g.input.poll(m.player,1/60,'playing');m.tick();
        const s=w.sports.match;
        if(s?.loading){m.draw(1,0,1/60,false);await s.ready;}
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
