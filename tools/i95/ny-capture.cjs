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
  const out=process.env.TRIP_CAPTURE||path.resolve('/tmp/nyclubs');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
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
    await page.evaluate(async()=>{
      const {loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const name='Downtown New Haven';
      registerWorldLoaders(loadElmWorld);
      await coldWorld(name)();
      const m=window.__omGame.game.match;
      m.go(worldByName(name)());
      await m.choose('hellblock',false);
    });
    const venues=await page.evaluate(async()=>{
      const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,h=w.hero;
      const {forceForm}=await import('/src/modes/state.js');
      const {rememberPrevious}=await import('/src/core/fighter.js');
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {createCommand}=await import('/src/core/input/actions.js');
      forceForm(h,'car');
      Object.assign(w.air,{front:.1,water:0,minutes:840});
      const {renderer:r,camera:c,scene}=g.stage;
      r.setPixelRatio(1);r.shadowMap.enabled=false;r.setSize(1280,720,false);
      p.viewDistance=220;p.nycPlan.viewDistance=210;
      const clubs=p.clubs.filter(a=>a.club.ny);
      window.tour=async([index,level,shot])=>{
        const a=clubs[index],o=a.club,f=a.layout.floors[level],D=o.D;
        const pt=(u,v,k)=>[a.x+o.c*u+o.s*v,a.y+level*8.25+k,a.z+o.c*v-o.s*u];
        let drive=null;
        if(shot==='street'){
          placeFighter(w,h,...pt(0,D+4,.1),o.yaw+Math.PI);
          const placement=h.placement,cmd=createCommand();
          cmd.throttle=1;
          for(let i=0;i<44;i++)stepWorld(w,[cmd]);
          drive={inside:D-(h.body.x-a.x)*o.s-(h.body.z-a.z)*o.c,alive:h.alive&&h.placement===placement};
        }
        const views={
          street:[[-3,D+14,4.3],[0,D,5.2]],
          main:[[1,D-2.7,3.02],[0,f.stageZ,2.74]],
          side:[[o.style==='lights'?5:f.stairs||f.cut?5.85:6.6,5.3,2.8],[-2,f.stageZ-1.6,2.72]],
          bar:[[.6,6,2.72],[-o.W+2,1,2.15]],
          room:f.kitchen?[[-3.1,-D+6.5,2.69],[-o.W,-D+2.4,2.23]]:
            [[-3.74,-D+6.47,2.52],[-o.W+2,-D+1.74,2.21]],
          suite:f.cut?[[6.57,-D+5.93,2.67],[1.37,-D+1.88,2.25]]:
            [[3.74,-D+6.47,2.52],[o.W-2,-D+1.74,2.21]],
          stair:[[o.W-2.2,13,2.3],[o.W-2.2,0,5.8]]
        };
        const [e,t]=views[shot],eye=pt(...e),target=pt(...t);
        const [x,y,z]=pt(-8,D+6,0),b=h.body;
        Object.assign(b,{x,y,z,vx:0,vy:0,vz:0});
        h.yaw=o.yaw;rememberPrevious(h);m.rig.snap(b);
        for(let j=0;j<(drive?12:2);j++){c.position.set(...eye);m.draw(1,1/15,1/15,false);}
        if(drive){
          p.blocks.trim(true);
          await new Promise(r=>setTimeout(r,150));
          c.position.set(...eye);m.draw(1,1/15,1/15,false);
        }
        c.position.set(...eye);c.lookAt(...target);c.fov=shot==='main'?62:68;
        c.aspect=16/9;c.updateProjectionMatrix();c.updateMatrixWorld();
        r.render(scene,c);
        return {drive,jpg:r.domElement.toDataURL('image/jpeg',.95).split(',')[1]};
      };
      return clubs.map(a=>[a.club.style,a.layout.floors.map(f=>f.rooms.length)]);
    });
    assert.equal(venues.length,6);
    const drives=[];
    for(const [index,[style,rooms]] of venues.entries()){
      for(const [level,n] of rooms.entries()){
        const list=level?['main','side']:['street','main','side','bar'];
        if(n)list.push('room','suite');
        if(!level&&rooms.length>1)list.push('stair');
        for(const shot of list){
          const {drive,jpg}=await page.evaluate(args=>window.tour(args),[index,level,shot]);
          if(drive){console.log(style,drive);drives.push(drive);}
          fs.writeFileSync(path.join(out,style+'-'+level+'-'+shot+'.jpg'),Buffer.from(jpg,'base64'));
        }
      }
    }
    assert.deepEqual(errors,[]);
    assert(drives.every(d=>d.alive&&d.inside>1.5));
    console.log('Passed',drives.length,'entrances');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
