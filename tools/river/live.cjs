// Start a local server in the repo on port 8746. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--js-flags=--max-old-space-size=4680','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.COAST_CAPTURE||path.resolve('/tmp/river-live');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1120,height:700}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|CONTEXT_LOST|WebGL: context lost/i.test(msg.text()))errors.push(msg.text());
    });
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',route=>{
      const file=route.request().url().split('three@0.170.0/')[1];
      return route.fulfill({path:path.resolve(process.env.THREE_DIR||'node_modules/three',file),
        contentType:'application/javascript'});
    });
    await page.route(/\/assets\/(radio|sfx)\//,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    if(process.env.TRACKS)await page.route("**/assets/music/**",route=>{
      const f=path.join(process.env.TRACKS,new URL(route.request().url()).pathname.split("/music/")[1]);
      return fs.existsSync(f)?route.fulfill({path:f,contentType:"audio/ogg"}):route.abort();
    });
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(k,o){return get.call(this,k,k.startsWith("webgl")?{...o,preserveDrawingBuffer:true}:o);};
    });
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8746')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:180000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1});
      game.stage.configure();
      game.ui.setPhase('playing',false);
    },process.env.COAST_QUALITY||'low');
    await page.evaluate(async()=>{
      const {loadElmWorld,elmWorld}=await import('/src/stages/elm-city/world-data.js');
      await loadElmWorld();
      const m=window.__omGame.game.match;
      m.go(elmWorld('Mohegan Sun'));
      await m.choose('hellblock',false);
    });
    await page.keyboard.press('Control');
    await page.evaluate(async()=>{
      const g=window.__omGame.game,m=g.match,w=m.world,h=w.hero,p=w.place,s=w.river;
      const {camera:c,renderer:r,scene}=g.stage;
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {rememberPrevious}=await import('/src/core/fighter.js');
      const {point}=await import('/src/stages/clubs/session.js');
      const {ACT,createCommand}=await import('/src/core/input/actions.js');
      const cmd=createCommand();
      r.setPixelRatio(1);r.shadowMap.enabled=false;r.setSize(1120,700,false);
      p.viewDistance=195;
      const tick=(key='')=>{cmd.pressed=({H:ACT.horn,J:ACT.taunt,R:ACT.jump})[key]??0;stepWorld(w,[cmd]);};
      const check=(ok,info)=>{if(!ok)throw Error(info);};
      let current;
      window.move=(i,activity)=>{
        const a=p.riverVenues[i].a;
        const [u,v]=activity==='slots'?[14.1,5]:activity==='table'?[18,35]:[0,a.concertRig.z+10.9];
        placeFighter(w,h,...point(a,u,v,.05),a.angle+Math.PI);
        rememberPrevious(h);m.rig.snap(h.body);c.position.set(...point(a,u,v,3));
        tick();
        check(s.target?.type===activity,a.destination.title+' unexpected target '+s.target?.type+' '+w.calm);
      };
      window.drawLive=async(keys,n=0,show=false)=>{
        for(const k of keys)tick(k);
        for(let j=0;j<n;j++)tick();
        check(s.menu,'No menu after '+keys);
        m.draw(1,.05,.05,false);
        const view=m.scenery.view;
        if(current!==s.room){
          view.update(c.position,[],0,w.time,-1,null,true);
          const cast=view.root.getObjectByName('Connecticut live');
          check(cast,'Missing performers');
          await cast.userData.loaded;
          current=s.room;p.blocks.trim(true);
        }
        view.update(c.position,[],0,w.time,-1,null,true);
        const cast=view.root.getObjectByName('Connecticut live');
        check(cast.visible&&cast.userData.count>=12,'Cast not visible');
        g.ui.update(m,false,false,c,.05);
        r.render(scene,c);
        const card=document.querySelector('.rf-play');
        check(!card.hidden&&card.offsetHeight>0,'HUD missing');
        check(!r.getContext().getError(),'WebGL error');
        if(show){
          check(s.show,'No show');g.audio.mixer.wake();
          g.audio.mixer.update(.02,{pace:1,indoors:true,paused:false});
          const concert=g.audio.concert;
          concert.update(s,true);
          const audio=concert.player;
          check(concert.track===s.bill.path,'Wrong track');
          const ctx=g.audio.mixer.ctx,probe=ctx.createAnalyser();
          g.audio.mixer.bus.music.connect(probe);
          const data=new Float32Array(probe.fftSize);
          let peak=0;
          for(let i=0;i<150;i++){
            concert.update(s,true);
            await new Promise(done=>setTimeout(done,50));
            probe.getFloatTimeDomainData(data);
            peak=Math.max(peak,...data);
            if(peak>.00001&&audio.currentTime>0&&!audio.paused&&audio.readyState>=2)break;
          }
          g.audio.mixer.bus.music.disconnect(probe);
          check(peak>.00001&&audio.currentTime>0&&!audio.paused,'No playback '+[s.bill.song,audio.error?.message,audio.currentTime,audio.readyState,audio.paused,ctx.state,peak].join(' '));
          check(g.audio.mixer.ctx.state==='running','Mixer stopped');
          concert.update(s,false);check(audio.paused,'Music did not pause');
        }
        return {venue:s.bill.venue,actors:cast.userData.count,track:show?s.bill.song:'',
          menu:s.menu,type:s.game?.type,phase:s.game?.phase,chips:s.wallet.chips,rounds:s.wallet.rounds};
      };
      window.fast=(keys,n=0)=>{
        for(const k of keys)tick(k);
        for(let j=0;j<n;j++)tick();
        return [s.menu,s.game?.phase,s.wallet.rounds,s.show?.view];
      };
    });
    const shot=async(name)=>page.screenshot({path:path.join(out,name+'.jpg'),quality:91});
    const draw=(keys,n,show)=>page.evaluate(([k,n,show])=>window.drawLive(k,n,show),[keys,n,show]);
    const fast=(keys,n)=>page.evaluate(([k,n])=>window.fast(k,n),[keys,n]);
    const move=(i,a)=>page.evaluate(([i,a])=>window.move(i,a),[i,a]);
    async function tap(key){
      for(const down of [true,false]){
        if(down)await page.keyboard.down(key);else await page.keyboard.up(key);
        await page.evaluate(()=>{const {input,match}=window.__omGame.game;input.poll(match.world.hero,1/60);match.tick();});
      }
    }
    let rounds=0;
    for(const i of [2,4]){
      await move(i,'slots');
      await tap('h');await tap('h');
      const slots=await draw('',102);
      assert.equal(slots.type,'slots');assert.equal(slots.phase,'result');
      assert.equal(slots.rounds,++rounds);console.log(slots);await shot(i+'-slots');
      await tap('r');
      await move(i,'table');
      const bj=await draw('HHH');
      assert.equal(bj.type,'Blackjack');await shot(i+'-blackjack');
      if(bj.phase==='hand')await fast('JH');
      assert.equal((await fast('R'))[2],++rounds);
      const wheel=await draw('JHH',151);
      assert.equal(wheel.type,'Roulette');assert.equal(wheel.phase,'result');assert.equal(wheel.rounds,++rounds);
      await shot(i+'-roulette');
      const poker=await draw('RJHHH');
      assert.equal(poker.type,'Five-card draw');await shot(i+'-draw');
      assert.equal((await fast('JJJJH'))[2],++rounds);
      await fast('RR');
      console.log('PASS 4 casino games',i,rounds);
    }
    for(let i=2;i<16;i++){
      await move(i,'concert');
      const stage=await draw('H',86,true);
      console.log('LIVE',i,stage.venue,stage.actors,stage.track);
      await shot(i+'-show');
      assert.equal((await fast('J'))[3],1);
      if(i===2||i===15){
        await draw('',56);await shot(i+'-close');
        await draw('J',57);await shot(i+'-side');
      }
      assert.equal((await fast('R'))[0],null);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS two casino floors, all 14 live shows and music playback');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
