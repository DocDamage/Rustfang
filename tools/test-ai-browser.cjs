// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--js-flags=--max-old-space-size=1650','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.AI_CAPTURE||path.resolve('docs/images/ai');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS/.test(msg.text()))errors.push(msg.text());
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
    await page.evaluate(()=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality:'low',resolution:1.25});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    });
    const results=[];
    for(const scenario of ['Mud','Brake','Rio']){
      const {photo,sequence,...stats}=await page.evaluate(async scenario=>{
        const g=window.__omGame.game,m=g.match,w=m.world;
        const {checkpoint}=await import('/tools/ai-checkpoint.js');
        const {forceForm}=await import('/src/modes/state.js');
        const {venue,GRAND_PRIX}=await import('/src/arena/venues.js');
        const rio=scenario==='Rio',mud=scenario==='Mud';
        if(rio){
          await (await import('/src/stages/rio/atlas.js')).loadRio();
          m.go((await import('/src/stages/rio/world.js')).rioWorld());
        }else m.go(venue(GRAND_PRIX,'Time trial'));
        await m.choose('hellblock',false);
        const h=w.hero,b=h.body;
        forceForm(h,'car');
        let x=-153,y=0,z=199,tree;
        if(rio){
          const {castSegment}=await import('/src/physics/queries.js');
          const land=w.colliders.land;
          tree=w.place.trees.filter(t=>t.ruin&&!t.ruin.down&&t.y>1&&
            Math.abs(t.y-land.heightAt(t.x-14,t.z))<.35&&
            castSegment(w.colliders,t.x-16,t.y+1,t.z,t.x-1,t.y+1,t.z)===1)
            .sort((a,b)=>Math.hypot(a.x-27687,a.z-5346)-Math.hypot(b.x-27687,b.z-5346))[0];
          x=tree.x-14;z=tree.z;y=land.heightAt(x,z);
        }
        Object.assign(b,{x,y,z,vx:rio?26:mud?0:47,vy:0,vz:0,grounded:true,afloat:false});
        h.yaw=Math.PI/2;h.swims=false;
        Object.assign(w.air,{minutes:865,front:rio?.1:1,water:rio?0:3.05,soil:rio?.1:.95,temperature:16});
        const ai=checkpoint(w,{x:x+45,y,z});
        let brake=0;
        const sequence={};
        function sideView(name){
          m.draw(1,1/60,1/60,false);
          const c=g.stage.camera;
          c.position.set(x+17,y+3.4,z-8);
          c.lookAt(x+13,y+1.3,z);c.updateMatrixWorld();g.stage.draw();
          sequence[name]=g.stage.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
        }
        for(let i=0;i<(rio?34:mud?58:21);i++){
          ai.tick();
          brake=Math.max(brake,ai.brain.hands.cmd.brake);
          if(rio&&i===14)sideView('Approach');
          if(rio&&tree.ruin.down&&!sequence.Impact)sideView('Impact');
          if(rio&&i===28)sideView('Debris');
          if(i%16===0)m.draw(1,16/60,16/60,false);
        }
        m.draw(1,1/60,1/60,false);
        const camera=g.stage.camera;
        camera.position.set(b.x+(mud?5:-6.6),b.y+(mud?2:2.65),b.z+(mud?5:4));
        camera.lookAt(b.x,b.y+(mud?1.65:1),b.z);camera.updateMatrixWorld();g.stage.draw();
        return {sequence,intents:[...ai.intents],forms:[...ai.forms],brake,rain:w.air.rain,dx:b.x-x,
          speed:Math.hypot(b.vx,b.vz),treeDown:tree?.ruin.down,x,z,
          photo:g.stage.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]};
      },scenario);
      console.log(scenario,stats);
      const image=Buffer.from(photo,'base64');
      assert(image.length>12000,'Empty frame');
      fs.writeFileSync(path.join(out,'Rustfang_AI_'+scenario+'.jpg'),image);
      for(const [name,jpg] of Object.entries(sequence))
        fs.writeFileSync(path.join(out,'Rustfang_AI_'+name+'.jpg'),Buffer.from(jpg,'base64'));
      results.push(stats);
    }
    const [mud,brake,rio]=results;
    assert(mud.intents.includes('bog')&&mud.forms.includes('robot'));
    assert(brake.brake>0&&brake.speed<47&&brake.rain>.8);
    assert(rio.intents.includes('breach')&&rio.treeDown);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
