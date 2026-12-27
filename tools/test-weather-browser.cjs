// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.WEATHER_CAPTURE||path.resolve('docs/images/weather');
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
    for(const mud of [false,true]){
      const {photo,...stats}=await page.evaluate(async mud=>{
        const g=window.__omGame.game,m=g.match,w=m.world;
        const {createCommand}=await import('/src/core/input/actions.js');
        const {stepWorld}=await import('/src/core/sim.js');
        const {forceForm}=await import('/src/modes/state.js');
        const {venue,GRAND_PRIX}=await import('/src/arena/venues.js');
        m.go(venue(GRAND_PRIX,'Time trial'));
        await m.choose('hellblock',false);
        const h=w.hero,b=h.body;
        forceForm(h,'car');
        Object.assign(b,{x:-153,y:0,z:199,vx:19,vy:0,vz:0,grounded:true,afloat:false});
        h.yaw=Math.PI/2;h.swims=false;
        Object.assign(w.air,{minutes:865,front:mud?1:.25,water:mud?3.05:0,soil:mud?.95:0,temperature:mud?16:23});
        const cmds=w.fighters.map(()=>createCommand());
        cmds[0].throttle=1;
        for(let i=0;i<56;i++){
          stepWorld(w,cmds);
          if(i%8===0)m.draw(1,8/60,8/60,false);
        }
        m.draw(1,1/60,1/60,false);
        const camera=g.stage.camera;
        camera.position.set(b.x-6.6,b.y+2.65,b.z+3.3);
        camera.lookAt(b.x,b.y+.75,b.z);camera.updateMatrixWorld();g.stage.draw();
        return {wet:b.roadWet,grip:b.soilGrip,speed:Math.hypot(b.vx,b.vz),rain:w.air.rain,
          sprays:w.sprays.length,rut:w.ruts.some(v=>v>128),
          photo:g.stage.renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]};
      },mud);
      console.log(mud?"Mud":"Dirt",stats);
      const image=Buffer.from(photo,'base64');
      assert(image.length>12000,'Empty frame');
      fs.writeFileSync(path.join(out,mud?'Rustfang_GP_Mud.jpg':'Rustfang_GP_Dirt.jpg'),image);
      results.push(stats);
    }
    console.log(results);
    const [dry,wet]=results;
    assert(!dry.rain&&!dry.sprays&&wet.rain>.8&&wet.sprays>0&&wet.rut);
    assert(wet.wet>dry.wet&&wet.grip<dry.grip&&wet.speed<dry.speed);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
