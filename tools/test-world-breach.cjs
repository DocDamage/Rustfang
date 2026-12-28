// Start a local server in the repo on port 8777. Requires Playwright, Chromium,
// and a local Three 0.170.0 install as in tools/machines/test-browser.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',
    args:['--js-flags=--max-old-space-size=3750 --expose-gc','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-gpu-watchdog']
  });
  const out=process.env.CAPTURE_DIR;
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    const page=await browser.newPage({viewport:{width:850,height:480}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
    page.on('console',msg=>{
      if(msg.text().startsWith('Breach:'))console.log(msg.text());
      if(/Shader Error|GL_INVALID|VALIDATE_STATUS|CONTEXT_LOST|WebGL: context lost/i.test(msg.text()))errors.push(msg.text());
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
      Object.assign(game.input.options,{quality,resolution:1.25});
      game.stage.configure();
      document.querySelector('#ui').style.display='none';
    },process.env.NY_QUALITY||'low');
    await page.evaluate(async district=>{
      const {loadElmWorld}=await import('/src/stages/elm-city/world-data.js');
      const {registerWorldLoaders,coldWorld,worldByName}=await import('/src/stages/world/registry.js');
      const name='West Haven Beach';
      registerWorldLoaders(loadElmWorld);
      if(district)await loadElmWorld();else await coldWorld(name)();
      const m=window.__omGame.game.match;
      m.go(worldByName(name)());
      await m.choose('hellblock',false);
      globalThis.gc?.();
    },process.argv.includes('--district'));
    const result=await page.evaluate(async ({record,venue,tower})=>{
      const {scar}=await import('/src/city/scars.js');
      const {placeFighter,stepWorld}=await import('/src/core/sim.js');
      const {createCommand}=await import('/src/core/input/actions.js');
      const {unmatched}=await import('/tools/posed-edges.mjs');
      const g=__omGame.game,m=g.match,w=m.world,h=w.hero;
      const {x,z}=h.body;
      let best=Infinity,target;
      for(const o of w.ruin.owners){
        if(o.down||o.kind!=='building'||o.strength<55)continue;
        const s=o.shapes[0],ring=s.rings?.[0];
        if(!ring||s.maxY-s.minY<5)continue;
        for(let i=1;i<ring.length;i++){
          const [a,b]=ring[i-1],[c,d]=ring[i],len=Math.hypot(c-a,d-b);
          if(len<6)continue;
          const X=(a+c)/2,Z=(b+d)/2,dist=Math.hypot(x-X,z-Z);
          if(dist<best){best=dist;target={o,X,Z,y:s.minY+2,dx:(d-b)/len,dz:(a-c)/len};}
        }
      }
      if(venue){
        const room=w.place.clubs.find(a=>a.club.style==='island');
        const {s,c}=room.club,[u,v]=room.layout.bar;
        target={o:room.ruin,X:room.x+c*u+s*v,Z:room.z+c*v-s*u,y:room.y+1,dx:s,dz:c};
        console.log('Breach: venue',room.club.title,room.ruin?.kind);
      }
      if(tower){
        const a=w.place.coast.find(q=>q.kind==='lighthouse');
        target={o:a.ruin,X:a.x,Z:a.z+2.95,y:a.y+5.2,dx:0,dz:1};
      }
      const {o,X,Z,y,dx,dz}=target;
      const sign=tower||venue?1:dx*(x-X)+dz*(z-Z)<0?-1:1;
      placeFighter(w,h,X+dx*sign*10,y,Z+dz*sign*10,Math.atan2(-dx*sign,-dz*sign));
      const cmds=w.fighters.map(()=>createCommand());
      m.rig.snap(h.body);
      function draw(frames=9,time=0,dt=1/60){
        for(let i=0;i<frames;i++)m.draw(1,dt,dt,false);
        const side=1.4*Math.sin(time*.8),distance=tower?Math.max(6,21-3*time):Math.max(4.3,8-.55*time);
        g.stage.camera.position.set(X+dx*sign*distance+side*dz,y+2-Math.min(time,7)*.18,Z+dz*sign*distance-side*dx);
        g.stage.camera.lookAt(X,y+(tower?Math.max(0,5-time):0),Z);g.stage.camera.updateMatrixWorld();
        g.stage.draw();
      }
      draw();
      const canvas=g.stage.renderer.domElement;
      // Drain the shader compilation and initial tile uploads before timing.
      if(record){
        canvas.toDataURL('image/jpeg',.6);
        for(let i=0;i<3;i++){
          await new Promise(requestAnimationFrame);
          draw(1);canvas.toDataURL('image/jpeg',.6);
        }
      }
      const frames=[],timings=[],begin=performance.now();
      let ticks=0,previous=0;
      if(record){
        console.log('Breach: recording');
        while(previous<7||frames.length<8){
          await new Promise(requestAnimationFrame);
          const elapsed=(performance.now()-begin)/1000;
          const startTick=performance.now();
          while(ticks<Math.floor(elapsed*60)){
            if(++ticks===75||venue&&ticks===245){
              const u=ticks===245?2.6:0;
              scar(w,X+dz*u+(venue?dx*1.2:0),y,Z-dx*u+(venue?dz*1.2:0),1.6,24,h);
              console.log('Breach: impact');
            }
            stepWorld(w,cmds);
          }
          const startDraw=performance.now();
          draw(1,elapsed,elapsed-previous);previous=elapsed;
          timings.push({ticks,simMs:Math.round(startDraw-startTick),drawMs:Math.round(performance.now()-startDraw)});
          frames.push([performance.now()-begin,canvas.toDataURL('image/jpeg',.94).split(',')[1]]);
        }
      }else{
        scar(w,X,y,Z,1.6,24,h);
        for(let i=0;i<4;i++)stepWorld(w,cmds);
        draw();
      }
      console.log("Breach: checking surfaces");
      let meshes=0,open=0;
      g.stage.scene.traverseVisible(obj=>{
        if(obj.geometry?.userData.fractureSolid&&!obj.isSkinnedMesh){
          meshes++;open+=unmatched(obj);
        }
      });
      return {name:tower?"Lighthouse Point":venue?o.object.club.title:w.place.name,cut:o.cuts?.length??0,shell:o.object.shell,down:o.down,
        meshes,open,frames,timings,ticks,elapsed:previous,frame:g.stage.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]};
    },{record:process.argv.includes('--record'),venue:process.argv.includes('--venue'),tower:process.argv.includes('--tower')});
    const {frame,frames,...report}=result;
    if(out&&frames.length){
      fs.writeFileSync(path.join(out,'times.json'),JSON.stringify(frames.map(f=>f[0])));
      frames.forEach(([,data],i)=>fs.writeFileSync(path.join(out,i+'.jpg'),Buffer.from(data,'base64')));
    }
    report.frames=frames.length;
    if(out)fs.writeFileSync(path.join(out,'breach.jpg'),Buffer.from(frame,'base64'));
    console.log(report);
    assert(!report.down&&report.cut>0&&report.meshes>0&&report.open===0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
