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
  const out=process.env.TRIP_CAPTURE||path.resolve('/tmp/club-archive');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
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
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8777')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:120000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1.5});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    },process.env.TRIP_QUALITY||'low');
    const vegas=process.argv.includes('--vegas');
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
      r.setPixelRatio(1);r.shadowMap.enabled=false;r.setSize(1280,720,false);
      p.viewDistance=180;if(!vegas)p.nycPlan.viewDistance=180;
      const clubs=vegas?p.night.rooms.filter(a=>!a.shop):p.clubs;
      window.shoot=async([index,level,shot])=>{
        const a=clubs[index],o=a.club,D=o.D,W=o.W,f=a.layout.floors?.[level]??a.layout;
        const pt=(u,v,k)=>{
          const [x,z]=vegas?a.at(u,v):[a.x+o.c*u+o.s*v,a.z+o.c*v-o.s*u];
          return [x,a.y+level*8.25+k,z];
        };
        const X=W-(f.cut||f.stairs?4.67:.92),Z=f.cut||f.stairs?4.7:D-5.88;
        const views={
          main:[[1,D-2.2,3.15],[0,f.stageZ,2.69]],
          archive:f.bars?.length===2?[[W*.63-.25,D-5.42,3.42],[W*.63,D,3.52]]:[[X-4.6,Z+.8,3.08],[X,Z,3.42]],
          relic:f.bars?.length===2?[[-W*.63+.42,D-4.65,3.2],[-W*.63,D,3.66]]:[[X-4.17,Z-5.27,3.03],[X,Z-6.11,3.56]],
          bar:f.island?[[4.4,11,2.41],[.35,5.8,2.02]]:
              [[-W+8.76,6.12,2.46],[-W+2.4,2.55,2.68]],
        };
        const [e,t]=views[shot],eye=pt(...e),target=pt(...t);
        if(shot==='main'){
          const [x,y,z]=pt(-7,D+8,0),b=h.body;
          Object.assign(b,{x,y,z,vx:0,vy:0,vz:0});
          h.yaw=a.angle;rememberPrevious(h);m.rig.snap(b);
          c.position.set(...eye);
          m.draw(1,1/15,1/15,false);
          for(let j=0;j<3;j++){
            c.position.set(...eye);
            m.scenery.view.update(c.position,[],0,w.time,-1,null,true);
          }
          if(!vegas){
            const cast=m.scenery.view.root.getObjectByName('Club regulars');
            if(!cast)throw Error('Missing venue cast');
            await cast.userData.loaded;
            m.scenery.view.update(c.position,[],0,w.time+1.22,-1,null,true);
            if(!cast.visible)throw Error('Actor models unavailable');
          }
          p.blocks.trim(true);
        }
        c.position.set(...eye);c.lookAt(...target);c.fov=shot==='archive'?50:shot==='relic'?54:64;
        c.aspect=16/9;c.updateProjectionMatrix();c.updateMatrixWorld();
        r.render(scene,c);
        const gl=r.getContext();
        if(gl.getError())throw Error('WebGL error '+o.title);
        return r.domElement.toDataURL('image/jpeg',.93).split(',')[1];
      };
      return clubs.map(a=>[stories.get(a.club.title).seed,a.club.title,a.layout.floors?.length??1]);
    },vegas);
    assert.equal(venues.length,vegas?11:19);
    for(const [i,[seed,title,levels]] of venues.entries()){
      console.log(seed,title);
      for(let level=0;level<levels;level++){
        const list=level?['main']:['main','archive','relic','bar'];
        for(const shot of list){
          const jpg=await page.evaluate(args=>window.shoot(args),[i,level,shot]);
          assert(jpg.length>5000);
          fs.writeFileSync(path.join(out,String(seed).padStart(2,'0')+'-'+level+'-'+shot+'.jpg'),Buffer.from(jpg,'base64'));
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',venues.length);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
