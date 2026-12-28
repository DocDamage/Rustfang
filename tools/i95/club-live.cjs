// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const sound=process.argv.includes('--sound'),faces=process.argv.includes('--faces');
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--autoplay-policy=no-user-gesture-required','--js-flags=--max-old-space-size=3750','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.TRIP_CAPTURE||path.resolve('/tmp/club-live');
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
    await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,opts){
        return get.call(this,kind,kind.startsWith('webgl')?{...opts,preserveDrawingBuffer:true}:opts);
      };
    });
    if(sound||faces)await page.addInitScript(require("./club-sound.cjs").tap);
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1});
      game.stage.configure();
      game.ui.setPhase("playing",false);
    },process.env.TRIP_QUALITY||'low');
    const vegas=sound||process.argv.includes('--vegas');
    const venues=await page.evaluate(async vegas=>{
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const {loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {loadVegas}=await import('/src/stages/vegas/map.js');
      const {vegasWorld}=await import('/src/stages/world/vegas.js');
      const {stories}=await import('/src/render/world/club-stories.js');
      const g=window.__omGame.game,m=g.match;
      registerWorldLoaders(loadElmWorld);
      const name='Downtown New Haven';
      if(vegas)await loadVegas();else await coldWorld(name)();
      m.go(vegas?vegasWorld('Vegas • Red Light District'):worldByName(name)());
      await m.choose('hellblock',false);
      const w=m.world,p=w.place,h=w.hero;
      const {rememberPrevious}=await import('/src/core/fighter.js');
      Object.assign(w.air,{front:.1,water:0,minutes:vegas?1335:840});
      const {renderer:r,camera:c,scene}=g.stage;
      if(!window.captureMix){r.setPixelRatio(1);r.shadowMap.enabled=false;r.setSize(960,540,false);}
      p.viewDistance=180;if(!vegas)p.nycPlan.viewDistance=180;
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {ACT,createCommand}=await import('/src/core/input/actions.js');
      const {point}=await import('/src/stages/clubs/session.js');
      const s=w.clubs,cmd=createCommand(),buttons={H:ACT.horn,J:ACT.taunt,R:ACT.jump};
      const tick=k=>{cmd.pressed=buttons[k]??0;stepWorld(w,[cmd]);};
      if(window.captureMix)window.studio={g,m,w,h,s,r,c,scene,tick,point,placeFighter,rememberPrevious};
      let room;
      window.frame=async({index,target,keys,ticks,auto})=>{
        const a=s.rooms[index],f=a.layout.floors?.[0]??a.layout;
        if(target){
          const [x,z]=f.bars?.[0]??f.bar,[u,v,,d]=f.stages[0],D=a.club.D;
          const pos={bar:[f.island?0:x-Math.sign(x)*2.9,f.island?8.4:z,.05],
            friend:[-5.43,D-3.39,.05],guest:[-4.19,D-3.76,.05],stage:[u,v+d/2-.3,.58]}[target];
          placeFighter(w,h,...point(a,...pos),a.angle+Math.PI);
          rememberPrevious(h);m.rig.snap(h.body);
          c.position.set(...point(a,0,1,3));
        }
        for(const k of keys)tick(k);
        for(let i=0;i<ticks;i++){
          const q=s.show;
          tick(auto&&q&&q.beat%8>=6.9&&Math.floor(q.beat/8)!==q.last?'H':'');
        }
        if(!s.panel)throw Error('Lost interaction '+a.club.title+' '+target+' '+keys+' '+s.target?.type);
        if(target==='friend'&&(s.target.type!=='guest'||s.target.index!==1))throw Error('Second regular missing');
        if(target&&target!=='friend'&&s.target.type!==target)throw Error(s.target.type+' instead of '+target);
        m.draw(1,.1,.1,false);
        if(room!==a){
          for(let j=0;j<3;j++)m.scenery.view.update(c.position,[],0,w.time,-1,null,true);
          const cast=m.scenery.view.root.getObjectByName('Club regulars');
          if(!cast)throw Error('No cast');
          await cast.userData.loaded;
          m.scenery.view.update(c.position,[],0,w.time,-1,null,true);
          if(!cast.visible)throw Error('No performers');
          p.blocks.trim(true);room=a;
        }
        g.ui.update(m,false,false,c,.1);
        if(window.captureMix){m.draw(1,.016,.016,false);g.stage.draw();}else r.render(scene,c);
        if(r.getContext().getError())throw Error('GL error');
        if(document.querySelector('.club-panel').hidden)throw Error('HUD missing');
        return {name:s.panel.name,tag:s.panel.tag,text:s.panel.text,hits:s.show?.hits,beat:s.show?.beat};
      };
      return s.rooms.map(a=>[stories.get(a.club.title).seed,a.club.title]);
    },vegas);
    assert.equal(venues.length,vegas?11:19);
    if(faces)return await require('./club-sound.cjs').faces(page,out,venues,errors);
    if(sound)return await require('./club-sound.cjs').record(page,out,venues,errors);
    async function tap(key){
      await page.keyboard.down(key);
      const tag=await page.evaluate(()=>{
        const {input,match}=window.__omGame.game;
        input.poll(match.world.hero,1/60);
        match.tick();
        return match.world.clubs.panel?.tag??'-';
      });
      await page.keyboard.up(key);
      await page.evaluate(()=>{
        const {input,match}=window.__omGame.game;
        input.poll(match.world.hero,1/60);
        match.tick();
      });
      return tag;
    }
    let count=0;
    for(const [index,[seed,title]] of venues.entries()){
      if(process.env.SEEDS&&!process.env.SEEDS.split(',').includes(String(seed)))continue;
      console.log(seed,title);count++;
      const shot=async(label,target,keys='',ticks=0,auto=false)=>{
        const state=await page.evaluate(args=>window.frame(args),{index,target,keys,ticks,auto});
        if(label)await page.screenshot({path:path.join(out,seed+'-'+label+'.jpg'),type:'jpeg',quality:93});
        if(!auto)console.log(label,state.tag,state.text);
        return state;
      };
      if(process.argv.includes('--smoke')){
        await shot('served','bar','HHH',168);
        await shot('friend','guest','HH');
        await shot('live','stage','H'+'J'.repeat(seed%3)+'H',31);
        if([1,19].includes(seed))for(let j=0;j<24;j++)await shot('cue'+String(j).padStart(2,'0'),null,'',8,true);
        const q=await shot('',null,'',1440,true);
        assert.match(q.text,/4\/4 cheers/);
        assert.equal(await tap('r'),'-');
        assert.equal(await tap('h'),'On stage');
        assert.equal(await tap('j'),'On stage');
        assert.equal(await tap('h'),'Live');
        assert.equal(await tap('r'),'-');
        continue;
      }
      await shot('bar','bar','H');
      await shot('menu',null,'H');
      if(process.argv.includes('--film')){
        for(let j=0;j<21;j++)await shot('pour'+String(j).padStart(2,'0'),null,j?'':'H',8);
        await shot('served');
      }else{
        await shot('mix',null,'H',78);
        await shot('served',null,'',90);
      }
      await shot('usual',null,'H');
      await shot('history',null,'JJH');
      await shot('guest','guest','H');
      await shot('late',null,'JH');
      const back=await shot('return','guest','H');
      assert.match(back.text,/Welcome back/);
      await shot('bills','stage','H');
      let q=await shot('stage',null,'J'.repeat(seed%3)+'H',27);
      if(process.argv.includes('--film')){
        let j=0;
        while(q.tag==='Live'&&j<220){
          q=await shot('set'+String(j++).padStart(3,'0'),null,'',8,true);
        }
        assert.match(q.text,/4\/4 cheers/);
      }else{
        q=await shot('finish',null,'',Math.ceil((32-q.beat)*3600/80),true);
        assert.match(q.text,/4\/4 cheers/);
      }
    }
    assert.deepEqual(errors,[]);
    assert.ok(count);console.log('PASS',count);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
