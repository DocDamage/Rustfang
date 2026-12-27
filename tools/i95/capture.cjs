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
  const out=process.env.TRIP_CAPTURE||path.resolve('/tmp/i95/frames');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:960,height:540}});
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
    const tests=await page.evaluate(async()=>{
      const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,h=w.hero;
      const {walk}=await import('/tools/i95/walk.mjs');
      const tests=await walk(p);
      tests.ramps=await (await import('/tools/i95/probe.mjs')).checkRamps(p);
      const {forceForm}=await import('/src/modes/state.js');
      const {rememberPrevious}=await import('/src/core/fighter.js');
      forceForm(h,'car');
      const traffic=p.transit.cars.slice(),fleet=p.nycPlan.fleet;
      Object.assign(w.air,{front:.1,water:0,minutes:840});
      const {renderer:r,camera:c,scene}=g.stage;
      r.setPixelRatio(1);r.shadowMap.enabled=false;
      r.setSize(960,540,false);
      p.viewDistance=214;p.nycPlan.viewDistance=200;
      const b=h.body;
      let last=-100;
      window.shoot=async({club,angle=0,frame,mini=false})=>{
        let eye,target,x,z,y,yaw,key;
        p.transit.cars.length=0;fleet.cars.length=0;
        if(club!=null){
          const a=p.clubs[club],o=a.club;
          const pt=(u,v,k)=>[a.x+o.c*u+o.s*v,a.y+k,a.z+o.c*v-o.s*u];
          const points=[
           [[club===2?8:o.W*.32,o.D-2.4,2.71],[-1,a.layout.stageZ,2.35]],
           [[-2,o.D+13,3.8],[0,o.D,4.45]],
           [[club===1?3.5:o.W*.52,club===2?10.2:3,2.73],[-1,a.layout.stageZ-2,2.8]],
           [[o.W-4.4,-o.D+5.5,2.15],[o.W*.4,-o.D,1.95]],
           [[1.5,o.D-3,2.4],[-o.W+3,1,2.27]],
           [[o.W-6,o.D-.9,3.34],[o.W-3,5,1.87]]
          ];
          const [e,t]=points[angle];
          eye=pt(...e);target=pt(...t);
          [x,y,z]=pt(0,o.D+9,0);yaw=o.yaw+Math.PI;key=club;
        }else{
          ({x,y,z,yaw}=frame);
          const u=Math.sin(yaw),v=Math.cos(yaw);
          const [back,up,side]=({
           1:[-12,6.5,6.8],4:[18,21,19],5:[13,6,-4],8:[17,11,-8],
           9:[12,5,2.3],10:[16,9,4],11:[11,6,-3],13:[16,9,5]
          })[frame.clip]??[9.8,4,1.3];
          eye=[x-back*u+side*v,y+up,z-back*v-side*u];
          target=[x+Math.sign(back)*4*u,y+.95,z+Math.sign(back)*4*v];
          key=frame.clip;
          p.transit.clock=w.time=frame.tick/60;
          for(const [cars,rows] of [[p.transit.cars,frame.cars],[fleet.cars,frame.city]]){
           for(const [i,x,y,z,yaw,crash,chase,d,lane] of rows){
            cars.push({...((cars===fleet.cars)?{road:i%4,taxi:i%3===2}:traffic[i]),x,y,z,yaw,crash,chase,d,lane});
           }
          }
        }
        const jump=Math.hypot(b.x-x,b.z-z)>50||key!==last;last=key;
        Object.assign(b,{x,y,z,vx:(frame?.speed??0)*Math.sin(yaw),vz:(frame?.speed??0)*Math.cos(yaw)});
        h.yaw=yaw;rememberPrevious(h);m.rig.snap(b);
        const size=mini?768:960;
        if(r.domElement.width!==size)r.setSize(size,size*9/16,false);
        for(let j=0;j<(jump?12:1);j++){c.position.set(...eye);m.draw(1,1/15,1/15,false);}
        if(jump){
          p.blocks.trim(true);
          await new Promise(r=>setTimeout(r,140));
          c.position.set(...eye);m.draw(1,1/15,1/15,false);
        }
        c.position.set(...eye);c.lookAt(...target);c.fov=club!=null?68:61;c.aspect=16/9;c.updateProjectionMatrix();c.updateMatrixWorld();
        r.render(scene,c);
        return r.domElement.toDataURL('image/jpeg',.93).split(',')[1];
      };
      return tests;
    });
    console.log('clearance',JSON.stringify(tests));
    const save=async(k,s)=>{
      const file=path.join(out,k+'.jpg');
      if(fs.existsSync(file))return;
      const jpg=await page.evaluate(a=>window.shoot(a),s);
      const im=Buffer.from(jpg,'base64');
      fs.writeFileSync(file,im);
      if(errors.length)throw Error(errors[0].slice(0,900));
    };
    const selected=process.env.CLUBS?.split(',').map(Number)??Array.from({length:tests.clubs},(_,i)=>i);
    for(const club of selected){
      if(club<0)continue;
      for(const angle of (club<4?[0,1,2,3,4,...(club===2?[5]:[])]:[0,2]))await save('club'+club+'_'+angle,{club,angle});
      console.log('venue',club,Date.now());
    }
    if(process.argv[2]){
      const file=fs.readFileSync(process.argv[2]);
      const replay=JSON.parse(process.argv[2].endsWith('.gz')?require('node:zlib').gunzipSync(file):file);
      const clips=(process.env.CLIPS??'0,2,3,4,5,7,8,9,10,11,12,13').split(',').map(Number);
      const count=+(process.env.LENGTH??35);
      for(const clip of clips){
        const frames=replay.frames.filter(f=>f.clip===clip&&f.tick%4===0).slice(clip===13?-count:0,clip===13?undefined:count);
        for(const [i,frame]of frames.entries()){
          await save('drive'+clip+'_'+String(i).padStart(3,'0'),{frame,mini:true});
          if(i%10===0)console.log('drive',clip,i,Date.now());
        }
      }
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(tests.failures,[]);
    assert.equal(tests.ramps.stations,912);assert.deepEqual(tests.ramps.stalls,[]);
    assert.equal(tests.exits,108);assert(tests.maxOffset<20);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
