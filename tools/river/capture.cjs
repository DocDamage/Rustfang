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
  const out=process.env.COAST_CAPTURE||path.resolve('docs/river');
  fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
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
    await page.route(/\/assets\/(music|radio|sfx)\//,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('rustfang.admission.v1','true'));
    await page.goto((process.env.GAME_URL||'http://127.0.0.1:8746')+'/?hook&smallArenaTest&arena=Empty%20yard');
    await page.waitForFunction(()=>window.__omGame?.game?.match?.view,null,{timeout:180000});
    await page.evaluate(quality=>{
      const game=window.__omGame.game;
      game.play();game.loop.stop();
      Object.assign(game.input.options,{quality,resolution:1.6});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    },process.env.COAST_QUALITY||'low');
    await page.evaluate(async()=>{
      const {loadElmWorld,elmWorld}=await import('/src/stages/elm-city/world-data.js');
      await loadElmWorld();
      const m=window.__omGame.game.match;
      m.go(elmWorld('Groton • Submarine Force Museum'));
      await m.choose('hellblock',false);
    });
    for(const [i,name,x,y,z,tx,ty,tz] of [
      [0,'Nautilus',-158,28,14,-86,2,39],
      [0,'Museum',-22,10,-65,0,5,0],
      [0,'Pier',-120,9,8,-99,5,44],
      [0,'Exhibits',-66,7,-28,-37,3,-22],
      [1,'Quay',-269,13,-212,-198,13,-233],
      [1,'Groton',-285,40,-131,-200,4,-235],
      [2,'Mohegan',84,47,167,0,39,-30],
      [2,'Valet',36,6,108,0,8,60],
      [2,'Wolf-Den',14,6,36,-3,6,-32],
      [2,'Cabinets',10,3,18,19,2,12],
      [4,'Great-Cedar',-23,6,18,27,6,-17],
      [3,'Sun-Stage',-9,6,1,55,8,-6],
      [8,'Bushnell',-10,10,14,10,7,-27],
      [9,'Webster',7,4,0,-6,4,0],
      [15,'Park-City',3,5,6,-6,3,-7],
      [10,'Infinity',-3,4,9,4,4,-10],
      [11,'Hartford-Stage',-1,5,9,0,5,-9],
      [14,'Klein',-1,5,11,-3,5,-28],
      [4,'Foxwoods',-168,66,116,-35,40,-50],
      [5,'Premier',-12,6,-26,0,7,28],
      [6,'Hartford',-2,6,79,0,10,0],
      [6,'Ice',8,8,44,0,7,-10],
      [7,'Xfinity',-69,62,-118,0,13,0],
      [13,'Bridgeport',-110,105,106,0,9,-55],
      [13,'Stage',-2,6,-21,-10,7,-48],
      [12,'Arena',-43,26,-106,0,12,0]
    ]){
      if(process.env.ONLY&&!process.env.ONLY.split(',').includes(name))continue;
      const data=await page.evaluate(async ([i,x,y,z,tx,ty,tz])=>{
        const g=window.__omGame.game,m=g.match,w=m.world,p=w.place,h=w.hero;
        const {placeFighter,stepWorld}=await import('/src/core/sim.js');
        const {createCommand}=await import('/src/core/input/actions.js');
        const {a}=p.riverVenues[i];
        let [u,v,yaw]=p.transit.starts.get(a.destination.name)[0];
        if(i===1){u=69025;v=-9420;}
        placeFighter(w,h,u,p.colliders.land.heightAt(u,v),v,yaw);
        const cmds=w.fighters.map(()=>createCommand());cmds[0].throttle=.74;
        for(let j=0;j<30;j++)stepWorld(w,cmds);
        Object.assign(w.air,{front:.1,water:0,minutes:860});
        m.rig.snap(h.body);
        for(let j=0;j<9;j++)m.draw(1,.016,.016,false);
        await new Promise(r=>setTimeout(r,550));
        m.draw(1,.016,.016,false);
        const c=g.stage.camera;
        c.position.set(a.x+x,a.y+y,a.z+z);
        c.lookAt(a.x+tx,a.y+ty,a.z+tz);
        c.updateMatrixWorld();g.stage.draw();
        return g.stage.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
      },[i,x,y,z,tx,ty,tz]);
      const frame=Buffer.from(data,'base64');
      assert(frame.length>10000,name+' '+frame.length+' '+errors.join(' '));
      fs.writeFileSync(path.join(out,name+'.jpg'),frame);
      console.log(name,frame.length);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
